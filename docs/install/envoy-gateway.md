---
title: Envoy Gateway
description: Install kubeWAF next to Envoy Gateway.
---

# Envoy Gateway

Install Envoy Gateway v1.10 first, then kubeWAF. These pages use Envoy `distroless-v1.40.2`, Composer `0.18.0` (Coraza `v3.9.0`), and OWASP CRS 4.25. If the operator starts before the Gateway CRDs exist, it does not watch them. Restart the Deployment after those CRDs are in the cluster.

```bash
helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm \
  --version v1.10.0 \
  --namespace envoy-gateway-system --create-namespace \
  --wait --timeout 10m
```

Each Gateway must reference an EnvoyProxy that loads Composer. The manifest is in [Getting started](/docs/overview/getting-started#composer-on-the-proxy). `moduleName` on a WAFPolicy must match `dynamicModules[].name` (the sample uses `composer`). `GODEBUG=cgocheck=0` and `doNotClose: true` are required. A custom Composer image must be built with Coraza's `coraza.disabled_operators.inspectFile` tag. Pin either a Tetrate image built with that tag, or a kubeWAF Composer image, on the EnvoyProxy.

```bash
VERSION=0.3.0-beta.5
helm upgrade --install kubewaf oci://ghcr.io/kubewaf-io/charts/kubewaf \
  --version "$VERSION" \
  --namespace kubewaf-system --create-namespace \
  --wait --timeout 5m
```

The chart version is `0.3.0-beta.5`. An empty `image.tag` uses `Chart.appVersion`, so the image is `ghcr.io/kubewaf-io/kubewaf:0.3.0-beta.5`. The operator links Coraza `v3.9.0`. The chart installs the CRDs, one replica, the webhook (`failurePolicy: Fail`), and a metrics Service on port 8080. `POST /v1/score` stays off until you set `score.enabled=true`. Leader election is on. Raise `replicaCount` when you want another pod. Every value is in [Helm values](/docs/install/helm). Helm does not upgrade CRDs on a later release. See [Upgrades](/docs/install/upgrades).

`proxyRBAC.enabled` is false. Turn it on only after `envoy-gateway-system` exists and a policy uses `@pmFromFile` or `@ipMatchFromFile`.

On kind, the Gateway stays `Programmed=False` / `AddressNotAssigned` until something writes a load-balancer address. Port-forward to the Envoy Service still reaches the proxy. See [Getting started](/docs/overview/getting-started).
