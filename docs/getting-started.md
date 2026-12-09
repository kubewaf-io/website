---
title: Getting started
description: Kind, Envoy Gateway, and a request that CRS blocks.
outline: [2, 3]
---

# Getting started

This stands up a kind cluster, Envoy Gateway, and one Protection. A normal request returns 200. A SQL injection in the query string returns 403.

Image pulls dominate the first run. The cluster tests for these pages used kind `v0.33.0`, node `kindest/node:v1.37.0`, and Envoy Gateway `v1.10.0`. Versions are in [Versions](/docs/versions).

You need Docker, kind 0.33 or newer, kubectl, and Helm 3. The operator install below builds commit `131bdff44593`. That commit's preview chart is not in the registry yet. Install Envoy Gateway before the operator.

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

`kubeProxyMode: nftables` matches the operator end-to-end test. iptables mode needs the `xt_statistic` kernel module. Without it, ClusterIP is never programmed and the admission webhook times out.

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

The quickstart creates Gateway `eg`, HTTPRoute `backend`, and a hostname of `www.example.com`.

## Composer on the proxy

kubeWAF does not install the Coraza module. The platform EnvoyProxy does. The published Composer image is scratch and has no `cp`, so the init container is a small image that only copies `libcomposer.so`.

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

```bash
kubectl apply -f envoyproxy.yaml
kubectl patch gateway eg -n default --type merge -p \
  '{"spec":{"infrastructure":{"parametersRef":{"group":"gateway.envoyproxy.io","kind":"EnvoyProxy","name":"platform"}}}}'
```

Kind does not assign a load balancer address. The Gateway then stays `Programmed=False` with reason `AddressNotAssigned`. The proxy still serves traffic. Port-forward is enough to test it. You do not need the Gateway condition to be True.

Run the port-forward in a second terminal. It stays in the foreground.

```bash
SVC=$(kubectl get svc -n envoy-gateway-system \
  -l gateway.envoyproxy.io/owning-gateway-name=eg \
  -o jsonpath='{.items[0].metadata.name}')
kubectl -n envoy-gateway-system port-forward "svc/${SVC}" 8888:80
```

To make the Gateway Programmed, give that Service an address. [cloud-provider-kind](https://github.com/kubernetes-sigs/cloud-provider-kind) or MetalLB will do it. The operator's own kind test patches the Service status with the node IP instead:

```bash
NODE_IP=$(docker inspect -f '{{range.NetworkSettings.Networks}}{{.IPAddress}}{{end}}' kubewaf-docs-control-plane)
kubectl patch svc "$SVC" -n envoy-gateway-system --subresource=status --type merge \
  -p '{"status":{"loadBalancer":{"ingress":[{"ip":"'"$NODE_IP"'"}]}}}'
```

## Operator

```bash
git clone https://github.com/kubewaf-io/kubewaf.git
cd kubewaf
git checkout 131bdff44593

CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -o bin/operator ./cmd/operator
docker build -t ghcr.io/kubewaf-io/kubewaf:sha-131bdff44593 -f Dockerfile.operator bin
kind load docker-image ghcr.io/kubewaf-io/kubewaf:sha-131bdff44593 --name kubewaf-docs

helm upgrade --install kubewaf charts/kubewaf \
  --namespace kubewaf-system --create-namespace \
  --set image.repository=ghcr.io/kubewaf-io/kubewaf \
  --set image.tag=sha-131bdff44593 \
  --set image.pullPolicy=IfNotPresent \
  --wait --timeout 5m
```

`image.pullPolicy=IfNotPresent` keeps kind on the image you loaded. When the registry tag exists, see [Versions](/docs/versions) for the OCI install and drop the Go build.

## Protection

With no `CRS` object, paranoia is 1 and the inbound anomaly threshold stays at the CRS default of 5.

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: Protection
metadata:
  name: crs
  namespace: default
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: backend
  mode: Blocking
  inspection: RequestOnly
  requestBodyAccess: true
  responseBodyAccess: false
```

```bash
kubectl apply -f protection.yaml
kubectl wait --for=condition=Ready protection/crs -n default --timeout 180s
```

## Requests

With the port-forward from above still running:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -H 'Host: www.example.com' http://127.0.0.1:8888/
curl -sS -o /dev/null -w '%{http_code}\n' -H 'Host: www.example.com' \
  "http://127.0.0.1:8888/?id=1%27%20OR%20%271%27%3D%271"
curl -sS -o /dev/null -w '%{http_code}\n' -H 'Host: www.example.com' \
  "http://127.0.0.1:8888/?q=%3Cscript%3Ealert(1)%3C/script%3E"
```

The first command is 200. The SQL injection and the script tag are 403. This holds while the Gateway reports `AddressNotAssigned`.

`status.score` on this object is paranoia 1, Blocking, RequestOnly, and request body access: 20 + 15 + 4 + 8 = 47, grade D. Nothing has been removed yet.

```bash
kubectl get protection crs -n default \
  -o jsonpath='{.status.score.grade}{" "}{.status.score.value}{"\n"}'
```

Next: [DetectionOnly](/docs/security/rollout), a [shared baseline](/docs/apps/baseline), or the [field reference](/docs/reference/generated/protection).
