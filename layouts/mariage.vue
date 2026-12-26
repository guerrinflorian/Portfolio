<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Mise en page du carnet de mariage (espace des mariés).
// Ordinateur : sommaire à gauche façon intercalaires de classeur. Téléphone : barre d'onglets en bas.
import '~/assets/mariage/mariage.css'

useHead({
  htmlAttrs: { class: 'carnet-racine' },
  title: 'Carnet de mariage',
  link: [
    // Le carnet s'installe comme une application à part (écran d'accueil du téléphone)
    { key: 'manifest', rel: 'manifest', href: '/mariage/carnet.webmanifest' },
    { key: 'apple-touch-icon', rel: 'apple-touch-icon', sizes: '180x180', href: '/mariage/apple-touch-icon.png' },
  ],
  meta: [{ name: 'robots', content: 'noindex, nofollow' }, { name: 'theme-color', content: '#ebe2d3' }, { name: 'apple-mobile-web-app-capable', content: 'yes' }, { name: 'mobile-web-app-capable', content: 'yes' }, { name: 'apple-mobile-web-app-title', content: 'Carnet F&L' }, { name: 'apple-mobile-web-app-status-bar-style', content: 'default' }],
})

const lRoute = useRoute()
const { utilisateur, deconnexion } = useSessionMariage()
const { parametres, maries, joursRestants, charger: chargerParametres } = useParametresMariage()

const mSommaire = [
  { chemin: '/mariage', libelle: 'Tableau de bord', court: 'Accueil', icone: 'accueil', numero: 'I' },
  { chemin: '/mariage/invites', libelle: 'Invités', court: 'Invités', icone: 'invites', numero: 'II' },
  { chemin: '/mariage/plan-de-table', libelle: 'Plan de table', court: 'Tables', icone: 'table', numero: 'III' },
  { chemin: '/mariage/faire-part', libelle: 'Faire-part', court: 'Faire-part', icone: 'fairepart', numero: 'IV' },
  { chemin: '/mariage/reponses', libelle: 'Réponses', court: 'Réponses', icone: 'reponses', numero: 'V' },
  { chemin: '/mariage/budget', libelle: 'Budget', court: 'Budget', icone: 'budget', numero: 'VI' },
  { chemin: '/mariage/prestataires', libelle: 'Prestataires', court: 'Prestataires', icone: 'prestataires', numero: 'VII' },
  { chemin: '/mariage/taches', libelle: 'Tâches', court: 'Tâches', icone: 'taches', numero: 'VIII' },
  { chemin: '/mariage/traiteurs', libelle: 'Traiteurs', court: 'Traiteurs', icone: 'traiteur', numero: 'IX' },
]
const mOngletsMobile = ['/mariage', '/mariage/invites', '/mariage/plan-de-table', '/mariage/faire-part']

function estActif(pChemin: string) {
  return pChemin === '/mariage' ? lRoute.path === '/mariage' || lRoute.path === '/mariage/' : lRoute.path.startsWith(pChemin)
}

// Date au format gravé : 25 · IX · 2027
const lDateGravee = computed(() => {
  if (!parametres.value.date) return null
  const [lA, lM, lJ] = parametres.value.date.split('-').map(Number)
  const lRomains = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
  return `${lJ} · ${lRomains[lM - 1]} · ${lA}`
})

// Notifications (journal d'activité) : relevé toutes les 45 s.
const { nonLus, demarrer, arreter } = useActiviteMariage()
const lNotifsOuvertes = ref(false)
const lPlusOuvert = ref(false)
watch(() => lRoute.fullPath, () => { lPlusOuvert.value = false })

onMounted(async () => {
  if (utilisateur.value) {
    try { await chargerParametres() } catch { /* la page affichera l'erreur */ }
    demarrer()
  }
})
watch(utilisateur, async (pU) => {
  if (pU) { try { await chargerParametres() } catch { /* */ } demarrer() } else arreter()
})
onBeforeUnmount(arreter)

// Recherche globale : Ctrl+K / ⌘K
const lRechercheOuverte = ref(false)
function raccourci(pE: KeyboardEvent) {
  if ((pE.ctrlKey || pE.metaKey) && pE.key.toLowerCase() === 'k') { pE.preventDefault(); lRechercheOuverte.value = !lRechercheOuverte.value }
}
const lMac = ref(false)
onMounted(() => { window.addEventListener('keydown', raccourci); lMac.value = /Mac|iPhone|iPad/.test(navigator.platform) })
onBeforeUnmount(() => window.removeEventListener('keydown', raccourci))
</script>

