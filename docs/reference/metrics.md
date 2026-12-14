---
title: Metrics
description: Prometheus series on port 8080.
---

# Metrics

Scrape Service `<release>-metrics` port 8080. The NetworkPolicy allows that port only from `metrics.clientNamespace`.

| Name | Type | Labels | Meaning |
| --- | --- | --- | --- |
| `kubewaf_wafpolicy_score` | gauge | `namespace`, `wafpolicy` | Static quality score, 0–100. Set when status is written. Removed on delete. Not updated by `POST /v1/score`. |
| `kubewaf_crowdseccollection_ready` | gauge | `namespace`, `crowdseccollection` | 1 when the CrowdSecCollection is Ready, otherwise 0. Removed when the object is gone. |

There is no counter of blocked requests. The same scrape includes the controller-runtime series (`controller_runtime_reconcile_total` and the workqueue and client metrics).
