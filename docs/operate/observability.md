---
title: Observability
description: The score gauge and the block log line.
---

# Observability

## Metrics

Scrape Service `<release>-metrics` port 8080. The kubeWAF series is `kubewaf_wafpolicy_score`, labeled `namespace` and `wafpolicy`. It follows `status.score` and is removed when the WAFPolicy is deleted. The same port serves controller-runtime metrics. Names are in [Metrics](/docs/reference/metrics).

The chart's NetworkPolicy leaves port 8080 closed until you set `metrics.clientNamespace`.

## Block log

Phase-5 rule `980100` logs one JSON object, schema `v2`, when the inbound anomaly score reaches the threshold. `logging.matchedValues` defaults to false. Turn it on only if `matches` should include the matched bytes. Those bytes are request data.

| Field | Meaning |
| --- | --- |
| `schema` | `v2` |
| `event` | `kubewaf.block` or `kubewaf.detect` |
| `action` | `deny` or `detect` |
| `policy` | `namespace/p-<name>`, for example `immich/p-immich` |
| `policy_kind` | `WAFPolicy` |
| `host`, `method`, `path` | URL-encoded client fields |
| `score` | Blocking inbound anomaly score |
| `threshold` | Inbound anomaly threshold |
| `scores` | `pl1` to `pl4` |
| `families` | `sqli`, `xss`, `rfi`, `lfi`, `rce`, `php`, `protocol`, `session` |
| `matches` | URL-encoded id, severity, and variable list |
| `matches_truncated` | `1` when the list was cut |

```json
{"schema":"v2","event":"kubewaf.block","action":"deny","policy":"shop/p-checkout","policy_kind":"WAFPolicy","route":"shop/HTTPRoute/checkout","host":"www.example.com","method":"GET","path":"%2F","client_ip":"10.0.0.8","score":"5","threshold":"5","paranoia":"1","request_id":"8f2c","scores":{"pl1":"5","pl2":"0","pl3":"0","pl4":"0"},"families":{"sqli":"5","xss":"0","rfi":"0","lfi":"0","rce":"0","php":"0","protocol":"0","session":"0"},"matches":".942100%2F2%3AARGS%3Aid~","matches_truncated":"0"}
```

```bash
kubectl logs -n envoy-gateway-system \
  -l gateway.envoyproxy.io/owning-gateway-name=eg \
  -c envoy --tail=50
```

Composer 0.13.0 often prints Coraza rule lines instead of that JSON. A SQL injection shows rule `942100`. Rule `949110` fires when the score reaches the threshold. A deny is access-log `response_code_details=waf_request_body_blocked`. Do not alert on `event` until you have seen the JSON line in your proxy.

`logging.level: Debug` sets `SecDebugLogLevel 4` and brings CRS collection-miss warnings back. It does not change what Composer prints.