<template>
  <div class="carnet carnet-grain m-mise">
    <!-- Sommaire (ordinateur) -->
    <aside class="m-sommaire masque-mobile">
      <NuxtLink to="/mariage" class="m-monogramme">
        <span class="m-monogramme__lettres">{{ maries.prenom1.charAt(0) }}<i>&amp;</i>{{ maries.prenom2.charAt(0) }}</span>
        <span class="t-capitales">Carnet de mariage</span>
      </NuxtLink>

      <div class="m-sommaire__date">
        <template v-if="lDateGravee">
          <span class="m-sommaire__gravee">{{ lDateGravee }}</span>
          <span v-if="joursRestants !== null && joursRestants > 0" class="m-sommaire__compte">encore <b>{{ joursRestants }}</b> jours</span>
          <span v-else-if="joursRestants === 0" class="m-sommaire__compte">c'est aujourd'hui</span>
        </template>
        <NuxtLink v-else to="/mariage/reglages" class="m-sommaire__compte m-sommaire__compte--lien">Fixer la date</NuxtLink>
      </div>

      <button type="button" class="m-chercher" @click="lRechercheOuverte = true">
        <MIcone nom="recherche" :taille="15" /><span class="pousse">Chercher…</span><kbd>{{ lMac ? '⌘' : 'Ctrl' }} K</kbd>
      </button>

      <nav class="m-intercalaires" aria-label="Sommaire">
        <NuxtLink
          v-for="lE in mSommaire" :key="lE.chemin" :to="lE.chemin"
          class="m-intercalaire" :class="{ 'm-intercalaire--actif': estActif(lE.chemin) }"
        >
          <span class="m-intercalaire__num">{{ lE.numero }}</span>
          <span class="pousse">{{ lE.libelle }}</span>
        </NuxtLink>
      </nav>

      <div class="m-sommaire__pied">
        <NuxtLink to="/mariage/reglages" class="m-intercalaire m-intercalaire--petit" :class="{ 'm-intercalaire--actif': estActif('/mariage/reglages') }">
          <MIcone nom="reglages" :taille="16" /><span class="pousse">Réglages</span>
        </NuxtLink>
        <div class="m-sommaire__moi">
          <span class="m-sommaire__nom"><ClientOnly fallback="…">{{ utilisateur?.prenom ?? '…' }}</ClientOnly></span>
          <button type="button" class="m-cloche" :class="{ 'm-cloche--active': nonLus > 0 }" title="Nouvelles" @click="lNotifsOuvertes = true">
            <MIcone nom="cloche" :taille="18" /><sup v-if="nonLus > 0">{{ nonLus > 99 ? '99+' : nonLus }}</sup>
          </button>
          <MBoutonIcone icone="deconnexion" titre="Se déconnecter" @click="deconnexion" />
        </div>
      </div>
    </aside>

    <!-- Bandeau (téléphone) -->
    <header class="m-bandeau seulement-mobile">
      <NuxtLink to="/mariage" class="m-bandeau__mono">{{ maries.prenom1.charAt(0) }}<i>&amp;</i>{{ maries.prenom2.charAt(0) }}</NuxtLink>
      <span v-if="lDateGravee" class="m-bandeau__date">{{ joursRestants && joursRestants > 0 ? `J − ${joursRestants}` : lDateGravee }}</span>
      <button type="button" class="m-cloche" title="Chercher" @click="lRechercheOuverte = true"><MIcone nom="recherche" :taille="20" /></button>
      <button type="button" class="m-cloche" :class="{ 'm-cloche--active': nonLus > 0 }" title="Nouvelles" @click="lNotifsOuvertes = true">
        <MIcone nom="cloche" :taille="20" /><sup v-if="nonLus > 0">{{ nonLus }}</sup>
      </button>
    </header>

    <main class="m-page">
      <ClientOnly>
        <slot />
        <template #fallback>
          <div class="m-attente"><span class="t-italique">Ouverture du carnet…</span></div>
        </template>
      </ClientOnly>
    </main>

    <!-- Onglets (téléphone) -->
    <nav class="m-onglets seulement-mobile" aria-label="Navigation">
      <NuxtLink
        v-for="lE in mSommaire.filter((pE) => mOngletsMobile.includes(pE.chemin))" :key="lE.chemin" :to="lE.chemin"
        class="m-onglet" :class="{ 'm-onglet--actif': estActif(lE.chemin) }"
      >
        <MIcone :nom="lE.icone" :taille="21" /><span>{{ lE.court }}</span>
      </NuxtLink>
      <button type="button" class="m-onglet" :class="{ 'm-onglet--actif': lPlusOuvert }" @click="lPlusOuvert = true">
        <MIcone nom="menu" :taille="21" /><span>Plus</span>
      </button>
    </nav>

    <MTiroir :ouvert="lPlusOuvert" titre="Le carnet" surtitre="Sommaire" @fermer="lPlusOuvert = false">
      <nav class="m-plus">
        <NuxtLink v-for="lE in mSommaire" :key="lE.chemin" :to="lE.chemin" class="m-plus__lien" :class="{ 'm-plus__lien--actif': estActif(lE.chemin) }">
          <span class="m-intercalaire__num">{{ lE.numero }}</span><span class="pousse">{{ lE.libelle }}</span><MIcone nom="chevronD" :taille="16" />
        </NuxtLink>
        <NuxtLink to="/mariage/reglages" class="m-plus__lien"><span class="m-intercalaire__num">·</span><span class="pousse">Réglages</span><MIcone nom="chevronD" :taille="16" /></NuxtLink>
      </nav>
      <div class="filet-orne" style="margin: 22px 0"><i /></div>
      <div class="ligne">
        <span class="pousse t-discret">Connecté·e : {{ utilisateur?.prenom }}</span>
        <MBouton variante="trait" taille="petit" icone="deconnexion" @click="deconnexion">Sortir</MBouton>
      </div>
    </MTiroir>

    <MPanneauActivite :ouvert="lNotifsOuvertes" @fermer="lNotifsOuvertes = false" />
    <MRecherche :ouvert="lRechercheOuverte" @fermer="lRechercheOuverte = false" />
    <MToasts />
    <MConfirmation />
  </div>
