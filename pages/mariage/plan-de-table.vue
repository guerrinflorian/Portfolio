<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// III. Plan de table — la salle vue de dessus.
//  • Tables : on les glisse (aimantées à une grille), on les sélectionne (barre d'outils flottante : places, pivoter,
//    dupliquer, renommer, fiche, supprimer), double-clic sur le nom pour renommer ; clavier : Suppr, flèches, Ctrl/⌘+D, Échap.
//  • Invités : glissés de la liste vers une place (souris) ou touchés puis posés (doigt) ; survol = foyer mis en évidence.
//  • Créer vite : plusieurs tables d'un coup, « Ranger la salle », placement automatique avec aperçu.
//  • Éléments de salle (piste, buffet, bar…) dans parametres.salle, enregistrés en différé.
//  • Tout s'annule : Ctrl/⌘+Z, Ctrl/⌘+Maj+Z (ou Ctrl+Y) pour rétablir, et « Annuler » sur les messages importants.
import type { Invite } from '~/composables/mariage/useInvitesMariage'
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import type { Cible } from '~/composables/mariage/useGlisser'
import type { ElementSalle, SorteElement } from '~/composables/mariage/plan/elements'
import type { Affectation, Proposition } from '~/composables/mariage/plan/placementAuto'
import type { ActionPlan } from '~/composables/mariage/plan/historique'
import { nomComplet } from '~/composables/mariage/useInvitesMariage'
import { useHistoriquePlan } from '~/composables/mariage/plan/historique'
import { encombrement, estHonneur, placesCentrales } from '~/composables/mariage/plan/geometrie'
import { CATALOGUE_ELEMENTS, lireElements, nouvelIdElement } from '~/composables/mariage/plan/elements'
import { aimanter, placeLibre, placerBloc, rangerSalle, rectElement, rectTable } from '~/composables/mariage/plan/disposition'
import { estAPlacer } from '~/composables/mariage/plan/placementAuto'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Plan de table · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { maries, parametres, enregistrer: enregistrerParametres } = useParametresMariage()
const { liste: lInvites, charger: chargerInvites } = useInvitesMariage()
const { liste: lTables, charger: chargerTables, creer: creerTableBrut, maj: majTableBrut, supprimer: supprimerTableBrut } = useTablesMariage()
const lApi = useApiMariage()
const { toast, erreur } = useToast()
const { confirmer } = useConfirmation()
const H = useHistoriquePlan()

const lPret = ref(false)
onMounted(async () => { await Promise.all([chargerInvites(true), chargerTables(true)]); lPret.value = true })

// ── Couleurs ──────────────────────────────────────────────────────────────
const lCouleur = ref<'cote' | 'type' | 'reponse' | 'temoins'>('cote')
const mTeintesCote: Record<string, string> = { florian: '#5a3f2e', lisa: '#5d6d53', commun: '#a87a2c' }
const mTeintesType = ['#5a3f2e', '#4e5d45', '#8a6420', '#6b5a4c', '#83402f', '#3f5a5a']
function teinteType(pT: string) { let lH = 0; for (const lC of pT.toLowerCase()) lH = (lH * 31 + lC.charCodeAt(0)) >>> 0; return mTeintesType[lH % mTeintesType.length] }
function couleurInvite(pI: Invite): string {
  if (lCouleur.value === 'type') return teinteType(pI.type)
  if (lCouleur.value === 'reponse') return pI.estMarie ? '#5d6d53' : pI.reponse == null ? '#a8957a' : pI.reponse.presence ? '#5d6d53' : '#9b4b3a'
  if (lCouleur.value === 'temoins') return pI.estMarie ? '#5d6d53' : pI.estTemoin ? '#8a6420' : '#b5a68f'
  return mTeintesCote[pI.cote] ?? '#5a3f2e'
}
const lLegende = computed(() => {
  if (lCouleur.value === 'cote') return [{ t: maries.value.prenom1, c: mTeintesCote.florian }, { t: maries.value.prenom2, c: mTeintesCote.lisa }, { t: 'Commun', c: mTeintesCote.commun }]
  if (lCouleur.value === 'reponse') return [{ t: 'Présent·e', c: '#5d6d53' }, { t: 'En attente', c: '#a8957a' }, { t: 'Absent·e', c: '#9b4b3a' }]
  if (lCouleur.value === 'temoins') return [{ t: 'Les mariés', c: '#5d6d53' }, { t: 'Témoins', c: '#8a6420' }, { t: 'Les autres', c: '#b5a68f' }]
  return [...new Set(lInvites.value.filter((pI) => pI.tableId).map((pI) => pI.type))].map((pT) => ({ t: pT, c: teinteType(pT) }))
})
const lPrenoms = ref(false)
onMounted(() => { try { lPrenoms.value = localStorage.getItem('m-plan-prenoms') === 'oui' } catch { /* */ } })
watch(lPrenoms, (pV) => { try { localStorage.setItem('m-plan-prenoms', pV ? 'oui' : 'non') } catch { /* */ } })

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
const lAssisPar = computed(() => {
  const lM = new Map<number, Invite[]>()
  for (const lI of lInvites.value) if (lI.tableId != null) lM.set(lI.tableId, [...(lM.get(lI.tableId) ?? []), lI])
  return lM
})
const libres = (pId: number) => { const lT = lTables.value.find((pX) => pX.id === pId); return lT ? lT.capacite - lInvites.value.filter((pI) => pI.tableId === pId).length : 0 }

// ── À placer ──────────────────────────────────────────────────────────────
const lAvecPeutEtre = ref(false)
const lRecherche = ref('')
const lAPlacer = computed(() => lInvites.value.filter((pI) => estAPlacer(pI, lAvecPeutEtre.value)))
const lNbPlaces = computed(() => lTables.value.reduce((pS, pT) => pS + pT.capacite, 0))
const lNbAssis = computed(() => lInvites.value.filter((pI) => pI.tableId != null).length)
const lNbAPlacerTotal = computed(() => lInvites.value.filter((pI) => estAPlacer(pI, false)).length)
const lAbsentsAssis = computed(() => lInvites.value.filter((pI) => pI.tableId != null && !pI.estMarie && pI.reponse && !pI.reponse.presence))
const lTablesLibres = computed(() => lTables.value.map((pT) => ({ id: pT.id, nom: pT.nom, libres: libres(pT.id) })))
const lOrdreTypes = computed(() => ['Mariés', 'Témoins', ...(parametres.value.typesInvite ?? [])])

// ── Survol : foyer mis en évidence, petite fiche au-dessus du siège ──────
const lSurvole = ref<Invite | null>(null)
const lInfo = ref<{ invite: Invite; x: number; y: number } | null>(null)
const lLies = computed(() => {
  const lI = lSurvole.value
  if (!lI) return new Set<number>()
  if (!lI.foyer) return new Set([lI.id])
  return new Set(lInvites.value.filter((pX) => pX.foyer === lI.foyer).map((pX) => pX.id))
})
function survolSiege(pI: Invite | null, pEl: HTMLElement | null) {
  lSurvole.value = pI
  if (pI && pEl && !lGlisser.enCours.value) { const lR = pEl.getBoundingClientRect(); lInfo.value = { invite: pI, x: lR.left + lR.width / 2, y: lR.top } } else lInfo.value = null
}
const lInfoFoyer = computed(() => {
  const lI = lInfo.value?.invite
  if (!lI?.foyer) return []
  return lInvites.value.filter((pX) => pX.foyer === lI.foyer && pX.id !== lI.id).map((pX) => ({ prenom: pX.prenom, table: lTables.value.find((pT) => pT.id === pX.tableId)?.nom ?? null }))
})
const nomTable = (pId: number | null) => lTables.value.find((pT) => pT.id === pId)?.nom ?? ''

// ══ Historique : annuler / rétablir ═══════════════════════════════════════
async function annuler() {
  try { const lA = await H.annuler(); if (lA) toast(`Annulé : ${lA.libelle.charAt(0).toLowerCase()}${lA.libelle.slice(1)}`) } catch { /* l'erreur a déjà été affichée */ }
}
async function retablir() {
  try { const lA = await H.retablir(); if (lA) toast(`Rétabli : ${lA.libelle.charAt(0).toLowerCase()}${lA.libelle.slice(1)}`) } catch { /* */ }
}
async function annulerAction(pA: ActionPlan) {
  try { const lR = await H.annulerSi(pA); if (lR) toast('C’est annulé'); else toast('D’autres changements ont suivi : utilisez « Annuler » en haut du plan', { sorte: 'erreur' }) } catch { /* */ }
}
const toastAnnulable = (pTexte: string, pA: ActionPlan | null) => toast(pTexte, pA ? { action: { libelle: 'Annuler', faire: () => annulerAction(pA) } } : {})
const echec = () => { throw new Error('échec') }

// ══ Placements ════════════════════════════════════════════════════════════
const resoudreAff = (pL: Affectation[]) => pL.map((pA) => ({ ...pA, tableId: pA.tableId == null ? null : H.resoudre(pA.tableId) }))
/** Applique des affectations (optimiste, puis une requête transactionnelle). */
async function poser(pAffectations: Affectation[]): Promise<boolean> {
  if (!pAffectations.length) return true
  const lAvant = pAffectations.map((pA) => { const lI = lInvites.value.find((pX) => pX.id === pA.inviteId); return { inviteId: pA.inviteId, tableId: lI?.tableId ?? null, place: lI?.place ?? null } })
  const mettre = (pL: Affectation[]) => { for (const lA of pL) { const lI = lInvites.value.find((pX) => pX.id === lA.inviteId); if (lI) { lI.tableId = lA.tableId; lI.place = lA.place } } }
  mettre(pAffectations)
  try {
    const lR = await lApi.put<{ invites: Invite[] }>('/admin/placement', { affectations: pAffectations })
    for (const lN of lR.invites ?? []) { const lIdx = lInvites.value.findIndex((pX) => pX.id === lN.id); if (lIdx >= 0) lInvites.value.splice(lIdx, 1, lN) }
    return true
  } catch (pErr) { mettre(lAvant); erreur(pErr); return false }
}
/** Place, et note l'action dans l'historique. */
async function appliquer(pAff: Affectation[], pLibelle: string): Promise<ActionPlan | null> {
  const lAvant = pAff.map((pA) => { const lI = lInvites.value.find((pX) => pX.id === pA.inviteId)!; return { inviteId: lI.id, tableId: lI.tableId, place: lI.place } })
  if (!(await poser(pAff))) return null
  return H.noter({
    libelle: pLibelle,
    defaire: async () => { if (!(await poser(resoudreAff(lAvant)))) echec() },
    refaire: async () => { if (!(await poser(resoudreAff(pAff)))) echec() },
  })
}

