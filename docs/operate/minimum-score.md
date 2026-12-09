---
title: Minimum score
description: Reject a weak WAFPolicy at admission.
---

# Minimum score

`status.score` is written after admission. To reject a weak object as it is created, call [POST /v1/score](/docs/reference/score-api).

The listener is off until you set `score.enabled=true`. It is HTTPS on port 8090. For a release named `kubewaf` in `kubewaf-system` the URL is `https://kubewaf-score.kubewaf-system.svc:8090/v1/score`. Set `caBundle` to the CA in Secret `kubewaf-score-certs`. The caller sends `Authorization: Bearer` for a subject that can `get` `wafpolicies.waf.kubewaf.io` in the object's namespace. The NetworkPolicy allows that port from `score.clientNamespace` (default `kyverno`). These samples were tested with Kyverno 1.19. Kyverno 1.20 refuses `kyverno.io/v1` ClusterPolicy.

<<< @/examples/security/kyverno-enforce.yaml

Set `scoreToken` in that policy to the bearer token. A default WAFPolicy scores 47, so a floor of 60 rejects it. A baseline RuleSet is +15 and clears 60 if the rest stays at the defaults (47 + 15 = 62).

Audit reads the stored `status.score.value` and reports drift. It does not deny. Kyverno's reports and background controllers need `get`, `list`, and `watch` on `wafpolicies.waf.kubewaf.io`:

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: kyverno-read-wafpolicies
rules:
  - apiGroups: ["waf.kubewaf.io"]
    resources: ["wafpolicies"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: kyverno-read-wafpolicies
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: kyverno-read-wafpolicies
subjects:
  - kind: ServiceAccount
    name: kyverno-reports-controller
    namespace: kyverno
  - kind: ServiceAccount
    name: kyverno-background-controller
    namespace: kyverno
```

<<< @/examples/security/kyverno-audit.yaml
