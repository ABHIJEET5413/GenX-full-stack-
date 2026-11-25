# GenX Rollback & Recovery Rehearsal

## 1. Progressive Rollout Gates
- **Stage 1 (1% Canary)**: Monitor `up == 1` and 5xx burn rate < 0.5% for 15 minutes.
- **Stage 2 (10% -> 50%)**: Monitor p95 latency < 250ms and `search_index_lag_ms < 5000`.
- **Stage 3 (100% GA)**: ArgoCD syncs `infra/helm/genx` (`selfHeal: true`).

## 2. Rollback Rehearsal Procedure
1. **Application Rollback**:
   - ArgoCD / Helm: `helm rollback genx <prev-revision> -n genx-prod` (or revert `main` commit and sync ArgoCD).
2. **Database Migration Safety**:
   - All migrations in `services/*/prisma/migrations/` are additive and forward-compatible (`prisma migrate deploy`, never `prisma db push`).
   - Restore point-in-time snapshot from RDS Multi-AZ automated backup (`infra/terraform/main.tf`) if schema rollback is required.
3. **Emergency Feature-Flag Disable**:
   - Flip affected flag (`ENABLE_MARKETPLACE_LITE`, `ENABLE_CREATOR_MONETIZATION`, `ENABLE_LIVEKIT`, `ENABLE_MEILISEARCH`) to `false` and restart pods without code redeploy.
