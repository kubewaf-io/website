---
title: Metrics
description: Prometheus metrics on port 8080.
---

# Metrics

Scrape Service `<release>-metrics` port 8080. With the default release name that is `kubewaf-metrics.kubewaf-system.svc:8080`.

## kubeWAF

| Name | Type | Labels | Meaning |
| --- | --- | --- | --- |
| `kubewaf_protection_score` | gauge | `namespace`, `protection` | Static posture, 0–100. Set by the reconciler. Removed on delete. Not updated by `POST /v1/score`. |

There is no counter of blocked requests and no per-rule metric.

## Process and controller

A scrape of this build also exposed these controller-runtime and process series (controller-runtime v0.25.3):

- `controller_runtime_reconcile_total`
- `controller_runtime_reconcile_errors_total`
- `controller_runtime_reconcile_time_seconds`
- `controller_runtime_reconcile_timeouts_total`
- `controller_runtime_terminal_reconcile_errors_total`
- `controller_runtime_reconcile_panics_total`
- `controller_runtime_active_workers`
- `controller_runtime_max_concurrent_reconciles`
- `controller_runtime_webhook_requests_total`
- `controller_runtime_webhook_requests_in_flight`
- `controller_runtime_webhook_latency_seconds`
- `controller_runtime_webhook_panics_total`
- `controller_runtime_conversion_webhook_panics_total`
- `certwatcher_read_certificate_total`
- `certwatcher_read_certificate_errors_total`
- `leader_election_master_status`
- `workqueue_depth`
- `workqueue_adds_total`
- `workqueue_queue_duration_seconds`
- `workqueue_work_duration_seconds`
- `workqueue_unfinished_work_seconds`
- `workqueue_longest_running_processor_seconds`
- `workqueue_retries_total`
- `rest_client_requests_total`

The usual `go_*` and `process_*` series are on the same port. There is no `rest_client_request_duration_seconds` in this build. The block log is not a metric. See [Observability](/docs/platform/observability).
