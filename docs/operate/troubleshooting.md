---
title: Troubleshooting
description: The condition that is False, and the few cases that drop protection.
---

# Troubleshooting

```bash
kubectl describe wafp crs -n default
```

`Ready` is False until `RulesResolved`, `Accepted`, `EngineReady`, and `Programmed` are True. Read the False reason. The list is in [Conditions](/docs/reference/conditions).

| What you see | What to do |
| --- | --- |
| `RefNotPermitted` | The WAFPolicy is stored. `RulesResolved` is False because the target's `allowedNamespaces` does not permit this namespace. Share a SecRule or SecAction through a RuleSet in its own namespace. The EnvoyExtensionPolicy is removed and the route is not protected. |
| `ModuleMissing` | The Gateway has no EnvoyProxy, or that EnvoyProxy does not load `moduleName`. See [Envoy Gateway](/docs/install/envoy-gateway). |
| `MultipleParents` | The HTTPRoute parent Gateway must be in the route's namespace, and there can be only one. |
| `AddressNotAssigned` | Kind did not give the proxy a load balancer. Port-forward still works. See [Getting started](/docs/overview/getting-started). |
| Webhook timeout | `failurePolicy` is Fail. On kind, recreate the cluster with `kubeProxyMode: nftables`. |
| Operator ignores Gateways | It started before the Envoy Gateway CRDs existed. Restart the Deployment. |

A blocked request is one JSON line, schema `v2`. `host`, `method`, and `path` are URL-encoded. The fields are on [Observability](/docs/operate/observability).

`logging.audit` and `spec.metrics` need Composer `0.18.0` or newer. `waf-audit` lines need info enabled for Envoy's `dynamic_modules` logger.

Paranoia comes from a CRS object named by a RuleSet. The WAFPolicy selects that RuleSet with `ruleSetRefs`. See [CRS](/docs/configure/crs).
