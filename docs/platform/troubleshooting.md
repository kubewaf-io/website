---
title: Troubleshooting
description: Conditions that stay False, webhook timeouts, and blocks you did not expect.
outline: [2, 3]
---

# Troubleshooting

Read the conditions before you read the proxy log.

```bash
kubectl describe protection crs -n default
```

`Ready` is False until all four of these are True.

| Condition | False means |
| --- | --- |
| `RulesResolved` | A reference is missing, not permitted, duplicated, or the CRS objects tie |
| `Accepted` | The target is owned by another Protection or SecPolicy (`DualAttachment`), or the HTTPRoute parent Gateway is not usable |
| `EngineReady` | No EnvoyProxy, or it does not register `moduleName` (`ModuleMissing`) |
| `Programmed` | The EnvoyExtensionPolicy was not accepted, or it was removed because the engine or the grant failed |

`RulesResolved` reasons include `NotFound`, `RefNotPermitted`, `ReferenceGrantUnavailable`, `DuplicateID`, `SelectorEmpty`, and `CRSConflict`. A cross-namespace RuleSet with no grant removes the extension policy. Fix the grant. Do not look for a second filter.

`MultipleParents` is also the reason when the HTTPRoute's parent Gateway is in another namespace. The parent has to be in the route's namespace, and there can be only one.

## Webhook timeouts

`failurePolicy` defaults to Fail. If the webhook cannot be reached, creates and updates of the eight kinds fail.

On kind, iptables kube-proxy without `xt_statistic` never programs ClusterIP, and the webhook dial times out. Recreate the cluster with `kubeProxyMode: nftables`, as in [Getting started](/docs/getting-started).

## The Gateway has no address

Envoy Gateway leaves listeners unprogrammed until the proxy Service has a load-balancer address. Kind does not assign one. Patch the Service status with the node IP. The command is in the getting started page. Then:

```bash
kubectl get gateway eg -n default
```

`Programmed` should be True.

## A benign request is 403

CRS paranoia 1 blocks obvious XSS, SQL injection, path traversal, and some scanners. It also blocks requests that only look like those.

Envoy Gateway's session cookie `Session-A` is base64 of a small protobuf. At paranoia 2 and above, rule 942340 matches `REQUEST_COOKIES:Session-A`. The default inbound threshold is 5, and that rule's score is enough to deny. Exclude the cookie, not the whole SQLi tag:

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: Exclusion
metadata:
  name: session-a
spec:
  reason: Envoy Gateway Session-A cookie matches CRS 942340
  rules:
    ids: [942340]
  targets:
    - REQUEST_COOKIES:Session-A
```

Select it from `customRules` or from a RuleSet. The compiler emits `SecRuleUpdateTargetById 942340 "!REQUEST_COOKIES:Session-A"`.

A thumbnail URL whose cache key starts with `on` can match XSS rule 941120 inside the HTTP/2 pseudo-header `:path`. The operator already excludes `:path`, `:authority`, `:method`, and `:scheme` from CRS. If you still see that rule, the running bundle is older than this API. Check `status.secLangHash` and the operator image tag.

Composer 0.13.0 labels some phase-2 denies `waf_request_body_blocked` even when the request has no body. Phase 2 runs at the end of the headers for a bodyless GET. The reason string is the module's, not a sign that a body was inspected.

## kind cannot load a multi-arch image

`kind load docker-image` can fail with `content digest sha256:… not found` when `docker save` writes an index that points at an architecture that is not in the tar. Pull `--platform linux/amd64`, or import only the amd64 manifest. The operator repository ships `test/e2e/v1alpha1/load_image.py` for that rewrite. Single-arch images built locally, including `composer-cp:0.13.0` and the scratch operator image, load with `kind load`.

## Known operator behavior

These are in commit `131bdff44593`. They are not papered over.

**A removed ReferenceGrant fails open.** The operator deletes the EnvoyExtensionPolicy. Rules that did not come from the revoked RuleSet go with it. A request that was 403 becomes 200. An invalid Exclusion does the opposite: `Programmed` is `ParseError` and the previous policy stays, so the request stays 403.

**Status score and `POST /v1/score` disagree when a ref cannot be resolved.** Status still shows a number, computed without that ref. The endpoint returns `error` and omits `value`. Read `RulesResolved` before you trust the grade.

**`spec.crs` is gone and the webhook still names it.** A CRS tie is rejected at path `spec.crs`. Put the setup on a `CRS` object. Upgrading the CRD silently drops an old `spec.crs`. See [Upgrades](/docs/platform/upgrades).

**`status.crsVersion` and `status.engineImage` are never set.** The CRS version in the Envoy log is `OWASP_CRS/4.25.0`.

**Protected rule 949110 is admitted and still scored.** See [Exclusions and cost](/docs/security/exclusions).

**Install Envoy Gateway first.** If the operator starts before those CRDs exist, it logs that the kinds must be installed before Start and does not begin watching them. Restart the Deployment after Envoy Gateway is up.

## Score calls return an error field

`POST /v1/score` returns HTTP 200 with `error` set when a reference cannot be resolved. That includes a missing RuleSet and a cross-namespace name without a ReferenceGrant. The body is not an HTTP 500. A body that is not JSON is HTTP 400. `metadata.namespace` is required.
