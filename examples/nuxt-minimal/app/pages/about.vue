<script setup lang="ts">
useHead({
  title: 'About the DS7 Nuxt fixture',
  meta: [
    {
      name: 'description',
      content:
        'About the small Nuxt site used to verify DS7 static generation and audits in continuous integration.',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'DS7 Fixture' },
    { property: 'og:locale', content: 'en_GB' },
    { property: 'og:title', content: 'About the DS7 Nuxt fixture' },
    {
      property: 'og:description',
      content: 'About the Nuxt fixture used to verify DS7 static generation and audits.',
    },
    { property: 'og:url', content: 'https://fixture.test/about' },
    { property: 'og:image', content: 'https://fixture.test/social.png' },
    { property: 'og:image:alt', content: 'DS7 Nuxt fixture' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: 'About the DS7 Nuxt fixture' },
    {
      name: 'twitter:description',
      content: 'About the Nuxt fixture used to verify DS7 static generation and audits.',
    },
    { name: 'twitter:image', content: 'https://fixture.test/social.png' },
  ],
  link: [{ rel: 'canonical', href: 'https://fixture.test/about' }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': 'https://fixture.test/about#page',
            name: 'About the DS7 Nuxt fixture',
            url: 'https://fixture.test/about',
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
                name: 'About',
                item: 'https://fixture.test/about',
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
    <h1>About the fixture</h1>
    <h2>Purpose of the integration example</h2>
    <p>
      This page gives the generated site enough internal structure for navigation and static audit
      checks. It represents a real Nuxt 4 application route rather than a synthetic HTML file, which
      lets maintainers verify framework behavior and DS7 validation together.
    </p>
    <p>
      The fixture is intentionally focused. It covers static generation, semantic landmarks,
      representative metadata, local navigation and asset discovery. It does not attempt to model
      every feature of a complete product, so failures remain easy to locate and diagnose.
    </p>
    <p>
      Maintainers can extend the example when a user-facing integration changes. Additional routes
      should keep consistent language, titles, descriptions, canonical links and accessible
      navigation. Keeping those details synchronized protects the long-term value of the continuous
      integration check.
    </p>
    <h2>Scope and boundaries</h2>
    <p>
      This example does not prove legal compliance, brand accuracy or every manual accessibility
      requirement. It proves the technical output contract that DS7 and Nuxt share. Project owners
      remain responsible for approved legal text, meaningful alternative text, data handling,
      consent decisions and manual review of interaction behavior.
    </p>
    <p>
      Keeping the fixture small makes repeated runs fast and makes failures easier to diagnose.
      Every added integration check should have a clear purpose, a reproducible command and an
      understandable failure message. This keeps automation useful instead of becoming a collection
      of opaque requirements.
    </p>
    <p>
      The same principle applies to dependency updates. A Nuxt upgrade should first pass the
      generated route, metadata and accessibility checks before a maintainer accepts the resulting
      framework output. A DS7 upgrade should also preserve the same checks and, when behavior
      intentionally changes, document that change in the fixture and the changelog.
    </p>
    <h2>Maintaining the example</h2>
    <p>
      Review this page as part of changes to Nuxt configuration, page structure, local navigation,
      global styles or generated asset discovery. Remove demonstration text when it no longer
      describes an intentional integration requirement. Add a named test for any new failure mode so
      future maintainers can identify why the coverage exists.
    </p>
  </main>
</template>
