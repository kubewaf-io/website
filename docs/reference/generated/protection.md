---
title: Protection
description: Field reference for waf.kubewaf.io/v1alpha1 Protection.
outline: deep
---

# Protection

`waf.kubewaf.io/v1alpha1`, plural `protections`, scope namespaced, short name `prot`. Categories: waf, security.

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
| Mode | string | `.spec.mode` |
| Score | integer | `.status.score.value` |
| Grade | string | `.status.score.grade` |
| Age | date | `.metadata.creationTimestamp` |

## Object validation

- at most 16 ruleSetRefs
- ruleSetRefs are RuleSets, name or selector, selector only in this namespace
- targetRefs must be a Gateway or HTTPRoute in gateway.networking.k8s.io
- each custom rule selector sets name or selector, not both
- rateLimit targetRef must be an HTTPRoute

## Fields

### `spec`

ProtectionSpec is the developer-facing attachment.

**Type:** object **required**

#### `spec.customRules`

CustomRules selects SecRule, SecAction, Include, and Exclusion objects in this namespace. They are appended after the CRS include.

**Type:** array of object **optional** **Constraints:** max items `64`

##### `spec.customRules[].kind`

**Type:** enum **required** **Constraints:** enum `SecRule`, `SecAction`, `Include`, `Exclusion`

##### `spec.customRules[].name`

Name and Selector are mutually exclusive. One is required.

**Type:** string **optional**

##### `spec.customRules[].selector`

A label selector is a label query over a set of resources. The result of matchLabels and matchExpressions are ANDed. An empty label selector matches all objects. A null label selector matches no objects.

**Type:** object **optional**

###### `spec.customRules[].selector.matchExpressions`

matchExpressions is a list of label selector requirements. The requirements are ANDed.

**Type:** array of object **optional**

###### `spec.customRules[].selector.matchExpressions[].key`

key is the label key that the selector applies to.

**Type:** string **required**

###### `spec.customRules[].selector.matchExpressions[].operator`

operator represents a key's relationship to a set of values. Valid operators are In, NotIn, Exists and DoesNotExist.

**Type:** string **required**

###### `spec.customRules[].selector.matchExpressions[].values`

values is an array of string values. If the operator is In or NotIn, the values array must be non-empty. If the operator is Exists or DoesNotExist, the values array must be empty. This array is replaced during a strategic merge patch.

**Type:** array of string **optional**

###### `spec.customRules[].selector.matchLabels`

matchLabels is a map of {key,value} pairs. A single {key,value} in the matchLabels map is equivalent to an element of matchExpressions, whose key field is "key", the operator is "In", and the values array contains only "value". The requirements are ANDed.

**Type:** map of string **optional**

#### `spec.inspection`

Inspection maps to the Coraza module mode.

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

#### `spec.mode`

Mode maps to SecRuleEngine. Blocking is On. DetectionOnly does not deny.

**Type:** enum **optional** **Constraints:** default `Blocking`; enum `Blocking`, `DetectionOnly`

#### `spec.moduleName`

ModuleName is the dynamicModules[].name the platform registered.

**Type:** string **optional** **Constraints:** default `composer`; min length `1`; max length `253`; pattern `^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$`

#### `spec.rateLimit`

RateLimit creates one local Envoy Gateway BackendTrafficPolicy per entry. It is not a SecLang collection. Deleting the Protection deletes those policies.

**Type:** array of object **optional** **Constraints:** max items `16`

##### `spec.rateLimit[].name`

**Type:** string **required** **Constraints:** min length `1`; max length `63`; pattern `^[a-z0-9]([-a-z0-9]*[a-z0-9])?$`

##### `spec.rateLimit[].requests`

**Type:** integer **required** **Constraints:** minimum `1`; format `int32`

##### `spec.rateLimit[].targetRef`

TargetRef is the HTTPRoute this limit applies to.

**Type:** object **required**

###### `spec.rateLimit[].targetRef.group`

Group is the group of the target resource.

**Type:** string **required** **Constraints:** max length `253`; pattern `^$|^[a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$`

###### `spec.rateLimit[].targetRef.kind`

Kind is kind of the target resource.

**Type:** string **required** **Constraints:** min length `1`; max length `63`; pattern `^[a-zA-Z]([-a-zA-Z0-9]*[a-zA-Z0-9])?$`

###### `spec.rateLimit[].targetRef.name`

Name is the name of the target resource.

**Type:** string **required** **Constraints:** min length `1`; max length `253`

##### `spec.rateLimit[].unit`

**Type:** enum **optional** **Constraints:** default `Second`; enum `Second`, `Minute`, `Hour`, `Day`

#### `spec.requestBodyAccess`

RequestBodyAccess emits SecRequestBodyAccess.

**Type:** boolean **optional** **Constraints:** default `True`

#### `spec.responseBodyAccess`

ResponseBodyAccess emits SecResponseBodyAccess.

**Type:** boolean **optional** **Constraints:** default `False`

#### `spec.ruleSetRefs`

RuleSetRefs selects RuleSet objects. They are expanded in order after the CRS include and the built-in pseudo-header exclusion, so a shared preset can hold exclusions. CRS setup comes from a CRS object named by one of these sets. A RuleSet in another namespace needs a ReferenceGrant in that namespace whose from is this Protection.

**Type:** array of object **optional** **Constraints:** max items `16`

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

#### `spec.targetRefs`

TargetRefs attach to a Gateway or an HTTPRoute in this namespace. An HTTPRoute Protection overrides a Gateway Protection for that route.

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

ProtectionStatus matches SecPolicy's attachment conditions.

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

#### `status.findings`

Findings explain the score. Points are negative for weakenings and positive for posture. One Exclusion may name 64 rules, so this holds that list plus the posture lines. The controller truncates to this cap. The score value still counts every finding.

**Type:** array of object **optional** **Constraints:** max items `256`

##### `status.findings[].points`

Points is added to the score. Negative points are weakenings.

**Type:** integer **required** **Constraints:** minimum `-100`; maximum `100`; format `int32`

##### `status.findings[].reason`

**Type:** string **required** **Constraints:** min length `1`; max length `512`

##### `status.findings[].ruleId`

RuleID is set when the finding is about one CRS rule.

**Type:** integer **optional** **Constraints:** minimum `1`; format `int32`

#### `status.gatewayName`

**Type:** string **optional**

#### `status.includesLoaded`

**Type:** integer **optional** **Constraints:** format `int32`

#### `status.rateLimitPolicies`

RateLimitPolicies are the BackendTrafficPolicy names this object owns.

**Type:** array of string **optional**

#### `status.rulesLoaded`

**Type:** integer **optional** **Constraints:** format `int32`

#### `status.score`

Score is the static posture score. Runtime block rates are not included.

**Type:** object **optional**

##### `status.score.grade`

**Type:** enum **required** **Constraints:** enum `A`, `B`, `C`, `D`, `F`

##### `status.score.observedGeneration`

**Type:** integer **required** **Constraints:** format `int64`

##### `status.score.value`

**Type:** integer **required** **Constraints:** minimum `0`; maximum `100`; format `int32`

#### `status.secLangHash`

**Type:** string **optional**
