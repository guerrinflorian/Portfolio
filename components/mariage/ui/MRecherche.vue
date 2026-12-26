<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Recherche dans tout le carnet (Ctrl+K / ⌘K, ou la loupe) : invités, tables, prestataires, tâches, pages.
// Flèches pour choisir, Entrée pour ouvrir, Échap pour fermer.

const props = defineProps<{ ouvert: boolean }>()
const emit = defineEmits<{ fermer: [] }>()

const { liste: lInvites, charger: chargerInvites } = useInvitesMariage()
const { liste: lTables, charger: chargerTables } = useTablesMariage()
const { liste: lPrestas, charger: chargerPrestas } = usePrestatairesMariage()
const { liste: lTaches, charger: chargerTaches } = useTachesMariage()
const { liste: lLieux, charger: chargerLieux } = useLieuxMariage()
const { liste: lTraiteurs, charger: chargerTraiteurs } = useTraiteursMariage()

const lQ = ref('')
const lIndex = ref(0)
const lChamp = ref<HTMLInputElement | null>(null)

watch(() => props.ouvert, (pO) => {
  if (!pO) return
  lQ.value = ''; lIndex.value = 0
  chargerInvites(); chargerTables(); chargerPrestas(); chargerTaches(); chargerLieux(); chargerTraiteurs()
  nextTick(() => lChamp.value?.focus())
})

const mPages = [
  { titre: 'Tableau de bord', lien: '/mariage', mots: 'accueil resume' },
  { titre: 'Invités', lien: '/mariage/invites', mots: 'liste' },
  { titre: 'Plan de table', lien: '/mariage/plan-de-table', mots: 'salle tables placement' },
  { titre: 'Faire-part', lien: '/mariage/faire-part', mots: 'carte invitation enveloppe studio' },
  { titre: 'Réponses', lien: '/mariage/reponses', mots: 'rsvp presence' },
  { titre: 'Budget', lien: '/mariage/budget', mots: 'depenses argent' },
  { titre: 'Prestataires', lien: '/mariage/prestataires', mots: 'devis traiteur photographe' },
  { titre: 'Tâches', lien: '/mariage/taches', mots: 'a faire liste' },
  { titre: 'Traiteurs', lien: '/mariage/traiteurs', mots: 'repas menu buffet cuisine criteres comparer' },
  { titre: 'Lieux', lien: '/mariage/lieux', mots: 'chateau salle visite criteres comparer' },
  { titre: 'Réglages', lien: '/mariage/reglages', mots: 'date lieux programme mot de passe' },
  { titre: 'Impressions du plan', lien: '/mariage/imprimer-plan', mots: 'affiche marque-places chevalets' },
]

interface Resultat { groupe: string; titre: string; detail?: string; lien: string; icone: string }
const lResultats = computed<Resultat[]>(() => {
  const lT = normaliser(lQ.value)
  const lMots = lT.split(/\s+/).filter(Boolean)
  const ok = (pTexte: string) => lMots.every((pM) => normaliser(pTexte).includes(pM))
  if (!lMots.length) return mPages.map((pP) => ({ groupe: 'Aller à', titre: pP.titre, lien: pP.lien, icone: 'chevronD' }))
  const lR: Resultat[] = []
  for (const lI of lInvites.value) {
    if (ok(`${lI.prenom} ${lI.nom} ${lI.foyer} ${lI.type} ${lI.email}`)) {
      const lTable = lTables.value.find((pT) => pT.id === lI.tableId)?.nom
      lR.push({ groupe: 'Invités', titre: `${lI.prenom} ${lI.nom}`.trim(), detail: [lI.type, lI.foyer, lTable].filter(Boolean).join(' · '), lien: `/mariage/invites?fiche=${lI.id}`, icone: 'invites' })
    }
  }
  for (const lTa of lTables.value) if (ok(lTa.nom)) lR.push({ groupe: 'Tables', titre: lTa.nom, detail: `${lTa.capacite} places`, lien: `/mariage/plan-de-table?table=${lTa.id}`, icone: 'table' })
  for (const lP of lPrestas.value) if (ok(`${lP.nom} ${lP.categorie} ${lP.contact}`)) lR.push({ groupe: 'Prestataires', titre: lP.nom, detail: lP.categorie, lien: `/mariage/prestataires?fiche=${lP.id}`, icone: 'prestataires' })
  for (const lT of lTraiteurs.value) if (ok(`${lT.nom} ${lT.commune}`)) lR.push({ groupe: 'Traiteurs', titre: lT.nom, detail: lT.commune, lien: `/mariage/traiteurs?fiche=${lT.id}`, icone: 'traiteur' })
  for (const lL of lLieux.value) if (ok(`${lL.nom} ${lL.commune}`)) lR.push({ groupe: 'Lieux', titre: lL.nom, detail: lL.commune, lien: `/mariage/lieux?fiche=${lL.id}`, icone: 'lieu' })
  for (const lTc of lTaches.value) if (ok(`${lTc.titre} ${lTc.categorie}`)) lR.push({ groupe: 'Tâches', titre: lTc.titre, detail: lTc.faite ? 'faite' : lTc.categorie, lien: `/mariage/taches?fiche=${lTc.id}`, icone: 'taches' })
  for (const lPg of mPages) if (ok(`${lPg.titre} ${lPg.mots}`)) lR.push({ groupe: 'Pages', titre: lPg.titre, lien: lPg.lien, icone: 'chevronD' })
  return lR.slice(0, 40)
})
watch(lQ, () => { lIndex.value = 0 })

