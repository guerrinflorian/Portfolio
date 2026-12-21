<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// III. Plan de table — la salle : tables rondes ou rectangulaires qu'on déplace, invités qu'on glisse sur les places.
// Au doigt : toucher un invité (il passe « en main »), puis toucher une place.
import type { Invite } from '~/composables/mariage/useInvitesMariage'
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import type { Cible } from '~/composables/mariage/useGlisser'
import { nomComplet } from '~/composables/mariage/useInvitesMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Plan de table · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { maries } = useParametresMariage()
const { liste: lInvites, charger: chargerInvites } = useInvitesMariage()
const { liste: lTables, charger: chargerTables, creer: creerTable, maj: majTable, supprimer: supprimerTable } = useTablesMariage()
const lApi = useApiMariage()
const { toast, erreur } = useToast()
const { confirmer } = useConfirmation()

const lPret = ref(false)
onMounted(async () => { await Promise.all([chargerInvites(), chargerTables()]); lPret.value = true })

// ── Vue & couleurs ─────────────────────────────────────────────────────────
const lVue = ref<'salle' | 'grille'>('salle')
const lCouleur = ref<'cote' | 'type' | 'reponse'>('cote')
const mTeintesCote: Record<string, string> = { florian: '#5a3f2e', lisa: '#5d6d53', commun: '#a87a2c' }
const mTeintesType = ['#5a3f2e', '#4e5d45', '#8a6420', '#6b5a4c', '#83402f', '#3f5a5a']
function teinteType(pT: string) { let lH = 0; for (const lC of pT.toLowerCase()) lH = (lH * 31 + lC.charCodeAt(0)) >>> 0; return mTeintesType[lH % mTeintesType.length] }
function couleurInvite(pI: Invite): string {
  if (lCouleur.value === 'type') return teinteType(pI.type)
  if (lCouleur.value === 'reponse') return pI.reponse == null ? '#a8957a' : pI.reponse.presence ? '#5d6d53' : '#9b4b3a'
  return mTeintesCote[pI.cote] ?? '#5a3f2e'
}
const lLegende = computed(() => {
  if (lCouleur.value === 'cote') return [{ t: maries.value.prenom1, c: mTeintesCote.florian }, { t: maries.value.prenom2, c: mTeintesCote.lisa }, { t: 'Commun', c: mTeintesCote.commun }]
  if (lCouleur.value === 'reponse') return [{ t: 'Présent·e', c: '#5d6d53' }, { t: 'En attente', c: '#a8957a' }, { t: 'Absent·e', c: '#9b4b3a' }]
  return [...new Set(lInvites.value.filter((pI) => pI.tableId).map((pI) => pI.type))].map((pT) => ({ t: pT, c: teinteType(pT) }))
})

// ── Qui est assis où ──────────────────────────────────────────────────────
const lSieges = computed(() => {
  const lM = new Map<number, (Invite | null)[]>()
  for (const lT of lTables.value) lM.set(lT.id, Array.from({ length: lT.capacite }, () => null))
  for (const lI of lInvites.value) {
    if (lI.tableId == null || lI.place == null) continue
    const lS = lM.get(lI.tableId)
    if (lS && lI.place < lS.length) lS[lI.place] = lI
  }
  return lM
})

// ── À placer ──────────────────────────────────────────────────────────────
const lAvecPeutEtre = ref(false)
const lRecherche = ref('')
const lParFoyer = ref(true)
const lAPlacer = computed(() => lInvites.value.filter((pI) =>
  pI.tableId == null
  && (pI.etat === 'sur' || (lAvecPeutEtre.value && pI.etat === 'peut_etre'))
  && !(pI.reponse && !pI.reponse.presence)
  && (!lRecherche.value || normaliser(`${pI.prenom} ${pI.nom} ${pI.foyer}`).includes(normaliser(lRecherche.value))),
).sort((pA, pB) => (pA.foyer || `~${pA.nom}`).localeCompare(pB.foyer || `~${pB.nom}`, 'fr') || pA.prenom.localeCompare(pB.prenom, 'fr')))
const lGroupes = computed(() => {
  if (!lParFoyer.value) return [{ foyer: '', invites: lAPlacer.value }]
  const lG = new Map<string, Invite[]>()
  for (const lI of lAPlacer.value) { const lK = lI.foyer || ''; lG.set(lK, [...(lG.get(lK) ?? []), lI]) }
  return [...lG.entries()].sort(([pA], [pB]) => (pA ? 0 : 1) - (pB ? 0 : 1) || pA.localeCompare(pB, 'fr')).map(([pF, pL]) => ({ foyer: pF, invites: pL }))
})

