package system_setting

import (
	"net/http"
	"strings"
)

// ServerAddress is the configured public site origin (no path). Empty means
// callers should derive it from the current request (production-friendly).
var ServerAddress = ""
var TaskPublicAddress = ""
var WorkerUrl = ""
var WorkerValidKey = ""
var WorkerAllowHttpImageRequestEnabled = false

func EnableWorker() bool {
	return WorkerUrl != ""
}

func isLegacyLocalServerAddress(addr string) bool {
	switch strings.TrimRight(strings.TrimSpace(addr), "/") {
	case "", "http://localhost:3000", "http://127.0.0.1:3000",
		"https://localhost:3000", "https://127.0.0.1:3000":
		return true
	default:
		return false
	}
}

// EffectiveServerAddress returns the configured public origin, or derives it
// from the incoming request when unset / still on the old localhost default.
func EffectiveServerAddress(r *http.Request) string {
	if addr := strings.TrimSpace(ServerAddress); addr != "" && !isLegacyLocalServerAddress(addr) {
		return strings.TrimRight(addr, "/")
	}
	if r == nil {
		return ""
	}
	scheme := "http"
	if r.TLS != nil {
		scheme = "https"
	}
	if proto := strings.TrimSpace(strings.Split(r.Header.Get("X-Forwarded-Proto"), ",")[0]); proto != "" {
		scheme = strings.ToLower(proto)
	}
	host := strings.TrimSpace(r.Host)
	if host == "" {
		return ""
	}
	return scheme + "://" + host
}