</template>

<style scoped>
.m-mise { min-height: 100vh; min-height: 100dvh; display: grid; grid-template-columns: 252px minmax(0, 1fr); }

/* ── Sommaire ── */
.m-sommaire {
  position: sticky; top: 0; height: 100vh; height: 100dvh;
  display: flex; flex-direction: column;
  background: var(--papier-fonce); border-right: 1px solid var(--lin-fonce);
  padding: 30px 0 18px 22px;
}
.m-monogramme { text-decoration: none; display: flex; flex-direction: column; gap: 2px; padding-right: 22px; }
.m-monogramme__lettres { font-family: var(--f-titre); font-size: 46px; line-height: 0.9; font-weight: 500; color: var(--encre); letter-spacing: 0.02em; }
.m-monogramme__lettres i { font-style: italic; font-weight: 400; color: var(--sauge-fonce); margin: 0 3px; font-size: 38px; }
.m-sommaire__date { display: flex; flex-direction: column; gap: 2px; margin: 18px 22px 26px 0; padding: 12px 0; border-top: 1px solid var(--lin-fonce); border-bottom: 1px solid var(--lin-fonce); }
.m-sommaire__gravee { font-family: var(--f-titre); font-size: 19px; letter-spacing: 0.08em; color: var(--encre); }
.m-sommaire__compte { font-size: 12.5px; color: var(--terre); }
.m-sommaire__compte b { font-weight: 500; color: var(--sauge-fonce); }
.m-sommaire__compte--lien { font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--brun); }

