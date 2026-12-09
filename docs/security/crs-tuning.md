---
title: Tune CRS
description: Paranoia, anomaly thresholds, and the other CRS 4.25 fields that change the score.
---

# Tune CRS

Put the company default on a `CRS` object in the platform namespace and name it from the baseline RuleSet. Application namespaces that need a different setup ship their own `CRS`. The one reached through a RuleSet in the Protection's namespace replaces the baseline entirely. It does not merge.

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: CRS
metadata:
  name: baseline-crs
  namespace: waf-system
spec:
  paranoia: 2
  detectionParanoia: 2
  inboundAnomalyThreshold: 5
  outboundAnomalyThreshold: 4
  samplingPercentage: 100
  allowedMethods:
    - GET
    - HEAD
    - POST
    - OPTIONS
  validateUTF8Encoding: true
```

`paranoia` is the blocking level and the level the score uses. A higher `detectionParanoia` runs more rules without adding their points to the anomaly score, and it does not add points to the posture score.

## What costs points

Looser than the CRS 4.25 default costs points. Stricter costs nothing. Unset fields are the default.

| Setting | Cost |
| --- | --- |
| Inbound threshold above 5, or outbound above 4 | 1–5 over: −2. 6–15 over: −5. More: −10 |
| `samplingPercentage` below 100 | `-(100-p)/10`, rounded half-up |
| `TRACE` or `CONNECT` in `allowedMethods` | −3 each. `PUT`, `DELETE`, and `PATCH` are free |
| `restrictedExtensions` or a header list that drops CRS defaults | −1 per omitted entry, capped at −5. Unset keeps the CRS list |
| An argument or file limit above the crs-setup example | −1 per field. Examples are 255 args, name length 100, arg length 400, total 64000, file size 1048576 |
| An anomaly score below the CRS default (critical 5, error 4, warning 3, notice 2) | −2 per severity |
| `skipResponseAnalysis: true` | −5 |
| `allowMethodOverrideParameter: true` | −3 |

`earlyBlocking`, `validateUTF8Encoding`, `enforceBodyprocURLEncoded`, `reportingLevel`, and `enableDefaultCollections` do not change the score. Early blocking and the UTF-8 check are stricter than the default.

Allowed methods, content types, and the rest of the tx names are in the [CRS reference](/docs/reference/generated/crs). Values are single tokens. Quotes, spaces, and commas inside an entry are rejected so a value cannot add another SecLang action.

## Paranoia floor

Kyverno can reject a `CRS` in a tenant namespace below a paranoia level. Do not put that rule on the platform namespace if the platform baseline is allowed to differ. A sample is in [Kyverno policies](/docs/reference/kyverno).