function placer(pInviteId: number, pCible: Cible) {
  const lI = lInvites.value.find((pX) => pX.id === pInviteId)
  if (!lI) return
  if (pCible.sorte === 'liste') { if (lI.tableId != null) appliquer([{ inviteId: lI.id, tableId: null, place: null }], `Retirer ${lI.prenom} de sa table`); return }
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
  const lAff: Affectation[] = [{ inviteId: lI.id, tableId: lTableId, place: lPlace }]
  if (lOccupant) lAff.unshift({ inviteId: lOccupant.id, tableId: lI.tableId, place: lI.tableId != null ? lI.place : null })
  appliquer(lAff, lOccupant ? `Échanger ${lI.prenom} et ${lOccupant.prenom}` : `Placer ${lI.prenom}`)
}

// Glisser (souris) / toucher (en main)
const lGlisser = useGlisser({ surDepot: (pC, pCible) => { placer(pC.inviteId, pCible); lEnMain.value = null } })
const lEnMain = ref<number | null>(null)
const lInviteEnMain = computed(() => lInvites.value.find((pI) => pI.id === lEnMain.value) ?? null)
function prendre(pI: Invite) { lEnMain.value = lEnMain.value === pI.id ? null : pI.id; lFeuilleListe.value = false; lInfo.value = null }
function clicSiege(pT: TableMariage, pPlace: number, pOccupant: Invite | null) {
  if (lEnMain.value != null) {
    const lId = lEnMain.value
    lEnMain.value = null
    if (pOccupant?.id !== lId) placer(lId, { sorte: 'siege', tableId: pT.id, place: pPlace })
    return
  }
  if (pOccupant) { lEnMain.value = pOccupant.id; lInfo.value = null } else choisir('table', pT.id)
}
function retirerEnMain() { if (lEnMain.value != null) { placer(lEnMain.value, { sorte: 'liste' }); lEnMain.value = null } }

async function placerFoyer(pFoyer: string, pTableId: number) {
  const lLibresT = (lSieges.value.get(pTableId) ?? []).map((pS, pI) => (pS ? -1 : pI)).filter((pI) => pI >= 0)
  const lMembres = lAPlacer.value.filter((pI) => pI.foyer === pFoyer)
  if (lMembres.length > lLibresT.length) { toast(`Pas assez de places libres (${lLibresT.length}) pour « ${pFoyer} »`, { sorte: 'erreur' }); return }
  const lA = await appliquer(lMembres.map((pI, pK) => ({ inviteId: pI.id, tableId: pTableId, place: lLibresT[pK] })), `Placer « ${pFoyer} »`)
  if (lA) toastAnnulable(`« ${pFoyer} » à ${nomTable(pTableId)}`, lA)
}
async function liberer(pInvites: Invite[], pLibelle: string) {
  const lA = await appliquer(pInvites.map((pI) => ({ inviteId: pI.id, tableId: null, place: null })), pLibelle)
  if (lA && pInvites.length > 1) toastAnnulable(`${pluriel(pInvites.length, 'place libérée', 'places libérées')}`, lA)
}

// Placement automatique
const lAssistant = ref(false)
async function appliquerProposition(pP: Proposition) {
  lAssistant.value = false
  const lA = await appliquer(pP.affectations, 'Placement automatique')
  if (lA) toastAnnulable(`${pluriel(pP.affectations.length, 'invité placé', 'invités placés')}${pP.restants.length ? `, ${pP.restants.length} sans place` : ''}`, lA)
}

// ══ Tables ════════════════════════════════════════════════════════════════
const champsTable = (pT: TableMariage) => ({ nom: pT.nom, capacite: pT.capacite, forme: pT.forme, x: pT.x, y: pT.y, rotation: pT.rotation, notes: pT.notes ?? '' })

/** Crée des tables (dans l'ordre), et une seule entrée d'historique pour le lot. */
async function creerTables(pDefs: Partial<TableMariage>[], pLibelle: string): Promise<{ tables: TableMariage[]; action: ActionPlan | null }> {
  const lCrees: TableMariage[] = []
  for (const lD of pDefs) { const lT = await creerTableBrut(lD); if (lT) lCrees.push(lT); else break }
  if (!lCrees.length) return { tables: [], action: null }
  let lIds = lCrees.map((pT) => pT.id)
  const lChamps = lCrees.map(champsTable)
  const lAction = H.noter({
    libelle: pLibelle,
    defaire: async () => { for (const lId of lIds) if (!(await supprimerTableBrut(H.resoudre(lId)))) echec(); await chargerInvites(true); deselectionner() },
    refaire: async () => {
      const lNouveaux: number[] = []
      for (const [lK, lC] of lChamps.entries()) { const lT = await creerTableBrut(lC); if (!lT) echec(); H.aliaser(lIds[lK], lT!.id); lNouveaux.push(lT!.id) }
      lIds = lNouveaux
    },
  })
  return { tables: lCrees, action: lAction }
}

/** Modifie une table (places, forme, nom, rotation…), annulable ; une réduction de places libère les invités en trop. */
async function majTable(pId: number, pModif: Partial<TableMariage>, pLibelle: string) {
  const lT = lTables.value.find((pX) => pX.id === pId)
  if (!lT) return null
  const lAvant = Object.fromEntries(Object.keys(pModif).map((pK) => [pK, (lT as any)[pK]])) as Partial<TableMariage>
  const lReduit = pModif.capacite != null && pModif.capacite < lT.capacite
  const lOccupants = lReduit ? lInvites.value.filter((pI) => pI.tableId === pId).map((pI) => ({ inviteId: pI.id, tableId: pId, place: pI.place })) : []
  if (!(await majTableBrut(pId, pModif))) return null
  if (lReduit) await chargerInvites(true)
  return H.noter({
    libelle: pLibelle,
    defaire: async () => {
      const lId = H.resoudre(pId)
      if (!(await majTableBrut(lId, lAvant))) echec()
      if (lOccupants.length && !(await poser(lOccupants.map((pO) => ({ ...pO, tableId: lId }))))) echec()
    },
    refaire: async () => { if (!(await majTableBrut(H.resoudre(pId), pModif))) echec(); if (lReduit) await chargerInvites(true) },
  })
}

/** Déplace une ou plusieurs tables (positions déjà affichées) et note l'action. */
async function enregistrerPositions(pAvant: Map<number, Partial<TableMariage>>, pApres: Map<number, Partial<TableMariage>>, pLibelle: string) {
  const envoyer = async (pM: Map<number, Partial<TableMariage>>) => {
    const lR = await Promise.all([...pM.entries()].map(([pId, pP]) => majTableBrut(H.resoudre(pId), pP)))
    if (lR.some((pX) => !pX)) echec()
  }
  try { await envoyer(pApres) } catch { return null }
  return H.noter({ libelle: pLibelle, defaire: () => envoyer(pAvant), refaire: () => envoyer(pApres) })
}

async function supprimerTable(pId: number, pDemander = true) {
  const lT = lTables.value.find((pX) => pX.id === pId)
  if (!lT) return
  const lOccupants = lInvites.value.filter((pI) => pI.tableId === pId).map((pI) => ({ inviteId: pI.id, tableId: pId as number | null, place: pI.place }))
  if (pDemander && lOccupants.length && !(await confirmer({
    titre: `Supprimer « ${lT.nom} » ?`,
    message: `${pluriel(lOccupants.length, 'invité')} ${lOccupants.length > 1 ? 'retourneront' : 'retournera'} dans la liste « À placer ». Vous pourrez annuler.`,
    valider: 'Supprimer', danger: true,
  }))) return
  const lChamps = champsTable(lT)
  if (lRoute.query.table) fermerFiche()
  deselectionner()
  if (!(await supprimerTableBrut(pId))) return
  for (const lO of lOccupants) { const lI = lInvites.value.find((pX) => pX.id === lO.inviteId); if (lI) { lI.tableId = null; lI.place = null } }
  let lIdCourant = pId
  const lA = H.noter({
    libelle: `Supprimer « ${lT.nom} »`,
    defaire: async () => {
      const lN = await creerTableBrut(lChamps)
      if (!lN) echec()
      H.aliaser(lIdCourant, lN!.id); lIdCourant = lN!.id
      if (lOccupants.length && !(await poser(lOccupants.map((pO) => ({ ...pO, tableId: lN!.id }))))) echec()
    },
    refaire: async () => { if (!(await supprimerTableBrut(H.resoudre(lIdCourant)))) echec(); await chargerInvites(true) },
  })
  toastAnnulable(`« ${lT.nom} » supprimée`, lA)
}

/** Nom suivant : « Table 7 » si la table porte un numéro, sinon « Nom (bis) ». */
function nomSuivant(pNom: string) {
  const lM = pNom.match(/^(.*?)(\d+)$/)
  if (!lM) return `${pNom} (bis)`
  const lNums = lTables.value.map((pT) => pT.nom.match(/^(.*?)(\d+)$/)).filter((pX) => pX && pX[1] === lM[1]).map((pX) => Number(pX![2]))
  return `${lM[1]}${Math.max(Number(lM[2]), ...lNums) + 1}`
}
const lProchainNumero = computed(() => Math.max(0, ...lTables.value.map((pT) => Number(pT.nom.match(/^Table\s*(\d+)$/i)?.[1] ?? 0))) + 1)

async function dupliquer(pId: number) {
  const lT = lTables.value.find((pX) => pX.id === pId)
  if (!lT) return
  const lPos = placeLibre(occupes(), encombrement(lT, 34), largeurUtile(), { x: lT.x + encombrement(lT).l + 60, y: lT.y })
  const { tables: lN, action: lA } = await creerTables([{ ...champsTable(lT), nom: nomSuivant(lT.nom), ...lPos }], `Dupliquer « ${lT.nom} »`)
  if (lN[0]) { choisir('table', lN[0].id); toastAnnulable(`« ${lN[0].nom} » ajoutée`, lA) }
}

