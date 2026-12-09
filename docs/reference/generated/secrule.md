---
title: SecRule
description: Field reference for seclang.kubewaf.io/v1alpha1 SecRule.
outline: deep
---

# SecRule

`seclang.kubewaf.io/v1alpha1`, plural `secrules`, scope namespaced, short name `sr`. Categories: waf, security.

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

## Fields

### `spec`

SecRuleSpec is one logical SecRule.

**Type:** object **required** **Constraints:** validation: only the first chain link may set a disruptive action; validation: exclude and count cannot both be set on one target; validation: chain is emitted from the chain list, not from a flow action

#### `spec.chain`

Chain is one or more links. Link 0 is the SecRule. Later links are emitted with the chain action on the previous link.

**Type:** array of object **required** **Constraints:** min items `1`; max items `16`

##### `spec.chain[].actions`

Actions on link 0 may include one disruptive action. Later links must leave Disruptive empty. The chain action is not set here.

**Type:** object **optional** **Constraints:** validation: chain is emitted from the chain list, not from a flow action; validation: action value does not match the action type

###### `spec.chain[].actions.data`

**Type:** array of object **optional** **Constraints:** max items `8`

###### `spec.chain[].actions.data[].type`

**Type:** enum **required** **Constraints:** enum `status`, `xmlns`

###### `spec.chain[].actions.data[].value`

**Type:** string **optional** **Constraints:** max length `512`

###### `spec.chain[].actions.disruptive`

**Type:** object **optional** **Constraints:** validation: disruptive action value does not match the action type

###### `spec.chain[].actions.disruptive.type`

**Type:** enum **required** **Constraints:** enum `allow`, `block`, `deny`, `drop`, `pass`, `pause`, `proxy`, `redirect`

###### `spec.chain[].actions.disruptive.value`

Value is the argument: allow:phase, allow:request, pause:&lt;ms&gt;, proxy:&lt;url&gt;, redirect:&lt;url&gt;. Empty for deny, drop, block, pass.

**Type:** string **optional** **Constraints:** max length `2048`

###### `spec.chain[].actions.flow`

**Type:** array of object **optional** **Constraints:** max items `8`

###### `spec.chain[].actions.flow[].type`

chain is rejected. skip and skipAfter are the accepted types.

**Type:** enum **required** **Constraints:** enum `skip`, `skipAfter`, `chain`

###### `spec.chain[].actions.flow[].value`

**Type:** string **required** **Constraints:** max length `64`

###### `spec.chain[].actions.nonDisruptive`

**Type:** array of object **optional** **Constraints:** max items `32`

###### `spec.chain[].actions.nonDisruptive[].type`

**Type:** string **required**

<details>
<summary>29 allowed values</summary>

`append`, `prepend`, `auditlog`, `capture`, `ctl`, `deprecatevar`, `exec`, `expirevar`, `initcol`, `log`, `logdata`, `multiMatch`, `noauditlog`, `nolog`, `sanitiseArg`, `sanitizeArg`, `sanitiseMatched`, `sanitizeMatched`, `sanitiseMatchedBytes`, `sanitizeMatchedBytes`, `sanitiseRequestHeader`, `sanitizeRequestHeader`, `sanitiseResponseHeader`, `sanitizeResponseHeader`, `setenv`, `setrsc`, `setsid`, `setuid`, `setvar`

</details>

###### `spec.chain[].actions.nonDisruptive[].value`

**Type:** string **optional** **Constraints:** max length `2048`

##### `spec.chain[].operator`

**Type:** object **required** **Constraints:** validation: operator value is required or forbidden based on the operator

###### `spec.chain[].operator.name`

**Type:** string **required**

<details>
<summary>41 allowed values</summary>

`beginsWith`, `contains`, `containsWord`, `detectSQLi`, `detectXSS`, `endsWith`, `eq`, `fuzzyHash`, `ge`, `geoLookup`, `gsbLookup`, `gt`, `inspectFile`, `ipMatch`, `ipMatchFromFile`, `ipMatchF`, `le`, `lt`, `pm`, `pmFromFile`, `pmf`, `rbl`, `rsub`, `rx`, `rxGlobal`, `streq`, `strEq`, `strmatch`, `strMatch`, `unconditionalMatch`, `validateByteRange`, `validateDTD`, `validateHash`, `validateSchema`, `validateUrlEncoding`, `validateUtf8Encoding`, `verifyCC`, `verifyCPF`, `verifySSN`, `verifySVNR`, `within`

</details>

###### `spec.chain[].operator.negate`

Negate emits !@name.

**Type:** boolean **optional**

###### `spec.chain[].operator.value`

**Type:** string **optional** **Constraints:** max length `4096`

##### `spec.chain[].targets`

**Type:** array of object **required** **Constraints:** min items `1`; max items `32`

###### `spec.chain[].targets[].count`

**Type:** boolean **optional**

###### `spec.chain[].targets[].exclude`

**Type:** boolean **optional**

###### `spec.chain[].targets[].name`

**Type:** string **required**

<details>
<summary>129 allowed values</summary>

