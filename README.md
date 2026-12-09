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

The site is VitePress. GitHub Pages and Netlify both publish `dist/`. Netlify's build is `netlify.toml`. GitHub Pages is `.github/workflows/deploy.yml`.

API status: `v1alpha1`. The operator programs Envoy Gateway. Cilium and Istio are not data-plane providers.

## Moving this tree

The site is one directory: npm project, `docs/`, `examples/`, `schema/`, `scripts/`, and `.vitepress/`. Paths inside it are relative to that directory. Nothing reaches outside it. Public URLs (`/docs/...`) are the published site, not the git layout.

To put it in `kubewaf-io/kubewaf` later, copy this directory in as a unit, for example `website/`. Do not merge these markdown files into the operator's existing `docs/` folder. That folder is operator design notes, and the public docs already use the URL prefix `/docs`.

Then:

1. Set `SITE_DIR` in `.github/workflows/ci.yml` and `deploy.yml` from `.` to `website` (both the `env` value and, if the workflow files themselves move, their location). Set `base` in `netlify.toml` to the same folder.
2. Point Pages at `website/dist`.
3. Keep `npm ci`, `python3 scripts/generate-reference.py`, and `npm run build` running with that directory as the working directory. `requirements.txt` is the only Python dependency.
4. Regenerate `schema/crds/` from the operator chart when the API changes (`make reference`). The committed schemas are what the site builds from, so CI does not need a second checkout.
