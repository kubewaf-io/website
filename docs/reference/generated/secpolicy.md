---
title: SecPolicy
description: Field reference for seclang.kubewaf.io/v1alpha1 SecPolicy.
outline: deep
---

# SecPolicy

`seclang.kubewaf.io/v1alpha1`, plural `secpolicies`, scope namespaced, short name `sp`. Categories: waf, security.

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
| Age | date | `.metadata.creationTimestamp` |

## Object validation

- targetRefs must be a Gateway or HTTPRoute in gateway.networking.k8s.io
- each rule selector sets name or selector, not both
- set rules or ruleSetRefs
- ruleSetRefs are RuleSets, name or selector, selector only in this namespace
- each data file sets content or configMapRef, not both

## Fields

### `spec`

SecPolicySpec is the attachment.

**Type:** object **required**

#### `spec.dataFiles`

DataFiles are bodies for @pmFromFile and @ipMatchFromFile.

**Type:** array of object **optional** **Constraints:** max items `32`

##### `spec.dataFiles[].configMapRef`

ConfigMapKeyRef names a key in a ConfigMap in the same namespace.

**Type:** object **optional**

###### `spec.dataFiles[].configMapRef.key`

**Type:** string **required** **Constraints:** min length `1`; max length `253`; pattern `^[A-Za-z0-9][A-Za-z0-9._-]*$`

###### `spec.dataFiles[].configMapRef.name`

**Type:** string **required** **Constraints:** min length `1`; max length `253`

##### `spec.dataFiles[].content`

Content and ConfigMapRef are mutually exclusive.

**Type:** string **optional**

##### `spec.dataFiles[].name`

**Type:** string **required** **Constraints:** max length `128`; pattern `^[A-Za-z0-9][A-Za-z0-9._-]*\.data$`

#### `spec.defaultActions`

DefaultActions emits one SecDefaultAction per phase, before user rules. Leave empty to keep the module and CRS defaults. Phases must be unique.

**Type:** array of object **optional** **Constraints:** max items `5`

##### `spec.defaultActions[].actions`

Actions is a raw SecLang action list, for example "log,auditlog,deny,status:403".

**Type:** string **required** **Constraints:** max length `1024`

##### `spec.defaultActions[].phase`

**Type:** integer **required** **Constraints:** minimum `1`; maximum `5`

#### `spec.engine`

Engine maps to SecRuleEngine.

**Type:** enum **optional** **Constraints:** default `On`; enum `On`, `DetectionOnly`, `Off`

#### `spec.inspection`

Inspection maps to the Coraza module mode. RequestOnly evaluates phases 1 and 2. Full also evaluates 3, 4, and 5.

**Type:** enum **optional** **Constraints:** default `RequestOnly`; enum `RequestOnly`, `Full`

#### `spec.logging`

Logging controls Coraza debug noise and the one-line block summary.

**Type:** object **optional**

##### `spec.logging.level`

Level Normal (the default) sets SecDebugLogLevel 0 so collection-miss warnings stay quiet. Debug sets SecDebugLogLevel 4 and those warnings show up.

**Type:** enum **optional** **Constraints:** default `Normal`; enum `Normal`, `Debug`

##### `spec.logging.matchedValues`

MatchedValues appends the matched value to each matches record. That value is request data. Leave it unset to log only the variable name.

**Type:** boolean **optional**

#### `spec.moduleName`

ModuleName is the dynamicModules[].name the platform registered. The EnvoyExtensionPolicy references this name. It does not register the module.

**Type:** string **optional** **Constraints:** default `composer`; min length `1`; max length `253`; pattern `^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$`

#### `spec.postDirectives`

PostDirectives are SecLang lines written at the end of the after file. Intended for SecRuleRemoveById, SecRuleRemoveByTag, SecRuleUpdateTargetById.

**Type:** array of string **optional** **Constraints:** max items `64`

#### `spec.requestBodyAccess`

RequestBodyAccess emits SecRequestBodyAccess.

**Type:** boolean **optional** **Constraints:** default `True`

#### `spec.responseBodyAccess`

ResponseBodyAccess emits SecResponseBodyAccess. Default false. Full inspection still needs this for phase 4.

**Type:** boolean **optional** **Constraints:** default `False`

#### `spec.ruleSetRefs`

RuleSetRefs selects RuleSet objects. A selector is only evaluated in this policy's namespace. A name may set namespace to reference another namespace, which requires a ReferenceGrant in the target namespace. There is no version field.

**Type:** array of object **optional** **Constraints:** max items `32`

##### `spec.ruleSetRefs[].group`

**Type:** enum **required** **Constraints:** enum `seclang.kubewaf.io`

##### `spec.ruleSetRefs[].kind`

**Type:** enum **required** **Constraints:** enum `RuleSet`, `SecRule`, `SecAction`, `Include`, `CRS`, `Exclusion`

##### `spec.ruleSetRefs[].name`

Name and Selector are mutually exclusive.

**Type:** string **optional** **Constraints:** min length `1`; max length `253`; pattern `^[a-z0-9]([-a-z0-9]*[a-z0-9])?$`