// ── Compteurs ─────────────────────────────────────────────────────────────
const lNbPlaces = computed(() => lTables.value.reduce((pS, pT) => pS + pT.capacite, 0))
const lNbAssis = computed(() => lInvites.value.filter((pI) => pI.tableId != null).length)
const lNbAPlacerTotal = computed(() => lInvites.value.filter((pI) => pI.tableId == null && pI.etat === 'sur' && !(pI.reponse && !pI.reponse.presence)).length)
const lAbsentsAssis = computed(() => lInvites.value.filter((pI) => pI.tableId != null && pI.reponse && !pI.reponse.presence))

// ── Placement (optimiste, puis API) ──────────────────────────────────────
async function appliquer(pAffectations: { inviteId: number; tableId: number | null; place: number | null }[]) {
  const lAvant = pAffectations.map((pA) => { const lI = lInvites.value.find((pX) => pX.id === pA.inviteId)!; return { inviteId: lI.id, tableId: lI.tableId, place: lI.place } })
  const poser = (pL: typeof pAffectations) => { for (const lA of pL) { const lI = lInvites.value.find((pX) => pX.id === lA.inviteId); if (lI) { lI.tableId = lA.tableId; lI.place = lA.place } } }
  poser(pAffectations)
  try {
    const lR = await lApi.put<{ invites: Invite[] }>('/admin/placement', { affectations: pAffectations })
    for (const lN of lR.invites ?? []) { const lIdx = lInvites.value.findIndex((pX) => pX.id === lN.id); if (lIdx >= 0) lInvites.value.splice(lIdx, 1, lN) }
  } catch (pErr) { poser(lAvant); erreur(pErr) }
}

function placer(pInviteId: number, pCible: Cible) {
  const lI = lInvites.value.find((pX) => pX.id === pInviteId)
  if (!lI) return
  if (pCible.sorte === 'liste') { if (lI.tableId != null) appliquer([{ inviteId: lI.id, tableId: null, place: null }]); return }
  const lTableId = pCible.tableId!
  const lPlacesTable = lSieges.value.get(lTableId)
  if (!lPlacesTable) return
  let lPlace = pCible.place
  if (pCible.sorte === 'table' || lPlace == null) {
    lPlace = lPlacesTable.findIndex((pS) => pS === null)
    if (lPlace < 0) { toast('Cette table est complète', { sorte: 'erreur' }); return }
  }
  const lOccupant = lPlacesTable[lPlace]
  if (lOccupant?.id === lI.id) return
  const lAff = [{ inviteId: lI.id, tableId: lTableId, place: lPlace }]
  if (lOccupant) lAff.unshift({ inviteId: lOccupant.id, tableId: lI.tableId, place: lI.tableId != null ? lI.place : null })
  appliquer(lAff)
}

// Glisser (souris) / toucher (en main)
const lGlisser = useGlisser({ surDepot: (pC, pCible) => { placer(pC.inviteId, pCible); lEnMain.value = null } })
const lEnMain = ref<number | null>(null)
const lInviteEnMain = computed(() => lInvites.value.find((pI) => pI.id === lEnMain.value) ?? null)
function prendre(pI: Invite) { lEnMain.value = lEnMain.value === pI.id ? null : pI.id }
function debutGlisserListe(pE: PointerEvent, pI: Invite) {
  if (pE.pointerType === 'touch') return // au doigt : on touche pour prendre en main, la liste reste défilable
  lGlisser.commencer(pE, { inviteId: pI.id }, nomComplet(pI))
}
function clicSiege(pT: TableMariage, pPlace: number, pOccupant: Invite | null) {
  if (lEnMain.value != null) {
    const lId = lEnMain.value
    lEnMain.value = null
    if (pOccupant?.id === lId) return
    placer(lId, { sorte: 'siege', tableId: pT.id, place: pPlace })
    return
  }
  if (pOccupant) lEnMain.value = pOccupant.id
  else ouvrirTable(pT.id)
}
function retirerEnMain() { if (lEnMain.value != null) { placer(lEnMain.value, { sorte: 'liste' }); lEnMain.value = null } }

// ── Salle : taille, échelle, déplacement des tables ──────────────────────
const lSalle = ref<HTMLElement | null>(null)
const lLargeurSalle = ref(1000)
let lObs: ResizeObserver | null = null
onMounted(() => {
  lObs = new ResizeObserver((pE) => { lLargeurSalle.value = pE[0].contentRect.width })
  watch(lSalle, (pEl) => { if (pEl) lObs!.observe(pEl) }, { immediate: true })
})
onBeforeUnmount(() => lObs?.disconnect())
const lDimensions = computed(() => {
  const lMaxX = Math.max(900, ...lTables.value.map((pT) => pT.x + 190))
  const lMaxY = Math.max(560, ...lTables.value.map((pT) => pT.y + 190))
  return { l: lMaxX, h: lMaxY }
})
// Zoom : « ajusté » = toute la salle visible ; au-delà, la salle défile.
const lZoom = ref(1)
const lAjuste = computed(() => Math.min(1.25, lLargeurSalle.value / lDimensions.value.l))
const lEchelle = computed(() => lAjuste.value * lZoom.value)
function zoomer(pPas: number) { lZoom.value = Math.min(2.2, Math.max(1, Math.round((lZoom.value + pPas) * 10) / 10)) }

