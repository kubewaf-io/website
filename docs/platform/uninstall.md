---
title: Uninstall
description: Remove Protections before the operator, then the chart.
---

# Uninstall

Protections and SecPolicies have finalizers. On delete, the controller removes the EnvoyExtensionPolicy and any BackendTrafficPolicy the object created. If the operator is already gone, those finalizers never clear and the objects stick.

Delete the policies first:

```bash
kubectl delete protection,secpolicy -A --all
kubectl delete envoyextensionpolicy -A -l app.kubernetes.io/managed-by=kubewaf
```

Then remove the release:

```bash
helm uninstall kubewaf -n kubewaf-system
```

Helm does not delete CRDs. Objects of the eight kinds remain until you delete the CRDs:

```bash
kubectl delete crd \
  protections.waf.kubewaf.io \
  rulesets.seclang.kubewaf.io \
  crs.seclang.kubewaf.io \
  exclusions.seclang.kubewaf.io \
  secrules.seclang.kubewaf.io \
  secactions.seclang.kubewaf.io \
  includes.seclang.kubewaf.io \
  secpolicies.seclang.kubewaf.io
```

The platform EnvoyProxy, the Composer module, and Envoy Gateway are not part of this release. Leave them if other Gateways still use them. ReferenceGrants in application namespaces are yours. Kyverno policies you applied are not in the chart. Delete those ClusterPolicies yourself.