async function nouvelleTable(pSorte: 'ronde' | 'rectangle' | 'honneur') {
  const lForme = pSorte === 'ronde' ? 'ronde' : 'rectangle'
  const lNom = pSorte === 'honneur' ? 'Table d’honneur' : `Table ${lProchainNumero.value}`
  const lCap = pSorte === 'ronde' ? 8 : 10
  const lPos = placeLibre(occupes(), encombrement({ capacite: lCap, forme: lForme, rotation: 0 }, 34), largeurUtile(), centreVue())
  const { tables: lN, action: lA } = await creerTables([{ nom: lNom, capacite: lCap, forme: lForme, rotation: 0, notes: '', ...lPos }], `Ajouter « ${lNom} »`)
  const lT = lN[0]
  if (!lT) return
  choisir('table', lT.id)
  // Les mariés, s'ils ne sont pas encore assis, prennent les places centrales de la table d'honneur.
  const lMaries = lInvites.value.filter((pI) => pI.estMarie && pI.tableId == null).sort((pA, pB) => (pA.cote === 'florian' ? -1 : 1) - (pB.cote === 'florian' ? -1 : 1))
  if (pSorte === 'honneur' && lMaries.length) {
    const lCentre = placesCentrales(lT.capacite, lT.forme)
    const lM = await appliquer(lMaries.map((pI, pK) => ({ inviteId: pI.id, tableId: lT.id, place: lCentre[pK] ?? pK })), 'Asseoir les mariés')
    if (lM) toastAnnulable(`${lMaries.map((pI) => pI.prenom).join(' et ')} ${lMaries.length > 1 ? 'sont assis' : 'est assis·e'} au centre de la table d’honneur`, lM)
  } else toastAnnulable(`« ${lT.nom} » ajoutée`, lA)
}

const lAjoutTables = ref(false)
async function ajouterPlusieurs(pD: { nombre: number; places: number; forme: 'ronde' | 'rectangle'; debut: number; prefixe: string }) {
  lAjoutTables.value = false
  const lE = encombrement({ capacite: pD.places, forme: pD.forme, rotation: 0 }, 40)
  const lPos = placerBloc(occupes(), pD.nombre, { l: lE.l, h: lE.h }, largeurUtile())
  const lDefs = lPos.map((pP, pK) => ({ nom: `${pD.prefixe} ${pD.debut + pK}`, capacite: pD.places, forme: pD.forme, rotation: 0, notes: '', ...pP }))
  const { tables: lN, action: lA } = await creerTables(lDefs, `Ajouter ${pluriel(pD.nombre, 'table')}`)
  if (lN.length) {
    toastAnnulable(`${pluriel(lN.length, 'table ajoutée', 'tables ajoutées')}`, lA)
    await nextTick(); montrer(lN.map((pT) => pT.id))
  }
}
async function ajouterTableAssistant(pPlaces: number) {
  const lPos = placeLibre(occupes(), encombrement({ capacite: pPlaces, forme: 'ronde', rotation: 0 }, 34), largeurUtile())
  await creerTables([{ nom: `Table ${lProchainNumero.value}`, capacite: pPlaces, forme: 'ronde', rotation: 0, notes: '', ...lPos }], 'Ajouter une table')
}

async function rangerLaSalle() {
  if (!lTables.value.length) return
  const lPos = rangerSalle(lTables.value, lElements.value)
  const lAvant = new Map(lTables.value.map((pT) => [pT.id, { x: pT.x, y: pT.y, rotation: pT.rotation }]))
  const lApres = new Map([...lPos.entries()].map(([pId, pP]) => [pId, { ...pP, rotation: 0 }]))
  const lA = await enregistrerPositions(lAvant, lApres, 'Ranger la salle')
  if (lA) { toastAnnulable('La salle est rangée', lA); lZoom.value = 1; setTimeout(() => lDefile.value?.scrollTo({ left: 0, top: 0, behavior: 'smooth' }), 320) }
}

// ══ Éléments de salle (parametres.salle, enregistrés en différé) ═════════
const cloner = (pL: ElementSalle[]): ElementSalle[] => JSON.parse(JSON.stringify(pL))
const lElements = ref<ElementSalle[]>([])
let lMinuteurSalle: ReturnType<typeof setTimeout> | null = null
watch(() => parametres.value.salle, (pV) => { if (!lMinuteurSalle) lElements.value = lireElements(pV) }, { immediate: true, deep: true })
function enregistrerSalle(pTout = false) {
  if (lMinuteurSalle) clearTimeout(lMinuteurSalle)
  const lEnvoyer = async () => {
    lMinuteurSalle = null
    try { await enregistrerParametres({ salle: cloner(lElements.value) }) } catch (pErr) { erreur(pErr) }
  }
  if (pTout) { lEnvoyer(); return }
  lMinuteurSalle = setTimeout(lEnvoyer, 700)
}
onBeforeUnmount(() => { if (lMinuteurSalle) enregistrerSalle(true) })
function changerElements(pNouveaux: ElementSalle[], pLibelle: string, pAvant?: ElementSalle[]) {
  const lAvant = cloner(pAvant ?? lElements.value)
  const lApres = cloner(pNouveaux)
  lElements.value = pNouveaux
  enregistrerSalle()
  return H.noter({
    libelle: pLibelle,
    defaire: () => { lElements.value = cloner(lAvant); enregistrerSalle(); if (lSelection.value?.sorte === 'element' && !lElements.value.some((pE) => pE.id === lSelection.value!.id)) deselectionner() },
    refaire: () => { lElements.value = cloner(lApres); enregistrerSalle() },
  })
}
const libelleElement = (pE: ElementSalle) => pE.libelle || CATALOGUE_ELEMENTS.find((pC) => pC.sorte === pE.sorte)?.libelle || 'élément'
function ajouterElement(pSorte: SorteElement) {
  const lC = CATALOGUE_ELEMENTS.find((pX) => pX.sorte === pSorte)!
  const lPos = placeLibre(occupes(), { l: lC.l + 40, h: lC.h + 40 }, largeurUtile(), centreVue())
  const lE: ElementSalle = { id: nouvelIdElement(), sorte: pSorte, ...lPos, l: lC.l, h: lC.h, rotation: 0, libelle: pSorte === 'libre' ? 'Vestiaire' : '' }
  const lA = changerElements([...lElements.value, lE], `Ajouter « ${libelleElement(lE)} »`)
  choisir('element', lE.id)
  toastAnnulable(`« ${libelleElement(lE)} » posé dans la salle`, lA)
}
function modifierElement(pId: string, pModif: Partial<ElementSalle>, pLibelle: string) {
  changerElements(lElements.value.map((pE) => (pE.id === pId ? { ...pE, ...pModif } : pE)), pLibelle)
}
function supprimerElement(pId: string) {
  const lE = lElements.value.find((pX) => pX.id === pId)
  if (!lE) return
  deselectionner()
  toastAnnulable(`« ${libelleElement(lE)} » retiré`, changerElements(lElements.value.filter((pX) => pX.id !== pId), `Retirer « ${libelleElement(lE)} »`))
}
function dupliquerElement(pId: string) {
  const lE = lElements.value.find((pX) => pX.id === pId)
  if (!lE) return
  const lR = rectElement(lE)
  const lPos = placeLibre(occupes(), { l: lR.x1 - lR.x0, h: lR.y1 - lR.y0 }, largeurUtile(), { x: lE.x + lE.l + 40, y: lE.y })
  const lN = { ...lE, id: nouvelIdElement(), ...lPos }
  changerElements([...lElements.value, lN], `Dupliquer « ${libelleElement(lE)} »`)
  choisir('element', lN.id)
}
function redimensionner(pE: ElementSalle, pFacteur: number) {
  const lL = Math.round(Math.min(800, Math.max(40, pE.l * pFacteur)) / 10) * 10
  const lH = Math.round(Math.min(800, Math.max(20, pE.h * pFacteur)) / 10) * 10
  modifierElement(pE.id, { l: lL, h: lH }, pFacteur > 1 ? `Agrandir « ${libelleElement(pE)} »` : `Réduire « ${libelleElement(pE)} »`)
}

// ══ Sélection, barre d'outils flottante, renommage ═══════════════════════
const lSelection = ref<{ sorte: 'table' | 'element'; id: number | string } | null>(null)
const lTableChoisie = computed(() => (lSelection.value?.sorte === 'table' ? lTables.value.find((pT) => pT.id === lSelection.value!.id) ?? null : null))
const lElementChoisi = computed(() => (lSelection.value?.sorte === 'element' ? lElements.value.find((pE) => pE.id === lSelection.value!.id) ?? null : null))
const lRenommage = ref<number | null>(null)
const lRenommageElement = ref(false)
const lLibelleElement = ref('')
function choisir(pSorte: 'table' | 'element', pId: number | string) { lSelection.value = { sorte: pSorte, id: pId }; lRenommageElement.value = false }
function deselectionner() { lSelection.value = null; lRenommage.value = null; lRenommageElement.value = false }
async function renommerTable(pId: number, pNom: string | null) {
  lRenommage.value = null
  const lT = lTables.value.find((pX) => pX.id === pId)
  if (!lT || !pNom || pNom === lT.nom) return
  await majTable(pId, { nom: pNom }, `Renommer « ${lT.nom} »`)
}
function ouvrirRenommageElement() { if (lElementChoisi.value) { lLibelleElement.value = libelleElement(lElementChoisi.value); lRenommageElement.value = true } }
function validerLibelleElement() {
  const lE = lElementChoisi.value
  lRenommageElement.value = false
  if (lE && lLibelleElement.value.trim() !== libelleElement(lE)) modifierElement(lE.id, { libelle: lLibelleElement.value.trim() }, `Renommer « ${libelleElement(lE)} »`)
}
const pivoter = (pT: TableMariage) => majTable(pT.id, { rotation: ((pT.rotation || 0) + 45) % 180 }, `Pivoter « ${pT.nom} »`)
async function changerCapacite(pT: TableMariage, pDelta: number) {
  const lNouvelle = Math.min(20, Math.max(1, pT.capacite + pDelta))
  if (lNouvelle === pT.capacite) return
  const lPerdus = (lSieges.value.get(pT.id) ?? []).slice(lNouvelle).filter(Boolean) as Invite[]
  const lA = await majTable(pT.id, { capacite: lNouvelle }, `${pDelta > 0 ? 'Ajouter' : 'Retirer'} une place à « ${pT.nom} »`)
  if (lA && lPerdus.length) toastAnnulable(`${lPerdus.map((pI) => pI.prenom).join(', ')} ${lPerdus.length > 1 ? 'retournent' : 'retourne'} dans « À placer »`, lA)
}
// Position de la barre d'outils, en coordonnées de salle
// (sous l'objet s'il n'y a pas la place au-dessus)
const lPosOutils = computed(() => {
  let lX: number, lHaut: number, lBas: number
  if (lTableChoisie.value) { const lT = lTableChoisie.value; const lH = encombrement(lT).h / 2; lX = lT.x; lHaut = lT.y - lH - 10; lBas = lT.y + lH + 10 }
  else if (lElementChoisi.value) { const lR = rectElement(lElementChoisi.value, 0); lX = lElementChoisi.value.x; lHaut = lR.y0 - 12; lBas = lR.y1 + 12 }
  else return null
  const lDessous = lHaut < 100 / lEchelle.value
  return { x: lX, y: lDessous ? lBas : lHaut, dessous: lDessous }
})

