---
title: Install on Envoy Gateway
description: Platform install of kubeWAF next to Envoy Gateway v1.10.
outline: [2, 3]
---

# Install on Envoy Gateway

The operator programs Envoy Gateway only. It writes `EnvoyExtensionPolicy` and, when you set `rateLimit`, `BackendTrafficPolicy`. It does not install Envoy, and it does not edit the Gateway's `parametersRef`.

[Getting started](/docs/getting-started) is the same install plus a sample route. This page is the platform half. Chart and image tags for this API are on [Versions](/docs/versions).

## Gateway

Install Envoy Gateway v1.10 and point each Gateway at an EnvoyProxy that loads Composer.

```bash
helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm \
  --version v1.10.0 \
  --namespace envoy-gateway-system --create-namespace \
  --wait --timeout 10m
```

Build the copy image and apply the EnvoyProxy from [Getting started](/docs/getting-started#composer-on-the-proxy). Then set `spec.infrastructure.parametersRef` on the Gateway:

```bash
kubectl patch gateway eg -n default --type merge -p \
  '{"spec":{"infrastructure":{"parametersRef":{"group":"gateway.envoyproxy.io","kind":"EnvoyProxy","name":"platform"}}}}'
```

The module name in that EnvoyProxy is `composer`. A Protection that sets another `moduleName` stays unready until the EnvoyProxy registers that name.

`GODEBUG=cgocheck=0` and `doNotClose: true` are required by Composer 0.13.0. The proxy image in the sample is `docker.io/envoyproxy/envoy:distroless-v1.40.2`.

On kind, patch the proxy Service status with the node IP or the Gateway never becomes Programmed. The commands are in the getting started page.

## Operator

From a checkout of `131bdff44593`:

```bash
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -o bin/operator ./cmd/operator
docker build -t ghcr.io/kubewaf-io/kubewaf:sha-131bdff44593 -f Dockerfile.operator bin

helm upgrade --install kubewaf charts/kubewaf \
  --namespace kubewaf-system --create-namespace \
  --set image.repository=ghcr.io/kubewaf-io/kubewaf \
  --set image.tag=sha-131bdff44593 \
  --set image.pullPolicy=IfNotPresent \
  --wait --timeout 5m
```

The chart installs the eight CRDs, a Deployment, a ServiceAccount, ClusterRole, the admission webhook, a metrics Service, a score Service, and a NetworkPolicy. Webhooks default to `failurePolicy: Fail`.

The pod runs as uid 65532, non-root, with a read-only root filesystem, `seccompProfile: RuntimeDefault`, and all capabilities dropped. `/tmp` is an emptyDir. That meets the restricted Pod Security profile. `proxyRBAC.enabled` defaults to false, so the chart does not create a Role in `envoy-gateway-system`. Turn it on only after that namespace exists and a policy uses `@pmFromFile` or `@ipMatchFromFile`.

Ports:

| Port | Purpose |
| --- | --- |
| 8080 | Metrics, Service `<release>-metrics` |
| 8081 | `/healthz` and `/readyz` |
| 8090 | `POST /v1/score`, Service `<release>-score` |
| 9443 | Admission webhook, when `webhooks.enabled` is true |

The process does not listen on 18001, 18002, or 5005.

Every Helm value is in the [Helm reference](/docs/reference/helm). High availability is [replicas and leader election](/docs/platform/ha). CRD upgrades are not part of `helm upgrade`. See [Upgrades](/docs/platform/upgrades).
