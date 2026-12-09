# kubeWAF website

Documentation and product site for [kubeWAF](https://github.com/kubewaf-io/kubewaf), the Kubernetes WAF operator from buzz-IT GmbH.

The pages match operator commit `131bdff44593` (pull request 191). CRD reference pages are generated from `schema/crds/`.

```bash
npm ci
npm run dev
```

```bash
make reference   # regenerate docs/reference/generated from schema/crds
make check       # fail if the generated pages drifted
npm run build
npm run links
```

The site is VitePress. The container image is `ghcr.io/kubewaf-io/website`. GitHub Pages still deploys `dist/` from `main` (`.github/workflows/deploy.yml`). The image workflow is `.github/workflows/image.yml`.

API status: `v1alpha1`. The operator programs Envoy Gateway. Cilium and Istio are not data-plane providers.

## Moving this tree

The site is one directory: npm project, `docs/`, `examples/`, `schema/`, `scripts/`, and `.vitepress/`. Paths inside it are relative to that directory. Nothing reaches outside it. Public URLs (`/docs/...`) are the published site, not the git layout.

To put it in `kubewaf-io/kubewaf` later, copy this directory in as a unit, for example `website/`. Do not merge these markdown files into the operator's existing `docs/` folder. That folder is operator design notes, and the public docs already use the URL prefix `/docs`.

Then:

1. Set `SITE_DIR` in `.github/workflows/ci.yml`, `deploy.yml`, and `image.yml` from `.` to `website`.
2. Point Pages at `website/dist`. The image workflow already uses `SITE_DIR` as the Docker context.
3. Keep `npm ci`, `python3 scripts/generate-reference.py`, and `npm run build` running with that directory as the working directory. `requirements.txt` is the only Python dependency.
4. Regenerate `schema/crds/` from the operator chart when the API changes (`make reference`). The committed schemas are what the site builds from, so CI does not need a second checkout.

## Container image

```bash
docker build -t kubewaf-website .
docker run --rm -p 8080:8080 kubewaf-website
```

Open http://127.0.0.1:8080. The process listens on 8080 and runs as uid 101. A read-only root filesystem works when `/tmp` and `/var/cache/nginx` are writable:

```bash
docker run --rm --read-only \
  --tmpfs /tmp --tmpfs /var/cache/nginx \
  -p 8080:8080 kubewaf-website
```

GitHub Actions pushes `linux/amd64` and `linux/arm64` to `ghcr.io/kubewaf-io/website`:

| When | Tags |
| --- | --- |
| Push to `main`, and a pull request from this repository | `sha-<first 12 characters of the commit>` |
| Push to `main` | `latest` as well |
| Git tag `vX.Y.Z` | that tag, plus `X.Y.Z`, `X.Y`, and `X` |
| Pull request from a fork | the image is built and not pushed |

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kubewaf-website
spec:
  replicas: 2
  selector:
    matchLabels:
      app: kubewaf-website
  template:
    metadata:
      labels:
        app: kubewaf-website
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 101
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: website
          image: ghcr.io/kubewaf-io/website:sha-<sha12>
          ports:
            - name: http
              containerPort: 8080
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          readinessProbe:
            httpGet:
              path: /
              port: http
          volumeMounts:
            - name: tmp
              mountPath: /tmp
            - name: cache
              mountPath: /var/cache/nginx
      volumes:
        - name: tmp
          emptyDir: {}
        - name: cache
          emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: kubewaf-website
spec:
  selector:
    app: kubewaf-website
  ports:
    - name: http
      port: 80
      targetPort: http
```
