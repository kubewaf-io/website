---
title: Versions
description: Envoy Gateway version, chart install, and the CRD upgrade step.
---

# Versions

kubeWAF runs on Envoy Gateway v1.10. The proxy image in these pages is `docker.io/envoyproxy/envoy:distroless-v1.40.2` with Composer `0.13.0`. The rule set is OWASP CRS 4.25. Cilium and Istio are not supported: without an Envoy Gateway EnvoyProxy that loads Composer, the WAFPolicy stays `EngineReady=False` / `ModuleMissing`.

The current chart is `0.0.0-08c74e976cbb`. Its image is `ghcr.io/kubewaf-io/kubewaf:sha-08c74e976cbb`. Set `VERSION` to that chart version. The same value is the upgrade.

```bash
helm upgrade --install kubewaf oci://ghcr.io/kubewaf-io/charts/kubewaf \
  --version "$VERSION" \
  --namespace kubewaf-system --create-namespace
```

Helm does not upgrade CRDs. Apply them first, from that same chart:

```bash
helm show crds oci://ghcr.io/kubewaf-io/charts/kubewaf --version "$VERSION" \
  | kubectl apply --server-side --force-conflicts -f -
```

From 0.1.x, uninstall the old release, delete its CRDs, and install again. `v1alpha1` does not read the old objects.

```bash
helm uninstall kubewaf -n kubewaf-system
kubectl delete crd -l app.kubernetes.io/name=kubewaf
```

Delete WAFPolicies and SecPolicies before the CRDs. They carry finalizers.
