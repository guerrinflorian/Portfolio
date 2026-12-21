// Auteur : GUERRINF - Florian Guerrin
// Configuration Nuxt 3 - portfolio statique SSG

export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  devtools: { enabled: false },

  // Génération statique
  ssr: true,

  // Composants : ceux du carnet de mariage sont nommés sans préfixe de dossier (MBouton, MChamp…)
  components: [
    { path: '~/components/mariage', pathPrefix: false },
    '~/components',
  ],

  // Composables du carnet de mariage (sous-dossier)
  imports: {
    dirs: ['composables/mariage'],
  },

  // Carnet de mariage : jamais indexé ; pages publiques des invités sous /m/<jeton>
  routeRules: {
    '/mariage/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/m/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
  },

  // Modules
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
  ],

  // CSS global
  css: ['~/assets/css/main.css', 'flag-icons/css/flag-icons.min.css'],

  // Configuration app
  app: {
    head: {
      title: 'Florian Guerrin - Developpeur Full-Stack',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Portfolio de Florian Guerrin, developpeur full-stack base en Moselle, pres du Luxembourg. Applications web, projets creatifs et infrastructure.',
        },
        { name: 'author', content: 'Florian Guerrin' },
        { name: 'keywords', content: 'Florian Guerrin, developpeur full-stack, Moselle, Luxembourg, portfolio, developpeur web' },
        { name: 'robots', content: 'index, follow' },
        { name: 'theme-color', content: '#1e90ff' },

        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'fr_FR' },
        { property: 'og:site_name', content: 'Florian Guerrin' },
        { property: 'og:url', content: 'https://florian-guerrin.fr' },
        { property: 'og:title', content: 'Florian Guerrin - Developpeur Full-Stack' },
        {
          property: 'og:description',
          content:
            'Developpeur full-stack base en Moselle, pres du Luxembourg. Applications web, infrastructure VPS, projets creatifs.',
        },
        { property: 'og:image', content: 'https://florian-guerrin.fr/og-image.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Florian Guerrin - Developpeur Full-Stack' },

        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Florian Guerrin - Developpeur Full-Stack' },
        {
          name: 'twitter:description',
          content:
            'Developpeur full-stack base en Moselle, pres du Luxembourg. Applications web et projets creatifs.',
        },
        { name: 'twitter:image', content: 'https://florian-guerrin.fr/og-image.png' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png' },
        { rel: 'shortcut icon', href: '/favicon.ico' },
        { key: 'apple-touch-icon', rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { key: 'manifest', rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'canonical', href: 'https://florian-guerrin.fr' },
      ],
      htmlAttrs: { lang: 'fr' },
    },
  },

  // TypeScript strict
  typescript: {
    strict: true,
    typeCheck: false, // Désactivé en dev pour la vitesse, activer en CI
  },

  // Variables d'environnement runtime
  runtimeConfig: {
    public: {
      // API du carnet de mariage (VPS). En local : NUXT_PUBLIC_API_MARIAGE=http://127.0.0.1:8092
      apiMariage: 'https://api.florian-guerrin.fr',
      // Adresse publique du site, utilisée dans les QR codes des faire-part
      siteMariage: 'https://www.florian-guerrin.fr',
      openMeteoUrl: 'https://api.open-meteo.com/v1/forecast',
      latitude: '49.4167',
      longitude: '6.0000',
    },
  },

  // Nitro - preset Vercel (serverless functions + server routes /api/*)
  nitro: {
    preset: 'vercel',
  },

  // Vite - optimisation bundle
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            gsap: ['gsap'],
          },
        },
      },
    },
  },
})
