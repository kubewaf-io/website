---
title: Metrics
description: Prometheus series on port 8080.
---

# Metrics

Scrape Service `<release>-metrics` port 8080. The NetworkPolicy allows that port only from `metrics.clientNamespace`.

| Name | Type | Labels | Meaning |
| --- | --- | --- | --- |
| `kubewaf_protection_score` | gauge | `namespace`, `protection` | Static posture, 0–100. Set when status is written. Removed on delete. Not updated by `POST /v1/score`. |

There is no counter of blocked requests. The same scrape includes the controller-runtime series (`controller_runtime_reconcile_total` and the workqueue and client metrics).