let lDeplacement: { id: number; x0: number; y0: number; px: number; py: number; bouge: boolean } | null = null
function debutDeplacer(pE: PointerEvent, pT: TableMariage) {
  if (lVue.value !== 'salle' || pE.button !== 0) return
  lDeplacement = { id: pT.id, x0: pT.x, y0: pT.y, px: pE.clientX, py: pE.clientY, bouge: false }
  window.addEventListener('pointermove', surDeplacer)
  window.addEventListener('pointerup', finDeplacer, { once: true })
}
function surDeplacer(pE: PointerEvent) {
  if (!lDeplacement) return
  const lDx = (pE.clientX - lDeplacement.px) / lEchelle.value
  const lDy = (pE.clientY - lDeplacement.py) / lEchelle.value
  if (!lDeplacement.bouge && Math.hypot(lDx, lDy) < 4) return
  lDeplacement.bouge = true
  const lT = lTables.value.find((pX) => pX.id === lDeplacement!.id)
  if (lT) { lT.x = Math.max(90, Math.round((lDeplacement.x0 + lDx) / 10) * 10); lT.y = Math.max(90, Math.round((lDeplacement.y0 + lDy) / 10) * 10) }
}
let lVientDeBouger = false
function finDeplacer() {
  window.removeEventListener('pointermove', surDeplacer)
  if (lDeplacement?.bouge) {
    const lT = lTables.value.find((pX) => pX.id === lDeplacement!.id)
    if (lT) majTable(lT.id, { x: lT.x, y: lT.y })
    lVientDeBouger = true; setTimeout(() => { lVientDeBouger = false }, 50)
  }
  lDeplacement = null
}

// ── Tables : création, fiche ─────────────────────────────────────────────
function emplacementLibre(): { x: number; y: number } {
  const lPas = 250
  for (let lRang = 0; lRang < 20; lRang++) {
    for (let lCol = 0; lCol < 5; lCol++) {
      const lX = 150 + lCol * lPas, lY = 150 + lRang * 230
      if (!lTables.value.some((pT) => Math.abs(pT.x - lX) < 160 && Math.abs(pT.y - lY) < 160)) return { x: lX, y: lY }
    }
  }
  return { x: 150, y: 150 }
}
async function nouvelleTable(pForme: 'ronde' | 'rectangle' = 'ronde') {
  const lNums = lTables.value.map((pT) => Number(pT.nom.match(/(\d+)$/)?.[1] ?? 0))
  const lT = await creerTable({ nom: pForme === 'rectangle' ? "Table d'honneur" : `Table ${Math.max(0, ...lNums) + 1}`, capacite: pForme === 'rectangle' ? 10 : 8, forme: pForme, rotation: 0, notes: '', ...emplacementLibre() })
  if (lT) { toast(`${lT.nom} ajoutée`); ouvrirTable(lT.id) }
}

const lTableOuverte = computed(() => { const lId = Number(lRoute.query.table); return lId ? lTables.value.find((pT) => pT.id === lId) ?? null : null })
function ouvrirTable(pId: number) { if (lVientDeBouger) return; lRouter.replace({ query: { ...lRoute.query, table: String(pId) } }) }
function fermerTable() { const { table: _t, ...lQ } = lRoute.query; lRouter.replace({ query: lQ }) }

