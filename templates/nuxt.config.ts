/**
 * DS7 reference Nuxt 4 configuration, ready to run. `ds7 init` writes it into a new project.
 * Static generation, inlined component CSS, pre-compressed output, a draft closed to search engines.
 */
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  css: ['~/assets/css/main.css'],

  modules: [
    // While the site has no address the build is a draft: every page says noindex and robots.txt closes the site.
    // With an address it writes sitemap.xml and robots.txt from the built pages. Set NUXT_PUBLIC_SITE_URL=https://your-domain
    // for the build, or seo.site in ds7.config.json. Working pages (seo.internal: /ui, /ds) stay out of the build.
    '@ai.all/ds7/nuxt',
    // Optional build optimizer (03-performance-web-vitals/DS-INTEGRATION.md): Vite JS/CSS minification and the
    // pre-compressed files below, unless set here. Off until uncommented.
    // '@ai.all/ds/nuxt',
  ],

  // Critical CSS, see 03-performance-web-vitals/CRITICAL-CSS.md. This is the Nuxt 4 default, written out so the
  // behaviour does not change silently with a framework update: component styles are inlined, global CSS is linked.
  features: {
    inlineStyles: (id?: string) => !!id && id.includes('.vue'),
  },

  experimental: {
    viewTransition: false,
  },

  // Texts and languages (05-internationalization/I18N-ARCHITECTURE.md): npm install --save-dev @nuxtjs/i18n, add
  // '@nuxtjs/i18n' to modules after '@ai.all/ds7/nuxt' and uncomment. Add a second language when the texts of the first one are ready.
  // i18n: {
  //   strategy: 'prefix_except_default',
  //   defaultLocale: 'en',
  //   locales: [{ code: 'en', language: 'en-GB', name: 'English', file: 'en.ts' }],
  //   detectBrowserLanguage: false,
  // },
  // A text that is not translated yet is shown in the first language with this file, i18n/i18n.config.ts:
  //   export default defineI18nConfig(() => ({ fallbackLocale: 'en' }));

  app: {
    head: {
      htmlAttrs: { lang: 'en' }, // the language of the pages
      meta: [
        // { name: 'theme-color', content: '#f7f5ef' }, // the page background of docs/BRAND.md
        { name: 'color-scheme', content: 'light' },
        // a draft gets noindex instead, see '@ai.all/ds7/nuxt' above
        { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1' },
      ],
      link: [
        // The icon set and its tags: 04-seo-ai-optimization/ICONS-AND-ERROR-PAGES.md. Uncomment when the files exist.
        // { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        // Preload the brand font used on the first screen (see 03-performance-web-vitals/FONTS-ZERO-CLS.md):
        // { rel: 'preload', href: '/fonts/[brand-font].woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
      ],
    },
  },

  nitro: {
    // Pre-compressed .br and .gz next to every file, served by the web server without compressing on each request.
    // See 03-performance-web-vitals/DELIVERY-AND-CACHING.md.
    compressPublicAssets: { brotli: true, gzip: true },
    prerender: {
      crawlLinks: true,
      failOnError: true, // a broken link or a failing page stops the build instead of shipping a 404
    },
  },

  typescript: {
    strict: true,
  },
});