// ══ Salle : dimensions, zoom, déplacements, défilement, pincement ════════
const lSalle = ref<HTMLElement | null>(null)
const lDefile = ref<HTMLElement | null>(null)
const lCadre = ref({ l: 1000, h: 640 })
let lObs: ResizeObserver | null = null
onMounted(() => {
  lObs = new ResizeObserver((pE) => { lCadre.value = { l: pE[0].contentRect.width, h: pE[0].contentRect.height } })
  watch(lSalle, (pEl) => { if (pEl) lObs!.observe(pEl) }, { immediate: true })
})
onBeforeUnmount(() => lObs?.disconnect())
function occupes() { return [...lTables.value.map((pT) => rectTable(pT)), ...lElements.value.map((pE) => rectElement(pE))] }
const lDimensions = computed(() => {
  const lR = occupes()
  return { l: Math.max(760, ...lR.map((pX) => pX.x1 + 70)), h: Math.max(480, ...lR.map((pX) => pX.y1 + 70)) }
})
const largeurUtile = () => Math.max(1000, Math.min(lDimensions.value.l, 1600))
const lZoom = ref(1)
const lAjuste = computed(() => Math.max(0.8, Math.min(1.25, (lCadre.value.l - 4) / lDimensions.value.l, (lCadre.value.h - 4) / lDimensions.value.h)))
const lEchelle = computed(() => lAjuste.value * lZoom.value)
const ZOOM_MIN = 0.6, ZOOM_MAX = 3
function zoomAutour(pCx: number, pCy: number, pZoom: number) {
  const lEl = lDefile.value
  const lNouveau = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, pZoom))
  if (!lEl || lNouveau === lZoom.value) { lZoom.value = lNouveau; return }
  const lR = lEl.getBoundingClientRect()
  const lPx = pCx - lR.left, lPy = pCy - lR.top
  const lFx = (lEl.scrollLeft + lPx) / lEchelle.value, lFy = (lEl.scrollTop + lPy) / lEchelle.value
  lZoom.value = lNouveau
  nextTick(() => { lEl.scrollLeft = lFx * lEchelle.value - lPx; lEl.scrollTop = lFy * lEchelle.value - lPy })
}
function zoomer(pFacteur: number) {
  const lR = lDefile.value?.getBoundingClientRect()
  if (lR) zoomAutour(lR.left + lR.width / 2, lR.top + lR.height / 2, lZoom.value * pFacteur)
}
function surMolette(pE: WheelEvent) {
  if (!(pE.ctrlKey || pE.metaKey)) return
  pE.preventDefault()
  zoomAutour(pE.clientX, pE.clientY, lZoom.value * Math.exp(-pE.deltaY * 0.0025))
}
function centreVue() {
  const lEl = lDefile.value
  if (!lEl) return { x: 300, y: 300 }
  return { x: aimanter((lEl.scrollLeft + lEl.clientWidth / 2) / lEchelle.value), y: aimanter((lEl.scrollTop + lEl.clientHeight / 2) / lEchelle.value) }
}
/** Fait défiler pour montrer des tables (après un ajout). */
function montrer(pIds: number[]) {
  const lEl = lDefile.value
  const lL = lTables.value.filter((pT) => pIds.includes(pT.id))
  if (!lEl || !lL.length) return
  const lX = Math.min(...lL.map((pT) => pT.x)) * lEchelle.value - 80, lY = Math.min(...lL.map((pT) => pT.y)) * lEchelle.value - 120
  lEl.scrollTo({ left: Math.max(0, lX), top: Math.max(0, lY), behavior: 'smooth' })
}

// Déplacer une table ou un élément (souris ou doigt), aimanté à la grille
let lDrag: { sorte: 'table' | 'element'; id: number | string; x0: number; y0: number; px: number; py: number; bouge: boolean; avantElements?: ElementSalle[] } | null = null
const lEnDeplacement = ref<number | string | null>(null)
let lVientDeBouger = false
function debutDeplacer(pE: PointerEvent, pSorte: 'table' | 'element', pId: number | string) {
  if (pE.button !== 0 || lEnMain.value != null) return
  const lObj = pSorte === 'table' ? lTables.value.find((pT) => pT.id === pId) : lElements.value.find((pX) => pX.id === pId)
  if (!lObj) return
  lDrag = { sorte: pSorte, id: pId, x0: lObj.x, y0: lObj.y, px: pE.clientX, py: pE.clientY, bouge: false, avantElements: pSorte === 'element' ? cloner(lElements.value) : undefined }
  window.addEventListener('pointermove', surDeplacer)
  window.addEventListener('pointerup', finDeplacer, { once: true })
  window.addEventListener('pointercancel', finDeplacer, { once: true })
}
function surDeplacer(pE: PointerEvent) {
  if (!lDrag) return
  const lDx = (pE.clientX - lDrag.px) / lEchelle.value
  const lDy = (pE.clientY - lDrag.py) / lEchelle.value
  if (!lDrag.bouge && Math.hypot(lDx, lDy) < 4) return
  if (!lDrag.bouge) { lDrag.bouge = true; lEnDeplacement.value = lDrag.id; lInfo.value = null }
  const lX = Math.max(40, aimanter(lDrag.x0 + lDx)), lY = Math.max(40, aimanter(lDrag.y0 + lDy))
  if (lDrag.sorte === 'table') { const lT = lTables.value.find((pX) => pX.id === lDrag!.id); if (lT) { lT.x = lX; lT.y = lY } }
  else { const lEl = lElements.value.find((pX) => pX.id === lDrag!.id); if (lEl) { lEl.x = lX; lEl.y = lY } }
}
function finDeplacer() {
  window.removeEventListener('pointermove', surDeplacer)
  window.removeEventListener('pointerup', finDeplacer)
  window.removeEventListener('pointercancel', finDeplacer)
  const lD = lDrag
  lDrag = null
  lEnDeplacement.value = null
  if (!lD) return
  if (!lD.bouge) { choisir(lD.sorte, lD.id); return }
  lVientDeBouger = true; setTimeout(() => { lVientDeBouger = false }, 60)
  if (lD.sorte === 'table') {
    const lT = lTables.value.find((pX) => pX.id === lD.id)
    if (lT && (lT.x !== lD.x0 || lT.y !== lD.y0)) enregistrerPositions(new Map([[lT.id, { x: lD.x0, y: lD.y0 }]]), new Map([[lT.id, { x: lT.x, y: lT.y }]]), `Déplacer « ${lT.nom} »`)
    choisir('table', lD.id)
  } else {
    const lEl = lElements.value.find((pX) => pX.id === lD.id)
    if (lEl) changerElements([...lElements.value], `Déplacer « ${libelleElement(lEl)} »`, lD.avantElements)
    choisir('element', lD.id)
  }
}
function clicTable(pId: number) { if (!lVientDeBouger && lEnMain.value == null) choisir('table', pId) }

// Le sol : glisser pour faire défiler (souris ou un doigt), pincer pour zoomer (deux doigts)
const lPointeurs = new Map<number, { x: number; y: number }>()
let lPan: { x: number; y: number; sl: number; st: number; bouge: boolean } | null = null
let lPince: { d0: number; z0: number } | null = null
function debutSol(pE: PointerEvent) {
  const lCible = pE.target as HTMLElement
  if (lCible.closest('.plan__table, .plan__element, .plan__outils, .plan__zoom')) return
  if (pE.pointerType === 'mouse' && pE.button !== 0) return
  lPointeurs.set(pE.pointerId, { x: pE.clientX, y: pE.clientY })
  const lEl = lDefile.value!
  if (lPointeurs.size === 2) {
    const [lA, lB] = [...lPointeurs.values()]
    lPince = { d0: Math.hypot(lA.x - lB.x, lA.y - lB.y), z0: lZoom.value }
    lPan = null
  } else lPan = { x: pE.clientX, y: pE.clientY, sl: lEl.scrollLeft, st: lEl.scrollTop, bouge: false }
  window.addEventListener('pointermove', bougerSol)
  window.addEventListener('pointerup', finSol)
  window.addEventListener('pointercancel', finSol)
}
function bougerSol(pE: PointerEvent) {
  if (!lPointeurs.has(pE.pointerId)) return
  lPointeurs.set(pE.pointerId, { x: pE.clientX, y: pE.clientY })
  const lEl = lDefile.value!
  if (lPince && lPointeurs.size >= 2) {
    const [lA, lB] = [...lPointeurs.values()]
    zoomAutour((lA.x + lB.x) / 2, (lA.y + lB.y) / 2, lPince.z0 * (Math.hypot(lA.x - lB.x, lA.y - lB.y) / Math.max(1, lPince.d0)))
  } else if (lPan) {
    const lDx = pE.clientX - lPan.x, lDy = pE.clientY - lPan.y
    if (!lPan.bouge && Math.hypot(lDx, lDy) < 4) return
    lPan.bouge = true
    lEl.classList.add('plan__defile--main')
    lEl.scrollLeft = lPan.sl - lDx; lEl.scrollTop = lPan.st - lDy
  }
}
function finSol(pE: PointerEvent) {
  lPointeurs.delete(pE.pointerId)
  if (lPointeurs.size < 2) lPince = null
  if (lPointeurs.size === 0) {
    if (lPan && !lPan.bouge && pE.type === 'pointerup') { deselectionner(); if (lEnMain.value != null) lEnMain.value = null }
    lPan = null
    lDefile.value?.classList.remove('plan__defile--main')
    window.removeEventListener('pointermove', bougerSol)
    window.removeEventListener('pointerup', finSol)
    window.removeEventListener('pointercancel', finSol)
  }
}

