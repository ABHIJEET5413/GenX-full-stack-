# Phase 12 — observability, resilience and security

Prerequisite: service inventory.

1. Standardize correlation IDs, JSON logs, health/metrics and OpenTelemetry traces.
2. Add dashboards, SLOs, error budgets and burn-rate alerts.
3. Add rate limits, CSRF/CSP, SSRF guard, secrets scanning, SBOM and dependency scans.
4. Add timeouts, retry/jitter, circuit breakers, back-pressure and graceful drains.

Exit: every service appears in catalog with probes; security and telemetry gates pass.

Status: CODE COMPLETE — `@genx/resilience` (`CircuitBreaker`, `retryWithJitter`, `assertSafeExternalUrl` SSRF guard, W3C `traceparent`, `DEFAULT_SECURITY_HEADERS`), hardened `apps/api-gateway` (`/metrics`, security headers, trace propagation, circuit-broken HTTP clients), `infra/observability/` (Prometheus, SLO burn-rate alerts, Grafana JSON dashboard), `docs/SLO.md`, and CI SBOM/audit workflow verified locally. Live Prometheus/Grafana/Loki container runtime marked `UNVERIFIED-ENV`.