const lFormTable = ref({ nom: '', notes: '' })
watch(lTableOuverte, (pT) => { if (pT) lFormTable.value = { nom: pT.nom, notes: pT.notes ?? '' } }, { immediate: true })
async function enregistrerTexteTable() {
  const lT = lTableOuverte.value
  if (!lT || (lFormTable.value.nom === lT.nom && lFormTable.value.notes === (lT.notes ?? ''))) return
  await majTable(lT.id, { nom: lFormTable.value.nom.trim() || lT.nom, notes: lFormTable.value.notes })
}
async function changerCapacite(pDelta: number) {
  const lT = lTableOuverte.value
  if (!lT) return
  const lNouvelle = Math.min(20, Math.max(1, lT.capacite + pDelta))
  const lPerdus = (lSieges.value.get(lT.id) ?? []).slice(lNouvelle).filter(Boolean) as Invite[]
  if (lPerdus.length && !(await confirmer({ titre: 'Réduire la table ?', message: `${lPerdus.map(nomComplet).join(', ')} ${lPerdus.length > 1 ? 'retourneront' : 'retournera'} dans la liste « À placer ».`, valider: 'Réduire' }))) return
  await majTable(lT.id, { capacite: lNouvelle })
  if (lPerdus.length) await chargerInvites(true)
}
async function retirerTable() {
  const lT = lTableOuverte.value
  if (!lT) return
  const lN = (lSieges.value.get(lT.id) ?? []).filter(Boolean).length
  if (!(await confirmer({ titre: `Supprimer « ${lT.nom} » ?`, message: lN ? `${pluriel(lN, 'invité')} ${lN > 1 ? 'retourneront' : 'retournera'} dans la liste « À placer ».` : 'La table est vide.', valider: 'Supprimer', danger: true }))) return
  fermerTable()
  if (await supprimerTable(lT.id)) { await chargerInvites(true); toast('Table supprimée') }
}
async function viderTable() {
  const lT = lTableOuverte.value
  if (!lT) return
  const lAssis = (lSieges.value.get(lT.id) ?? []).filter(Boolean) as Invite[]
  if (lAssis.length) await appliquer(lAssis.map((pI) => ({ inviteId: pI.id, tableId: null, place: null })))
}
/** Remplit les places libres de la table avec un foyer entier (pratique pour une famille). */
async function placerFoyer(pFoyer: string, pTableId: number) {
  const lLibres = (lSieges.value.get(pTableId) ?? []).map((pS, pI) => (pS ? -1 : pI)).filter((pI) => pI >= 0)
  const lMembres = lAPlacer.value.filter((pI) => pI.foyer === pFoyer)
  if (lMembres.length > lLibres.length) { toast(`Pas assez de places libres (${lLibres.length}) pour ${pFoyer}`, { sorte: 'erreur' }); return }
  await appliquer(lMembres.map((pI, pK) => ({ inviteId: pI.id, tableId: pTableId, place: lLibres[pK] })))
}
function imprimer(pQuoi: string) { navigateTo(`/mariage/imprimer-plan?quoi=${pQuoi}`, { open: { target: '_blank' } }) }

// Téléphone : la liste « À placer » se replie pour laisser la place aux tables
const lListeOuverte = ref(true)
onMounted(() => { if (window.matchMedia('(max-width: 720px)').matches) lListeOuverte.value = false })

const lFoyersAPlacer = computed(() => [...new Set(lAPlacer.value.map((pI) => pI.foyer).filter(Boolean))])
</script>

