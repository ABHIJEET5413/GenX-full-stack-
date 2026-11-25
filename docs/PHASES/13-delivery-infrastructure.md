# Phase 13 — delivery infrastructure

Prerequisite: Phase 12 probes and configuration contracts.

1. Add Compose base/dev/prod layouts for all dependencies and three realtime replicas.
2. Add non-root Dockerfiles, Helm charts, network policies, HPA/PDB and ingress sticky sockets.
3. Add CI matrix, migrations, context freshness, gitleaks, CodeQL and image scans.
4. Add Terraform examples and ArgoCD deployment definitions.

Exit: Compose becomes healthy and CI deploy simulation succeeds or is logged UNVERIFIED-ENV.

Status: CODE COMPLETE — Multi-stage non-root `infra/docker/{service,web}.Dockerfile`, `compose.dev.yaml` + `compose.prod.yaml` (3 messaging replicas), `infra/helm/genx/` (deployments, HPA, PDB, NetworkPolicy, sticky Socket.IO Ingress), `infra/terraform/`, `infra/argocd/application.yaml`, and `.github/workflows/ci.yml` (`codeql-and-containers`) verified. Live container cluster startup marked `UNVERIFIED-ENV`.
