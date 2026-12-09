---
title: Include
description: Field reference for seclang.kubewaf.io/v1alpha1 Include.
outline: deep
---

# Include

`seclang.kubewaf.io/v1alpha1`, plural `includes`, scope namespaced, short name `inc`. Categories: waf, security.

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
| Placement | string | `.spec.placement` |
| Age | date | `.metadata.creationTimestamp` |

## Object validation

- set exactly one of virtualPath or configMapRef

## Fields

### `spec`

IncludeSpec is one Include. A virtual path is a module-embedded file such as @crs-setup.conf or @owasp_crs/*.conf. A ConfigMap key is copied onto the kubewaf-seclang mount and included by absolute path. A glob is legal only on a virtual path.

**Type:** object **required**

#### `spec.configMapRef`

ConfigMapRef selects SecLang file content. The key cannot contain a glob.

**Type:** object **optional**

##### `spec.configMapRef.key`

**Type:** string **required** **Constraints:** min length `1`; max length `253`; pattern `^[A-Za-z0-9][A-Za-z0-9._-]*$`

##### `spec.configMapRef.name`

**Type:** string **required** **Constraints:** min length `1`; max length `253`

#### `spec.markerAfter`

**Type:** string **optional** **Constraints:** max length `64`; pattern `^[A-Za-z_][A-Za-z0-9_-]*$`

#### `spec.order`

**Type:** integer **optional** **Constraints:** default `1000`; format `int32`

#### `spec.placement`

Placement selects which file a SecPolicy writes the object into. BeforeCRS is included first. AfterCRS is included second. CRS itself is an Include object, not a boolean on the policy.

**Type:** enum **optional** **Constraints:** default `AfterCRS`; enum `BeforeCRS`, `AfterCRS`

#### `spec.virtualPath`

VirtualPath is a module-embedded path. It must start with @. One * glob is allowed, as in @owasp_crs/*.conf.

**Type:** string **optional** **Constraints:** max length `256`; pattern `^@[A-Za-z0-9][A-Za-z0-9._/-]*(\*[A-Za-z0-9._/-]*)?$`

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