// ══ Clavier ═══════════════════════════════════════════════════════════════
let lNudge: { id: number | string; sorte: 'table' | 'element'; avant: { x: number; y: number }; avantElements?: ElementSalle[]; minuteur: ReturnType<typeof setTimeout> } | null = null
function decaler(pDx: number, pDy: number) {
  const lSel = lSelection.value
  if (!lSel) return
  const lObj = lSel.sorte === 'table' ? lTables.value.find((pT) => pT.id === lSel.id) : lElements.value.find((pE) => pE.id === lSel.id)
  if (!lObj) return
  if (!lNudge || lNudge.id !== lSel.id) {
    if (lNudge) clearTimeout(lNudge.minuteur)
    lNudge = { id: lSel.id, sorte: lSel.sorte, avant: { x: lObj.x, y: lObj.y }, avantElements: lSel.sorte === 'element' ? cloner(lElements.value) : undefined, minuteur: 0 as any }
  }
  lObj.x = Math.max(40, lObj.x + pDx); lObj.y = Math.max(40, lObj.y + pDy)
  clearTimeout(lNudge.minuteur)
  lNudge.minuteur = setTimeout(() => {
    const lN = lNudge!
    lNudge = null
    if (lN.sorte === 'table') { const lT = lTables.value.find((pT) => pT.id === lN.id); if (lT) enregistrerPositions(new Map([[lT.id, lN.avant]]), new Map([[lT.id, { x: lT.x, y: lT.y }]]), `Déplacer « ${lT.nom} »`) }
    else { const lE = lElements.value.find((pE) => pE.id === lN.id); if (lE) changerElements([...lElements.value], `Déplacer « ${libelleElement(lE)} »`, lN.avantElements) }
  }, 450)
}
function surTouche(pE: KeyboardEvent) {
  const lCible = pE.target as HTMLElement
  if (lCible?.closest?.('input, textarea, select, [contenteditable="true"]')) return
  if (document.querySelector('.m-tiroir, .m-fenetre')) return
  const lMod = pE.ctrlKey || pE.metaKey
  const lK = pE.key.toLowerCase()
  if (lMod && lK === 'z') { pE.preventDefault(); pE.shiftKey ? retablir() : annuler(); return }
  if (lMod && lK === 'y') { pE.preventDefault(); retablir(); return }
  if (pE.key === 'Escape') { if (lEnMain.value != null) lEnMain.value = null; else deselectionner(); return }
  const lSel = lSelection.value
  if (!lSel) return
  if (lMod && lK === 'd') { pE.preventDefault(); lSel.sorte === 'table' ? dupliquer(lSel.id as number) : dupliquerElement(lSel.id as string); return }
  if (pE.key === 'Delete' || pE.key === 'Backspace') { pE.preventDefault(); lSel.sorte === 'table' ? supprimerTable(lSel.id as number) : supprimerElement(lSel.id as string); return }
  const lPas = pE.shiftKey ? 100 : 20
  const lFleches: Record<string, [number, number]> = { ArrowLeft: [-lPas, 0], ArrowRight: [lPas, 0], ArrowUp: [0, -lPas], ArrowDown: [0, lPas] }
  if (lFleches[pE.key]) { pE.preventDefault(); decaler(...lFleches[pE.key]); return }
  if (pE.key === 'Enter' && lSel.sorte === 'table') { pE.preventDefault(); ouvrirFiche(lSel.id as number); return }
  if (pE.key === 'F2') { pE.preventDefault(); lSel.sorte === 'table' ? (lRenommage.value = lSel.id as number) : ouvrirRenommageElement() }
}
onMounted(() => window.addEventListener('keydown', surTouche))
onBeforeUnmount(() => window.removeEventListener('keydown', surTouche))

// ══ Fiche d'une table (tiroir, ?table=<id>) ═══════════════════════════════
const lTableOuverte = computed(() => { const lId = Number(lRoute.query.table); return lId ? lTables.value.find((pT) => pT.id === lId) ?? null : null })
function ouvrirFiche(pId: number) { lRouter.replace({ query: { ...lRoute.query, table: String(pId) } }) }
function fermerFiche() { const { table: _t, ...lQ } = lRoute.query; lRouter.replace({ query: lQ }) }
const lFormTable = ref({ nom: '', notes: '' })
watch(lTableOuverte, (pT) => { if (pT) lFormTable.value = { nom: pT.nom, notes: pT.notes ?? '' } }, { immediate: true })
async function enregistrerTexteTable() {
  const lT = lTableOuverte.value
  if (!lT) return
  const lNom = lFormTable.value.nom.trim() || lT.nom
  if (lNom !== lT.nom) await majTable(lT.id, { nom: lNom }, `Renommer « ${lT.nom} »`)
  if (lFormTable.value.notes !== (lT.notes ?? '')) await majTable(lT.id, { notes: lFormTable.value.notes }, `Notes de « ${lNom} »`)
}

// ══ Vues, téléphone ═══════════════════════════════════════════════════════
const lVue = ref<'salle' | 'grille'>('salle')
const lFeuilleListe = ref(false)
function imprimer(pQuoi: string) { navigateTo(`/mariage/imprimer-plan?quoi=${pQuoi}`, { open: { target: '_blank' } }) }
const lSousTitre = computed(() => (lTables.value.length
  ? `${pluriel(lTables.value.length, 'table')}, ${lNbPlaces.value} places · ${lNbAssis.value} assis${lNbAPlacerTotal.value ? `, ${lNbAPlacerTotal.value} à placer` : ', tout le monde a sa place'}.`
  : 'Dessinez la salle : ajoutez vos tables, puis glissez chacun à sa place, ou laissez le carnet vous proposer un placement.'))
</script>

