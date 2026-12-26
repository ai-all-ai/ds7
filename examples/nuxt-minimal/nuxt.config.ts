export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  // in a project: modules: ['@ai.all/ds7/nuxt']
  modules: ['../../nuxt/module.mjs'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'robots', content: 'index, follow' },
        { name: 'theme-color', content: '#ffffff' },
      ],
      link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    },
  },
  nitro: {
    compressPublicAssets: { brotli: true, gzip: true },
    prerender: {
      crawlLinks: true,
      failOnError: true,
    },
  },
});