const lGroupes = computed(() => {
  const lG: { groupe: string; elements: (Resultat & { n: number })[] }[] = []
  lResultats.value.forEach((pR, pN) => {
    let lE = lG.find((pX) => pX.groupe === pR.groupe)
    if (!lE) { lE = { groupe: pR.groupe, elements: [] }; lG.push(lE) }
    lE.elements.push({ ...pR, n: pN })
  })
  return lG
})

function ouvrir(pR: Resultat) { emit('fermer'); navigateTo(pR.lien) }
function surTouche(pE: KeyboardEvent) {
  if (pE.key === 'ArrowDown') { pE.preventDefault(); lIndex.value = Math.min(lResultats.value.length - 1, lIndex.value + 1); defiler() }
  else if (pE.key === 'ArrowUp') { pE.preventDefault(); lIndex.value = Math.max(0, lIndex.value - 1); defiler() }
  else if (pE.key === 'Enter') { const lR = lResultats.value[lIndex.value]; if (lR) ouvrir(lR) }
  else if (pE.key === 'Escape') emit('fermer')
}
function defiler() { nextTick(() => document.querySelector('.mr__el--actif')?.scrollIntoView({ block: 'nearest' })) }
</script>

<template>
  <Teleport to="body">
    <Transition name="mr">
      <div v-if="ouvert" class="carnet mr" @mousedown.self="emit('fermer')">
        <div class="mr__boite carnet-grain" role="dialog" aria-label="Chercher dans le carnet">
          <label class="mr__champ">
            <MIcone nom="recherche" :taille="19" />
            <input ref="lChamp" v-model="lQ" type="search" placeholder="Un invité, une table, un prestataire, une tâche…" autocomplete="off" @keydown="surTouche">
            <kbd class="masque-mobile">Échap</kbd>
          </label>
          <div class="mr__liste">
            <template v-for="lG in lGroupes" :key="lG.groupe">
              <p class="mr__groupe t-capitales">{{ lG.groupe }}</p>
              <button
                v-for="lR in lG.elements" :key="lR.lien + lR.n" type="button"
                class="mr__el" :class="{ 'mr__el--actif': lR.n === lIndex }"
                @mouseenter="lIndex = lR.n" @click="ouvrir(lR)"
              >
                <MIcone :nom="lR.icone" :taille="16" />
                <span class="pousse"><span class="mr__titre">{{ lR.titre }}</span><span v-if="lR.detail" class="mr__detail">{{ lR.detail }}</span></span>
                <MIcone v-if="lR.n === lIndex" nom="fleche" :taille="15" class="masque-mobile" />
              </button>
            </template>
            <p v-if="!lResultats.length" class="mr__rien t-italique">Rien de tel dans le carnet.</p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mr { position: fixed; inset: 0; z-index: 280; background: rgba(51, 37, 27, 0.3); display: flex; justify-content: center; align-items: flex-start; padding: 12vh 16px 16px; }
.mr__boite { width: 100%; max-width: 580px; max-height: 70vh; display: flex; flex-direction: column; border: 1px solid var(--lin-fonce); border-radius: var(--r); box-shadow: var(--ombre-levee); overflow: hidden; }
.mr__champ { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--lin-fonce); color: var(--terre); }
.mr__champ input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 17px; color: var(--encre); }
.mr__champ input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 19px; }
.mr__champ input::-webkit-search-cancel-button { display: none; }
.mr__champ kbd { font: 11px var(--f-texte); letter-spacing: 0.06em; color: var(--sable); border: 1px solid var(--lin); padding: 2px 6px; border-radius: 2px; }
.mr__liste { overflow-y: auto; padding: 6px 8px 12px; overscroll-behavior: contain; }
.mr__groupe { padding: 12px 10px 4px; }
.mr__el { display: flex; align-items: center; gap: 12px; width: 100%; padding: 9px 10px; background: none; border: 0; border-radius: var(--r); text-align: left; font: inherit; color: var(--encre); }
.mr__el .m-icone { color: var(--sable); }
.mr__el--actif { background: var(--papier-fonce); }
.mr__el--actif .m-icone { color: var(--sauge-fonce); }
.mr__titre { display: block; font-size: 15px; }
.mr__detail { display: block; font-size: 12.5px; color: var(--terre); }
.mr__rien { padding: 26px 10px; text-align: center; color: var(--terre); font-size: 18px; }
.mr-enter-active, .mr-leave-active { transition: opacity 150ms; }
.mr-enter-active .mr__boite { transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.mr-enter-from, .mr-leave-to { opacity: 0; }
.mr-enter-from .mr__boite { transform: translateY(-6px); }
@media (max-width: 720px) { .mr { padding-top: calc(10px + env(safe-area-inset-top)); } .mr__boite { max-height: 80dvh; } }
</style>
