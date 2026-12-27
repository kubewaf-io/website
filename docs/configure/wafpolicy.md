---
title: WAFPolicy
description: Attach CRS to one Gateway or one HTTPRoute.
---

# WAFPolicy

A WAFPolicy attaches to a Gateway or HTTPRoute through `targetRefs`. The route and the policy share a namespace. The route's parent Gateway already loads Composer. Install that proxy on [Envoy Gateway](/docs/install/envoy-gateway).

A route policy replaces the gateway policy for that route.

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
  ruleSetRefs:
    - group: waf.kubewaf.io
      kind: RuleSet
      name: baseline
```

```bash
kubectl apply -f wafpolicy.yaml
kubectl wait --for=condition=Ready wafp/checkout -n shop --timeout 180s
kubectl get wafp checkout -n shop
```

`mode` is `Blocking` (default) or `DetectionOnly`. `inspection` is `RequestOnly` (default) or `Full`. `moduleName` defaults to `composer` and must match the EnvoyProxy.

`logging.audit` and `metrics` need Composer `0.18.0` or newer. Leave them unset on Composer 0.13 or 0.16.

`logging.audit.engine` is `Off` (default), `RelevantOnly`, or `On`. Unset or `Off` emits no `SecAudit*` directives. `RelevantOnly` or `On` writes `waf-audit` lines on the Envoy log. `RelevantOnly` keeps `@coraza.conf`'s `SecAuditLogRelevantStatus` (`400-419` and `500-519`). `logging.audit.parts` is optional `SecAuditLogParts` and may use only `A`, `H`, `K`, and `Z`. Header, body, and uploaded-file parts are rejected. Unset leaves `@coraza.conf`'s `SecAuditLogParts`. A SecRule, SecAction, Include, or Exclusion cannot set `SecAudit*`.

```yaml
spec:
  logging:
    audit:
      engine: RelevantOnly
      parts: AHKZ
  metrics:
    ruleMatches: true
    matchedRulesMetadata: true
```

`metrics.ruleMatches` and `metrics.matchedRulesMetadata` default to `false`. `ruleMatches` turns on the `waf_rule_matched` counter. `matchedRulesMetadata` fills `io.builtonenvoy.waf` `matched_rules`. See [Observability](/docs/operate/observability).

`requestBodyAccess` defaults to true. `responseBodyAccess` defaults to false. `requestBodyAccessExceptions` turns request body access off for matching paths and methods while the rest of the policy still inspects bodies, so a large upload can stay on the same HTTPRoute and WAFPolicy.

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: WAFPolicy
metadata:
  name: uploads
  namespace: shop
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: uploads
  requestBodyAccessExceptions:
    - reason: Large file uploads exceed the proxy body buffer
      match:
        paths:
          - exact: /api/uploads
        methods: [POST]
```

The list holds at most 16 entries. Each entry needs `reason` (1–512 characters) and `match`. A path sets exactly one of `exact`, `prefix`, or `regex`. At least one path or method is required. The match is the same shape as an [Exclusion](/docs/configure/exclusions).

While `requestBodyAccess` is true, each entry becomes a phase-1 rule with `ctl:requestBodyAccess=off` before CRS. Other requests still inspect the body. When `requestBodyAccess` is false, body access is already off and the list does nothing. A SecRule or SecAction cannot set `ctl:requestBodyAccess=Off` or `ctl:requestBodyLimit`. Each exception lowers the [quality score](/docs/operate/score).

Every policy includes the embedded OWASP CRS. With no CRS object, paranoia is 1. That object scores 47, grade D. To change paranoia, `ruleSetRefs` names a RuleSet and that RuleSet names a CRS object. The chain is on [CRS](/docs/configure/crs).

`ruleSetRefs` selects RuleSets by name or label, up to 16. A name in another namespace is used when that RuleSet's `allowedNamespaces` permits this namespace. `kubectl apply` stores the WAFPolicy either way. When the RuleSet does not permit this namespace, `RulesResolved` is False with reason `RefNotPermitted` and the EnvoyExtensionPolicy is removed. The route then has no WAF at all, including rules that did not come from that RuleSet. Sharing a RuleSet is on [RuleSets](/docs/configure/rulesets).

`Ready` is True only when rules resolved, the target is accepted, the engine is ready, and the policy is programmed. It stays False when the route does not exist, or when the Gateway has no Composer EnvoyProxy (`ModuleMissing`). Reasons are in [Conditions](/docs/reference/conditions). Fields are in the [WAFPolicy reference](/docs/reference/generated/wafpolicy). See [Troubleshooting](/docs/operate/troubleshooting).