`ARGS_COMBINED_SIZE`, `AUTH_TYPE`, `DURATION`, `FILES_COMBINED_SIZE`, `FILES_NAMES`, `FILES_SIZES`, `FILES_TMP_CONTENT`, `FILES_TMPNAMES`, `FULL_REQUEST`, `FULL_REQUEST_LENGTH`, `HIGHEST_SEVERITY`, `INBOUND_DATA_ERROR`, `MATCHED_VAR`, `MATCHED_VAR_NAME`, `MODSEC_BUILD`, `MSC_PCRE_ERROR`, `MSC_PCRE_LIMITS_EXCEEDED`, `MULTIPART_BOUNDARY_QUOTED`, `MULTIPART_BOUNDARY_WHITESPACE`, `MULTIPART_CRLF_LF_LINES`, `MULTIPART_DATA_AFTER`, `MULTIPART_DATA_BEFORE`, `MULTIPART_FILE_LIMIT_EXCEEDED`, `MULTIPART_FILENAME`, `MULTIPART_HEADER_FOLDING`, `MULTIPART_INVALID_HEADER_FOLDING`, `MULTIPART_INVALID_PART`, `MULTIPART_INVALID_QUOTING`, `MULTIPART_LF_LINE`, `MULTIPART_MISSING_SEMICOLON`, `MULTIPART_NAME`, `MULTIPART_SEMICOLON_MISSING`, `MULTIPART_STRICT_ERROR`, `MULTIPART_UNMATCHED_BOUNDARY`, `OUTBOUND_DATA_ERROR`, `PATH_INFO`, `PERF_ALL`, `PERF_COMBINED`, `PERF_GC`, `PERF_LOGGING`, `PERF_PHASE1`, `PERF_PHASE2`, `PERF_PHASE3`, `PERF_PHASE4`, `PERF_PHASE5`, `PERF_SREAD`, `PERF_SWRITE`, `QUERY_STRING`, `REMOTE_ADDR`, `REMOTE_HOST`, `REMOTE_PORT`, `REMOTE_USER`, `REQBODY_ERROR`, `REQBODY_ERROR_MSG`, `REQBODY_PROCESSOR`, `REQBODY_PROCESSOR_ERROR`, `REQBODY_PROCESSOR_ERROR_MSG`, `REQUEST_BASENAME`, `REQUEST_BODY`, `REQUEST_BODY_LENGTH`, `REQUEST_FILENAME`, `REQUEST_LINE`, `REQUEST_METHOD`, `REQUEST_PROTOCOL`, `REQUEST_URI`, `REQUEST_URI_RAW`, `RESPONSE_BODY`, `RESPONSE_CONTENT_LENGTH`, `RESPONSE_CONTENT_TYPE`, `RESPONSE_PROTOCOL`, `RESPONSE_STATUS`, `SCRIPT_BASENAME`, `SCRIPT_FILENAME`, `SCRIPT_GID`, `SCRIPT_GROUPNAME`, `SCRIPT_MODE`, `SCRIPT_UID`, `SCRIPT_USERNAME`, `SDBM_DELETE_ERROR`, `SERVER_ADDR`, `SERVER_NAME`, `SERVER_PORT`, `SESSIONID`, `STATUS`, `STATUS_LINE`, `STREAM_INPUT_BODY`, `STREAM_OUTPUT_BODY`, `TIME`, `TIME_DAY`, `TIME_EPOCH`, `TIME_HOUR`, `TIME_MIN`, `TIME_MON`, `TIME_SEC`, `TIME_WDAY`, `TIME_YEAR`, `UNIQUE_ID`, `URLENCODED_ERROR`, `USERAGENT_IP`, `USERID`, `WEBAPPID`, `WEBSERVER_ERROR_LOG`, `ARGS`, `ARGS_GET`, `ARGS_GET_NAMES`, `ARGS_NAMES`, `ARGS_POST`, `ARGS_POST_NAMES`, `ENV`, `FILES`, `GEO`, `GLOBAL`, `IP`, `MATCHED_VARS`, `MATCHED_VARS_NAMES`, `MULTIPART_PART_HEADERS`, `PERF_RULES`, `REQUEST_COOKIES`, `REQUEST_COOKIES_NAMES`, `REQUEST_HEADERS`, `REQUEST_HEADERS_NAMES`, `RESOURCE`, `RESPONSE_HEADERS`, `RESPONSE_HEADERS_NAMES`, `RULE`, `SESSION`, `TX`, `USER`, `XML`

</details>

###### `spec.chain[].targets[].selector`

**Type:** string **optional**

##### `spec.chain[].transformations`

**Type:** array of string **optional** **Constraints:** max items `16`

#### `spec.markerAfter`

MarkerAfter emits a SecMarker line after this rule. skipAfter targets it.

**Type:** string **optional** **Constraints:** max length `64`; pattern `^[A-Za-z_][A-Za-z0-9_-]*$`

#### `spec.metadata`

Metadata is the SecLang metadata actions. id and phase are required.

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

Order is the sort key inside a SecPolicy. Lower runs first. Ties break by object name. Zero is a real value.

**Type:** integer **optional** **Constraints:** default `1000`; format `int32`

#### `spec.placement`

Placement selects which file the policy writes this rule into. BeforeCRS is for setup overrides. AfterCRS is the default and is where custom detections belong.

**Type:** enum **optional** **Constraints:** default `AfterCRS`; enum `BeforeCRS`, `AfterCRS`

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
