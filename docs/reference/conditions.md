---
title: Conditions
description: Status conditions on WAFPolicy, SecRule, and Exclusion.
---

# Conditions

## WAFPolicy

`Ready` is True only when the other four are True. Otherwise `Ready` is False with reason `Pending` and message `not all attachment conditions are True`. When they are True, reason `Ready`, message `rules are programmed on a ready engine`.

| Type | True | False reasons |
| --- | --- | --- |
| `RulesResolved` | References compiled. Message names the CRS winner when one CRS overrode another. | `NotFound`, `RefNotPermitted`, `NotReady`, `SelectorEmpty`, `Duplicate`, `DuplicateID`, `Cycle`, `InvalidRef`, `DepthExceeded`, `CRSConflict`, `Invalid` |
| `Accepted` | `targets are owned by this WAFPolicy` | `DualAttachment` when another WAFPolicy already targets the same Gateway or HTTPRoute. `NotFound` when the HTTPRoute does not exist. `MultipleParents` when the route has more than one Gateway parent, or the parent is in another namespace. |
| `EngineReady` | `platform module is registered` | `ModuleMissing` when the Gateway, GatewayClass, EnvoyProxy, or dynamic module is missing. `MountMissing` when data files need ConfigMap `kubewaf-seclang` mounted and the EnvoyProxy does not mount it. |
| `Programmed` | `EnvoyExtensionPolicy is accepted` | The same reason that removed the policy (`RefNotPermitted`, `ModuleMissing`, `DualAttachment`, `MountMissing`), or `ParseError`, `DataFileConflict`, `ConfigMapTooLarge`, `Pending`. |
| `Ready` | All four True | `Pending` |

On `RefNotPermitted` the WAFPolicy stays in the cluster and `RulesResolved` is False. The extension policy is deleted. On `ModuleMissing` it is removed as well. Permit the referring namespace in the target's `allowedNamespaces`, or fix the EnvoyProxy. The previous filter does not stay as a fallback.

SecRule, SecAction, and Include use a single condition:

| Type | True | False |
| --- | --- | --- |
| `Ready` | reason `Compiled`, message `SecLang compiled` | reason `Invalid` |

`status.secLang` on those objects is the rendered directive text.

## Exclusion

| Type | Meaning |
| --- | --- |
| `Ready` | True, reason `Compiled`, while the exclusion is valid and not expired. False, reason `Expired`, after `expiresAt`. False, reason `Invalid`, when the spec does not compile. |
| `Expired` | True after `expiresAt`. False while the exclusion is active or invalid. |

`status.ruleID` is the generated phase-1 id when `match` is set.

## CrowdSecCollection

| Type | True | False |
| --- | --- | --- |
| `Ready` | reason `Compiled`. Message `SecLang compiled`, or `no AppSec rules to compile` when there is nothing to translate. | reason `Invalid` |

`status.secLang` is the translated text. `status.ruleIDs` lists the ids.

A WAFPolicy that names a collection which is not Ready has `RulesResolved` False with reason `NotReady`. A reference from a namespace outside `allowedNamespaces` uses `RefNotPermitted`.

## Findings

Findings are not conditions. They hang off `status.findings` on WAFPolicy. The reason strings are documented in [Score](/docs/operate/score). `CRSOverridden` is a finding prefix, not a condition type.
