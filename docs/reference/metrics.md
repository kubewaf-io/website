---
title: Metrics
description: Operator series on port 8080, and Composer series on Envoy stats.
---

# Metrics

## Operator

Scrape Service `<release>-metrics` port 8080. The NetworkPolicy allows that port only from `metrics.clientNamespace`.

| Name | Type | Labels | Meaning |
| --- | --- | --- | --- |
| `kubewaf_wafpolicy_score` | gauge | `namespace`, `wafpolicy` | Static quality score, 0–100. Set when status is written. Removed on delete. Not updated by `POST /v1/score`. |
| `kubewaf_crowdseccollection_ready` | gauge | `namespace`, `crowdseccollection` | 1 when the CrowdSecCollection is Ready, otherwise 0. Removed when the object is gone. |

The same scrape includes the controller-runtime series (`controller_runtime_reconcile_total` and the workqueue and client metrics).

## Composer

Composer exports these on Envoy stats. kubeWAF sets `metrics.authority_label` to `route_name`.

| Name | Type | Labels | Meaning |
| --- | --- | --- | --- |
| `waf_tx_total` | counter | | Transactions the WAF processed. |
| `waf_tx_blocked` | counter | `authority`, `phase`, `rule_id` | Transactions the WAF blocked. With CRS anomaly scoring, `rule_id` is the blocking rule. |
| `waf_tx_duration` | histogram | | WAF processing time, in microseconds. |
| `waf_rule_matched` | counter | `phase`, `rule_id`, `authority` | Present when `spec.metrics.ruleMatches` is true. Counted once per matched rule, blocked or not. |
