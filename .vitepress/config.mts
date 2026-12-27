import { defineConfig } from 'vitepress'

const crds = [
  { text: 'WAFPolicy', link: '/docs/reference/generated/wafpolicy' },
  { text: 'RuleSet', link: '/docs/reference/generated/ruleset' },
  { text: 'CrowdSecCollection', link: '/docs/reference/generated/crowdseccollection' },
  { text: 'CRS', link: '/docs/reference/generated/crs' },
  { text: 'Exclusion', link: '/docs/reference/generated/exclusion' },
  { text: 'SecRule', link: '/docs/reference/generated/secrule' },
  { text: 'SecAction', link: '/docs/reference/generated/secaction' },
  { text: 'Include', link: '/docs/reference/generated/include' },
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
    ['link', { rel: 'alternate', type: 'application/atom+xml', title: 'kubeWAF blog', href: '/blog/feed.xml' }],
  ],
  themeConfig: {
    logo: '/assets/logo-icon.svg',
    siteTitle: 'kubeWAF',
    outline: { level: [2, 3] },
    search: { provider: 'local' },
    nav: [
      { text: 'Overview', link: '/docs/overview/', activeMatch: '/docs/overview/' },
      { text: 'Install', link: '/docs/install/envoy-gateway', activeMatch: '/docs/install/' },
      { text: 'Configure', link: '/docs/configure/wafpolicy', activeMatch: '/docs/configure/' },
      { text: 'Operate', link: '/docs/operate/score', activeMatch: '/docs/operate/' },
      { text: 'Reference', link: '/docs/reference/', activeMatch: '/docs/reference/' },
      { text: 'Blog', link: '/blog/', activeMatch: '/blog/' },
      { text: 'Contact', link: 'mailto:hello@kubewaf.io' },
      { text: 'GitHub', link: 'https://github.com/kubewaf-io/kubewaf' },
    ],
    sidebar: {
      '/docs/': [
        {
          text: 'Overview',
          collapsed: false,
          items: [
            { text: 'What is kubeWAF', link: '/docs/overview/' },
            { text: 'Getting started', link: '/docs/overview/getting-started' },
          ],
        },
        {
          text: 'Install',
          collapsed: false,
          items: [
            { text: 'Envoy Gateway', link: '/docs/install/envoy-gateway' },
            { text: 'Helm values', link: '/docs/install/helm' },
            { text: 'Upgrades', link: '/docs/install/upgrades' },
            { text: 'Headlamp', link: '/docs/install/headlamp' },
          ],
        },
        {
          text: 'Configure',
          collapsed: false,
          items: [
            { text: 'WAFPolicy', link: '/docs/configure/wafpolicy' },
            { text: 'RuleSets', link: '/docs/configure/rulesets' },
            { text: 'CrowdSec', link: '/docs/configure/crowdsec' },
            { text: 'CRS', link: '/docs/configure/crs' },
            { text: 'Exclusions', link: '/docs/configure/exclusions' },
            { text: 'Custom rules', link: '/docs/configure/custom-rules' },
            { text: 'Example: Immich', link: '/docs/configure/immich' },
          ],
        },
        {
          text: 'Operate',
          collapsed: false,
          items: [
            { text: 'Score', link: '/docs/operate/score' },
            { text: 'Minimum score', link: '/docs/operate/minimum-score' },
            { text: 'Rollout', link: '/docs/operate/rollout' },
            { text: 'Observability', link: '/docs/operate/observability' },
            { text: 'Troubleshooting', link: '/docs/operate/troubleshooting' },
          ],
        },
        {
          text: 'Reference',
          collapsed: false,
          items: [
            { text: 'CRDs', link: '/docs/reference/', collapsed: false, items: crds },
            { text: 'Conditions', link: '/docs/reference/conditions' },
            { text: 'Labels', link: '/docs/reference/labels' },
            { text: 'Metrics', link: '/docs/reference/metrics' },
            { text: 'Score API', link: '/docs/reference/score-api' },
          ],
        },
      ],
    },
    footer: {
      message: 'Apache License 2.0. API v1alpha1. <a href="/blog/">Blog</a> <a href="mailto:hello@kubewaf.io">Contact</a>',
      copyright: 'buzz-IT GmbH, Belp',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/kubewaf-io/kubewaf' },
    ],
  },
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
  // Vite inlines assets under 4 KB as data: URIs. Fontsource v6 ships
  // extra/vietnamese woff2 subsets below that size, and font-src 'self'
  // blocks data: fonts. Keep every font as a file.
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
})
