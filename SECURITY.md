# Security Policy

## Supported Versions

Security fixes are applied to the `main` branch and deployed to the live GenX environment.

| Branch | Supported |
| :--- | :---: |
| `main` | Yes |
| Older feature branches | No |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

If you discover a security issue (authentication bypass, privilege escalation, XSS/CSRF/SSRF, SQL injection, PII exposure, WebRTC/LiveKit token leakage, or secret exposure):

1. Use GitHub's **Private Vulnerability Reporting** ("Report a vulnerability" under the **Security** tab of this repository), or
2. Contact the maintainer directly at `abhijeetsinghthakur3172003@gmail.com` with:
   - A clear description of the vulnerability and affected service/route
   - Minimal reproduction steps or proof-of-concept
   - Estimated impact and any suggested remediation

We aim to acknowledge reports within **72 hours** and coordinate disclosure responsibly once a fix is verified.

## Built-In Platform Safety & Security Controls

GenX includes layered technical safeguards across the stack:

- **Authentication & Sessions:** Short-lived JWT access tokens (15m) with rotating refresh tokens, HTTP-only cookies, optional TOTP MFA, Email OTP, and Passkey support.
- **Validation & Rate Limiting:** Strict Zod boundary validation on gateway and service endpoints, Redis-backed rate limiting, and idempotency keys on mutations.
- **Transport & Messaging Clarity:** All API, WebSocket, and media traffic uses HTTPS/WSS (TLS in transit). Direct messages and room chat are server-persisted to support history, moderation, reporting, and safety enforcement (not claimed as E2EE).
- **18+ & Anti-PII Safety (Voice Rooms):** Server-enforced 18+ age gate with denial persistence, separate Voice profile identity, automatic contact/phone/URL redaction in Voice Room chat and Truth & Dare prompts, and host/moderator kick/ban/report workflows.
- **Privacy & Data Rights:** User blocking, reporting & appeals, teen safety defaults, admin audit logs, and data export/deletion sagas in `trust-admin-service`.
- **Automated CI Scanning:** Gitleaks secret scanning (`.gitleaks.toml`), dependency vulnerability audits, and static architectural guardrails (`pnpm guards`).