<template>
  <div class="plan" :class="{ 'plan--en-main': lEnMain != null }">
    <MEntete
      chapitre="III" titre="Plan de table"
      :sous-titre="lTables.length ? `${pluriel(lTables.length, 'table')}, ${lNbPlaces} places · ${lNbAssis} invité${lNbAssis > 1 ? 's' : ''} assis${lNbAPlacerTotal ? `, ${lNbAPlacerTotal} à placer` : ''}.` : 'Dessinez la salle : ajoutez vos tables, puis glissez chacun à sa place.'"
    >
      <MMenu>
        <template #declencheur="{ basculer: lB }"><MBouton variante="trait" icone-apres="chevronB" @click="lB">Plus</MBouton></template>
        <MMenuElement icone="plus" @click="nouvelleTable('rectangle')">Ajouter une table d'honneur</MMenuElement>
        <MMenuElement icone="imprimer" @click="imprimer('affiche')">Imprimer l'affiche d'entrée</MMenuElement>
        <MMenuElement icone="imprimer" @click="imprimer('chevalets')">Imprimer les chevalets de table</MMenuElement>
        <MMenuElement icone="imprimer" @click="imprimer('marque-places')">Imprimer les marque-places</MMenuElement>
        <MMenuElement icone="imprimer" @click="imprimer('salle')">Imprimer le plan de salle</MMenuElement>
      </MMenu>
      <MBouton icone="plus" @click="nouvelleTable('ronde')">Table ronde</MBouton>
    </MEntete>

    <p v-if="lAbsentsAssis.length" class="plan__alerte apparait">
      <MIcone nom="alerte" :taille="16" />
      {{ lAbsentsAssis.map(nomComplet).join(', ') }} {{ lAbsentsAssis.length > 1 ? 'ont répondu qu’ils ne viendront pas mais sont encore placés' : 'a répondu ne pas venir mais est encore placé·e' }}.
      <button type="button" @click="appliquer(lAbsentsAssis.map((pI) => ({ inviteId: pI.id, tableId: null, place: null })))">Libérer {{ lAbsentsAssis.length > 1 ? 'leurs places' : 'sa place' }}</button>
    </p>

    <div class="plan__corps">
      <!-- Liste des invités à placer -->
      <aside class="feuillet plan__liste" data-cible="liste" :class="{ 'plan__liste--survol': lGlisser.survol.value === 'liste::', 'plan__liste--repliee': !lListeOuverte }">
        <div class="plan__liste-tete">
          <button type="button" class="plan__liste-titre" :aria-expanded="lListeOuverte" @click="lListeOuverte = !lListeOuverte">
            <span class="t-sous-titre">À placer <span class="plan__nb">{{ lAPlacer.length }}</span></span>
            <MIcone :nom="lListeOuverte ? 'chevronH' : 'chevronB'" :taille="16" class="seulement-mobile" />
          </button>
          <label class="plan__recherche"><MIcone nom="recherche" :taille="15" /><input v-model="lRecherche" type="search" placeholder="Chercher…" aria-label="Chercher un invité"></label>
          <div class="ligne" style="justify-content: space-between; flex-wrap: wrap; gap: 8px">
            <MCase v-model="lParFoyer">Par foyer</MCase>
            <MCase v-model="lAvecPeutEtre">Avec les « peut-être »</MCase>
          </div>
        </div>
        <div class="plan__liste-corps">
          <template v-for="lG in lGroupes" :key="lG.foyer">
            <p v-if="lParFoyer && lG.foyer" class="plan__foyer">
              <span class="pousse">{{ lG.foyer }}</span>
              <MMenu v-if="lTables.length && lFoyersAPlacer.includes(lG.foyer)">
                <template #declencheur="{ basculer: lB }"><button type="button" class="plan__foyer-btn" @click="lB">placer ensemble</button></template>
                <MMenuElement v-for="lT in lTables" :key="lT.id" icone="table" @click="placerFoyer(lG.foyer, lT.id)">{{ lT.nom }} · {{ lT.capacite - (lSieges.get(lT.id) ?? []).filter(Boolean).length }} libres</MMenuElement>
              </MMenu>
            </p>
            <p v-else-if="lParFoyer && lGroupes.length > 1" class="plan__foyer"><span class="pousse t-discret">Sans foyer</span></p>
            <button
              v-for="lI in lG.invites" :key="lI.id" type="button"
              class="pastille" :class="{ 'pastille--en-main': lEnMain === lI.id }"
              :style="{ '--teinte': couleurInvite(lI) }"
              @pointerdown="debutGlisserListe($event, lI)" @click="prendre(lI)"
            >
              <span class="pastille__ini">{{ initiales(lI.prenom, lI.nom) }}</span>
              <span class="pousse pastille__nom">{{ lI.prenom }} <b>{{ lI.nom }}</b></span>
              <span v-if="lI.etat === 'peut_etre'" class="pastille__pe" title="Peut-être">?</span>
            </button>
          </template>
          <MVide v-if="lPret && !lAPlacer.length" dessin="table" :titre="lInvites.length ? 'Tout le monde est assis' : 'Pas encore d’invités'" :texte="lInvites.length ? (lRecherche ? 'Aucun nom ne correspond.' : 'Bravo. Les invités marqués « peut-être » sont masqués.') : 'Ajoutez-les dans la page Invités.'">
            <MBouton v-if="!lInvites.length" variante="trait" taille="petit" to="/mariage/invites">Aller aux invités</MBouton>
          </MVide>
        </div>
      </aside>

      <!-- La salle -->
      <section class="plan__salle-zone">
        <div class="plan__barre">
          <MSegment v-model="lVue" :options="[{ valeur: 'salle', libelle: 'Salle' }, { valeur: 'grille', libelle: 'Toutes les tables' }]" class="masque-mobile" />
          <span class="pousse masque-mobile" />
          <span class="t-capitales">Couleur</span>
          <MListe v-model="lCouleur" compact :options="[{ valeur: 'cote', libelle: 'par côté' }, { valeur: 'type', libelle: 'par type' }, { valeur: 'reponse', libelle: 'par réponse' }]" class="plan__couleur" />
          <span class="plan__legende">
            <span v-for="lL in lLegende" :key="lL.t"><i :style="{ borderColor: lL.c, color: lL.c }" />{{ lL.t }}</span>
          </span>
        </div>

        <div v-if="lPret && !lTables.length" class="feuillet">
          <MVide dessin="table" titre="La salle est vide" texte="Commencez par une table ronde : elle aura 8 places, vous pourrez en changer.">
            <MBouton icone="plus" @click="nouvelleTable('ronde')">Première table</MBouton>
          </MVide>
        </div>

        <!-- Vue salle (positions libres) -->
        <div v-else-if="lVue === 'salle'" ref="lSalle" class="plan__salle masque-mobile" :style="{ height: `${Math.min(lDimensions.h * lEchelle, 760)}px` }">
          <div class="plan__zoom">
            <MBoutonIcone icone="moins" titre="Dézoomer" :taille="30" :disabled="lZoom <= 1" @click="zoomer(-0.2)" />
            <button type="button" class="plan__zoom-val" title="Ajuster à l'écran" @click="lZoom = 1">{{ Math.round(lZoom * 100) }} %</button>
            <MBoutonIcone icone="plus" titre="Zoomer" :taille="30" :disabled="lZoom >= 2.2" @click="zoomer(0.2)" />
          </div>
          <div class="plan__defile">
          <div class="plan__sol-boite" :style="{ width: `${lDimensions.l * lEchelle}px`, height: `${lDimensions.h * lEchelle}px` }">
          <div class="plan__sol" :style="{ width: `${lDimensions.l}px`, height: `${lDimensions.h}px`, transform: `scale(${lEchelle})` }">
            <div
              v-for="lT in lTables" :key="lT.id" class="plan__table"
              :style="{ left: `${lT.x}px`, top: `${lT.y}px` }"
            >
              <TablePlan
                :table="lT" :sieges="lSieges.get(lT.id) ?? []" :survol="lGlisser.survol.value" :couleur="couleurInvite"
                :choisie="lTableOuverte?.id === lT.id" :mode-toucher="lEnMain != null"
                @deplacer="debutDeplacer($event, lT)" @ouvrir="ouvrirTable(lT.id)"
                @glisser-invite="(pE, pI) => lGlisser.commencer(pE, { inviteId: pI.id }, nomComplet(pI))"
                @clic-siege="(pP, pI) => clicSiege(lT, pP, pI)"
              />
            </div>
          </div>
          </div>
          </div>
        </div>

        <!-- Vue grille (et téléphone) -->
        <div v-if="lTables.length" class="plan__grille" :class="{ 'seulement-mobile-grille': lVue === 'salle' }">
          <div v-for="lT in lTables" :key="lT.id" class="plan__case" :class="{ 'plan__case--choisie': lTableOuverte?.id === lT.id }">
            <TablePlan
              :table="{ ...lT, rotation: 0 }" :sieges="lSieges.get(lT.id) ?? []" :survol="lGlisser.survol.value" :couleur="couleurInvite"
              :choisie="lTableOuverte?.id === lT.id" :mode-toucher="lEnMain != null"
              @deplacer="() => {}" @ouvrir="ouvrirTable(lT.id)"
              @glisser-invite="(pE, pI) => pE.pointerType !== 'touch' && lGlisser.commencer(pE, { inviteId: pI.id }, nomComplet(pI))"
              @clic-siege="(pP, pI) => clicSiege(lT, pP, pI)"
            />
          </div>
        </div>
        <p v-if="lTables.length && lVue === 'salle'" class="plan__astuce t-discret masque-mobile">
          Glissez une table par son centre pour la déplacer · cliquez dessus pour la renommer ou changer le nombre de places.
        </p>
      </section>
    </div>

    <!-- Bandeau « en main » -->
    <Transition name="en-main">
      <div v-if="lInviteEnMain" class="en-main">
        <span class="en-main__ini" :style="{ '--teinte': couleurInvite(lInviteEnMain) }">{{ initiales(lInviteEnMain.prenom, lInviteEnMain.nom) }}</span>
        <span class="pousse"><b>{{ nomComplet(lInviteEnMain) }}</b><br><span class="en-main__aide">Touchez une place{{ lInviteEnMain.tableId ? ' pour l’échanger' : '' }}</span></span>
        <MBouton v-if="lInviteEnMain.tableId" variante="discret" taille="petit" @click="retirerEnMain">Retirer de la table</MBouton>
        <MBoutonIcone icone="croix" titre="Annuler" @click="lEnMain = null" />
      </div>
    </Transition>

    <!-- Fiche d'une table -->
    <MTiroir :ouvert="!!lTableOuverte" :titre="lTableOuverte?.nom" :surtitre="lTableOuverte?.forme === 'rectangle' ? 'Table rectangulaire' : 'Table ronde'" :largeur="420" @fermer="fermerTable">
      <div v-if="lTableOuverte" class="ft">
        <MChamp v-model="lFormTable.nom" libelle="Nom de la table" placeholder="ex. Les Témoins, Table Florence…" @blur="enregistrerTexteTable" @valider="enregistrerTexteTable" />
        <div class="ft__ligne">
          <span class="t-capitales pousse">Places</span>
          <div class="ft__compteur">
            <MBoutonIcone icone="moins" titre="Une place de moins" :disabled="lTableOuverte.capacite <= 1" @click="changerCapacite(-1)" />
            <span class="t-chiffre">{{ lTableOuverte.capacite }}</span>
            <MBoutonIcone icone="plus" titre="Une place de plus" :disabled="lTableOuverte.capacite >= 20" @click="changerCapacite(1)" />
          </div>
        </div>
        <div class="ft__ligne">
          <span class="t-capitales pousse">Forme</span>
          <MSegment :model-value="lTableOuverte.forme" :options="[{ valeur: 'ronde', libelle: 'Ronde' }, { valeur: 'rectangle', libelle: 'Rectangle' }]" @update:model-value="(pV) => majTable(lTableOuverte!.id, { forme: pV })" />
        </div>
        <div v-if="lTableOuverte.forme === 'rectangle'" class="ft__ligne">
          <span class="t-capitales pousse">Orientation</span>
          <MBouton variante="trait" taille="petit" icone="rotation" @click="majTable(lTableOuverte!.id, { rotation: ((lTableOuverte!.rotation || 0) + 90) % 180 })">Pivoter</MBouton>
        </div>
        <MChamp v-model="lFormTable.notes" type="textarea" :lignes="2" libelle="Notes" placeholder="Près de la piste, chaise haute…" compact @blur="enregistrerTexteTable" />

        <div class="filet-orne"><i /></div>
        <div class="ligne"><p class="t-capitales pousse">Autour de la table</p><MBouton v-if="(lSieges.get(lTableOuverte.id) ?? []).some(Boolean)" variante="discret" taille="petit" @click="viderTable">Tout libérer</MBouton></div>
        <ol class="ft__places">
          <li v-for="(lS, lP) in lSieges.get(lTableOuverte.id) ?? []" :key="lP" class="ft__place">
            <span class="ft__num">{{ lP + 1 }}</span>
            <template v-if="lS">
              <NuxtLink :to="`/mariage/invites?fiche=${lS.id}`" class="pousse ft__nom">{{ lS.prenom }} <b>{{ lS.nom }}</b></NuxtLink>
              <MEtiquette :texte="lS.type" />
              <MBoutonIcone icone="croix" titre="Libérer la place" :taille="28" @click="appliquer([{ inviteId: lS.id, tableId: null, place: null }])" />
            </template>
            <span v-else class="pousse ft__libre">libre</span>
          </li>
        </ol>
      </div>
      <template #pied>
        <MBouton variante="danger" taille="petit" icone="poubelle" @click="retirerTable">Supprimer la table</MBouton>
        <span class="pousse" />
        <MBouton variante="trait" @click="fermerTable">Fermer</MBouton>
      </template>
    </MTiroir>
  </div>
