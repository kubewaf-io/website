---
title: Protect a route
description: One Protection on the HTTPRoute you already expose.
---

# Protect a route

The Protection and the HTTPRoute are in the same namespace. The route's parent Gateway is in that namespace and already loads Composer. Platform setup is [Install](/docs/platform/install).

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: Protection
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
kubectl wait --for=condition=Ready protection/checkout -n shop --timeout 180s
kubectl get protection checkout -n shop
```

This is CRS at paranoia 1. A Protection on the route replaces a Gateway Protection for that route only. Defaults score 47, grade D.

`Ready` stays False when the route does not exist, or when the Gateway has no Composer EnvoyProxy (`ModuleMissing`). See [Troubleshooting](/docs/platform/troubleshooting).
