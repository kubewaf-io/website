---
title: Versions
description: Chart, image, and gateway versions these pages were written against, and how to switch to a release.
---

# Versions

<!--@include: ../snippets/versions.md-->

## Install from a checkout of that commit

This is the install used to test these pages. The preview workflow for `131bdff44593` had not published the OCI chart or image when the cluster tests ran.

```bash
git clone https://github.com/kubewaf-io/kubewaf.git
cd kubewaf
git checkout 131bdff44593

CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -o bin/operator ./cmd/operator
docker build -t ghcr.io/kubewaf-io/kubewaf:sha-131bdff44593 -f Dockerfile.operator bin

helm upgrade --install kubewaf charts/kubewaf \
  --namespace kubewaf-system --create-namespace \
  --set image.repository=ghcr.io/kubewaf-io/kubewaf \
  --set image.tag=sha-131bdff44593 \
  --set image.pullPolicy=IfNotPresent
```

`go.mod` says Go 1.27.3. A newer or slightly older Go toolchain downloads that version when `GOTOOLCHAIN=auto`.

Load the image into kind before the pods start, or the node will try to pull `sha-131bdff44593` from the registry:

```bash
kind load docker-image ghcr.io/kubewaf-io/kubewaf:sha-131bdff44593 --name kubewaf-docs
```

## After this commit is published

The preview workflow will tag the chart `0.0.0-131bdff44593` and the image `sha-131bdff44593`, and set `appVersion` to that image tag. An empty `image.tag` then selects the image. On 9 December 2026 neither tag was in GHCR. `0.2.0-alpha.1`, the version in `Chart.yaml`, was not there either. `0.0.0-3b16e5c9b7ab` was there and still has inline `spec.crs`. These pages do not use it.

When `helm show chart oci://ghcr.io/kubewaf-io/charts/kubewaf --version 0.0.0-131bdff44593` prints a chart, install with:

```bash
helm upgrade --install kubewaf oci://ghcr.io/kubewaf-io/charts/kubewaf \
  --version 0.0.0-131bdff44593 \
  --namespace kubewaf-system --create-namespace
```

## Switch to a later release

Replace `0.0.0-131bdff44593` with the released chart version. If that chart's `appVersion` is the image tag, leave `image.tag` empty. If you pin the image yourself, set `image.tag` to the same release. CRD upgrades are a separate step. See [Upgrades](/docs/platform/upgrades).
