<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Page d'erreur (404, 500…). Dans le carnet de mariage et les invitations : habillée « papeterie ».
// Ailleurs (portfolio) : sobre, aux couleurs du ciel du portfolio.
import type { NuxtError } from '#app'
import '~/assets/mariage/mariage.css'

const props = defineProps<{ error: NuxtError }>()
const lRoute = useRoute()
const lCarnet = computed(() => lRoute.path.startsWith('/mariage') || lRoute.path.startsWith('/m/'))
const lIntrouvable = computed(() => props.error?.statusCode === 404)

useHead(() => ({
  title: lIntrouvable.value ? 'Page introuvable' : 'Un souci est survenu',
  htmlAttrs: lCarnet.value ? { class: 'carnet-racine' } : {},
  meta: [{ name: 'robots', content: 'noindex' }],
}))

const lRetour = computed(() => (lRoute.path.startsWith('/mariage') ? '/mariage' : '/'))
function revenir() { clearError({ redirect: lRetour.value }) }
</script>

<template>
  <div v-if="lCarnet" class="carnet carnet-grain erreur">
    <div class="erreur__carte">
      <div class="erreur__cadre">
        <p class="t-capitales">{{ lIntrouvable ? 'Page introuvable' : 'Un contretemps' }}</p>
        <p class="erreur__mono">F<i>&amp;</i>L</p>
        <div class="filet-orne erreur__filet"><i /></div>
        <p class="erreur__texte t-italique">
          {{ lIntrouvable ? 'Cette page s’est égarée entre deux feuillets.' : 'Quelque chose n’a pas fonctionné. Réessayez dans un instant.' }}
        </p>
        <MBouton v-if="lRoute.path.startsWith('/mariage')" @click="revenir">Revenir au carnet</MBouton>
      </div>
    </div>
  </div>

  <div v-else class="erreur-portfolio">
    <p class="erreur-portfolio__code">{{ error?.statusCode ?? 500 }}</p>
    <p>{{ lIntrouvable ? 'Cette page n’existe pas.' : 'Une erreur est survenue.' }}</p>
    <button type="button" @click="revenir">Retour à l’accueil</button>
  </div>
</template>

<style scoped>
.erreur { min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 24px 16px; }
.erreur__carte { width: 100%; max-width: 400px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); box-shadow: var(--ombre-levee); padding: 8px; }
.erreur__cadre { border: 1px solid var(--lin); padding: 34px 28px 30px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; }
.erreur__mono { font-family: var(--f-titre); font-size: 60px; line-height: 1; margin-top: 8px; font-weight: 500; }
.erreur__mono i { font-style: italic; font-weight: 400; color: var(--sauge-fonce); font-size: 50px; margin: 0 4px; }
.erreur__filet { width: 110px; margin: 16px 0 18px; }
.erreur__texte { font-size: 20px; color: var(--encre); margin-bottom: 22px; }

.erreur-portfolio { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: linear-gradient(#1e90ff, #87ceeb); color: #fff; font-family: system-ui, sans-serif; text-align: center; padding: 20px; }
.erreur-portfolio__code { font-size: 72px; font-weight: 700; letter-spacing: 0.05em; line-height: 1; }
.erreur-portfolio button { margin-top: 10px; padding: 10px 20px; border: 1px solid rgba(255, 255, 255, 0.7); background: rgba(255, 255, 255, 0.15); color: #fff; border-radius: 8px; font: inherit; cursor: pointer; }
</style>
