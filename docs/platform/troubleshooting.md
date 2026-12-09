---
title: Troubleshooting
description: The condition that is False, and the few cases that drop protection.
---

# Troubleshooting

```bash
kubectl describe protection crs -n default
```

`Ready` is False until `RulesResolved`, `Accepted`, `EngineReady`, and `Programmed` are True. Read the False reason. The list is in [Conditions](/docs/reference/conditions).

| What you see | What to do |
| --- | --- |
| `RefNotPermitted` | The cross-namespace RuleSet has no ReferenceGrant. Add the grant. Until you do, the EnvoyExtensionPolicy is gone and the route is not protected. |
| `ModuleMissing` | The Gateway has no EnvoyProxy, or that EnvoyProxy does not load `moduleName`. See [Install](/docs/platform/install). |
| `MultipleParents` | The HTTPRoute parent Gateway must be in the route's namespace, and there can be only one. |
| `AddressNotAssigned` | Kind did not give the proxy a load balancer. Port-forward still works. See [Getting started](/docs/getting-started). |
| Webhook timeout | `failurePolicy` is Fail. On kind, recreate the cluster with `kubeProxyMode: nftables`. |
| Operator ignores Gateways | It started before the Envoy Gateway CRDs existed. Restart the Deployment. |

There is no `spec.crs`. Put CRS setup on a `CRS` object named by a RuleSet. See [CRS](/docs/concepts/crs).
