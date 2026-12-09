---
title: RuleSet
description: Field reference for seclang.kubewaf.io/v1alpha1 RuleSet.
outline: deep
---

# RuleSet

`seclang.kubewaf.io/v1alpha1`, plural `rulesets`, scope namespaced, short name `rs`. Categories: waf, security.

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
| Age | date | `.metadata.creationTimestamp` |

## Object validation

- each ruleRef sets name or selector, not both
- a selector stays in this namespace

## Fields

### `spec`

RuleSetSpec is the ordered reference list.

**Type:** object **required**

#### `spec.ruleRefs`

RuleRefs are expanded in order. Selector matches are ordered by name.

**Type:** array of object **required** **Constraints:** min items `1`; max items `64`

##### `spec.ruleRefs[].group`

**Type:** enum **required** **Constraints:** enum `seclang.kubewaf.io`

##### `spec.ruleRefs[].kind`

**Type:** enum **required** **Constraints:** enum `RuleSet`, `SecRule`, `SecAction`, `Include`, `CRS`, `Exclusion`

##### `spec.ruleRefs[].name`

Name and Selector are mutually exclusive.

**Type:** string **optional** **Constraints:** min length `1`; max length `253`; pattern `^[a-z0-9]([-a-z0-9]*[a-z0-9])?$`

##### `spec.ruleRefs[].namespace`

Namespace is the target namespace for a named object. Empty means the referrer's namespace.

**Type:** string **optional** **Constraints:** max length `63`; pattern `^[a-z0-9]([-a-z0-9]*[a-z0-9])?$`

##### `spec.ruleRefs[].selector`

Selector matches labels in the containing object's namespace only.

**Type:** object **optional**

###### `spec.ruleRefs[].selector.matchExpressions`

matchExpressions is a list of label selector requirements. The requirements are ANDed.

**Type:** array of object **optional**

###### `spec.ruleRefs[].selector.matchExpressions[].key`

key is the label key that the selector applies to.

**Type:** string **required**

###### `spec.ruleRefs[].selector.matchExpressions[].operator`

operator represents a key's relationship to a set of values. Valid operators are In, NotIn, Exists and DoesNotExist.

**Type:** string **required**

###### `spec.ruleRefs[].selector.matchExpressions[].values`

values is an array of string values. If the operator is In or NotIn, the values array must be non-empty. If the operator is Exists or DoesNotExist, the values array must be empty. This array is replaced during a strategic merge patch.

**Type:** array of string **optional**

###### `spec.ruleRefs[].selector.matchLabels`

matchLabels is a map of {key,value} pairs. A single {key,value} in the matchLabels map is equivalent to an element of matchExpressions, whose key field is "key", the operator is "In", and the values array contains only "value". The requirements are ANDed.

**Type:** map of string **optional**
