---
title: Protect a route
description: One WAFPolicy on the HTTPRoute you already expose.
---

# Protect a route

A WAFPolicy attaches to a Gateway or HTTPRoute through `targetRefs`. They share a namespace, and the route's parent Gateway already loads Composer. Platform setup is [Install](/docs/platform/install).

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: WAFPolicy
metadata:
  name: checkout
  namespace: shop
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: checkout
  mode: Blocking
```

```bash
kubectl apply -f protection.yaml
kubectl wait --for=condition=Ready wafp/checkout -n shop --timeout 180s
kubectl get wafp checkout -n shop
```

This is CRS at paranoia 1. A WAFPolicy on the route replaces a Gateway WAFPolicy for that route only. Defaults score 47, grade D.

`Ready` stays False when the route does not exist, or when the Gateway has no Composer EnvoyProxy (`ModuleMissing`). See [Troubleshooting](/docs/platform/troubleshooting).
