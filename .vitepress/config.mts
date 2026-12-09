import { defineConfig } from 'vitepress'

const reference = [
  { text: 'Overview', link: '/docs/reference/' },
  { text: 'Protection', link: '/docs/reference/generated/protection' },
  { text: 'RuleSet', link: '/docs/reference/generated/ruleset' },
  { text: 'CRS', link: '/docs/reference/generated/crs' },
  { text: 'Exclusion', link: '/docs/reference/generated/exclusion' },
  { text: 'SecRule', link: '/docs/reference/generated/secrule' },
  { text: 'SecAction', link: '/docs/reference/generated/secaction' },
  { text: 'Include', link: '/docs/reference/generated/include' },
  { text: 'SecPolicy', link: '/docs/reference/generated/secpolicy' },
  { text: 'Score API', link: '/docs/reference/score-api' },
  { text: 'Helm values', link: '/docs/reference/helm' },
  { text: 'Kyverno policies', link: '/docs/reference/kyverno' },
  { text: 'Labels', link: '/docs/reference/labels' },
  { text: 'Metrics', link: '/docs/reference/metrics' },
  { text: 'Conditions', link: '/docs/reference/conditions' },
]

export default defineConfig({
  outDir: 'dist',
  title: 'kubeWAF',
  description: 'Kubernetes operator that attaches OWASP CRS, through Coraza, to Envoy Gateway.',
  lang: 'en-US',
  cleanUrls: true,
  // Keep site data and the page hash map in an external file. An inline
  // script is blocked by the image's script-src 'self' policy.
  metaChunk: true,
  lastUpdated: false,
  ignoreDeadLinks: false,
  srcExclude: ['README.md', 'schema/**', 'examples/**', 'scripts/**', 'snippets/**'],
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/assets/logo-icon.svg' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/assets/favicon-32x32.png' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/assets/apple-touch-icon.png' }],
    ['meta', { name: 'theme-color', content: '#f7f6f3' }],
    ['meta', { property: 'og:site_name', content: 'kubeWAF' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:image', content: 'https://kubewaf.io/assets/logo-full.png' }],
    ['meta', { name: 'author', content: 'buzz-IT GmbH' }],
  ],
  themeConfig: {
    logo: '/assets/logo-icon.svg',
    siteTitle: 'kubeWAF',
    outline: { level: [2, 3] },
    search: { provider: 'local' },
    nav: [
      { text: 'Docs', link: '/docs/' },
      { text: 'Reference', link: '/docs/reference/' },
      { text: 'GitHub', link: 'https://github.com/kubewaf-io/kubewaf' },
    ],
    sidebar: {
      '/docs/': [
        {
          text: 'Start',
          items: [
            { text: 'Overview', link: '/docs/' },
            { text: 'Getting started', link: '/docs/getting-started' },
            { text: 'Architecture', link: '/docs/architecture' },
            { text: 'Versions', link: '/docs/versions' },
          ],
        },
        {
          text: 'Concepts',
          items: [
            { text: 'Protection', link: '/docs/concepts/protection' },
            { text: 'Rules and RuleSets', link: '/docs/concepts/rulesets' },
            { text: 'CRS', link: '/docs/concepts/crs' },
            { text: 'Exclusions', link: '/docs/concepts/exclusions' },
            { text: 'Score', link: '/docs/concepts/score' },
          ],
        },
        {
          text: 'Platform',
          items: [
            { text: 'Install on Envoy Gateway', link: '/docs/platform/install' },
            { text: 'Other gateways', link: '/docs/platform/other-gateways' },
            { text: 'Upgrades', link: '/docs/platform/upgrades' },
            { text: 'High availability', link: '/docs/platform/ha' },
            { text: 'Observability', link: '/docs/platform/observability' },
            { text: 'Troubleshooting', link: '/docs/platform/troubleshooting' },
            { text: 'Uninstall', link: '/docs/platform/uninstall' },
          ],
        },
        {
          text: 'Security',
          items: [
            { text: 'Tune CRS', link: '/docs/security/crs-tuning' },
            { text: 'Shared baselines', link: '/docs/security/baselines' },
            { text: 'Exclusions and cost', link: '/docs/security/exclusions' },
            { text: 'Minimum score', link: '/docs/security/minimum-score' },
            { text: 'Roll out blocking', link: '/docs/security/rollout' },
          ],
        },
        {
          text: 'Applications',
          items: [
            { text: 'Protect a route', link: '/docs/apps/protect' },
            { text: 'Use a shared baseline', link: '/docs/apps/baseline' },
            { text: 'Custom rules', link: '/docs/apps/custom-rules' },
            { text: 'Status and false positives', link: '/docs/apps/status' },
            { text: 'Example: Immich', link: '/docs/apps/immich' },
          ],
        },
        { text: 'Reference', items: reference },
      ],
    },
    footer: {
      message: 'Apache License 2.0. API v1alpha1.',
      copyright: 'buzz-IT GmbH, Belp',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/kubewaf-io/kubewaf' },
    ],
  },
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
})
