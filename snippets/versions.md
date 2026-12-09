These pages match kubeWAF commit `131bdff44593`, the head of [pull request 191](https://github.com/kubewaf-io/kubewaf/pull/191).

| Artifact | This commit | Published today |
| --- | --- | --- |
| Helm chart | `oci://ghcr.io/kubewaf-io/charts/kubewaf` version `0.0.0-131bdff44593` | Not in the registry yet. `helm show chart` returns `not found`. |
| Image | `ghcr.io/kubewaf-io/kubewaf:sha-131bdff44593` | Not in the registry yet. |
| Chart.yaml version | `0.2.0-alpha.1` | Not in the registry. Do not pass `--version 0.2.0-alpha.1`. |

The preview workflow tags a chart `0.0.0-<first 12 characters of the commit>` and an image `sha-<those characters>`, and sets `appVersion` to the image tag. An empty `image.tag` then selects that image. `0.0.0-3b16e5c9b7ab` is an older preview that is in the registry. It still accepts inline `spec.crs`, which this commit removed. Do not install it for these pages.

Envoy Gateway in these pages is `v1.10.0`. The dynamic module is `ghcr.io/tetratelabs/built-on-envoy/composer:0.13.0` on `docker.io/envoyproxy/envoy:distroless-v1.40.2`. The embedded rule set is OWASP CRS 4.25.0. The kind node image is `kindest/node:v1.37.0` with kind `v0.33.0` or newer.

Install Envoy Gateway before the operator. If the operator starts first, it logs that `EnvoyExtensionPolicy`, `Gateway`, `HTTPRoute`, `EnvoyProxy`, and `BackendTrafficPolicy` must exist before the process starts, and it does not pick them up later. Restart the Deployment after those CRDs exist.
