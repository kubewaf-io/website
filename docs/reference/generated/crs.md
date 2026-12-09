---
title: CRS
description: Field reference for seclang.kubewaf.io/v1alpha1 CRS.
outline: deep
---

# CRS

`seclang.kubewaf.io/v1alpha1`, plural `crs`, scope namespaced, short name `crsc`. Categories: waf, security.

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
| Paranoia | integer | `.spec.paranoia` |
| Age | date | `.metadata.creationTimestamp` |

## Object validation

- detectionParanoia must be greater than or equal to paranoia

## Fields

### `spec`

CRSSpec is the CRS 4.25 setup on a CRS object. Each field maps to one tx variable from crs-setup.conf.example. Unset fields keep the CRS default and are not emitted. tx.executing_paranoia_level is not a CRS 4.25 variable. See docs/crs.md. Paranoia is tx.blocking_paranoia_level. DetectionParanoia is tx.detection_paranoia_level, the level at which rules execute. When detection is higher than blocking, the extra rules run and do not add to the anomaly score.

**Type:** object **required**

#### `spec.allowMethodOverrideParameter`

AllowMethodOverrideParameter sets tx.allow_method_override_parameter. CRS default is 0.

**Type:** boolean **optional**

#### `spec.allowedHTTPVersions`

AllowedHTTPVersions sets tx.allowed_http_versions, space-joined. CRS default is HTTP/1.0 HTTP/1.1 HTTP/2 HTTP/2.0 HTTP/3 HTTP/3.0.

**Type:** array of string **optional** **Constraints:** max items `8`

Each item: pattern `^HTTP/[0-9]+(\.[0-9]+)?$`.

#### `spec.allowedMethods`

AllowedMethods sets tx.allowed_methods, space-joined. CRS default is GET HEAD POST OPTIONS.

**Type:** array of string **optional** **Constraints:** max items `16`

Each item: min length `1`; max length `32`; pattern `^[A-Z][A-Z0-9_-]*$`.

#### `spec.allowedRequestContentTypeCharsets`

AllowedRequestContentTypeCharsets sets tx.allowed_request_content_type_charset in the CRS \|charset\| \|charset\| form.

**Type:** array of string **optional** **Constraints:** max items `8`

Each item: min length `1`; max length `32`; pattern `^[a-z0-9][a-z0-9._+-]*$`.

#### `spec.allowedRequestContentTypes`

AllowedRequestContentTypes sets tx.allowed_request_content_type in the CRS \|type\| \|type\| form. Values are lowercase.

**Type:** array of string **optional** **Constraints:** max items `16`

Each item: min length `3`; max length `128`; pattern `^[a-z0-9][a-z0-9.+-]{0,62}/[a-z0-9][a-z0-9.+-]{0,62}$`.

#### `spec.anomalyScores`

AnomalyScores sets tx.critical_anomaly_score, tx.error_anomaly_score, tx.warning_anomaly_score, and tx.notice_anomaly_score. CRS defaults are 5, 4, 3, and 2.

**Type:** object **optional**

##### `spec.anomalyScores.critical`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100`; format `int32`

##### `spec.anomalyScores.error`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100`; format `int32`

##### `spec.anomalyScores.notice`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100`; format `int32`

##### `spec.anomalyScores.warning`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100`; format `int32`

#### `spec.argLimits`

ArgLimits sets tx.max_num_args, tx.arg_name_length, tx.arg_length, and tx.total_arg_length. CRS leaves these unset, which means unlimited. The commented crs-setup examples are 255, 100, 400, and 64000.

**Type:** object **optional**

##### `spec.argLimits.argLength`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `1000000`; format `int32`

##### `spec.argLimits.argNameLength`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `65535`; format `int32`

##### `spec.argLimits.maxNumArgs`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100000`; format `int32`

##### `spec.argLimits.totalArgLength`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100000000`; format `int32`

#### `spec.detectionParanoia`

DetectionParanoia sets tx.detection_paranoia_level. Empty uses Paranoia. CRS requires this value to be at least Paranoia.

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `4`; format `int32`

#### `spec.earlyBlocking`

EarlyBlocking sets tx.early_blocking. CRS default is 0.

**Type:** boolean **optional**

#### `spec.enableDefaultCollections`

EnableDefaultCollections sets tx.enable_default_collections. Unset leaves the CRS behavior, which does not initialize the collections.

**Type:** boolean **optional**

#### `spec.enforceBodyprocURLEncoded`

EnforceBodyprocURLEncoded sets tx.enforce_bodyproc_urlencoded. CRS default is 0.

**Type:** boolean **optional**

#### `spec.fileLimits`

FileLimits sets tx.max_file_size and tx.combined_file_sizes. CRS leaves these unset. The commented examples are both 1048576.

**Type:** object **optional**

##### `spec.fileLimits.combinedFileSizes`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `1073741824`; format `int32`

##### `spec.fileLimits.maxFileSize`

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `1073741824`; format `int32`

#### `spec.inboundAnomalyThreshold`

InboundAnomalyThreshold sets tx.inbound_anomaly_score_threshold.

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100000`; format `int32`

#### `spec.outboundAnomalyThreshold`

OutboundAnomalyThreshold sets tx.outbound_anomaly_score_threshold. The CRS default is 4.

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100000`; format `int32`

#### `spec.paranoia`

Paranoia sets tx.blocking_paranoia_level.

**Type:** integer **optional** **Constraints:** default `1`; minimum `1`; maximum `4`; format `int32`

#### `spec.reportingLevel`

ReportingLevel sets tx.reporting_level. CRS default is 4.

**Type:** integer **optional** **Constraints:** minimum `0`; maximum `5`; format `int32`

#### `spec.restrictedExtensions`

RestrictedExtensions sets tx.restricted_extensions. Each entry is an extension such as bak, emitted as .bak/.

**Type:** array of string **optional** **Constraints:** max items `128`

Each item: min length `1`; max length `32`; pattern `^[A-Za-z0-9][A-Za-z0-9._+-]*$`.

#### `spec.restrictedHeadersBasic`

RestrictedHeadersBasic sets tx.restricted_headers_basic. Each entry is a header name, emitted as /name/.

**Type:** array of string **optional** **Constraints:** max items `32`

Each item: min length `1`; max length `64`; pattern `^[A-Za-z0-9][A-Za-z0-9-]*$`.

#### `spec.restrictedHeadersExtended`

RestrictedHeadersExtended sets tx.restricted_headers_extended.

**Type:** array of string **optional** **Constraints:** max items `32`

Each item: min length `1`; max length `64`; pattern `^[A-Za-z0-9][A-Za-z0-9-]*$`.

#### `spec.samplingPercentage`

SamplingPercentage sets tx.sampling_percentage. CRS default is 100.

**Type:** integer **optional** **Constraints:** minimum `1`; maximum `100`; format `int32`

#### `spec.skipResponseAnalysis`

SkipResponseAnalysis sets tx.crs_skip_response_analysis. CRS default is 0, so response bodies are inspected when response body access is on.

**Type:** boolean **optional**

#### `spec.validateUTF8Encoding`

ValidateUTF8Encoding sets tx.crs_validate_utf8_encoding. CRS default is 0.

**Type:** boolean **optional**
