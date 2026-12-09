---
title: Observability
description: Metrics, the block log line, and what Debug logging turns on.
---

# Observability

## Metrics

The process serves Prometheus metrics on port 8080. The Service is `<release>-metrics` in the operator namespace.

The kubeWAF series is a gauge:

```text
topk(20, kubewaf_protection_score)
```

Labels are `namespace` and `protection`. The reconciler sets it when it writes `status.score` and deletes it when the Protection is deleted. `POST /v1/score` does not change it.

The same port serves the controller-runtime registry: reconcile totals, workqueue depth, and REST client requests. Scrape the Service and drop the series you do not alert on. Names observed from this build are listed in [Metrics](/docs/reference/metrics).

There is no per-rule match counter. The score is the static posture, not a block rate.

## Block log

The compiled bundle includes phase-5 rule id `980100`. Its `msg` is one JSON object, schema `v2`. `score` is `TX:blocking_inbound_anomaly_score`, with `TX:inbound_anomaly_score` as a fallback. The object also has `scores.pl1` through `pl4`, attack `families`, a url-encoded `matches` list, and `matches_truncated`. `logging.matchedValues: true` puts the matched bytes in that list. Leave it false. The value is request data.

Read the Envoy container, not the operator:

```bash
kubectl logs -n envoy-gateway-system \
  -l gateway.envoyproxy.io/owning-gateway-name=eg \
  -c envoy --tail=50
```

Composer 0.13.0 did not print that JSON line. This was checked on commit `131bdff44593` for a blocking SQL injection and a script tag, and again in DetectionOnly. The operator emits the rule. This module version does not surface its `msg`. What the log did contain:

- One slog line per matched CRS rule, at error, with a stack trace. A SQL injection query matched id `942100` (`SQL Injection Attack Detected via libinjection`, `OWASP_CRS/4.25.0`).
- Rule `949110` when the inbound score reached 5. In Blocking the text is `Access denied (phase 2)`. In DetectionOnly it is `Warning. Inbound Anomaly Score Exceeded` and the client still receives 200.
- The Envoy access log. A deny is `response_code:403` and `response_code_details:waf_request_body_blocked`, including a GET with no body. Phase 2 runs when the headers end the stream.

The JSON fields below are the `msg` of rule 980100. Do not alert on `event` until you have seen the line in your Composer version.

| Field | Meaning |
| --- | --- |
| `schema` | `v2` |
| `event` | `kubewaf.block` or `kubewaf.detect` |
| `action` | `deny` or `detect` |
| `policy` | `namespace/name` of the Protection or SecPolicy |
| `policy_kind` | `Protection` or `SecPolicy` |
| `route` | targets, comma-separated |
| `host` | Host header |
| `method` | HTTP method |
| `path` | URL path |
| `client_ip` | `REMOTE_ADDR` as Coraza saw it |
| `score` | blocking inbound anomaly score |
| `threshold` | inbound anomaly threshold |
| `paranoia` | blocking paranoia level |
| `request_id` | `x-request-id` |
| `scores` | `pl1` to `pl4` inbound counters |
| `families` | `sqli`, `xss`, `rfi`, `lfi`, `rce`, `php`, `protocol`, `session` |
| `matches` | url-encoded id, severity, and variable list |
| `matches_truncated` | `1` when the match list was cut |

Composer 0.13.0 does not fill a `rules` array on that line. The id, message, and matched variable of each hit are not in the JSON this module version prints. The operator's own formatter is not called. Use `request_id` to join the line to the Envoy access log, and use the anomaly score plus a temporary `logging.level: Debug` when you need the Coraza rule trace.

`logging.level: Normal` sets `SecDebugLogLevel 0`. `Debug` sets 4, and CRS collection-miss warnings come back. It does not change Composer's process logger.

## Audit

Kyverno Audit on `status.score.value` reports Protections that drift after admission. It does not deny the request. See [Minimum score](/docs/security/minimum-score).