.m-chercher { display: flex; align-items: center; gap: 9px; margin: -8px 22px 18px 0; padding: 7px 10px; background: rgba(250, 246, 238, 0.55); border: 1px solid var(--lin); border-radius: var(--r); font: inherit; font-size: 13.5px; color: var(--terre); text-align: left; }
.m-chercher:hover { border-color: var(--lin-fonce); color: var(--encre); }
.m-chercher kbd { font: 10.5px var(--f-texte); letter-spacing: 0.04em; color: var(--sable); }
.m-intercalaires { display: flex; flex-direction: column; gap: 2px; flex: 1; overflow-y: auto; }
.m-intercalaire {
  display: flex; align-items: baseline; gap: 12px; text-decoration: none;
  padding: 9px 16px 9px 12px; margin-right: -1px;
  color: var(--terre); font-size: 14.5px;
  border: 1px solid transparent; border-right: 0; border-radius: var(--r) 0 0 var(--r);
  transition: color var(--transition), background var(--transition);
}
.m-intercalaire:hover { color: var(--encre); background: rgba(250, 246, 238, 0.5); }
.m-intercalaire__num { width: 30px; flex-shrink: 0; text-align: right; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--sable); }
/* L'intercalaire actif est une languette du même papier que la page : il « tient » à la feuille. */
.m-intercalaire--actif {
  color: var(--encre); background: var(--papier);
  border-color: var(--lin-fonce);
  box-shadow: -3px 2px 6px -5px rgba(51, 37, 27, 0.35);
}
.m-intercalaire--actif .m-intercalaire__num { color: var(--sauge-fonce); }
.m-intercalaire--petit { align-items: center; font-size: 13.5px; }
.m-intercalaire--petit .m-icone { width: 30px; color: var(--sable); }

.m-sommaire__pied { border-top: 1px solid var(--lin-fonce); padding-top: 12px; margin-right: 22px; display: flex; flex-direction: column; gap: 10px; }
.m-sommaire__pied .m-intercalaire { margin-right: -23px; }
.m-sommaire__moi { display: flex; align-items: center; gap: 4px; padding-left: 12px; }
.m-sommaire__nom { flex: 1; font-family: var(--f-titre); font-style: italic; font-size: 18px; }

.m-cloche { position: relative; display: grid; place-items: center; width: 34px; height: 34px; background: none; border: 1px solid transparent; border-radius: var(--r); color: var(--terre); }
.m-cloche:hover { border-color: var(--lin-fonce); color: var(--encre); }
.m-cloche--active { color: var(--encre); }
.m-cloche sup { position: absolute; top: 1px; right: -2px; min-width: 16px; height: 16px; padding: 0 4px; display: grid; place-items: center; background: var(--sauge-fonce); color: #f6f4ec; font-size: 10px; font-weight: 500; border-radius: 8px; line-height: 1; }

/* ── Page ── */
.m-page { padding: 44px clamp(20px, 4vw, 56px) 80px; max-width: calc(var(--largeur-page) + 112px); width: 100%; }
.m-attente { min-height: 50vh; display: grid; place-items: center; color: var(--terre); font-size: 20px; }

/* ── Téléphone ── */
@media (max-width: 720px) {
  .m-mise { display: block; }
  .m-bandeau {
    position: sticky; top: 0; z-index: 50; display: flex; align-items: center; gap: 12px;
    padding: calc(10px + env(safe-area-inset-top)) 16px 10px; background: rgba(235, 226, 211, 0.94);
    backdrop-filter: blur(6px); border-bottom: 1px solid var(--lin-fonce);
  }
  .m-bandeau.seulement-mobile { display: flex; }
  .m-bandeau__mono { font-family: var(--f-titre); font-size: 28px; line-height: 1; text-decoration: none; color: var(--encre); font-weight: 500; }
  .m-bandeau__mono i { font-style: italic; color: var(--sauge-fonce); margin: 0 2px; font-weight: 400; font-size: 24px; }
  .m-bandeau__date { flex: 1; font-family: var(--f-titre); font-size: 17px; letter-spacing: 0.06em; color: var(--terre); }
  .m-page { padding: 22px 16px calc(96px + env(safe-area-inset-bottom)); }
  .m-onglets {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 60;
    display: grid; grid-template-columns: repeat(5, 1fr);
    padding: 6px 4px calc(6px + env(safe-area-inset-bottom));
    background: rgba(250, 246, 238, 0.97); border-top: 1px solid var(--lin-fonce);
  }
  .m-onglets.seulement-mobile { display: grid; }
  .m-onglet { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 5px 0; background: none; border: 0; text-decoration: none; color: var(--sable); font-size: 10.5px; letter-spacing: 0.04em; }
  .m-onglet--actif { color: var(--encre); }
  .m-onglet--actif .m-icone { color: var(--sauge-fonce); }
}
.m-plus { display: flex; flex-direction: column; }
.m-plus__lien { display: flex; align-items: baseline; gap: 12px; padding: 13px 4px; text-decoration: none; border-bottom: 1px solid var(--lin); font-size: 16px; color: var(--encre); }
.m-plus__lien .m-icone { color: var(--sable); align-self: center; }
.m-plus__lien--actif .m-intercalaire__num { color: var(--sauge-fonce); }
</style>
