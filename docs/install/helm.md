---
title: Helm values
description: Chart values and their defaults.
---

# Helm values

| Value | Default | Purpose |
| --- | --- | --- |
| `replicaCount` | `1` | Deployment replicas. Leader election stays on. |
| `image.repository` | `ghcr.io/kubewaf-io/kubewaf` | Operator image. |
| `image.tag` | `""` | Empty uses `Chart.appVersion`. |
| `image.pullPolicy` | `IfNotPresent` | |
| `imagePullSecrets` | `[]` | |
| `nameOverride` | `""` | |
| `fullnameOverride` | `""` | Empty uses the release name when it already contains `kubewaf`. |
| `proxyNamespace` | `envoy-gateway-system` | Where data-file ConfigMaps are written. The chart does not create it. |
| `proxyRBAC.enabled` | `false` | Role in `proxyNamespace` for `@pmFromFile` and `@ipMatchFromFile`. |
| `serviceAccount.create` | `true` | |
| `serviceAccount.name` | `""` | Empty uses the fullname. |
| `leaderElection.enabled` | `true` | One reconciler. Metrics, the webhook, and the score port run on every pod. |
| `webhooks.enabled` | `true` | |
| `webhooks.failurePolicy` | `Fail` | |
| `webhooks.clientNamespace` | `kube-system` | Namespace allowed to call the webhook port. Empty leaves it closed. |
| `exclusion.protectedRules` | `949110`, `959100`, `980000-980999`, `901000-901999` | Ids an Exclusion cannot remove. |
| `metrics.enabled` | `true` | Service `<fullname>-metrics` on port 8080. |
| `metrics.clientNamespace` | `""` | Namespace allowed to scrape 8080. Empty leaves the port closed. |
| `score.enabled` | `false` | `POST /v1/score` over HTTPS. |
| `score.port` | `8090` | |
| `score.clientNamespace` | `kyverno` | Namespace allowed to call the score port. |
| `resources.requests` | cpu `100m`, memory `128Mi` | |
| `resources.limits` | cpu `1`, memory `512Mi` | |
| `nodeSelector` | `{}` | |
| `tolerations` | `[]` | |
| `affinity` | `{}` | |
| `podAnnotations` | `{}` | |
| `podLabels` | `{}` | |
| `podSecurityContext` | restricted | uid/gid/fsGroup 65532, `seccompProfile: RuntimeDefault`. |
| `securityContext` | restricted | `readOnlyRootFilesystem: true`, drop all capabilities. |

The chart NetworkPolicy allows health probes only from the release namespace, and the webhook port only from `webhooks.clientNamespace`.

The chart version is `0.2.0-beta.2`. An empty `image.tag` uses that `appVersion`, so the image is `ghcr.io/kubewaf-io/kubewaf:0.2.0-beta.2`. See [Upgrades](/docs/install/upgrades).
