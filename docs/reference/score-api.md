---
title: Score API
description: POST /v1/score request, response, and error field.
---

# Score API

`POST /v1/score` scores a Protection without creating it. The operator resolves `ruleSetRefs`, CRS precedence, exclusions, custom rules, and ReferenceGrants with the same client the controller uses. It does not write `status.score` and it does not update `kubewaf_protection_score`.

The chart turns this on by default. The Service is `<release>-score` on port 8090. Outside the chart, the process binds only when `--score-bind-address` is set.

The listener is plain HTTP. A NetworkPolicy allows that port from `score.clientNamespace` (default `kyverno`). See [Minimum score](/docs/security/minimum-score).

## Request

`Content-Type: application/json`. The body is any of:

- a Protection
- `{"object": <Protection>}`
- `{"request.object": <Protection>}`
- an AdmissionReview whose `request.object` is a Protection

`metadata.namespace` is required. The Protection does not have to exist.

```bash
kubectl port-forward -n kubewaf-system svc/kubewaf-score 8090:8090
```

```bash
curl -sS -X POST http://127.0.0.1:8090/v1/score \
  -H 'Content-Type: application/json' \
  -d '{"apiVersion":"waf.kubewaf.io/v1alpha1","kind":"Protection","metadata":{"name":"edge","namespace":"default"},"spec":{"targetRefs":[{"group":"gateway.networking.k8s.io","kind":"HTTPRoute","name":"backend"}]}}'
```

A Protection with only the defaults scores 47, grade D.

## Response

HTTP 200 for the default Protection above:

```json
{"value":47,"grade":"D","findings":[{"points":20,"reason":"paranoia 1"},{"points":15,"reason":"Blocking"},{"points":4,"reason":"RequestOnly inspection"},{"points":8,"reason":"request body access"}]}
```

`value` is 0–100. Grades are in [Score](/docs/concepts/score). `findings` is always an array. An empty findings array is not what a default Protection returns. The posture lines are findings too.

A reference that cannot be resolved is also HTTP 200. `value` and `grade` are omitted and `error` is set. That includes a missing RuleSet and a cross-namespace name without a ReferenceGrant. It is not an HTTP 500.

`status.score` does not follow that rule. After the ReferenceGrant for a baseline was deleted, `POST /v1/score` returned `{"findings":[],"error":"Protection default/app is not permitted to reference RuleSet waf-system/baseline"}` while `status.score` was still `47` / `D`, computed as if the RuleSet were absent. Do not alert on status alone when `RulesResolved` is `RefNotPermitted`.

A body that is not JSON, or not a Protection, is HTTP 400. Any method other than POST is 405. Any other path is 404.

## Kyverno

Enforce must call this endpoint. A policy that reads `status.score` only sees the last reconcile. The samples are [kyverno-enforce.yaml](https://github.com/kubewaf-io/kubewaf/blob/131bdff4459383a189f92e0378fee862f8bcd50f/config/samples/kyverno/enforce-score.yaml) and the audit file next to it. They are copied in this site under `examples/security/`.
