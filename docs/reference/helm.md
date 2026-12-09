---
title: Helm values
description: Every value in the kubeWAF chart.
---

# Helm values

Source: `charts/kubewaf/values.yaml` at commit `131bdff44593`. The chart version in that file's `Chart.yaml` is `0.2.0-alpha.1`. The preview workflow rewrites the published version. See [Versions](/docs/versions).

| Value | Default | Purpose |
| --- | --- | --- |
| `replicaCount` | `1` | Deployment replicas. See [High availability](/docs/platform/ha). |
| `image.repository` | `ghcr.io/kubewaf-io/kubewaf` | Operator image. |
| `image.tag` | `""` | Empty uses `Chart.appVersion`. |
| `image.pullPolicy` | `IfNotPresent` | Set `IfNotPresent` when the image was loaded into kind. |
| `imagePullSecrets` | `[]` | Pull secrets. |
| `nameOverride` | `""` | Truncated name used in labels. |
| `fullnameOverride` | `""` | Full resource name. Default is the release name when it already contains `kubewaf`. |
| `proxyNamespace` | `envoy-gateway-system` | Namespace where data-file ConfigMaps are written. The chart does not create it and does not choose a Composer image. |
| `proxyRBAC.enabled` | `false` | Create a Role in `proxyNamespace` for ConfigMap writes. Enable only after that namespace exists and a policy uses `@pmFromFile` or `@ipMatchFromFile`. |
| `serviceAccount.create` | `true` | Create the ServiceAccount. |
| `serviceAccount.name` | `""` | Name. Empty uses the fullname. |
| `leaderElection.enabled` | `true` | One reconciler. Score, metrics, and the webhook still run on every pod. |
| `webhooks.enabled` | `true` | Admission webhooks. `failurePolicy` applies. |
| `webhooks.failurePolicy` | `Fail` | Fail closed when the webhook is unreachable. |
| `exclusion.protectedRules` | `949110`, `959100`, `980000-980999`, `901000-901999` | Ids or ranges an Exclusion cannot remove. Passed as `--protected-rules`. |
| `metrics.enabled` | `true` | Service `<fullname>-metrics` on port 8080. |
| `score.enabled` | `true` | `POST /v1/score`. |
| `score.port` | `8090` | Container and Service port. |
| `score.clientNamespace` | `kyverno` | Namespace allowed through the NetworkPolicy to the score port. |
| `resources` | `{}` | Pod resources. Empty in the chart. |
| `nodeSelector` | `{}` | |
| `tolerations` | `[]` | |
| `affinity` | `{}` | |
| `podAnnotations` | `{}` | |
| `podLabels` | `{}` | Extra labels. Selector labels are always set. |
| `podSecurityContext` | restricted | `runAsNonRoot`, uid/gid/fsGroup 65532, `seccompProfile: RuntimeDefault`. |
| `securityContext` | restricted | `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: [ALL]`. |

The Deployment args are `--leader-elect`, `--metrics-bind-address=:8080`, `--health-probe-bind-address=:8081`, `--proxy-namespace`, `--enable-webhooks`, `--protected-rules`, and, when score is enabled, `--score-bind-address`. Webhook certificates are mounted at `/tmp/k8s-webhook-server/serving-certs`.
