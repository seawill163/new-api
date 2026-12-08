package system_setting

import (
	"strings"

	"github.com/QuantumNous/new-api/setting/config"
)

// LegalSettings 存于 options（legal.user_agreement / legal.privacy_policy），
// 可在系统管理「协议设置」中编辑。
type LegalSettings struct {
	UserAgreement string `json:"user_agreement"`
	PrivacyPolicy string `json:"privacy_policy"`
}

var defaultLegalSettings = LegalSettings{
	UserAgreement: builtinUserAgreement,
	PrivacyPolicy: builtinPrivacyPolicy,
}

func init() {
	config.GlobalConfig.Register("legal", &defaultLegalSettings)
}

// GetLegalSettings 返回当前生效的协议文案；若后台清空则回退到内置默认。
func GetLegalSettings() *LegalSettings {
	ua := strings.TrimSpace(defaultLegalSettings.UserAgreement)
	pp := strings.TrimSpace(defaultLegalSettings.PrivacyPolicy)
	builtinUA, builtinPP := BuiltinLegalDocuments()
	if ua == "" {
		ua = builtinUA
	}
	if pp == "" {
		pp = builtinPP
	}
	return &LegalSettings{
		UserAgreement: ua,
		PrivacyPolicy: pp,
	}
}
