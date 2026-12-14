---
title: Getting started
description: Kind, Envoy Gateway, and a request that CRS blocks.
---

# Getting started

You need Docker, kind 0.33 or newer, kubectl, and Helm 3. This cluster uses node `kindest/node:v1.37.0` and Envoy Gateway v1.10.0. A normal request returns 200. A SQL injection in the query string returns 403.

## Cluster

```bash
kind create cluster --name kubewaf-docs --config - <<'EOF'
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
networking:
  kubeProxyMode: nftables
nodes:
  - role: control-plane
    image: kindest/node:v1.37.0
EOF
```

Use nftables. iptables mode on this node image needs `xt_statistic`. Without it, ClusterIP is not programmed and the webhook times out.

## Envoy Gateway

```bash
helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm \
  --version v1.10.0 \
  --namespace envoy-gateway-system --create-namespace \
  --wait --timeout 10m

curl -fsSL -o quickstart.yaml \
  https://github.com/envoyproxy/gateway/releases/download/v1.10.0/quickstart.yaml
kubectl apply -f quickstart.yaml
kubectl wait --for=condition=Available deployment/backend -n default --timeout 180s
```

The quickstart creates Gateway `eg`, HTTPRoute `backend`, and host `www.example.com`.

## Composer on the proxy

The Composer image is scratch and has no `cp`. Build a one-file image that copies `libcomposer.so`, load it into kind, and point the Gateway at this EnvoyProxy.

```bash
docker build -t composer-cp:0.13.0 -f - . <<'EOF'
FROM ghcr.io/tetratelabs/built-on-envoy/composer:0.13.0 AS src
FROM busybox:1.36
COPY --from=src /libcomposer.so /libcomposer.so
ENTRYPOINT ["cp", "/libcomposer.so", "/modules/libcomposer.so"]
EOF
kind load docker-image composer-cp:0.13.0 --name kubewaf-docs
```

```yaml
apiVersion: gateway.envoyproxy.io/v1alpha1
kind: EnvoyProxy
metadata:
  name: platform
  namespace: default
spec:
  provider:
    type: Kubernetes
    kubernetes:
      envoyDeployment:
        initContainers:
          - name: install-composer
            image: composer-cp:0.13.0
            command: ["cp", "/libcomposer.so", "/modules/libcomposer.so"]
            volumeMounts:
              - name: dynamic-modules
                mountPath: /modules
        pod:
          volumes:
            - name: dynamic-modules
              emptyDir: {}
        container:
          image: docker.io/envoyproxy/envoy:distroless-v1.40.2
          env:
            - name: GODEBUG
              value: cgocheck=0
          volumeMounts:
            - name: dynamic-modules
              mountPath: /etc/envoy/dynamic-modules
              readOnly: true
  dynamicModules:
    - name: composer
      source:
        type: Local
        local:
          path: /etc/envoy/dynamic-modules/libcomposer.so
      doNotClose: true
      loadGlobally: false
```

Save the manifest above as `envoyproxy.yaml`.

```bash
kubectl apply -f envoyproxy.yaml
kubectl patch gateway eg -n default --type merge -p \
  '{"spec":{"infrastructure":{"parametersRef":{"group":"gateway.envoyproxy.io","kind":"EnvoyProxy","name":"platform"}}}}'
```

Port-forward the Envoy Service. Kind does not assign a load balancer, so the Gateway stays `AddressNotAssigned`. The proxy still answers.

```bash
SVC=$(kubectl get svc -n envoy-gateway-system \
  -l gateway.envoyproxy.io/owning-gateway-name=eg \
  -o jsonpath='{.items[0].metadata.name}')
kubectl -n envoy-gateway-system port-forward "svc/${SVC}" 8888:80
```

## Operator

Install Envoy Gateway before this. CRD upgrades are on [Upgrades](/docs/install/upgrades).

```bash
VERSION=0.3.0-beta.1
helm upgrade --install kubewaf oci://ghcr.io/kubewaf-io/charts/kubewaf \
  --version "$VERSION" \
  --namespace kubewaf-system --create-namespace \
  --wait --timeout 5m
```

## WAFPolicy

With no CRS object, this policy uses the embedded CRS at paranoia 1 and an inbound anomaly threshold of 5. To change that, `ruleSetRefs` names a RuleSet and the RuleSet names a CRS object. The chain is on [CRS](/docs/configure/crs).

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: WAFPolicy
metadata:
  name: crs
  namespace: default
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: backend
  mode: Blocking
```

Save the manifest above as `wafpolicy.yaml`.

```bash
kubectl apply -f wafpolicy.yaml
kubectl wait --for=condition=Ready wafp/crs -n default --timeout 180s
```

## Requests

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -H 'Host: www.example.com' http://127.0.0.1:8888/
curl -sS -o /dev/null -w '%{http_code}\n' -H 'Host: www.example.com' \
  "http://127.0.0.1:8888/?id=1%27%20OR%20%271%27%3D%271"
```

The first command is 200. The SQL injection is 403. This object scores 47, grade D. See [Score](/docs/operate/score).

Next: [Rollout](/docs/operate/rollout), a shared [RuleSet](/docs/configure/rulesets), the [WAFPolicy reference](/docs/reference/generated/wafpolicy), or the [Headlamp plugin](/docs/install/headlamp).