</template>

<style scoped>
.plan__alerte { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 14px; margin-bottom: 18px; background: var(--brique-pale); color: #6f3426; border: 1px solid color-mix(in srgb, var(--brique) 30%, transparent); border-radius: var(--r); font-size: 14px; }
.plan__alerte button { background: none; border: 0; padding: 0; font: inherit; color: var(--brique); text-decoration: underline; text-underline-offset: 3px; font-weight: 500; }

.plan__corps { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 22px; align-items: start; }

/* Liste à placer */
.plan__liste { position: sticky; top: 20px; max-height: calc(100vh - 40px); display: flex; flex-direction: column; transition: background var(--transition); }
.plan__liste--survol { background: var(--sauge-pale); }
.plan__liste-tete { padding: 16px 16px 12px; border-bottom: 1px dashed var(--lin); display: flex; flex-direction: column; gap: 12px; }
.plan__liste-titre { display: flex; align-items: center; justify-content: space-between; width: 100%; background: none; border: 0; padding: 0; text-align: left; color: inherit; cursor: default; }
.plan__nb { font-family: var(--f-texte); font-size: 13px; color: var(--sauge-fonce); vertical-align: middle; margin-left: 4px; }
.plan__recherche { display: flex; align-items: center; gap: 8px; border-bottom: 1px solid var(--lin-fonce); color: var(--terre); }
.plan__recherche input { flex: 1; border: 0; outline: 0; background: transparent; font: inherit; font-size: 14px; padding: 5px 0; min-width: 0; }
.plan__liste-corps { overflow-y: auto; padding: 8px 8px 14px; display: flex; flex-direction: column; gap: 2px; }
.plan__foyer { display: flex; align-items: center; gap: 6px; padding: 12px 8px 4px; font-family: var(--f-titre); font-style: italic; font-size: 15.5px; color: var(--terre); }
.plan__foyer-btn { background: none; border: 0; padding: 0; font: inherit; font-family: var(--f-texte); font-style: normal; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--sauge-fonce); }
.plan__foyer-btn:hover { text-decoration: underline; }

