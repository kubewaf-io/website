---
title: Install
description: Install kubeWAF next to Envoy Gateway.
---

# Install

Install Envoy Gateway v1.10 first, then kubeWAF. If the operator starts before the Gateway CRDs exist, it does not watch them. Restart the Deployment after those CRDs are in the cluster.

```bash
helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm \
  --version v1.10.0 \
  --namespace envoy-gateway-system --create-namespace \
  --wait --timeout 10m
```

Each Gateway must reference an EnvoyProxy that loads Composer. The manifest is in [Getting started](/docs/getting-started#composer-on-the-proxy). `moduleName` on a Protection must match `dynamicModules[].name` (the sample uses `composer`). `GODEBUG=cgocheck=0` and `doNotClose: true` are required.

```bash
helm upgrade --install kubewaf oci://ghcr.io/kubewaf-io/charts/kubewaf \
  --version "$VERSION" \
  --namespace kubewaf-system --create-namespace \
  --wait --timeout 5m
```

`$VERSION` is the chart version from [Versions](/docs/versions). The chart installs the CRDs, one replica, the webhook (`failurePolicy: Fail`), and a metrics Service on port 8080. `POST /v1/score` stays off until you set `score.enabled=true`. Leader election is on. Raise `replicaCount` when you want another pod. Every value is in the [Helm reference](/docs/reference/helm).

`proxyRBAC.enabled` is false. Turn it on only after `envoy-gateway-system` exists and a policy uses `@pmFromFile` or `@ipMatchFromFile`.

On kind, the Gateway stays `Programmed=False` / `AddressNotAssigned` until something writes a load-balancer address. Port-forward to the Envoy Service still reaches the proxy. See [Getting started](/docs/getting-started).
