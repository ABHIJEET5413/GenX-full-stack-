# Phase 13 — delivery infrastructure

Prerequisite: Phase 12 probes and configuration contracts.

1. Add Compose base/dev/prod layouts for all dependencies and three realtime replicas.
2. Add non-root Dockerfiles, Helm charts, network policies, HPA/PDB and ingress sticky sockets.
3. Add CI matrix, migrations, context freshness, gitleaks, CodeQL and image scans.
4. Add Terraform examples and ArgoCD deployment definitions.

Exit: Compose becomes healthy and CI deploy simulation succeeds or is logged UNVERIFIED-ENV.
