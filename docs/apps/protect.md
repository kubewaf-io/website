---
title: Protect a route
description: One Protection on the HTTPRoute you already expose.
---

# Protect a route

The route and the Protection are in the same namespace. The route's parent Gateway is in that namespace too, and it already points at an EnvoyProxy that loads Composer. Platform setup is [Install on Envoy Gateway](/docs/platform/install).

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
  inspection: RequestOnly
  requestBodyAccess: true
```

```bash
kubectl apply -f protection.yaml
kubectl wait --for=condition=Ready protection/checkout -n shop --timeout 180s
```

This includes CRS at paranoia 1. You did not copy any rule files. A Gateway-level Protection would cover every route on that Gateway. A Protection on the HTTPRoute replaces it for this route only.

Check the score:

```bash
kubectl get protection checkout -n shop
```

The printed columns are Ready, Mode, Score, and Grade. Defaults are Ready (once the gateway is), Blocking, 47, D.

If Ready stays False, [Troubleshooting](/docs/platform/troubleshooting) lists the four conditions. The usual application mistakes are a route name that does not exist (`HTTPRoute checkout not found`) and a Gateway that is not running Composer (`ModuleMissing`).
