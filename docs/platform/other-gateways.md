---
title: Other gateways
description: Cilium and Istio are not data planes this operator programs.
---

# Other gateways

Not supported. The provider registry contains Envoy Gateway only. There is no Cilium provider and no Istio provider. A Protection can name a Gateway from either project. The controller then looks for an Envoy Gateway `EnvoyProxy` and writes an `EnvoyExtensionPolicy`, which those gateways do not consume.

A GatewayClass `cilium` with no EnvoyProxy parametersRef was applied on the test cluster. The Protection stayed:

```text
EngineReady=False/ModuleMissing Gateway and GatewayClass have no EnvoyProxy parametersRef
Programmed=False/ModuleMissing extension policy removed because the engine is not ready
```

Traffic on that Gateway is not inspected. Istio takes the same path. Installing either product as a CNI does not change it.

Use Envoy Gateway for the WAF. A rule that must cover many namespaces is a Kyverno policy, not a kubeWAF kind. `ClusterProtectionPolicy` and `ClusterRuleSet` are not in this API.
