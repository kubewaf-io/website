---
title: CrowdSec
description: Run CrowdSec AppSec rules in kubeWAF.
---

# CrowdSec

Use a CrowdSecCollection to run [CrowdSec AppSec](https://github.com/crowdsecurity/hub) rules in kubeWAF. You can install the hub rules with a Helm chart, write an object yourself, or convert your own files.

## Install the hub rules

The [`kubewaf-crowdsec`](https://github.com/kubewaf-io/crowdsec-rules) chart packages the CrowdSec hub rules. It needs kubeWAF 0.3.0-beta.3 or newer.

```bash
helm install kubewaf-crowdsec oci://ghcr.io/kubewaf-io/charts/kubewaf-crowdsec
```

Installing the chart does not block anything yet. To enforce rules, name one of its RuleSets in a [WAFPolicy](/docs/configure/wafpolicy):

| RuleSet | Contents |
| --- | --- |
| `crowdsec-vpatch-1`, `crowdsec-vpatch-2` | Virtual patches, split into two parts |
| `crowdsec-wordpress` | WordPress rules |
| `crowdsec-generic-attacks` | SQL injection, XSS, path traversal, and command or code execution |

Use one of these per WAFPolicy. A policy can hold at most 128 objects, so it cannot take both virtual patching parts. The WordPress and generic-attacks sets also share rules with the virtual patches and with each other, and a policy that includes the same rule twice fails.

By default, only policies in the chart's release namespace can use these RuleSets. Set the `allowedNamespaces` chart value to change that.

The chart leaves out some hub rules. Check [`skip.txt`](https://github.com/kubewaf-io/crowdsec-rules/blob/main/charts/kubewaf-crowdsec/skip.txt) if you rely on it for a specific CVE.

## Write your own

This example has three objects: the collection with its rule, a RuleSet that names it, and a WAFPolicy that applies the RuleSet to an HTTPRoute called `backend`.

<<< @/examples/security/crowdsec.yaml

Apply the file and wait until both objects are ready:

```bash
kubectl apply -f crowdsec.yaml
kubectl wait --for=condition=Ready csc/vpatch -n default --timeout 60s
kubectl wait --for=condition=Ready wafp/app -n default --timeout 180s
```

Keep these points in mind:

- `spec.name` is the hub name, for example `crowdsecurity/vpatch-example`.
- Each item under `appsec-rules` is a full rule, not just a rule name.
- kubeWAF translates `rules[]` and `seclang_rules` with CrowdSec v1.8.3. It does not download files, so `data` and `seclang_files_rules` are not accepted. Use [`csc-convert`](#convert-hub-files) for rules that need them.
- `parsers`, `scenarios`, `postoverflows`, `collections`, `contexts`, and `appsec-configs` are kept on the object but have no effect.
- `order` (default 1000) and `placement` (`AfterCRS` by default, or `BeforeCRS`) control when the rules run.

A policy can also pick up a collection through `customRules` if both are in the same namespace. To share a collection with other namespaces, set `allowedNamespaces` as you would on a [RuleSet](/docs/configure/rulesets).

### Reserved rule IDs

kubeWAF writes rules of its own, so these IDs are rejected: `980091`–`980119`, `988000`–`988015`, and `989000`–`998999`. An ID can also appear only once. If two collections in a policy use the same one, `RulesResolved` is False with reason `DuplicateID`.

## Check the status

| Condition | On | Meaning |
| --- | --- | --- |
| `Ready` True, reason `Compiled` | Collection | The rules translated. The message `no AppSec rules to compile` means the object has no rules. |
| `Ready` False, reason `Invalid` | Collection | The rules did not translate. |
| `RulesResolved` False, reason `NotReady` | WAFPolicy | A collection it uses is not ready. |
| `RulesResolved` False, reason `RefNotPermitted` | WAFPolicy | The collection does not allow the policy's namespace. |

`status.secLang` shows the translated rules and `status.ruleIDs` lists their IDs. See also [Conditions](/docs/reference/conditions) and the `kubewaf_crowdseccollection_ready` [metric](/docs/reference/metrics).

## Convert hub files

`csc-convert` turns CrowdSec hub files into kubeWAF manifests. Build it from a checkout of the kubeWAF repository:

```bash
go build -o bin/csc-convert ./cmd/csc-convert
```

Then point it at files or directories, or pass `-` to read from stdin:

```bash
bin/csc-convert --namespace default --data-dir ./hub-data -o ./out ./collections
```

::: warning
When `-o` is a directory, `csc-convert` deletes every other `.yaml` file in it. Use an empty directory.
:::

### What you get

- Each appsec-rules file with `rules[]` or `seclang_rules` becomes its own collection.
- A hub collection also includes the rules it names, but only those whose files you pass in the same run. The others are left out **without a warning**.
- A collection with more than 64 rules is split into `<name>`, `<name>-2`, and so on.
- `type: modsec` files and `seclang_files_rules` become SecRule and SecAction objects, grouped by a RuleSet called `<name>-files`. More than 60 objects are split into `<name>-files-1`, `<name>-files-2`, and so on. The objects carry the label `kubewaf.io/crowdsec`.
- `@pmFromFile` and `@ipMatchFromFile` are inlined when the file content fits. Directives that cannot be converted are left out and printed as warnings.
- `crs` and `crs-4.31` are skipped, because kubeWAF already ships the CRS. Use `--include-crs` to convert them anyway.

Data files are read from `--data-dir`. If one is missing there, it is downloaded from its `source_url`. Files listed in `seclang_files_rules` that are not data entries must be in `--data-dir`.

### Flags

| Flag | Effect |
| --- | --- |
| `--namespace` | Sets `metadata.namespace`. Omitted when empty. |
| `--label` | Adds a label as `key=value`. Repeatable. |
| `--name` | Sets `metadata.name`. Works only when the run produces one object. |
| `--allowed-namespaces` | `Same`, `All`, or `Selector`. |
| `--namespace-selector` | A `key=value` label for `Selector`, which requires it. Repeatable. |
| `-o`, `--output` | A YAML file or a directory. Prints to stdout when empty or `-`. |
| `--data-dir` | Local copy of the hub data files. |
| `--include-crs` | Also converts `crs` and `crs-4.31`. |

### Labels

`csc-convert` copies the `labels` of a rule onto the collection, so a RuleSet can select collections by them.

| Rule label | On the collection |
| --- | --- |
| `behavior`, `confidence`, `service`, `spoofable`, `type` | Label `crowdsec.kubewaf.io/<key>` |
| `classification` entries `cve.X`, `cwe.X`, `attack.X` | Label `crowdsec.kubewaf.io/cve`, `/cwe`, or `/attack` |
| Each of those values | Label `crowdsec.kubewaf.io/<prefix>-<id>: "true"`, for example `cwe-22` |
| `label` | Annotation `crowdsec.kubewaf.io/label` |

- A key is set only when every rule in the collection has the same value.
- With several values for one prefix, you get only the `<prefix>-<id>` labels. These need `csc-convert` 0.3.0-beta.4 or newer.
- Other classification prefixes are ignored.
- Values are adjusted to be valid labels: `http:exploit` becomes `http_exploit`.
- A classification list that does not fit in labels is stored in the `crowdsec.kubewaf.io/classification` annotation.
- `--label` overrides a derived label with the same key.

All object fields are in the [CrowdSecCollection reference](/docs/reference/generated/crowdseccollection).
