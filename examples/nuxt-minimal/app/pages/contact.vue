<script setup lang="ts">
useHead({
  title: 'Contact the DS7 Nuxt fixture',
  meta: [
    {
      name: 'description',
      content:
        'Contact information for the small Nuxt site used to verify DS7 static generation and audits.',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'DS7 Fixture' },
    { property: 'og:locale', content: 'en_GB' },
    { property: 'og:title', content: 'Contact the DS7 Nuxt fixture' },
    {
      property: 'og:description',
      content: 'Contact the maintainers of the Nuxt fixture used to verify DS7 static generation.',
    },
    { property: 'og:url', content: 'https://fixture.test/contact' },
    { property: 'og:image', content: 'https://fixture.test/social.png' },
    { property: 'og:image:alt', content: 'DS7 Nuxt fixture' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'Contact the DS7 Nuxt fixture' },
    {
      name: 'twitter:description',
      content: 'Contact the maintainers of the Nuxt fixture used to verify DS7 static generation.',
    },
    { name: 'twitter:image', content: 'https://fixture.test/social.png' },
  ],
  link: [{ rel: 'canonical', href: 'https://fixture.test/contact' }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': 'https://fixture.test/contact#page',
            name: 'Contact the DS7 Nuxt fixture',
            url: 'https://fixture.test/contact',
          },
          {
            '@type': 'Organization',
            '@id': 'https://fixture.test/#organization',
            name: 'DS7 Fixture',
            url: 'https://fixture.test/',
            logo: 'https://fixture.test/social.png',
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://fixture.test/' },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Contact',
                item: 'https://fixture.test/contact',
              },
            ],
          },
        ],
      }),
    },
  ],
});
</script>

<template>
  <main id="main">
    <h1>Contact the fixture</h1>
    <h2>How route validation works</h2>
    <p>
      Use this route to verify crawlable links and static page generation. Nuxt prerenders the page
      to a standalone HTML file, while DS7 reads the generated output rather than only the source
      application.
    </p>
    <p>
      This approach catches differences that can appear between development and deployment. It
      verifies that the same navigation remains available after JavaScript and framework output are
      separated, and it confirms that local links resolve in the final static structure.
    </p>
    <p>
      For a real project, replace this demonstration route with the applicable contact or support
      process. Keep the content useful, avoid placeholder-only pages and preserve the metadata and
      heading structure needed by the static audit.
    </p>
    <h2>Deployment expectations</h2>
    <p>
      The route should remain available through normal navigation and through direct loading on the
      static host. The deployment platform should preserve canonical paths, serve the robots and
      sitemap files, and return the correct status code for unknown routes. Compression and cache
      behavior belong to the delivery layer and can be checked separately.
    </p>
    <p>
      This fixture provides only the source and output baseline. A production review should also
      test redirects, TLS, headers, privacy scripts, consent behavior and the actual host response.
      Those checks make browser-facing behavior as visible as generated HTML and assets.
    </p>
    <p>
      Route validation should be repeated after a framework upgrade and after changes to deployment
      configuration. A generated route can look correct in development while failing under static
      hosting if the link format, base path or server fallback differs. The fixture catches the
      framework and output contract while the host-specific delivery check examines the deployed
      response.
    </p>
    <h2>Review checklist</h2>
    <p>
      Confirm that the title and description remain specific, the canonical URL is correct, every
      internal link resolves and the page has useful headings and landmarks. Review the generated
      HTML and assets, then test keyboard navigation and browser console behavior. Keep this
      technical check separate from legal and editorial approval.
    </p>
  </main>
</template>