.pastille {
  display: flex; align-items: center; gap: 10px; width: 100%; padding: 6px 8px; text-align: left;
  background: transparent; border: 1px solid transparent; border-radius: var(--r);
  font: inherit; font-size: 14px; color: var(--encre); cursor: grab; user-select: none;
  transition: background var(--transition), border-color var(--transition);
}
.pastille:hover { background: var(--papier); border-color: var(--lin); }
.pastille--en-main { background: var(--sauge-pale); border-color: var(--sauge-fonce); }
.pastille__ini { width: 28px; height: 28px; flex-shrink: 0; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--teinte); color: var(--teinte); font-size: 10.5px; font-weight: 500; letter-spacing: 0.04em; background: var(--papier-clair); }
.pastille__nom { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pastille__nom b { font-weight: 500; }
.pastille__pe { font-family: var(--f-titre); font-style: italic; color: var(--ocre); font-size: 16px; }

/* Salle */
.plan__barre { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.plan__couleur { width: 130px; }
.plan__legende { display: flex; gap: 12px; flex-wrap: wrap; font-size: 12.5px; color: var(--terre); }
.plan__legende span { display: inline-flex; align-items: center; gap: 5px; }
.plan__legende i { width: 11px; height: 11px; border-radius: 50%; border: 1.5px solid; display: inline-block; }
.plan__salle {
  position: relative; overflow: hidden;
  background-color: var(--papier-clair);
  background-image: radial-gradient(circle, var(--lin) 1px, transparent 1.2px);
  background-size: 22px 22px;
  border: 1px solid var(--lin-fonce); border-radius: var(--r);
  box-shadow: inset 0 0 0 6px var(--papier-clair), inset 0 0 0 7px var(--lin);
}
.plan__defile { position: absolute; inset: 0; overflow: auto; }
.plan__sol-boite { position: relative; }
.plan__sol { position: absolute; top: 0; left: 0; transform-origin: 0 0; }
.plan__zoom { position: absolute; right: 12px; bottom: 12px; z-index: 5; display: flex; align-items: center; gap: 2px; padding: 3px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); }
.plan__zoom-val { background: none; border: 0; font: inherit; font-size: 12px; color: var(--terre); min-width: 46px; font-variant-numeric: tabular-nums; }
.plan__zoom-val:hover { color: var(--encre); }
.plan__table { position: absolute; transform: translate(-50%, -50%); }
.plan__astuce { margin-top: 10px; font-family: var(--f-titre); font-style: italic; font-size: 15px; }

.plan__grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px; }
.plan__case { display: grid; place-items: center; padding: 14px 8px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); }
.plan__case--choisie { border-color: var(--sauge-fonce); }
.seulement-mobile-grille { display: none; }
@media (max-width: 720px) { .seulement-mobile-grille { display: grid; } }

