---
title: SecAction
description: Field reference for seclang.kubewaf.io/v1alpha1 SecAction.
outline: deep
---

# SecAction

`seclang.kubewaf.io/v1alpha1`, plural `secactions`, scope namespaced, short name `sa`. Categories: waf, security.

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
| ID | integer | `.spec.metadata.id` |
| Phase | integer | `.spec.metadata.phase` |
| Age | date | `.metadata.creationTimestamp` |

## Object validation

- chain is not valid on SecAction

## Fields

### `spec`

SecActionSpec is one unconditional SecAction.

**Type:** object **required**

#### `spec.actions`

Actions is the SecLang action list minus metadata (those are Metadata) and minus chain (the chain structure emits that).

**Type:** object **optional** **Constraints:** validation: chain is emitted from the chain list, not from a flow action; validation: action value does not match the action type

##### `spec.actions.data`

**Type:** array of object **optional** **Constraints:** max items `8`

###### `spec.actions.data[].type`

**Type:** enum **required** **Constraints:** enum `status`, `xmlns`

###### `spec.actions.data[].value`

**Type:** string **optional** **Constraints:** max length `512`

##### `spec.actions.disruptive`

**Type:** object **optional** **Constraints:** validation: disruptive action value does not match the action type

###### `spec.actions.disruptive.type`

**Type:** enum **required** **Constraints:** enum `allow`, `block`, `deny`, `drop`, `pass`, `pause`, `proxy`, `redirect`

###### `spec.actions.disruptive.value`

Value is the argument: allow:phase, allow:request, pause:&lt;ms&gt;, proxy:&lt;url&gt;, redirect:&lt;url&gt;. Empty for deny, drop, block, pass.

**Type:** string **optional** **Constraints:** max length `2048`

##### `spec.actions.flow`

**Type:** array of object **optional** **Constraints:** max items `8`

###### `spec.actions.flow[].type`

chain is rejected. skip and skipAfter are the accepted types.

**Type:** enum **required** **Constraints:** enum `skip`, `skipAfter`, `chain`

###### `spec.actions.flow[].value`

**Type:** string **required** **Constraints:** max length `64`

##### `spec.actions.nonDisruptive`

**Type:** array of object **optional** **Constraints:** max items `32`

###### `spec.actions.nonDisruptive[].type`

**Type:** string **required**

<details>
<summary>29 allowed values</summary>

`append`, `prepend`, `auditlog`, `capture`, `ctl`, `deprecatevar`, `exec`, `expirevar`, `initcol`, `log`, `logdata`, `multiMatch`, `noauditlog`, `nolog`, `sanitiseArg`, `sanitizeArg`, `sanitiseMatched`, `sanitizeMatched`, `sanitiseMatchedBytes`, `sanitizeMatchedBytes`, `sanitiseRequestHeader`, `sanitizeRequestHeader`, `sanitiseResponseHeader`, `sanitizeResponseHeader`, `setenv`, `setrsc`, `setsid`, `setuid`, `setvar`

</details>

###### `spec.actions.nonDisruptive[].value`

**Type:** string **optional** **Constraints:** max length `2048`

#### `spec.markerAfter`

**Type:** string **optional** **Constraints:** max length `64`; pattern `^[A-Za-z_][A-Za-z0-9_-]*$`

#### `spec.metadata`

Metadata maps onto SecLang metadata actions. id and phase are emitted first. The rest follow in the canonical order.

**Type:** object **required**

##### `spec.metadata.accuracy`

**Type:** string **optional**

##### `spec.metadata.id`

**Type:** integer **required** **Constraints:** minimum `1`; maximum `2147483647`

##### `spec.metadata.maturity`

**Type:** string **optional**

##### `spec.metadata.message`

**Type:** string **optional** **Constraints:** max length `2048`

##### `spec.metadata.phase`

Phase is 1 request headers, 2 request body, 3 response headers, 4 response body, 5 logging.

**Type:** integer **required** **Constraints:** minimum `1`; maximum `5`

##### `spec.metadata.revision`

**Type:** string **optional**

##### `spec.metadata.severity`

**Type:** string **optional** **Constraints:** pattern `^([0-7]|EMERGENCY|ALERT|CRITICAL|ERROR|WARNING|NOTICE|INFO|DEBUG)$`

##### `spec.metadata.tags`

**Type:** array of string **optional** **Constraints:** max items `32`

##### `spec.metadata.version`

**Type:** string **optional**

#### `spec.order`

**Type:** integer **optional** **Constraints:** default `100`; format `int32`

#### `spec.placement`

Placement selects which file a SecPolicy writes the object into. BeforeCRS is included first. AfterCRS is included second. CRS itself is an Include object, not a boolean on the policy.

**Type:** enum **optional** **Constraints:** default `AfterCRS`; enum `BeforeCRS`, `AfterCRS`

#### `spec.transformations`

**Type:** array of string **optional**

### `status`

SecLangStatus is the compiled text of one object.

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

#### `status.secLang`

SecLang is the rendered directive text, including a trailing SecMarker line.

**Type:** string **optional**
