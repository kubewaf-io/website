---
title: Score API
description: POST /v1/score request and response.
---

# Score API

`POST /v1/score` scores a Protection without creating it. It does not write `status.score` and it does not update `kubewaf_protection_score`.

The chart leaves it off. Set `score.enabled=true`. The Service is `<release>-score` on port 8090. The listener is plain HTTP.

Send `Authorization: Bearer <token>`. The token's subject must be able to `get` `protections.waf.kubewaf.io` in the object's namespace. A missing token is HTTP 401. A token that is not allowed is HTTP 403. Both return `{"findings":[],"error":"denied"}` and no `value`.

`Content-Type: application/json`. The body is a Protection, `{"object": <Protection>}`, `{"request.object": <Protection>}`, or an AdmissionReview whose `request.object` is a Protection. `metadata.namespace` is required. The Protection does not have to exist.

```bash
curl -sS -X POST http://127.0.0.1:8090/v1/score \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"apiVersion":"waf.kubewaf.io/v1alpha1","kind":"Protection","metadata":{"name":"edge","namespace":"default"},"spec":{"targetRefs":[{"group":"gateway.networking.k8s.io","kind":"HTTPRoute","name":"backend"}]}}'
```

A Protection with only the defaults is HTTP 200:

```json
{"value":47,"grade":"D","findings":[{"points":20,"reason":"paranoia 1"},{"points":15,"reason":"Blocking"},{"points":4,"reason":"RequestOnly inspection"},{"points":8,"reason":"request body access"}]}
```

`value` is 0–100. Grades are in [Score](/docs/concepts/score). `findings` is always an array.

A reference that cannot be resolved is also HTTP 200. `value` and `grade` are omitted and `error` is set. A body that is not JSON is HTTP 400. Any method other than POST is 405.

Kyverno Enforce has to call this endpoint. A policy that only reads `status.score` does not see the object being submitted. The sample is on [Minimum score](/docs/security/minimum-score).
