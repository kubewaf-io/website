---
title: Score API
description: POST /v1/score request and response.
---

# Score API

`POST /v1/score` scores a WAFPolicy without creating it. It does not write `status.score` and it does not update `kubewaf_wafpolicy_score`.

The chart leaves it off. Set `score.enabled=true`. The Service is `<release>-score` on port 8090, and it is HTTPS with a certificate the chart issues. The CA is in Secret `<release>-score-certs` (`ca.crt`). The endpoint limits how often a caller can ask for a score.

Send `Authorization: Bearer <token>`. The token's subject must be able to `get` `wafpolicies.waf.kubewaf.io` in the object's namespace. A missing token is HTTP 401. A token that is not allowed is HTTP 403. Both return `{"findings":[],"error":"denied"}` and no `value`.

`Content-Type: application/json`. The body is a WAFPolicy, `{"object": <WAFPolicy>}`, `{"request.object": <WAFPolicy>}`, or an AdmissionReview whose `request.object` is a WAFPolicy. `metadata.namespace` is required. The WAFPolicy does not have to exist.

For a release named `kubewaf` in `kubewaf-system`, the chart stores the CA in Secret `kubewaf-score-certs`, key `ca.crt`. The certificate is for `kubewaf-score.kubewaf-system.svc`, `kubewaf-score.kubewaf-system.svc.cluster.local`, and `localhost`. The caller needs a Role that can `get` `wafpolicies` in the object's namespace.

```bash
kubectl get secret kubewaf-score-certs -n kubewaf-system \
  -o jsonpath='{.data.ca\.crt}' | base64 -d > ca.crt
kubectl -n kubewaf-system port-forward svc/kubewaf-score 8090:8090
curl -sS --cacert ca.crt -X POST https://localhost:8090/v1/score \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"apiVersion":"waf.kubewaf.io/v1alpha1","kind":"WAFPolicy","metadata":{"name":"edge","namespace":"default"},"spec":{"targetRefs":[{"group":"gateway.networking.k8s.io","kind":"HTTPRoute","name":"backend"}]}}'
```

A WAFPolicy with only the defaults is HTTP 200:

```json
{"value":47,"grade":"D","findings":[{"points":20,"reason":"paranoia 1"},{"points":15,"reason":"Blocking"},{"points":4,"reason":"RequestOnly inspection"},{"points":8,"reason":"request body access"}]}
```

`value` is 0–100. Grades are in [Score](/docs/operate/score). `findings` is always an array.

A reference that cannot be resolved is also HTTP 200, including a namespace the target's `allowedNamespaces` does not permit. `value` and `grade` are omitted and `error` is set. A body that is not JSON is HTTP 400. Any method other than POST is 405.

Kyverno Enforce has to call this endpoint. A policy that only reads `status.score` does not see the object being submitted. The sample is on [Minimum score](/docs/operate/minimum-score).
