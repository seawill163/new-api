package common

import (
	"encoding/base64"
	"errors"
	"fmt"
	"net/smtp"
	"strings"

	ntlmssp "github.com/Azure/go-ntlmssp"
)

type smtpAutoAuth struct {
	username string
	password string
	mech     string
}

func AutoSMTPAuth(username, password string) smtp.Auth {
	return &smtpAutoAuth{username: username, password: password}
}

func (a *smtpAutoAuth) Start(server *smtp.ServerInfo) (string, []byte, error) {
	useLoginAuth := SMTPForceAuthLogin
	if !useLoginAuth && shouldUseSMTPLoginAuth() {
		useLoginAuth = !(server != nil && len(server.Auth) == 1 && smtpServerSupportsAuth(server, "NTLM"))
	}
	if useLoginAuth {
		a.mech = "LOGIN"
		return "LOGIN", []byte{}, nil
	}

	switch {
	case smtpServerSupportsAuth(server, "PLAIN"):
		a.mech = "PLAIN"
		return smtp.PlainAuth("", a.username, a.password, SMTPServer).Start(server)
	case smtpServerSupportsAuth(server, "LOGIN"):
		a.mech = "LOGIN"
		return "LOGIN", []byte{}, nil
	case smtpServerSupportsAuth(server, "NTLM"):
		a.mech = "NTLM"
		negotiateMessage, err := ntlmssp.NewNegotiateMessage("", "")
		if err != nil {
			return "", nil, err
		}
		return "NTLM", negotiateMessage, nil
	default:
		a.mech = "PLAIN"
		return smtp.PlainAuth("", a.username, a.password, SMTPServer).Start(server)
	}
}

func (a *smtpAutoAuth) Next(fromServer []byte, more bool) ([]byte, error) {
	if !more {
		return nil, nil
	}

	switch a.mech {
	case "LOGIN":
		// 阿里企业邮等会发 Base64 挑战（如 VXNlcm5hbWU6 = "Username:"）
		challenge := normalizeSMTPLoginChallenge(fromServer)
		switch {
		case isSMTPLoginUsernameChallenge(challenge):
			return []byte(a.username), nil
		case isSMTPLoginPasswordChallenge(challenge):
			return []byte(a.password), nil
		default:
			return nil, fmt.Errorf("unknown SMTP AUTH LOGIN challenge: %q", string(fromServer))
		}
	case "NTLM":
		return ntlmssp.NewAuthenticateMessage(fromServer, a.username, a.password, nil)
	default:
		return nil, errors.New("unexpected SMTP auth challenge")
	}
}

func smtpServerSupportsAuth(server *smtp.ServerInfo, mechanism string) bool {
	if server == nil {
		return false
	}
	for _, auth := range server.Auth {
		if strings.EqualFold(auth, mechanism) {
			return true
		}
	}
	return false
}

func normalizeSMTPLoginChallenge(fromServer []byte) string {
	raw := strings.TrimSpace(string(fromServer))
	if raw == "" {
		return ""
	}
	if decoded, err := base64.StdEncoding.DecodeString(raw); err == nil {
		if text := strings.TrimSpace(string(decoded)); text != "" {
			return text
		}
	}
	return raw
}

func isSMTPLoginUsernameChallenge(challenge string) bool {
	c := strings.TrimSpace(strings.TrimSuffix(challenge, ":"))
	c = strings.ToLower(strings.ReplaceAll(c, " ", ""))
	return c == "username" || c == "user"
}

func isSMTPLoginPasswordChallenge(challenge string) bool {
	c := strings.TrimSpace(strings.TrimSuffix(challenge, ":"))
	c = strings.ToLower(strings.ReplaceAll(c, " ", ""))
	return c == "password" || c == "pass"
}
