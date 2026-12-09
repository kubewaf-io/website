---
title: High availability
description: Replicas, leader election, and what runs on every pod.
---

# High availability

The chart runs one replica. Leader election is on.

```yaml
replicaCount: 2
leaderElection:
  enabled: true
```

One pod holds the leader lease and reconciles. The others stay up for failover. The lease is the controller-runtime default for this process.

These listen on every pod, including pods that are not the leader:

- `/healthz` and `/readyz` on 8081
- Prometheus metrics on 8080
- the admission webhook on 9443, when webhooks are enabled
- `POST /v1/score` on 8090, when `score.enabled` is true

A score request can land on any replica. The handler reads the API and does not write status, so it does not need the lease.

Set requests and limits before you raise the replica count. The chart leaves `resources` empty. The pod security context is already restricted. See [Helm values](/docs/reference/helm).

The operator does not replicate Envoy. Proxy availability is the Envoy Gateway deployment, which the platform owns. kubeWAF will not change that deployment's replica count.
