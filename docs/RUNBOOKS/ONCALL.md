# GenX On-Call & Incident Runbook

## 1. Severity Levels & Escalation
- **SEV-1 (Critical)**: Gateway 5xx burn-rate > 2% (`GenxGatewayHighErrorBurnRate`), Auth/DB outage, or CSAM/trust safety critical escalation. Page primary on-call immediately.
- **SEV-2 (High)**: `search_index_lag_ms > 5000`, Redis reconnect storm, or LiveKit/TURN degradation.

## 2. Quick Triage Commands
- Check health probes: `/health/live` and `/health/ready` on every service (`3001`–`3013`, `4000`).
- Inspect Prometheus metrics: `/metrics` on `api-gateway:4000` and `search-service:3005`.
- Trace correlation: search JSON logs by `x-request-id` or W3C `traceparent`.

## 3. Feature-Flag Kill Switches (Instant Mitigation)
- `ENABLE_MARKETPLACE_LITE=false` — disables Marketplace-Lite mutations/reads cleanly (`503 FEATURE_DISABLED`).
- `ENABLE_CREATOR_MONETIZATION=false` — disables test-mode creator tips/subscriptions (`503 FEATURE_DISABLED`).
- `ENABLE_EXPERIMENT_RERANK=false` — pins recommendation ranker to deterministic `control`.
- `ENABLE_REALTIME_REDIS=false` / `ENABLE_REDIS_GAME_STATE=false` — falls back cleanly if Redis degrades.
