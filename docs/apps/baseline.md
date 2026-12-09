---
title: Use a shared baseline
description: Attach the platform RuleSet to your route with a ReferenceGrant.
---

# Use a shared baseline

Ask the platform team for the RuleSet name and for a ReferenceGrant whose `from` is your namespace and kind `Protection`. You then add one `ruleSetRef`. You do not copy their SecRules.

This manifest is the small version used against the getting-started route. The RuleSet lives in `waf-system`. The Protection stays in `default`, next to HTTPRoute `backend`. It blocks a scanner User-Agent from the shared rule, and it picks up the baseline CRS at paranoia 2.

<<< @/examples/shared/baseline.yaml

```bash
kubectl apply -f baseline.yaml
kubectl wait --for=condition=Ready protection/edge -n default --timeout 180s
```

Remove the ReferenceGrant and apply again. The Protection is rejected, or a stored one goes `RulesResolved=False` with `RefNotPermitted`, and the EnvoyExtensionPolicy is deleted. Put the grant back before you expect 403s.

A scanner User-Agent is denied by the shared SecRule, including when the Protection is only attaching the baseline:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' \
  -H 'Host: www.example.com' \
  -H 'User-Agent: sqlmap/1.0' \
  "http://${NODE_IP}:${PORT}/"
```

That is 403. A normal browser User-Agent on `/` is 200.

The score gains the baseline once, +15, and paranoia 2 is +30 instead of +20. Defaults otherwise: 30 + 15 + 4 + 8 + 15 = 72, grade C.

Your own exclusions go in a second RuleSet in your namespace, or in `customRules` if they should not be shared. The Immich layout does both the baseline and the local override. See [Example: Immich](/docs/apps/immich).
