package middleware

import (
	"net/http"

	"github.com/QuantumNous/new-api/common"

	"github.com/gin-gonic/gin"
)

const EmailVerificationRateLimitMark = "EV"

func emailVerificationMaxRequests() int {
	// 0 或负数表示不限制次数（配合 Enable=false 更干净；Enable=true 时 0 也视为关闭）
	n := common.GetEnvOrDefault("EMAIL_VERIFICATION_RATE_LIMIT", 10)
	if n < 0 {
		return 0
	}
	return n
}

func emailVerificationDuration() int64 {
	d := int64(common.GetEnvOrDefault("EMAIL_VERIFICATION_RATE_LIMIT_DURATION", 60))
	if d <= 0 {
		return 60
	}
	return d
}

func emailVerificationRateLimitEnabled() bool {
	if !common.GetEnvOrDefaultBool("EMAIL_VERIFICATION_RATE_LIMIT_ENABLE", true) {
		return false
	}
	return emailVerificationMaxRequests() > 0
}

func redisEmailVerificationRateLimiter(c *gin.Context) {
	maxReq := emailVerificationMaxRequests()
	duration := emailVerificationDuration()
	allowed, _, ttlSeconds, err := redisFixedWindowTake(
		c.Request.Context(),
		redisIPRateLimitKey(EmailVerificationRateLimitMark, c.ClientIP()),
		maxReq,
		duration,
	)
	if err != nil {
		memoryEmailVerificationRateLimiter(c)
		return
	}
	if allowed {
		c.Next()
		return
	}

	waitSeconds := emailVerificationDuration()
	if ttlSeconds > 0 {
		waitSeconds = ttlSeconds
	}

	common.ApiErrorStatus(c, http.StatusTooManyRequests, common.NewMessage("Please wait {{seconds}} seconds before requesting another verification code.", map[string]any{"seconds": waitSeconds}))
	c.Abort()
}

func memoryEmailVerificationRateLimiter(c *gin.Context) {
	key := EmailVerificationRateLimitMark + ":" + c.ClientIP()
	maxReq := emailVerificationMaxRequests()
	duration := int64(emailVerificationDuration())

	if !inMemoryRateLimiter.Request(key, maxReq, duration) {
		common.ApiErrorStatus(c, http.StatusTooManyRequests, common.NewMessage("Please wait before requesting another verification code."))
		c.Abort()
		return
	}

	c.Next()
}

func EmailVerificationRateLimit() gin.HandlerFunc {
	// Keep the fallback ready before requests arrive so a concurrent Redis
	// outage cannot race the in-memory limiter's first initialization.
	inMemoryRateLimiter.Init(common.RateLimitKeyExpirationDuration)
	return func(c *gin.Context) {
		if !emailVerificationRateLimitEnabled() {
			c.Next()
			return
		}
		if common.RedisEnabled {
			redisEmailVerificationRateLimiter(c)
		} else {
			memoryEmailVerificationRateLimiter(c)
		}
	}
}