##### `spec.ruleSetRefs[].namespace`

Namespace is the target namespace for a named object. Empty means the referrer's namespace.

**Type:** string **optional** **Constraints:** max length `63`; pattern `^[a-z0-9]([-a-z0-9]*[a-z0-9])?$`

##### `spec.ruleSetRefs[].selector`

Selector matches labels in the containing object's namespace only.

**Type:** object **optional**

###### `spec.ruleSetRefs[].selector.matchExpressions`

matchExpressions is a list of label selector requirements. The requirements are ANDed.

**Type:** array of object **optional**

###### `spec.ruleSetRefs[].selector.matchExpressions[].key`

key is the label key that the selector applies to.

**Type:** string **required**

###### `spec.ruleSetRefs[].selector.matchExpressions[].operator`

operator represents a key's relationship to a set of values. Valid operators are In, NotIn, Exists and DoesNotExist.

**Type:** string **required**

###### `spec.ruleSetRefs[].selector.matchExpressions[].values`

values is an array of string values. If the operator is In or NotIn, the values array must be non-empty. If the operator is Exists or DoesNotExist, the values array must be empty. This array is replaced during a strategic merge patch.

**Type:** array of string **optional**

###### `spec.ruleSetRefs[].selector.matchLabels`

matchLabels is a map of {key,value} pairs. A single {key,value} in the matchLabels map is equivalent to an element of matchExpressions, whose key field is "key", the operator is "In", and the values array contains only "value". The requirements are ANDed.

**Type:** map of string **optional**

#### `spec.rules`

Rules selects SecRule, SecAction, and Include objects in this namespace. Each entry is a name or a label selector. A policy may set rules, ruleSetRefs, or both.

**Type:** array of object **optional** **Constraints:** max items `64`

##### `spec.rules[].kind`

**Type:** enum **required** **Constraints:** enum `SecRule`, `SecAction`, `Include`, `Exclusion`

##### `spec.rules[].name`

Name and Selector are mutually exclusive. One is required.

**Type:** string **optional**

##### `spec.rules[].selector`

A label selector is a label query over a set of resources. The result of matchLabels and matchExpressions are ANDed. An empty label selector matches all objects. A null label selector matches no objects.

**Type:** object **optional**

###### `spec.rules[].selector.matchExpressions`

matchExpressions is a list of label selector requirements. The requirements are ANDed.

**Type:** array of object **optional**

###### `spec.rules[].selector.matchExpressions[].key`

key is the label key that the selector applies to.

**Type:** string **required**

###### `spec.rules[].selector.matchExpressions[].operator`

operator represents a key's relationship to a set of values. Valid operators are In, NotIn, Exists and DoesNotExist.

**Type:** string **required**

###### `spec.rules[].selector.matchExpressions[].values`

values is an array of string values. If the operator is In or NotIn, the values array must be non-empty. If the operator is Exists or DoesNotExist, the values array must be empty. This array is replaced during a strategic merge patch.

**Type:** array of string **optional**

###### `spec.rules[].selector.matchLabels`

matchLabels is a map of {key,value} pairs. A single {key,value} in the matchLabels map is equivalent to an element of matchExpressions, whose key field is "key", the operator is "In", and the values array contains only "value". The requirements are ANDed.

**Type:** map of string **optional**

#### `spec.targetRefs`

TargetRefs attach to a Gateway or an HTTPRoute in this namespace. EnvoyExtensionPolicy is same-namespace, and so is this policy.

**Type:** array of object **required** **Constraints:** min items `1`; max items `16`

##### `spec.targetRefs[].group`

Group is the group of the target resource.

**Type:** string **required** **Constraints:** max length `253`; pattern `^$|^[a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$`

##### `spec.targetRefs[].kind`

Kind is kind of the target resource.

**Type:** string **required** **Constraints:** min length `1`; max length `63`; pattern `^[a-zA-Z]([-a-zA-Z0-9]*[a-zA-Z0-9])?$`

##### `spec.targetRefs[].name`

Name is the name of the target resource.

**Type:** string **required** **Constraints:** min length `1`; max length `253`

### `status`

SecPolicyStatus is the attachment result. The reconciler is not part of M1.

**Type:** object **optional**

#### `status.actionsLoaded`

**Type:** integer **optional** **Constraints:** format `int32`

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

#### `status.configMapName`

**Type:** string **optional**

#### `status.configMapNamespace`

**Type:** string **optional**

#### `status.crsVersion`

**Type:** string **optional**

#### `status.engineImage`

**Type:** string **optional**

#### `status.envoyExtensionPolicyName`

**Type:** string **optional**

#### `status.envoyProxyName`

**Type:** string **optional**

#### `status.envoyProxyNamespace`

**Type:** string **optional**

#### `status.gatewayName`

**Type:** string **optional**

#### `status.includesLoaded`

**Type:** integer **optional** **Constraints:** format `int32`

#### `status.rulesLoaded`

**Type:** integer **optional** **Constraints:** format `int32`

#### `status.secLangHash`

**Type:** string **optional**
