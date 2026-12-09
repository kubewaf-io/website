<template>
  <div class="path-fallback">
    <p>Client, Envoy Gateway, Coraza and the CRS, the HTTPRoute, then the app. A normal request is forwarded (200). A SQL injection stops in the WAF (403, rule 942100, anomaly score 5).</p>
  </div>
</template>

<style scoped>
.path-fallback {
  margin-top: 18px;
  padding: 16px 18px;
  border: 1px solid var(--kw-line, #e4dfd4);
  border-radius: 12px;
  color: var(--kw-muted, #57534e);
  line-height: 1.5;
}
</style>
