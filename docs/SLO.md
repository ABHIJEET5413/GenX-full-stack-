# GenX SLOs, Error Budgets & Security Controls

## Service Level Objectives
| Domain | Availability SLO | Latency Target (p95) | Error Budget (30d) |
| --- | --- | --- | --- |
| API Gateway (`4000`) | 99.9% | `< 200ms` | 43.2m |
| Auth & User Identity (`3001-3002`) | 99.95% | `< 150ms` | 21.6m |
| Feed, Stories & Messaging (`3003-3004`) | 99.9% | `< 250ms` | 43.2m |
| Search & Recommendations (`3005, 3012`) | 99.5% | `< 300ms` / lag `< 5s` | 3.6h |

## Resilience & Security Controls
- **Correlation & Tracing**: `x-request-id` + W3C `traceparent` propagated across all gateway and service boundaries.
- **Circuit Breakers & Retries**: `@genx/resilience` (`CircuitBreaker`, `retryWithJitter`, `AbortSignal.timeout`) isolates downstream failures and degrades cleanly.
- **Security Headers & SSRF**: CSP, `X-Frame-Options: DENY`, `nosniff`, `Strict` referrer policy, and `assertSafeExternalUrl` blocking loopback/metadata/private IPv4/IPv6 ranges.
