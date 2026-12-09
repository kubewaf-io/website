---
title: Minimum score
description: Reject a weak Protection at admission with POST /v1/score and Kyverno.
---

# Minimum score

The controller writes `status.score` after admission. A policy that only reads status cannot see the object being submitted. Kyverno Enforce calls `POST /v1/score` with the admission object.

The chart listens on `<release>-score.<namespace>.svc:8090`. For a release named `kubewaf` in `kubewaf-system` the URL is `http://kubewaf-score.kubewaf-system.svc:8090/v1/score`. The listener is plain HTTP. The chart does not terminate TLS on that port.

The NetworkPolicy allows port 8090 from the namespace whose `kubernetes.io/metadata.name` equals `score.clientNamespace` (default `kyverno`). Health, metrics, and the webhook stay open because a policy that selected the pod would otherwise deny them. Kind's default CNI does not enforce NetworkPolicy. A cluster that does will block a caller outside that namespace.

The sample denies CREATE, and UPDATE when `spec` changes, if `error` is set or `value` is below 60. DELETE and status updates are skipped.

<<< @/examples/security/kyverno-enforce.yaml

Replace the host if the release name or namespace is different. Install Kyverno yourself. Nothing in the kubeWAF chart installs it.

A default Protection scores 47, so this policy rejects it. Adding a baseline RuleSet is +15, which clears 60 if the rest of the posture stays at the defaults (47 + 15 = 62). DetectionOnly without a baseline is 20 + 3 + 4 + 8 = 35, and is rejected.

Audit reads the stored status and catches drift, for example a shared RuleSet that changed after admission. It does not deny.

<<< @/examples/security/kyverno-audit.yaml

The score response and the error field are specified in the [Score API](/docs/reference/score-api).
