---
title: Exclusion
description: Field reference for seclang.kubewaf.io/v1alpha1 Exclusion.
outline: deep
---

# Exclusion

`seclang.kubewaf.io/v1alpha1`, plural `exclusions`, scope namespaced, short name `excl`. Categories: waf, security.

Generated from the CRD OpenAPI schema. Do not edit this page by hand.

```text
commit: 131bdff4459383a189f92e0378fee862f8bcd50f
repo: github.com/kubewaf-io/kubewaf
pr: 191
```

Regenerate with `make reference`.

## Printer columns

| Column | Type | JSON path |
| --- | --- | --- |
| Ready | string | `.status.conditions[?(@.type=="Ready")].status` |
| Expires | date | `.spec.expiresAt` |
| Age | date | `.metadata.creationTimestamp` |

## Object validation

- rules sets ids or tags, not both
- each path sets exactly one of exact, prefix, or regex

## Fields

### `spec`

ExclusionSpec is one exclusion.

**Type:** object **required**

#### `spec.expiresAt`

ExpiresAt drops the exclusion from the bundle after this time.

**Type:** string **optional** **Constraints:** format `date-time`

#### `spec.match`

Match limits the exclusion to paths and methods. Empty means every request.

**Type:** object **optional**

##### `spec.match.methods`

**Type:** array of string **optional** **Constraints:** max items `9`

Each item: enum `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`, `TRACE`, `CONNECT`.

##### `spec.match.paths`

**Type:** array of object **optional** **Constraints:** max items `16`

###### `spec.match.paths[].exact`

**Type:** string **optional** **Constraints:** max length `512`

###### `spec.match.paths[].prefix`

**Type:** string **optional** **Constraints:** max length `512`

###### `spec.match.paths[].regex`

**Type:** string **optional** **Constraints:** max length `512`

#### `spec.reason`

Reason is why this exclusion exists.

**Type:** string **required** **Constraints:** min length `1`; max length `512`

#### `spec.rules`

Rules selects CRS rules by id or by tag.

**Type:** object **required**

##### `spec.rules.ids`

**Type:** array of integer **optional** **Constraints:** max items `64`

Each item: format `int32`.

##### `spec.rules.tags`

**Type:** array of string **optional** **Constraints:** max items `64`

#### `spec.targets`

Targets are collection:key variables to drop, for example ARGS:c. Empty removes the whole rule. A bare collection such as ARGS is rejected.

**Type:** array of string **optional** **Constraints:** max items `32`

### `status`

ExclusionStatus reports whether the exclusion is compiled or expired.

**Type:** object **optional**

#### `status.conditions`

**Type:** array of object **optional**

##### `status.conditions[].lastTransitionTime`

lastTransitionTime is the last time the condition transitioned from one status to another. This should be when the underlying condition changed.  If that is not known, then using the time when the API field changed is acceptable.

**Type:** string **required** **Constraints:** format `date-time`

##### `status.conditions[].message`

message is a human readable message indicating details about the transition. This may be an empty string.

**Type:** string **required** **Constraints:** max length `32768`

##### `status.conditions[].observedGeneration`

observedGeneration represents the .metadata.generation that the condition was set based upon. For instance, if .metadata.generation is currently 12, but the .status.conditions[x].observedGeneration is 9, the condition is out of date with respect to the current state of the instance.

**Type:** integer **optional** **Constraints:** minimum `0`; format `int64`

##### `status.conditions[].reason`

reason contains a programmatic identifier indicating the reason for the condition's last transition. Producers of specific condition types may define expected values and meanings for this field, and whether the values are considered a guaranteed API. The value should be a CamelCase string. This field may not be empty.

**Type:** string **required** **Constraints:** min length `1`; max length `1024`; pattern `^[A-Za-z]([A-Za-z0-9_,:]*[A-Za-z0-9_])?$`

##### `status.conditions[].status`

status of the condition, one of True, False, Unknown.

**Type:** enum **required** **Constraints:** enum `True`, `False`, `Unknown`

##### `status.conditions[].type`

type of condition in CamelCase or in foo.example.com/CamelCase.

**Type:** string **required** **Constraints:** max length `316`; pattern `^([a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*/)?(([A-Za-z0-9][-A-Za-z0-9_.]*)?[A-Za-z0-9])$`

#### `status.observedGeneration`

**Type:** integer **optional** **Constraints:** format `int64`

#### `status.ruleID`

RuleID is the generated phase-1 id when match is set.

**Type:** integer **optional** **Constraints:** format `int32`
