<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Faire-part en ligne d'un invité : /m/<jeton> (lien du QR code imprimé au verso de son faire-part).
// Page publique, sans session, jamais indexée. Les données sont lues côté navigateur
// (la première ouverture est notée par l'API : un robot d'aperçu de lien ne doit pas la déclencher).
import '~/assets/mariage/mariage.css'
import type { DonneesInvitation, ReponseFairePart } from '~/composables/mariage/useFairePartQuestions'

definePageMeta({ layout: false })

const lRoute = useRoute()
const lJeton = computed(() => String(lRoute.params.jeton ?? ''))
const lApi = useApiMariage()

const lEtat = ref<'chargement' | 'pret' | 'introuvable' | 'erreur'>('chargement')
const lDonnees = ref<DonneesInvitation | null>(null)
const lMessageErreur = ref('')
const lDejaOuverte = ref(false)

useHead(() => ({
  htmlAttrs: { class: 'carnet-racine', lang: 'fr' },
  title: lDonnees.value?.mariage.maries
    ? `${lDonnees.value.mariage.maries.prenom1} & ${lDonnees.value.mariage.maries.prenom2} — Faire-part`
    : 'Faire-part',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { name: 'theme-color', content: '#f3ece0' },
    { property: 'og:title', content: 'Une invitation pour vous' },
    { property: 'og:description', content: 'Ouvrez votre faire-part.' },
  ],
}))

async function charger() {
  lEtat.value = 'chargement'
  if (!/^[A-Za-z0-9]{12}$/.test(lJeton.value)) { lEtat.value = 'introuvable'; return }
  try {
    lDonnees.value = await lApi.get<DonneesInvitation>(`/public/m/${lJeton.value}`)
    try { lDejaOuverte.value = sessionStorage.getItem(`fp-ouverte-${lJeton.value}`) === '1' } catch { /* navigation privée */ }
    lEtat.value = 'pret'
  } catch (pErr: any) {
    if (pErr?.statut === 404) { lEtat.value = 'introuvable'; return }
    lMessageErreur.value = pErr?.statut === 429
      ? 'Beaucoup de visites en peu de temps : patientez quelques minutes, puis rouvrez ce lien.'
      : 'Le faire-part ne parvient pas à s’ouvrir pour le moment. Vérifiez votre connexion, puis réessayez.'
    lEtat.value = 'erreur'
  }
}
onMounted(charger)

function memoriserOuverture() {
  try { sessionStorage.setItem(`fp-ouverte-${lJeton.value}`, '1') } catch { /* */ }
}
async function envoyer(pR: { presence: boolean; reponses: Record<string, any>; message: string }): Promise<ReponseFairePart> {
  const lRes = await lApi.post<{ reponse: ReponseFairePart }>(`/public/m/${lJeton.value}/reponse`, pR)
  return lRes.reponse
}
</script>

<template>
  <div class="carnet fpm">
    <FairePartInvitation
      v-if="lEtat === 'pret' && lDonnees" :donnees="lDonnees" :envoyer="envoyer"
      :deja-ouverte="lDejaOuverte" @ouverte="memoriserOuverture"
    />

    <div v-else class="fpm-sobre carnet-grain">
      <div v-if="lEtat === 'chargement'" class="fpm-attente" aria-live="polite">
        <span class="fpm-attente__mono">F<i>&amp;</i>L</span>
        <span class="visuellement-cache">Ouverture du faire-part…</span>
      </div>

      <div v-else class="fpm-carton apparait">
        <FairePartOrnement nom="fleuron" class="fpm-carton__orne" :trait="1" />
        <template v-if="lEtat === 'introuvable'">
          <h1 class="fpm-carton__titre">Cette invitation est introuvable</h1>
          <p class="fpm-carton__texte">Le lien est peut-être incomplet. Scannez à nouveau le code au dos de votre faire-part, ou recopiez l’adresse qui y est imprimée.</p>
        </template>
        <template v-else>
          <h1 class="fpm-carton__titre">Un petit contretemps</h1>
          <p class="fpm-carton__texte">{{ lMessageErreur }}</p>
          <MBouton variante="trait" icone="rotation" @click="charger">Réessayer</MBouton>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpm { min-height: 100vh; min-height: 100svh; }
.fpm-sobre { min-height: 100vh; min-height: 100svh; display: grid; place-items: center; padding: 24px; }
.fpm-attente__mono { font-family: var(--f-titre); font-size: 44px; font-weight: 500; color: var(--encre); animation: fpm-pouls 1.6s ease-in-out infinite; }
.fpm-attente__mono i { font-style: italic; font-weight: 400; font-size: 34px; color: var(--sauge-fonce); margin: 0 3px; }
@keyframes fpm-pouls { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.9; } }
.visuellement-cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.fpm-carton {
  max-width: 420px; text-align: center; padding: 40px 30px 34px; display: flex; flex-direction: column; align-items: center; gap: 14px;
  background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); box-shadow: var(--ombre-feuillet);
}
.fpm-carton__orne { width: 150px; color: var(--sauge); }
.fpm-carton__titre { margin: 0; font-family: var(--f-titre); font-weight: 500; font-size: 28px; line-height: 1.15; }
.fpm-carton__texte { margin: 0 0 6px; color: var(--terre); font-size: 15px; line-height: 1.55; }
</style>
