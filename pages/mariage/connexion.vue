<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Connexion au carnet : un compte pour Florian, un pour Lisa.
import '~/assets/mariage/mariage.css'

definePageMeta({ layout: false })
useHead({
  htmlAttrs: { class: 'carnet-racine' },
  title: 'Carnet de mariage',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }, { name: 'apple-mobile-web-app-capable', content: 'yes' }, { name: 'apple-mobile-web-app-title', content: 'Carnet F&L' }, { name: 'theme-color', content: '#f3ece0' }],
  link: [
    // Le carnet s'installe comme une application à part (écran d'accueil du téléphone)
    { key: 'manifest', rel: 'manifest', href: '/mariage/carnet.webmanifest' },
    { key: 'apple-touch-icon', rel: 'apple-touch-icon', sizes: '180x180', href: '/mariage/apple-touch-icon.png' },
  ],
})

const lRoute = useRoute()
const { connexion, verifier } = useSessionMariage()
const lQui = ref<'florian' | 'lisa' | null>(null)
const lMotDePasse = ref('')
const lErreur = ref('')
const lCharge = ref(false)
const lChamp = ref<{ focus: () => void } | null>(null)

onMounted(async () => {
  const lU = await verifier()
  if (lU) return navigateTo(String(lRoute.query.retour || '/mariage'))
  const lDernier = localStorage.getItem('carnet-dernier')
  if (lDernier === 'florian' || lDernier === 'lisa') lQui.value = lDernier
})

function choisir(pQui: 'florian' | 'lisa') {
  lQui.value = pQui; lErreur.value = ''
  nextTick(() => lChamp.value?.focus())
}

async function entrer() {
  if (!lQui.value || !lMotDePasse.value) return
  lCharge.value = true; lErreur.value = ''
  try {
    await connexion(lQui.value, lMotDePasse.value)
    localStorage.setItem('carnet-dernier', lQui.value)
    await navigateTo(String(lRoute.query.retour || '/mariage'))
  } catch (pErr: any) {
    lErreur.value = pErr?.statut === 401 ? 'Ce mot de passe ne correspond pas.' : (pErr?.message ?? 'Connexion impossible.')
  } finally { lCharge.value = false }
}
</script>

<template>
  <div class="carnet carnet-grain m-connexion">
    <div class="m-connexion__carte apparait">
      <div class="m-connexion__cadre">
        <p class="t-capitales">Carnet de mariage</p>
        <p class="m-connexion__mono">F<i>&amp;</i>L</p>
        <div class="filet-orne m-connexion__filet"><i /></div>

        <p class="m-connexion__question t-italique">Qui ouvre le carnet ?</p>
        <div class="m-connexion__choix">
          <button type="button" class="m-qui" :class="{ 'm-qui--choisi': lQui === 'florian' }" @click="choisir('florian')">
            <span class="m-qui__lettre">F</span><span>Florian</span>
          </button>
          <button type="button" class="m-qui m-qui--lisa" :class="{ 'm-qui--choisi': lQui === 'lisa' }" @click="choisir('lisa')">
            <span class="m-qui__lettre">L</span><span>Lisa</span>
          </button>
        </div>

        <form v-if="lQui" class="m-connexion__form" @submit.prevent="entrer">
          <MChamp ref="lChamp" v-model="lMotDePasse" type="password" libelle="Mot de passe" autocomplete="current-password" :erreur="lErreur" />
          <MBouton type="submit" bloc :charge="lCharge" :disabled="!lMotDePasse">Ouvrir</MBouton>
        </form>
      </div>
    </div>
    <p class="m-connexion__pied t-discret">Espace privé de Florian &amp; Lisa</p>
  </div>
</template>

<style scoped>
.m-connexion { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px 16px; gap: 18px; }
.m-connexion__carte { width: 100%; max-width: 380px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); box-shadow: var(--ombre-levee); padding: 8px; }
.m-connexion__cadre { border: 1px solid var(--lin); padding: 34px 30px 30px; text-align: center; display: flex; flex-direction: column; align-items: center; }
.m-connexion__mono { font-family: var(--f-titre); font-size: 68px; line-height: 1; font-weight: 500; margin-top: 10px; color: var(--encre); }
.m-connexion__mono i { font-style: italic; font-weight: 400; color: var(--sauge-fonce); font-size: 56px; margin: 0 4px; }
.m-connexion__filet { width: 120px; margin: 16px 0 22px; }
.m-connexion__question { font-size: 21px; margin-bottom: 14px; }
.m-connexion__choix { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; }
.m-qui {
  display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 14px 8px 12px;
  background: transparent; border: 1px solid var(--lin-fonce); border-radius: var(--r);
  font: inherit; font-size: 14px; color: var(--terre); transition: all var(--transition);
}
.m-qui:hover { border-color: var(--brun); color: var(--encre); }
.m-qui__lettre { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; border: 1px solid currentColor; font-family: var(--f-titre); font-style: italic; font-size: 24px; color: var(--brun); }
.m-qui--lisa .m-qui__lettre { color: var(--sauge-fonce); }
.m-qui--choisi { border-color: var(--encre); color: var(--encre); background: var(--papier); box-shadow: inset 0 0 0 1px var(--encre); }
.m-connexion__form { width: 100%; display: flex; flex-direction: column; gap: 20px; margin-top: 24px; text-align: left; }
.m-connexion__pied { font-family: var(--f-titre); font-style: italic; font-size: 15px; }
</style>
