---
title: Observability
description: The score gauge and the block log line.
---

# Observability

## Metrics

Scrape Service `<release>-metrics` port 8080. The kubeWAF series is `kubewaf_protection_score`, labeled `namespace` and `protection`. It follows `status.score` and is removed when the Protection is deleted. The same port serves controller-runtime metrics. Names are in [Metrics](/docs/reference/metrics).

The chart's NetworkPolicy leaves port 8080 closed until you set `metrics.clientNamespace`.

## Block log

Phase-5 rule `980100` logs one JSON object, schema `v2`, when the inbound anomaly score reaches the threshold. `logging.matchedValues` defaults to false. Turn it on only if `matches` should include the matched bytes. Those bytes are request data.

| Field | Meaning |
| --- | --- |
| `schema` | `v2` |
| `event` | `kubewaf.block` or `kubewaf.detect` |
| `action` | `deny` or `detect` |
| `policy` | `namespace/name` |
| `policy_kind` | `Protection` or `SecPolicy` |
| `score` | Blocking inbound anomaly score |
| `threshold` | Inbound anomaly threshold |
| `scores` | `pl1` to `pl4` |
| `families` | `sqli`, `xss`, `rfi`, `lfi`, `rce`, `php`, `protocol`, `session` |
| `matches` | URL-encoded id, severity, and variable list |
| `matches_truncated` | `1` when the list was cut |

```bash
kubectl logs -n envoy-gateway-system \
  -l gateway.envoyproxy.io/owning-gateway-name=eg \
  -c envoy --tail=50
```

Composer 0.13.0 often prints Coraza rule lines instead of that JSON. A SQL injection shows rule `942100`. Rule `949110` fires when the score reaches the threshold. A deny is access-log `response_code_details=waf_request_body_blocked`. Do not alert on `event` until you have seen the JSON line in your proxy.

`logging.level: Debug` sets `SecDebugLogLevel 4` and brings CRS collection-miss warnings back. It does not change what Composer prints.
