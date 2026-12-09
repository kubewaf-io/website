---
title: Roll out blocking
description: Run DetectionOnly, read the logs, then switch the same Protection to Blocking.
---

# Roll out blocking

`DetectionOnly` evaluates the same rules and does not deny. The phase-5 log uses `event: kubewaf.detect`. The score for DetectionOnly is +3 instead of +15 for Blocking, so a posture that was 47 becomes 35, grade F. A minimum-score policy set at 60 will reject that object. Turn the floor down, or exempt the namespace, while you are watching.

Start from the [getting started](/docs/getting-started) Protection and change one field:

```yaml
spec:
  mode: DetectionOnly
```

```bash
kubectl apply -f protection.yaml
kubectl wait --for=condition=Ready protection/crs -n default --timeout 180s
```

Send the same SQL injection. The status is 200, not 403. The Envoy log shows rule `949110` as `Warning. Inbound Anomaly Score Exceeded` and does not deny. Composer 0.13.0 does not print a `kubewaf.detect` JSON line. A normal GET stays 200 and does not log that warning.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -H 'Host: www.example.com' \
  "http://${NODE_IP}:${PORT}/?id=1%27%20OR%20%271%27%3D%271"
```

Read the log as in [Observability](/docs/platform/observability). Fix false positives with an [Exclusion](/docs/apps/status) while the mode is still DetectionOnly. The exclusion changes the score immediately. It does not require a proxy restart.

Switch back when the detect lines are the attacks you want to stop:

```yaml
spec:
  mode: Blocking
```

The SQL injection returns 403 again, and the log event is `kubewaf.block`.

Do not run two Protections, one in each mode, on the same route. The second is `DualAttachment` and the extension policy is removed.
