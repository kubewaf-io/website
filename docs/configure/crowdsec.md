---
title: CrowdSec
description: CrowdSecCollection and the csc-convert CLI.
---

# CrowdSec

A CrowdSecCollection (`waf.kubewaf.io/v1alpha1`, short name `csc`) stores a CrowdSec hub collection. `rules[]` and inline `seclang_rules` compile to SecLang with CrowdSec v1.8.3. `data` and `seclang_files_rules` are not fields. The operator compiles the object as stored.

`spec.name` is the hub name, for example `crowdsecurity/vpatch-example`. `appsec-rules` items are rule documents. `parsers`, `scenarios`, `postoverflows`, `collections`, `contexts`, and `appsec-configs` are stored and are not installed. `order` defaults to 1000. `placement` is `AfterCRS` (the default) or `BeforeCRS`.

Ids in `980091`–`980119`, `988000`–`988015`, and `989000`–`998999` are rejected. A repeated id on one collection is rejected. The same id on two collections sets the WAFPolicy `RulesResolved` reason to `DuplicateID`.

`allowedNamespaces` is `Same` (the default), `All`, or `Selector`. Another namespace may name this object when that field permits it. The object's own namespace is always allowed. Sharing works the same way as on a [RuleSet](/docs/configure/rulesets).

<<< @/examples/security/crowdsec.yaml

```bash
kubectl apply -f crowdsec.yaml
kubectl wait --for=condition=Ready csc/vpatch -n default --timeout 60s
kubectl wait --for=condition=Ready wafp/app -n default --timeout 180s
```

A RuleSet names the collection with kind `CrowdSecCollection` and group `waf.kubewaf.io`. A WAFPolicy uses that RuleSet through `ruleSetRefs`. `customRules` can also select a CrowdSecCollection in the policy's own namespace.

## Status

`Ready` is True with reason `Compiled` when the collection compiles. The message is `SecLang compiled`, or `no AppSec rules to compile` when there is nothing to translate. `Ready` is False with reason `Invalid` when it does not compile. `status.secLang` is the translated text. `status.ruleIDs` lists the ids.

`RulesResolved` is a WAFPolicy condition. A collection that is not Ready sets it False with reason `NotReady`. A namespace the collection does not allow sets it False with reason `RefNotPermitted`. Reasons are in [Conditions](/docs/reference/conditions).

`kubewaf_crowdseccollection_ready` is 1 when the collection is Ready. See [Metrics](/docs/reference/metrics).

## csc-convert

`csc-convert` reads hub-format collections and appsec-rules and writes CrowdSecCollection manifests. Build it from a checkout of the kubewaf module:

```bash
go build -o bin/csc-convert ./cmd/csc-convert
```

Pass files, directories, or `-` for stdin. A directory is walked for `.yaml` and `.yml`. Each appsec-rules file becomes its own collection. A hub collection in the same run inlines those rules as well, so the output has both objects. A name string with no matching file in that run is left out. More than 64 inlined rules are split. The first object keeps the DNS name. Further objects are `<name>-2`, `<name>-3`, and so on.

| Flag | Effect |
| --- | --- |
| `--namespace` | `metadata.namespace`. Empty omits it. |
| `--label` | `metadata` label `key=value`. Repeatable. |
| `--name` | `metadata.name`. The default is the CrowdSec name as a DNS-1123 label. Valid when the run emits one object. |
| `--allowed-namespaces` | `Same`, `All`, or `Selector`. |
| `--namespace-selector` | `matchLabels` `key=value`. Repeatable. Required with `Selector`. |
| `-o`, `--output` | A `.yaml` or `.yml` file, a directory, or stdout when empty or `-`. |
| `--data-dir` | Local hub-data checkout. `dest_file` is read here before `source_url` is fetched. |
| `--include-crs` | Also convert `crs` and `crs-4.31`. |

`--name` fails when the run emits more than one object. A directory output writes `<metadata.name>.yaml` for each object and removes other `.yaml` files in that directory. Warnings go to stderr.

`data` entries are read from `--data-dir`. A missing file is fetched from `source_url` over HTTPS. `seclang_files_rules` paths that are not already loaded must be in `--data-dir`. `type: modsec` files and `seclang_files_rules` become SecRule and SecAction objects named `<name>-<id>`, where `<name>` is the hub name as a DNS-1123 label. A RuleSet named `<name>-files` references them. It also names the collection when that file has `rules[]` or `seclang_rules`. More than 60 references split into `<name>-files-1`, `<name>-files-2`, and so on. Those objects carry the label `kubewaf.io/crowdsec`.

`@pmFromFile` becomes `@pm` or `@rx`, and `@ipMatchFromFile` becomes `@ipMatch`, when the file body fits. A directive that does not fit, a disallowed directive, or a reserved id is omitted and printed.

A rule whose hub name is `crs` or `crs-4.31` is skipped unless you pass `--include-crs`. kubeWAF already ships that CRS.

```bash
bin/csc-convert --namespace default --data-dir ./hub-data -o ./out ./collections
```

## Hub rules

The [`kubewaf-crowdsec`](https://github.com/kubewaf-io/crowdsec-rules) chart installs CrowdSec hub collections as CrowdSecCollection objects in your cluster.

```bash
helm install kubewaf-crowdsec \
  oci://ghcr.io/kubewaf-io/charts/kubewaf-crowdsec/kubewaf-crowdsec \
  --version 0.1.0
```

Fields are in the [CrowdSecCollection reference](/docs/reference/generated/crowdseccollection).