<template>
  <div class="plan" :class="{ 'plan--en-main': lEnMain != null }">
    <MEntete chapitre="III" titre="Plan de table" :sous-titre="lSousTitre">
      <MMenu>
        <template #declencheur="{ basculer: lB }"><MBouton variante="trait" icone-apres="chevronB" @click="lB">Imprimer</MBouton></template>
        <MMenuElement icone="imprimer" @click="imprimer('affiche')">L’affiche d’entrée</MMenuElement>
        <MMenuElement icone="imprimer" @click="imprimer('chevalets')">Les chevalets de table</MMenuElement>
        <MMenuElement icone="imprimer" @click="imprimer('marque-places')">Les marque-places</MMenuElement>
        <MMenuElement icone="imprimer" @click="imprimer('salle')">Le plan de salle</MMenuElement>
      </MMenu>
      <MBouton icone="baguette" class="masque-mobile" :disabled="!lTables.length" @click="lAssistant = true">Placer automatiquement</MBouton>
    </MEntete>

    <p v-if="lAbsentsAssis.length" class="plan__alerte apparait">
      <MIcone nom="alerte" :taille="16" />
      {{ lAbsentsAssis.map(nomComplet).join(', ') }} {{ lAbsentsAssis.length > 1 ? 'ont répondu qu’ils ne viendront pas mais sont encore placés' : 'a répondu ne pas venir mais est encore placé·e' }}.
      <button type="button" @click="liberer(lAbsentsAssis, lAbsentsAssis.length > 1 ? 'Libérer les places des absents' : 'Libérer une place')">Libérer {{ lAbsentsAssis.length > 1 ? 'leurs places' : 'sa place' }}</button>
    </p>

    <div class="plan__corps">
      <!-- Liste « À placer » (ordinateur) -->
      <aside class="feuillet plan__liste masque-mobile">
        <p class="plan__liste-titre t-sous-titre">À placer <span class="plan__nb">{{ lAPlacer.length }}</span></p>
        <ListeAPlacer
          v-model:recherche="lRecherche" v-model:avec-peut-etre="lAvecPeutEtre"
          :invites="lAPlacer" :couleur="couleurInvite" :en-main="lEnMain" :survolee="lGlisser.survol.value === 'liste::'"
          :tables="lTablesLibres" :pret="lPret" :total-invites="lInvites.length"
          @prendre="prendre" @glisser="(pE, pI) => lGlisser.commencer(pE, { inviteId: pI.id }, nomComplet(pI))"
          @survol="(pI) => (lSurvole = pI)" @placer-foyer="placerFoyer"
        />
      </aside>

      <section class="plan__salle-zone">
        <!-- Barre du plan -->
        <div class="plan__barre">
          <MSegment v-model="lVue" :options="[{ valeur: 'salle', libelle: 'Salle' }, { valeur: 'grille', libelle: 'Toutes les tables' }]" class="masque-mobile" />
          <span class="plan__barre-groupe">
            <MMenu alignement="gauche">
              <template #declencheur="{ basculer: lB }"><MBouton variante="trait" taille="petit" icone="plus" @click="lB">Table</MBouton></template>
              <MMenuElement icone="table" @click="nouvelleTable('ronde')">Une table ronde (8 places)</MMenuElement>
              <MMenuElement icone="table" @click="nouvelleTable('rectangle')">Une table rectangulaire (10)</MMenuElement>
              <MMenuElement icone="anneaux" @click="nouvelleTable('honneur')">La table d’honneur</MMenuElement>
              <MMenuElement icone="grille" @click="lAjoutTables = true">Plusieurs tables…</MMenuElement>
            </MMenu>
            <MMenu alignement="gauche" class="masque-mobile">
              <template #declencheur="{ basculer: lB }"><MBouton variante="trait" taille="petit" icone="salle" @click="lB">Élément</MBouton></template>
              <MMenuElement v-for="lC in CATALOGUE_ELEMENTS" :key="lC.sorte" @click="ajouterElement(lC.sorte)">{{ lC.libelle }}</MMenuElement>
            </MMenu>
            <MBouton variante="discret" taille="petit" icone="grille" class="masque-mobile" :disabled="!lTables.length" @click="rangerLaSalle">Ranger la salle</MBouton>
          </span>
          <span class="pousse" />
          <span class="plan__histoire masque-mobile">
            <MBoutonIcone icone="annuler" :titre="H.prochainAnnuler.value ? `Annuler : ${H.prochainAnnuler.value} (Ctrl+Z)` : 'Rien à annuler'" :disabled="!H.peutAnnuler.value" @click="annuler" />
            <MBoutonIcone icone="retablir" :titre="H.prochainRetablir.value ? `Rétablir : ${H.prochainRetablir.value} (Ctrl+Maj+Z)` : 'Rien à rétablir'" :disabled="!H.peutRetablir.value" @click="retablir" />
          </span>
        </div>

        <div v-if="lPret && !lTables.length" class="feuillet">
          <MVide dessin="table" titre="La salle est vide" texte="Ajoutez d’un coup toutes vos tables rondes, puis la table d’honneur : le carnet y assoira les mariés.">
            <div class="ligne" style="gap: 10px; flex-wrap: wrap; justify-content: center">
              <MBouton icone="grille" @click="lAjoutTables = true">Ajouter des tables</MBouton>
              <MBouton variante="trait" icone="anneaux" @click="nouvelleTable('honneur')">Table d’honneur</MBouton>
            </div>
          </MVide>
        </div>

        <!-- La salle (ordinateur, tablette) -->
        <div v-else-if="lVue === 'salle'" ref="lSalle" class="plan__salle masque-mobile">
          <div ref="lDefile" class="plan__defile" @pointerdown="debutSol" @wheel="surMolette">
            <div class="plan__sol-boite" :style="{ width: `${lDimensions.l * lEchelle}px`, height: `${lDimensions.h * lEchelle}px` }">
              <div class="plan__sol" :style="{ width: `${lDimensions.l}px`, height: `${lDimensions.h}px`, transform: `scale(${lEchelle})` }">
                <!-- Éléments de salle -->
                <div
                  v-for="lE in lElements" :key="lE.id" class="plan__element"
                  :class="{ 'plan__element--choisi': lElementChoisi?.id === lE.id, 'plan__element--bouge': lEnDeplacement === lE.id }"
                  :style="{ left: `${lE.x}px`, top: `${lE.y}px`, width: `${lE.l}px`, height: `${lE.h}px`, transform: `translate(-50%, -50%) rotate(${lE.rotation}deg)` }"
                  :title="libelleElement(lE)"
                  @pointerdown.stop="debutDeplacer($event, 'element', lE.id)"
                  @dblclick.stop="choisir('element', lE.id); ouvrirRenommageElement()"
                >
                  <ElementSalle :element="lE" />
                </div>

                <!-- Tables -->
                <div
                  v-for="lT in lTables" :key="lT.id" class="plan__table"
                  :class="{ 'plan__table--bouge': lEnDeplacement === lT.id, 'plan__table--choisie': lTableChoisie?.id === lT.id }"
                  :style="{ left: `${lT.x}px`, top: `${lT.y}px` }"
                >
                  <TablePlan
                    :table="lT" :sieges="lSieges.get(lT.id) ?? []" :survol="lGlisser.survol.value" :couleur="couleurInvite"
                    :choisie="lTableChoisie?.id === lT.id" :mode-toucher="lEnMain != null" :prenoms="lPrenoms" :lies="lLies"
                    :renommage="lRenommage === lT.id"
                    @deplacer="debutDeplacer($event, 'table', lT.id)" @ouvrir="clicTable(lT.id)"
                    @renommer="choisir('table', lT.id); lRenommage = lT.id" @renomme="(pN) => renommerTable(lT.id, pN)"
                    @glisser-invite="(pE, pI) => lGlisser.commencer(pE, { inviteId: pI.id }, nomComplet(pI))"
                    @clic-siege="(pP, pI) => clicSiege(lT, pP, pI)" @survol-siege="survolSiege"
                  />
                  <span v-if="lAssisPar.get(lT.id)?.length" class="plan__repartition" :style="{ top: `calc(50% + ${encombrement(lT).h / 2 + (lPrenoms ? 50 : 2)}px)` }">
                    <RepartitionTable :invites="lAssisPar.get(lT.id) ?? []" />
                  </span>
                </div>

                <!-- Barre d'outils flottante (taille constante quel que soit le zoom) -->
                <Transition name="outils">
                  <div
                    v-if="lPosOutils && !lEnDeplacement" class="plan__outils" :class="{ 'plan__outils--dessous': lPosOutils.dessous }"
                    :style="{ left: `${lPosOutils.x}px`, top: `${lPosOutils.y}px`, transform: `translate(-50%, ${lPosOutils.dessous ? '0' : '-100%'}) scale(${1 / lEchelle})` }"
                    @pointerdown.stop
                  >
                    <div v-if="lTableChoisie" class="plan__outils-boutons">
                      <MBoutonIcone icone="moins" titre="Une place de moins" :taille="30" :disabled="lTableChoisie.capacite <= 1" @click="changerCapacite(lTableChoisie, -1)" />
                      <span class="plan__outils-places" :title="`${lTableChoisie.capacite} places`">{{ lTableChoisie.capacite }}<small>pl.</small></span>
                      <MBoutonIcone icone="plus" titre="Une place de plus" :taille="30" :disabled="lTableChoisie.capacite >= 20" @click="changerCapacite(lTableChoisie, 1)" />
                      <i class="plan__outils-sep" />
                      <MBoutonIcone icone="rotation" titre="Pivoter de 45°" :taille="30" @click="pivoter(lTableChoisie)" />
                      <MBoutonIcone icone="copier" titre="Dupliquer (Ctrl+D)" :taille="30" @click="dupliquer(lTableChoisie.id)" />
                      <MBoutonIcone icone="crayon" titre="Renommer (double-clic sur le nom)" :taille="30" @click="lRenommage = lTableChoisie.id" />
                      <MBoutonIcone icone="menu" titre="Fiche de la table (Entrée)" :taille="30" @click="ouvrirFiche(lTableChoisie.id)" />
                      <i class="plan__outils-sep" />
                      <MBoutonIcone icone="poubelle" titre="Supprimer (Suppr)" danger :taille="30" @click="supprimerTable(lTableChoisie.id)" />
                    </div>
                    <div v-if="lTableChoisie && lAssisPar.get(lTableChoisie.id)?.length" class="plan__outils-detail">
                      <RepartitionTable :invites="lAssisPar.get(lTableChoisie.id) ?? []" detail />
                    </div>
                    <div v-else-if="lElementChoisi" class="plan__outils-boutons">
                      <template v-if="lRenommageElement">
                        <input
                          v-model="lLibelleElement" class="plan__outils-champ" aria-label="Libellé" maxlength="60"
                          @keydown.enter.prevent="validerLibelleElement" @keydown.esc.prevent="lRenommageElement = false" @blur="validerLibelleElement"
                          @vue:mounted="({ el }: any) => { el.focus(); el.select() }"
                        >
                      </template>
                      <template v-else>
                        <MBoutonIcone icone="moins" titre="Réduire" :taille="30" @click="redimensionner(lElementChoisi, 0.85)" />
                        <MBoutonIcone icone="plus" titre="Agrandir" :taille="30" @click="redimensionner(lElementChoisi, 1.15)" />
                        <i class="plan__outils-sep" />
                        <MBoutonIcone icone="rotation" titre="Pivoter de 45°" :taille="30" @click="modifierElement(lElementChoisi.id, { rotation: (lElementChoisi.rotation + 45) % 360 }, `Pivoter « ${libelleElement(lElementChoisi)} »`)" />
                        <MBoutonIcone icone="copier" titre="Dupliquer (Ctrl+D)" :taille="30" @click="dupliquerElement(lElementChoisi.id)" />
                        <MBoutonIcone icone="crayon" titre="Renommer" :taille="30" @click="ouvrirRenommageElement" />
                        <i class="plan__outils-sep" />
                        <MBoutonIcone icone="poubelle" titre="Retirer (Suppr)" danger :taille="30" @click="supprimerElement(lElementChoisi.id)" />
                      </template>
                    </div>
                  </div>
                </Transition>
              </div>
            </div>
          </div>

          <div class="plan__zoom">
            <MBoutonIcone icone="moins" titre="Dézoomer" :taille="30" :disabled="lZoom <= ZOOM_MIN" @click="zoomer(1 / 1.25)" />
            <button type="button" class="plan__zoom-val" title="Toute la salle à l’écran" @click="lZoom = 1">{{ Math.round(lZoom * 100) }} %</button>
            <MBoutonIcone icone="plus" titre="Zoomer (Ctrl + molette)" :taille="30" :disabled="lZoom >= ZOOM_MAX" @click="zoomer(1.25)" />
            <MBoutonIcone icone="cadre" titre="Ajuster à l’écran" :taille="30" @click="lZoom = 1" />
          </div>
        </div>

        <!-- Toutes les tables (et téléphone) -->
        <div v-if="lTables.length" class="plan__grille" :class="{ 'plan__grille--mobile-seul': lVue === 'salle' }">
          <article v-for="lT in lTables" :key="lT.id" class="plan__case" :class="{ 'plan__case--choisie': lTableOuverte?.id === lT.id }">
            <button type="button" class="plan__case-tete" @click="ouvrirFiche(lT.id)">
              <span class="plan__case-nom">{{ lT.nom }}</span>
              <span class="plan__case-libres" :class="{ plein: libres(lT.id) <= 0 }">{{ libres(lT.id) <= 0 ? 'complète' : `${libres(lT.id)} libre${libres(lT.id) > 1 ? 's' : ''}` }}</span>
              <MIcone nom="chevronD" :taille="14" />
            </button>
            <div class="plan__case-dessin" :class="{ 'plan__case-dessin--prenoms': lPrenoms }">
              <TablePlan
                :table="lT" fixe :sieges="lSieges.get(lT.id) ?? []" :survol="lGlisser.survol.value" :couleur="couleurInvite"
                :choisie="lTableOuverte?.id === lT.id" :mode-toucher="lEnMain != null" :prenoms="lPrenoms" :lies="lLies"
                @deplacer="() => {}" @ouvrir="lEnMain == null && ouvrirFiche(lT.id)"
                @glisser-invite="(pE, pI) => pE.pointerType !== 'touch' && lGlisser.commencer(pE, { inviteId: pI.id }, nomComplet(pI))"
                @clic-siege="(pP, pI) => clicSiege(lT, pP, pI)" @survol-siege="survolSiege"
              />
            </div>
            <footer v-if="lAssisPar.get(lT.id)?.length" class="plan__case-pied"><RepartitionTable :invites="lAssisPar.get(lT.id) ?? []" /></footer>
          </article>
        </div>

        <!-- Affichage et légende -->
        <div v-if="lTables.length" class="plan__legende">
          <span class="plan__affichage">
            <MInterrupteur v-model="lPrenoms" libelle="Prénoms" class="plan__prenoms" />
            <MListe v-model="lCouleur" compact :options="[{ valeur: 'cote', libelle: 'Couleur : côté' }, { valeur: 'type', libelle: 'Couleur : type' }, { valeur: 'reponse', libelle: 'Couleur : réponse' }, { valeur: 'temoins', libelle: 'Couleur : témoins' }]" class="plan__couleur" />
          </span>
          <span class="plan__legende-groupe"><span v-for="lL in lLegende" :key="lL.t"><i class="rond" :style="{ borderColor: lL.c, color: lL.c }" />{{ lL.t }}</span></span>
          <span class="plan__legende-groupe">
            <span><i class="rond rond--libre" />place libre</span>
            <span><i class="rond rond--marie" />les mariés</span>
            <span><i class="rond rond--absent" />a répondu non</span>
            <span><MIcone nom="temoin" :taille="13" class="legende-temoin" />témoin</span>
          </span>
          <span class="plan__legende-groupe">
            <span><i class="plateau plateau--plein" />complète</span>
            <span><i class="plateau plateau--vide" />vide</span>
          </span>
          <span class="plan__astuce masque-mobile">Ctrl + molette pour zoomer · glisser le sol pour se déplacer · Suppr, flèches, Ctrl+D sur une table choisie</span>
        </div>
      </section>
    </div>

    <!-- Petite fiche au survol d'un siège -->
    <div v-if="lInfo && lEnMain == null" class="plan__info" :style="{ left: `${lInfo.x}px`, top: `${lInfo.y}px` }">
      <b>{{ nomComplet(lInfo.invite) }}</b>
      <span>{{ lInfo.invite.estMarie ? 'Les mariés' : `${lInfo.invite.type} · côté ${lInfo.invite.cote === 'commun' ? 'commun' : lInfo.invite.cote === 'florian' ? maries.prenom1 : maries.prenom2}` }}</span>
      <span v-if="lInfoFoyer.length" class="plan__info-foyer">avec {{ lInfoFoyer.map((pX) => pX.table && pX.table !== nomTable(lInfo!.invite.tableId) ? `${pX.prenom} (${pX.table})` : pX.table ? pX.prenom : `${pX.prenom} (à placer)`).join(', ') }}</span>
    </div>

    <!-- Téléphone : barre d'actions au pouce -->
    <nav class="plan__pouce seulement-mobile" aria-label="Actions du plan">
      <button type="button" class="plan__pouce-btn plan__pouce-btn--fort" @click="lFeuilleListe = true"><MIcone nom="invites" :taille="20" /><span>À placer</span><b v-if="lAPlacer.length">{{ lAPlacer.length }}</b></button>
      <button type="button" class="plan__pouce-btn" :disabled="!lTables.length" @click="lAssistant = true"><MIcone nom="baguette" :taille="20" /><span>Auto</span></button>
      <button type="button" class="plan__pouce-btn" :disabled="!H.peutAnnuler.value" @click="annuler"><MIcone nom="annuler" :taille="20" /><span>Annuler</span></button>
      <button type="button" class="plan__pouce-btn" @click="lAjoutTables = true"><MIcone nom="plus" :taille="20" /><span>Tables</span></button>
    </nav>
    <MTiroir :ouvert="lFeuilleListe" :titre="`À placer · ${lAPlacer.length}`" surtitre="Touchez un nom, puis une place" @fermer="lFeuilleListe = false">
      <ListeAPlacer
        v-model:recherche="lRecherche" v-model:avec-peut-etre="lAvecPeutEtre"
        :invites="lAPlacer" :couleur="couleurInvite" :en-main="lEnMain" :survolee="false"
        :tables="lTablesLibres" :pret="lPret" :total-invites="lInvites.length"
        @prendre="prendre" @glisser="() => {}" @survol="() => {}" @placer-foyer="placerFoyer"
      />
    </MTiroir>

    <!-- Bandeau « en main » -->
    <Transition name="en-main">
      <div v-if="lInviteEnMain" class="en-main">
        <span class="en-main__ini" :class="{ 'en-main__ini--marie': lInviteEnMain.estMarie }" :style="{ '--teinte': couleurInvite(lInviteEnMain) }">{{ initiales(lInviteEnMain.prenom, lInviteEnMain.nom) }}</span>
        <span class="pousse"><b>{{ nomComplet(lInviteEnMain) }}</b><br><span class="en-main__aide">Touchez une place{{ lInviteEnMain.tableId ? ' pour l’échanger' : '' }}</span></span>
        <MBouton v-if="lInviteEnMain.tableId" variante="discret" taille="petit" @click="retirerEnMain">Retirer de la table</MBouton>
        <MBoutonIcone icone="croix" titre="Annuler" @click="lEnMain = null" />
      </div>
    </Transition>

    <!-- Fiche d'une table -->
    <MTiroir :ouvert="!!lTableOuverte" :titre="lTableOuverte?.nom" :surtitre="lTableOuverte?.forme === 'rectangle' ? 'Table rectangulaire' : 'Table ronde'" :largeur="420" @fermer="fermerFiche">
      <div v-if="lTableOuverte" class="ft">
        <MChamp v-model="lFormTable.nom" libelle="Nom de la table" placeholder="ex. Les Témoins, Table Florence…" @blur="enregistrerTexteTable" @valider="enregistrerTexteTable" />
        <div class="ft__ligne">
          <span class="t-capitales pousse">Places</span>
          <div class="ft__compteur">
            <MBoutonIcone icone="moins" titre="Une place de moins" :disabled="lTableOuverte.capacite <= 1" @click="changerCapacite(lTableOuverte, -1)" />
            <span class="t-chiffre">{{ lTableOuverte.capacite }}</span>
            <MBoutonIcone icone="plus" titre="Une place de plus" :disabled="lTableOuverte.capacite >= 20" @click="changerCapacite(lTableOuverte, 1)" />
          </div>
        </div>
        <div class="ft__ligne">
          <span class="t-capitales pousse">Forme</span>
          <MSegment :model-value="lTableOuverte.forme" :options="[{ valeur: 'ronde', libelle: 'Ronde' }, { valeur: 'rectangle', libelle: 'Rectangle' }]" @update:model-value="(pV) => majTable(lTableOuverte!.id, { forme: pV }, `Changer la forme de « ${lTableOuverte!.nom} »`)" />
        </div>
        <div class="ft__ligne masque-mobile">
          <span class="t-capitales pousse">Dans la salle</span>
          <MBouton variante="trait" taille="petit" icone="rotation" @click="pivoter(lTableOuverte)">Pivoter</MBouton>
          <MBouton variante="trait" taille="petit" icone="copier" @click="dupliquer(lTableOuverte.id); fermerFiche()">Dupliquer</MBouton>
        </div>
        <MChamp v-model="lFormTable.notes" type="textarea" :lignes="2" libelle="Notes" placeholder="Près de la piste, chaise haute…" compact @blur="enregistrerTexteTable" />

        <div class="filet-orne"><i /></div>
        <div v-if="lAssisPar.get(lTableOuverte.id)?.length" class="pile">
          <p class="t-capitales">Qui est à cette table</p>
          <RepartitionTable :invites="lAssisPar.get(lTableOuverte.id) ?? []" detail />
        </div>
        <div class="ligne">
          <p class="t-capitales pousse">Autour de la table</p>
          <MBouton v-if="(lSieges.get(lTableOuverte.id) ?? []).some(Boolean)" variante="discret" taille="petit" @click="liberer((lSieges.get(lTableOuverte!.id) ?? []).filter(Boolean) as Invite[], `Libérer « ${lTableOuverte!.nom} »`)">Tout libérer</MBouton>
        </div>
        <ol class="ft__places">
          <li v-for="(lS, lP) in lSieges.get(lTableOuverte.id) ?? []" :key="lP" class="ft__place">
            <span class="ft__num">{{ lP + 1 }}</span>
            <template v-if="lS">
              <NuxtLink :to="lS.estMarie ? '/mariage/invites' : `/mariage/invites?fiche=${lS.id}`" class="pousse ft__nom">{{ lS.prenom }} <b>{{ lS.nom }}</b></NuxtLink>
              <MEtiquette :texte="lS.type" />
              <MBoutonIcone icone="croix" titre="Libérer la place" :taille="28" @click="liberer([lS], `Libérer la place de ${lS.prenom}`)" />
            </template>
            <button v-else-if="lEnMain != null" type="button" class="pousse ft__libre ft__libre--poser" @click="clicSiege(lTableOuverte!, lP, null)">poser ici</button>
            <span v-else class="pousse ft__libre">libre</span>
          </li>
        </ol>
      </div>
      <template #pied>
        <MBouton variante="danger" taille="petit" icone="poubelle" @click="supprimerTable(lTableOuverte!.id)">Supprimer la table</MBouton>
        <span class="pousse" />
        <MBouton variante="trait" @click="fermerFiche">Fermer</MBouton>
      </template>
    </MTiroir>

    <AjoutTables :ouvert="lAjoutTables" :prochain-numero="lProchainNumero" @fermer="lAjoutTables = false" @creer="ajouterPlusieurs" />
    <AssistantPlacement
      v-model:avec-peut-etre="lAvecPeutEtre" :ouvert="lAssistant" :invites="lInvites" :tables="lTables" :ordre-types="lOrdreTypes"
      @fermer="lAssistant = false" @appliquer="appliquerProposition" @ajouter-table="ajouterTableAssistant"
    />
  </div>
