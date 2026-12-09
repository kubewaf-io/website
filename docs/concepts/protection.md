---
title: Protection
description: The object that attaches CRS to a Gateway or an HTTPRoute.
---

# Protection

A Protection is the object most applications need. It always includes the embedded CRS. You do not add an Include for `@owasp_crs`.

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
```

`targetRefs` are a Gateway or an HTTPRoute in the same namespace. One to sixteen. The HTTPRoute's parent Gateway must also be in that namespace. A parent in another namespace is refused with reason `MultipleParents`.

`mode` is `Blocking` (default) or `DetectionOnly`. Blocking maps to `SecRuleEngine On`. DetectionOnly does not deny.

`inspection` is `RequestOnly` (default) or `Full`.

`requestBodyAccess` defaults to true. `responseBodyAccess` defaults to false.

`moduleName` defaults to `composer`. It must be the dynamic module name on the platform EnvoyProxy.

`logging.level` is `Normal` (default) or `Debug`. Normal sets `SecDebugLogLevel 0`, which hides Coraza warnings about missing CRS collections. Debug sets level 4. `logging.matchedValues` defaults to false. Set it only when the block-log `matches` list should include the matched bytes. Those bytes are request data.

There is no `spec.crs` field. CRS setup is a [CRS](/docs/concepts/crs) object named by a [RuleSet](/docs/concepts/rulesets). With no CRS object, paranoia is 1 and every other CRS variable keeps the upstream default.

`customRules` selects `SecRule`, `SecAction`, `Include`, and `Exclusion` objects in this namespace. `ruleSetRefs` selects `RuleSet` objects, including in another namespace when a ReferenceGrant allows it.

`rateLimit` is not SecLang. Each entry creates an Envoy Gateway `BackendTrafficPolicy` for one HTTPRoute. Deleting the Protection deletes those policies. The limit is local to Envoy. It is not a ModSecurity collection.

## Status

`Ready` is True only when `RulesResolved`, `Accepted`, `EngineReady`, and `Programmed` are all True.

`status.score` is `{value, grade, observedGeneration}`. `status.findings` explains the points. The list is capped at 256 items. The value still counts every finding. See [Score](/docs/concepts/score).

`status.envoyExtensionPolicyName` is the policy Envoy Gateway is applying. `status.secLangHash` changes when the compiled text changes.

Field types, defaults, and validation are in the [Protection reference](/docs/reference/generated/protection).

## SecPolicy

`SecPolicy` is the lower-level attachment. It does not include CRS unless you select Include objects for `@crs-setup.conf` and `@owasp_crs/*.conf`. It has `engine: On|DetectionOnly|Off`, `postDirectives`, and `dataFiles`. It has no score. Use it when you are writing SecLang directly. Application routes should use Protection.