/* Bandeau en main */
.en-main {
  position: fixed; left: 50%; bottom: calc(20px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 150;
  display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 12px; width: min(560px, calc(100vw - 24px));
  background: var(--papier-clair); border: 1px solid var(--encre); border-radius: var(--r); box-shadow: var(--ombre-levee);
}
.en-main__ini { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--teinte); color: var(--teinte); font-size: 12px; font-weight: 500; flex-shrink: 0; }
.en-main b { font-weight: 500; }
.en-main__aide { font-size: 12.5px; color: var(--terre); }
.en-main-enter-active, .en-main-leave-active { transition: opacity 180ms, transform 180ms; }
.en-main-enter-from, .en-main-leave-to { opacity: 0; transform: translate(-50%, 8px); }

/* Fiche table */
.ft { display: flex; flex-direction: column; gap: 20px; }
.ft__ligne { display: flex; align-items: center; gap: 12px; }
.ft__compteur { display: flex; align-items: center; gap: 10px; }
.ft__compteur .t-chiffre { font-size: 30px; min-width: 34px; text-align: center; }
.ft__places { list-style: none; margin: 0; padding: 0; }
.ft__place { display: flex; align-items: center; gap: 10px; padding: 6px 0; border-bottom: 1px solid var(--lin); min-height: 42px; }
.ft__num { width: 22px; font-family: var(--f-titre); font-style: italic; color: var(--sable); font-size: 15px; text-align: right; }
.ft__nom { text-decoration: none; color: var(--encre); font-size: 14.5px; }
.ft__nom b { font-weight: 500; }
.ft__nom:hover { text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--lin-fonce); }
.ft__libre { font-family: var(--f-titre); font-style: italic; color: var(--sable); }

@media (max-width: 960px) { .plan__corps { grid-template-columns: 230px minmax(0, 1fr); } }
@media (max-width: 720px) {
  .plan__corps { grid-template-columns: 1fr; }
  .plan__liste { position: static; max-height: 340px; }
  .plan__liste-titre { cursor: pointer; }
  .plan__liste--repliee { max-height: none; }
  .plan__liste--repliee .plan__liste-tete { border-bottom: 0; padding-bottom: 14px; }
  .plan__liste--repliee .plan__liste-tete > :not(.plan__liste-titre), .plan__liste--repliee .plan__liste-corps { display: none; }
  .plan__grille { grid-template-columns: 1fr 1fr; gap: 8px; }
  .plan__case { padding: 8px 2px; overflow: hidden; }
  .plan__case :deep(.tp) { zoom: 0.62; }
  .en-main { bottom: calc(76px + env(safe-area-inset-bottom)); }
}
</style>

<style>
.glisser-actif, .glisser-actif * { cursor: grabbing !important; user-select: none !important; }
</style>