</template>

<style scoped>
.plan__alerte { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 14px; margin-bottom: 18px; background: var(--brique-pale); color: #6f3426; border: 1px solid color-mix(in srgb, var(--brique) 30%, transparent); border-radius: var(--r); font-size: 14px; }
.plan__alerte button { background: none; border: 0; padding: 0; font: inherit; color: var(--brique); text-decoration: underline; text-underline-offset: 3px; font-weight: 500; }

.plan__corps { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 22px; align-items: start; }

/* Liste à placer */
.plan__liste { position: sticky; top: 20px; height: calc(100vh - 40px); max-height: 860px; display: flex; flex-direction: column; overflow: hidden; }
.plan__liste-titre { padding: 16px 16px 10px; }
.plan__nb { font-family: var(--f-texte); font-size: 13px; color: var(--sauge-fonce); vertical-align: middle; margin-left: 4px; }

/* Barre du plan */
.plan__barre { display: flex; align-items: center; gap: 10px 14px; margin-bottom: 12px; flex-wrap: wrap; }
.plan__barre-groupe { display: flex; align-items: center; gap: 8px; }
.plan__prenoms { font-size: 13.5px; color: var(--terre); }
.plan__couleur { width: 170px; }
.plan__histoire { display: flex; gap: 2px; padding-left: 8px; border-left: 1px solid var(--lin); }

/* La salle */
.plan__salle {
  position: relative; height: calc(100vh - 250px); min-height: 520px; max-height: 900px;
  background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r);
  box-shadow: inset 0 0 0 6px var(--papier-clair), inset 0 0 0 7px var(--lin);
}
.plan__defile { position: absolute; inset: 7px; overflow: auto; touch-action: none; cursor: default; overscroll-behavior: contain; }
.plan__defile--main { cursor: grabbing; }
.plan__sol-boite { position: relative; }
.plan__sol {
  position: absolute; top: 0; left: 0; transform-origin: 0 0;
  background-image: radial-gradient(circle, var(--lin) 1px, transparent 1.3px); background-size: 20px 20px; background-position: 10px 10px;
}
.plan__table { position: absolute; transform: translate(-50%, -50%); z-index: 2; transition: left 260ms cubic-bezier(0.2, 0.8, 0.2, 1), top 260ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.plan__table--bouge { transition: none; z-index: 6; filter: drop-shadow(0 14px 14px rgba(51, 37, 27, 0.18)); }
.plan__table--choisie { z-index: 5; }
.plan__element { position: absolute; z-index: 1; cursor: grab; touch-action: none; user-select: none; transition: left 260ms cubic-bezier(0.2, 0.8, 0.2, 1), top 260ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.plan__element:hover { outline: 1px dashed var(--lin-fonce); outline-offset: 4px; }
.plan__element--choisi { outline: 1px solid var(--sauge-fonce); outline-offset: 5px; }
.plan__element--bouge { transition: none; cursor: grabbing; }

/* Barre d'outils flottante */
.plan__outils {
  position: absolute; z-index: 20; transform-origin: 50% 100%; display: flex; flex-direction: column; align-items: stretch; padding: 3px;
  background: var(--papier-clair); border: 1px solid var(--encre); border-radius: var(--r); box-shadow: var(--ombre-levee); white-space: nowrap;
}
.plan__outils::after { content: ''; position: absolute; left: 50%; bottom: -5px; width: 8px; height: 8px; background: var(--papier-clair); border-right: 1px solid var(--encre); border-bottom: 1px solid var(--encre); transform: translateX(-50%) rotate(45deg); }
.plan__outils--dessous { transform-origin: 50% 0; }
.plan__outils--dessous::after { bottom: auto; top: -5px; border: 0; border-left: 1px solid var(--encre); border-top: 1px solid var(--encre); }
.plan__outils-boutons { display: flex; align-items: center; gap: 1px; }
.plan__outils-detail { display: flex; justify-content: center; padding: 7px 10px 6px; border-top: 1px dashed var(--lin); }
.plan__repartition { position: absolute; left: 50%; transform: translateX(-50%); pointer-events: none; padding: 2px 6px; background: color-mix(in srgb, var(--papier-clair) 85%, transparent); border-radius: var(--r); }
.plan__case-pied { display: flex; justify-content: center; padding: 8px 10px 10px; border-top: 1px dotted var(--lin); }
.plan__affichage { display: inline-flex; align-items: center; gap: 14px; padding-right: 8px; border-right: 1px solid var(--lin); }
.legende-temoin { color: #8a6420; }
.plan__outils-places { min-width: 34px; text-align: center; font-family: var(--f-titre); font-size: 20px; font-weight: 500; line-height: 1; font-variant-numeric: lining-nums; }
.plan__outils-places small { font-family: var(--f-texte); font-size: 9px; letter-spacing: 0.08em; color: var(--terre); margin-left: 2px; }
.plan__outils-sep { width: 1px; height: 20px; background: var(--lin); margin: 0 3px; }
.plan__outils-champ { width: 180px; border: 0; border-bottom: 1px solid var(--brun); background: transparent; font: inherit; font-size: 14px; padding: 5px 4px; outline: 0; }
.outils-enter-active, .outils-leave-active { transition: opacity 160ms ease; }
.outils-enter-from, .outils-leave-to { opacity: 0; }

.plan__zoom { position: absolute; right: 14px; bottom: 14px; z-index: 30; display: flex; align-items: center; gap: 2px; padding: 3px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); box-shadow: var(--ombre-feuillet); }
.plan__zoom-val { background: none; border: 0; font: inherit; font-size: 12px; color: var(--terre); min-width: 46px; font-variant-numeric: tabular-nums; }
.plan__zoom-val:hover { color: var(--encre); }

/* Toutes les tables */
.plan__grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.plan__grille--mobile-seul { display: none; }
.plan__case { display: flex; flex-direction: column; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); overflow: hidden; }
.plan__case--choisie { border-color: var(--sauge-fonce); }
.plan__case-tete { display: flex; align-items: baseline; gap: 10px; padding: 10px 14px; background: none; border: 0; border-bottom: 1px dashed var(--lin); text-align: left; font: inherit; color: var(--encre); }
.plan__case-tete .m-icone { color: var(--sable); align-self: center; }
.plan__case-nom { flex: 1; font-family: var(--f-titre); font-style: italic; font-size: 18px; }
.plan__case-libres { font-size: 12px; color: var(--terre); }
.plan__case-libres.plein { color: var(--sauge-fonce); }
.plan__case-dessin { display: grid; place-items: center; padding: 14px 8px; }
.plan__case-dessin--prenoms { padding: 46px 8px; }

/* Légende */
.plan__legende { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 22px; margin-top: 12px; font-size: 12.5px; color: var(--terre); }
.plan__legende-groupe { display: inline-flex; flex-wrap: wrap; gap: 6px 14px; }
.plan__legende-groupe > span { display: inline-flex; align-items: center; gap: 6px; }
.rond { width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid; display: inline-block; }
.rond--libre { border: 1px dashed var(--lin-fonce); }
.rond--marie { border: 3px double var(--brun); width: 14px; height: 14px; }
.rond--absent { border-color: var(--brique); background: repeating-linear-gradient(-45deg, var(--papier-clair) 0 2px, var(--brique-pale) 2px 4px); }
.plateau { width: 18px; height: 11px; border-radius: 6px; display: inline-block; border: 1px solid var(--lin-fonce); }
.plateau--plein { border-color: var(--sauge-fonce); }
.plateau--vide { border-style: dashed; }
.plan__astuce { margin-left: auto; font-family: var(--f-titre); font-style: italic; font-size: 14px; color: var(--sable); }

/* Fiche au survol */
.plan__info {
  position: fixed; z-index: 140; transform: translate(-50%, calc(-100% - 10px)); pointer-events: none;
  display: flex; flex-direction: column; gap: 1px; max-width: 260px; padding: 7px 11px;
  background: var(--encre); color: #efe5d3; border-radius: var(--r); font-size: 12.5px; box-shadow: var(--ombre-levee);
}
.plan__info b { font-weight: 500; color: #faf6ee; font-size: 13.5px; }
.plan__info-foyer { font-family: var(--f-titre); font-style: italic; font-size: 14px; color: #d9cdb8; }

/* Téléphone : barre au pouce */
.plan__pouce {
  position: fixed; left: 8px; right: 8px; bottom: calc(70px + env(safe-area-inset-bottom)); z-index: 90;
  display: none; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 0;
  background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); box-shadow: var(--ombre-levee);
}
.plan__pouce-btn { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 54px; background: none; border: 0; border-left: 1px solid var(--lin); font: inherit; font-size: 11px; letter-spacing: 0.06em; color: var(--brun); }
.plan__pouce-btn:first-child { border-left: 0; }
.plan__pouce-btn:disabled { color: var(--sable); }
.plan__pouce-btn--fort { color: var(--encre); font-weight: 500; }
.plan__pouce-btn b { position: absolute; top: 6px; left: calc(50% + 10px); min-width: 18px; height: 18px; padding: 0 5px; display: grid; place-items: center; background: var(--sauge-fonce); color: #f6f4ec; font-size: 10.5px; font-weight: 500; border-radius: 9px; }

/* Bandeau en main */
.en-main {
  position: fixed; left: 50%; bottom: calc(20px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 150;
  display: flex; align-items: center; gap: 12px; padding: 10px 12px; width: min(560px, calc(100vw - 24px));
  background: var(--papier-clair); border: 1px solid var(--encre); border-radius: var(--r); box-shadow: var(--ombre-levee);
}
.en-main__ini { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--teinte); color: var(--teinte); font-size: 12px; font-weight: 500; flex-shrink: 0; }
.en-main__ini--marie { border: 3px double var(--teinte); }
.en-main b { font-weight: 500; }
.en-main__aide { font-size: 12.5px; color: var(--terre); }
.en-main-enter-active, .en-main-leave-active { transition: opacity 180ms, transform 180ms; }
.en-main-enter-from, .en-main-leave-to { opacity: 0; transform: translate(-50%, 8px); }

/* Fiche table */
.ft { display: flex; flex-direction: column; gap: 20px; }
.ft__ligne { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ft__compteur { display: flex; align-items: center; gap: 10px; }
.ft__compteur .t-chiffre { font-size: 30px; min-width: 34px; text-align: center; }
.ft__places { list-style: none; margin: 0; padding: 0; }
.ft__place { display: flex; align-items: center; gap: 10px; padding: 6px 0; border-bottom: 1px solid var(--lin); min-height: 44px; }
.ft__num { width: 22px; font-family: var(--f-titre); font-style: italic; color: var(--sable); font-size: 15px; text-align: right; }
.ft__nom { text-decoration: none; color: var(--encre); font-size: 14.5px; }
.ft__nom b { font-weight: 500; }
.ft__nom:hover { text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--lin-fonce); }
.ft__libre { font-family: var(--f-titre); font-style: italic; color: var(--sable); }
.ft__libre--poser { text-align: left; background: var(--sauge-pale); border: 1px solid var(--sauge); border-radius: var(--r); padding: 8px 10px; color: var(--sauge-fonce); font-size: 15px; }

@media (max-width: 1100px) { .plan__corps { grid-template-columns: 230px minmax(0, 1fr); } .plan__astuce { display: none; } }
@media (max-width: 720px) {
  .plan__corps { grid-template-columns: 1fr; }
  .plan__barre { gap: 8px 10px; }
  .plan__couleur { width: 150px; }
  .plan__grille, .plan__grille--mobile-seul { display: grid; grid-template-columns: 1fr; gap: 12px; }
  .plan__case-dessin { overflow: hidden; }
  .plan__legende { margin-bottom: 80px; }
  .plan__pouce { display: grid; }
  .en-main { bottom: calc(132px + env(safe-area-inset-bottom)); }
}
</style>

<style>
.glisser-actif, .glisser-actif * { cursor: grabbing !important; user-select: none !important; }
</style>
