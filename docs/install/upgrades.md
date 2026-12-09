---
title: Upgrades
description: Apply CRDs before the chart upgrade.
---

# Upgrades

Helm does not upgrade CRDs. Apply them from the chart version you are installing, then upgrade the release.

```bash
helm show crds oci://ghcr.io/kubewaf-io/charts/kubewaf --version "$VERSION" \
  | kubectl apply --server-side --force-conflicts -f -
```

```bash
helm upgrade --install kubewaf oci://ghcr.io/kubewaf-io/charts/kubewaf \
  --version "$VERSION" \
  --namespace kubewaf-system --create-namespace
```

Set `VERSION` to the chart version on [Envoy Gateway](/docs/install/envoy-gateway).

From 0.1.x, uninstall the old release, delete its CRDs, and install again. `v1alpha1` does not read the old objects.

```bash
helm uninstall kubewaf -n kubewaf-system
kubectl delete crd -l app.kubernetes.io/name=kubewaf
```

Delete WAFPolicies and SecLangPolicies before the CRDs. They carry finalizers.
