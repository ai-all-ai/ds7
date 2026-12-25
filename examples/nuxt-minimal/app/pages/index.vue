<script setup lang="ts">
useHead({
  title: 'DS7 Nuxt integration fixture',
  meta: [
    {
      name: 'description',
      content:
        'A small, accessible Nuxt 4 site used to verify DS7 generation and static output audits in continuous integration.',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'DS7 Fixture' },
    { property: 'og:locale', content: 'en_GB' },
    { property: 'og:title', content: 'DS7 Nuxt integration fixture' },
    {
      property: 'og:description',
      content:
        'A small, accessible Nuxt 4 site used to verify DS7 generation and static output audits.',
    },
    { property: 'og:url', content: 'https://fixture.test/' },
    { property: 'og:image', content: 'https://fixture.test/social.png' },
    { property: 'og:image:alt', content: 'DS7 Nuxt fixture' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'DS7 Nuxt integration fixture' },
    {
      name: 'twitter:description',
      content:
        'A small, accessible Nuxt 4 site used to verify DS7 generation and static output audits.',
    },
    { name: 'twitter:image', content: 'https://fixture.test/social.png' },
  ],
  link: [{ rel: 'canonical', href: 'https://fixture.test/' }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://fixture.test/#organization',
            name: 'DS7 Fixture',
            url: 'https://fixture.test/',
            logo: 'https://fixture.test/social.png',
          },
          {
            '@type': 'WebPage',
            '@id': 'https://fixture.test/#page',
            name: 'DS7 Nuxt integration fixture',
            url: 'https://fixture.test/',
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://fixture.test/',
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
    <h1>DS7 Nuxt integration fixture</h1>
    <p>
      This generated page proves that Nuxt, the DS7 build optimizer and the static output auditors
      work together in a real continuous integration run.
    </p>
    <h2>Reliable quality checks</h2>
    <p>
      The fixture contains semantic landmarks, an accessible language, a descriptive title and
      representative local navigation. It is small enough to run quickly while still covering HTML
      structure, SEO metadata, accessibility requirements and delivery output.
    </p>
    <p>
      Every route is available as static HTML after the Nuxt generation step. That makes the audit
      representative of a deployed site instead of a browser-only development page. The build also
      leaves source assets and generated assets in clearly separate locations.
    </p>
    <p>
      Automated checks can identify missing titles, duplicate routes, broken landmarks and delivery
      problems, but they cannot replace a manual accessibility review. The fixture therefore
      includes keyboard focus styles and reduced-motion behavior alongside machine-readable
      metadata.
    </p>
    <p>
      By keeping this example intentionally small, maintainers can add or remove one requirement at
      a time. A failed fixture build makes the underlying Nuxt, DS7 or audit integration observable
      in pull requests before changes reach a release.
    </p>
    <p>
      The example also demonstrates how metadata survives prerendering, how internal links are
      represented in generated HTML and how static assets remain discoverable. These details give
      pull request reviewers evidence that the complete publication pipeline remains healthy after
      dependency or configuration changes.
    </p>
    <p>
      Before production use, a team would replace the demonstration copy, add real structured data
      and approve the applicable privacy, accessibility and legal requirements. Those decisions
      belong to the project owner, but the automated fixture establishes a reliable baseline for the
      technical implementation.
    </p>
    <h2>What maintainers verify</h2>
    <p>
      The generated route is checked for language, title, description, canonical metadata,
      structured data and crawlable navigation. It is also checked for basic heading structure,
      content quantity, local landmarks and asset references. These checks help a review identify
      regressions that may otherwise remain invisible until a site is published.
    </p>
  </main>
</template>
