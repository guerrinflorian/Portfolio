// Auteur : GUERRINF - Florian Guerrin
// Assistant de placement : assoit les invités restants en gardant les foyers ensemble,
// en regroupant par côté puis par type, sans jamais dépasser les places. Calcul pur : rien n'est enregistré ici.
import type { Invite } from '~/composables/mariage/useInvitesMariage'
import type { TableMariage } from '~/composables/mariage/useTablesMariage'
import { estHonneur, placesCentrales } from './geometrie'

export interface OptionsPlacement { avecPeutEtre: boolean; honneurDeCote: boolean; ordreTypes: string[] }
export interface Affectation { inviteId: number; tableId: number | null; place: number | null }
export interface Proposition {
  affectations: Affectation[]
  candidats: number
  restants: Invite[]
  foyersEclates: { foyer: string; tables: string[] }[]
  foyersEnsemble: number
  parTable: { table: TableMariage; nouveaux: Invite[]; libresApres: number }[]
  maries: boolean
  temoinsHonneur: number
}

/** Invités qui attendent une place : décision « sûr » (ou « peut-être »), pas de réponse négative. */
export function estAPlacer(pI: Invite, pAvecPeutEtre: boolean) {
  if (pI.tableId != null) return false
  if (pI.estMarie) return true
  if (pI.reponse && !pI.reponse.presence) return false
  return pI.etat === 'sur' || (pAvecPeutEtre && pI.etat === 'peut_etre')
}

const mOrdreCote: Record<string, number> = { florian: 0, lisa: 1, commun: 2 }
function majoritaire<T>(pL: T[]): T { const lC = new Map<T, number>(); for (const lX of pL) lC.set(lX, (lC.get(lX) ?? 0) + 1); return [...lC.entries()].sort((pA, pB) => pB[1] - pA[1])[0][0] }

/** Choisit k sièges libres, côte à côte si possible (en tournant autour d'une table ronde). */
function choisirSieges(pLibres: number[], pK: number, pCapacite: number, pRonde: boolean): number[] {
  const lEnsemble = new Set(pLibres)
  for (const lDebut of pLibres) {
    const lSuite: number[] = []
    for (let lI = 0; lI < pK; lI++) {
      const lP = pRonde ? (lDebut + lI) % pCapacite : lDebut + lI
      if (!lEnsemble.has(lP)) break
      lSuite.push(lP)
    }
    if (lSuite.length === pK) return lSuite
  }
  return pLibres.slice(0, pK)
}

export function proposerPlacement(pInvites: Invite[], pTables: TableMariage[], pO: OptionsPlacement): Proposition {
  // État des tables : sièges libres et occupants (actuels puis proposés)
  const lEtat = new Map(pTables.map((pT) => {
    const lPris = new Set(pInvites.filter((pI) => pI.tableId === pT.id && pI.place != null).map((pI) => pI.place!))
    const lSansPlace = pInvites.filter((pI) => pI.tableId === pT.id && pI.place == null).length
    let lLibres = Array.from({ length: pT.capacite }, (_, pI) => pI).filter((pP) => !lPris.has(pP))
    if (lSansPlace) lLibres = lLibres.slice(0, Math.max(0, lLibres.length - lSansPlace))
    return [pT.id, { table: pT, libres: lLibres, occupants: pInvites.filter((pI) => pI.tableId === pT.id), nouveaux: [] as Invite[] }]
  }))
  const lCandidats = pInvites.filter((pI) => estAPlacer(pI, pO.avecPeutEtre))
  const lAff: Affectation[] = []
  const lRestants: Invite[] = []
  const lEclates: Proposition['foyersEclates'] = []
  let lEnsemble = 0
  const asseoir = (pI: Invite, pTableId: number, pPlace: number) => {
    const lE = lEtat.get(pTableId)!
    lE.libres = lE.libres.filter((pP) => pP !== pPlace)
    lE.occupants.push(pI); lE.nouveaux.push(pI)
    lAff.push({ inviteId: pI.id, tableId: pTableId, place: pPlace })
  }

  // 1. Les mariés au centre de la table d'honneur, s'il y en a une
  const lHonneur = pTables.find((pT) => estHonneur(pT, pTables)) ?? null
  const lMaries = lCandidats.filter((pI) => pI.estMarie).sort((pA, pB) => mOrdreCote[pA.cote] - mOrdreCote[pB.cote])
  let lMariesPlaces = false
  if (lHonneur && lMaries.length) {
    const lE = lEtat.get(lHonneur.id)!
    const lCentre = placesCentrales(lHonneur.capacite, lHonneur.forme).filter((pP) => lE.libres.includes(pP))
    const lSieges = lCentre.length >= lMaries.length ? lCentre : choisirSieges(lE.libres, lMaries.length, lHonneur.capacite, lHonneur.forme === 'ronde')
    if (lSieges.length >= lMaries.length) { lMaries.forEach((pI, pK) => asseoir(pI, lHonneur.id, lSieges[pK])); lMariesPlaces = true }
  }

  // 2. Les témoins à la table d'honneur, au plus près du centre (s'il reste de la place)
  let lTemoinsHonneur = 0
  if (lHonneur) {
    const lE = lEtat.get(lHonneur.id)!
    const lH = Math.ceil(lHonneur.capacite / 2)
    const distance = (pP: number) => {
      if (lHonneur.forme === 'rectangle') { const lPos = pP < lH ? pP : pP - lH; return Math.abs(lPos - (lH - 1) / 2) + (pP < lH ? 0 : 0.25) }
      const lD = Math.abs(pP - 0.5); return Math.min(lD, lHonneur.capacite - lD)
    }
    const lOrdre = [...lE.libres].sort((pA, pB) => distance(pA) - distance(pB))
    for (const lT of lCandidats.filter((pI) => pI.estTemoin && !pI.estMarie)) {
      const lP = lOrdre.shift()
      if (lP === undefined) break
      asseoir(lT, lHonneur.id, lP); lTemoinsHonneur++
    }
  }

  // 3. Les autres, par foyer
  const lReste = lCandidats.filter((pI) => !lAff.some((pA) => pA.inviteId === pI.id))
  const lParFoyer = new Map<string, Invite[]>()
  for (const lI of lReste) { const lK = lI.foyer ? `f:${lI.foyer}` : `i:${lI.id}`; lParFoyer.set(lK, [...(lParFoyer.get(lK) ?? []), lI]) }
  const lRangType = (pT: string) => { const lI = pO.ordreTypes.indexOf(pT); return lI < 0 ? 99 : lI }
  const lGroupes = [...lParFoyer.values()].map((pM) => ({ membres: pM, cote: majoritaire(pM.map((pI) => pI.cote)), type: majoritaire(pM.map((pI) => pI.type)), foyer: pM[0].foyer }))
    .sort((pA, pB) => mOrdreCote[pA.cote] - mOrdreCote[pB.cote] || lRangType(pA.type) - lRangType(pB.type) || pA.type.localeCompare(pB.type, 'fr') || pB.membres.length - pA.membres.length || pA.membres[0].nom.localeCompare(pB.membres[0].nom, 'fr'))

  const lTablesUtiles = () => [...lEtat.values()].filter((pE) => !(pO.honneurDeCote && lHonneur && pE.table.id === lHonneur.id) && pE.libres.length > 0)
  const score = (pE: { libres: number[]; occupants: Invite[] }, pG: (typeof lGroupes)[number]) => {
    const lMemeType = pE.occupants.filter((pI) => pI.type === pG.type && !pI.estMarie).length
    const lMemeCote = pE.occupants.filter((pI) => pI.cote === pG.cote && !pI.estMarie).length
    const lAutres = pE.occupants.filter((pI) => !pI.estMarie).length
    let lS = 4 * lMemeType + 2 * lMemeCote
    if (lAutres && !lMemeCote && !lMemeType) lS -= 6        // ne pas mélanger sans raison
    if (!lAutres) lS -= 1                                    // entamer une table vide en dernier recours
    const lReste = pE.libres.length - pG.membres.length
    if (lReste === 0) lS += 2                                // table complétée pile
    if (lReste === 1) lS -= 1                                // éviter une chaise orpheline
    return lS
  }

  for (const lG of lGroupes) {
    const lK = lG.membres.length
    const lPossibles = lTablesUtiles().filter((pE) => pE.libres.length >= lK)
    if (lPossibles.length) {
      const lE = lPossibles.sort((pA, pB) => score(pB, lG) - score(pA, lG) || pA.table.ordre - pB.table.ordre)[0]
      const lSieges = choisirSieges(lE.libres, lK, lE.table.capacite, lE.table.forme === 'ronde')
      lG.membres.forEach((pI, pX) => asseoir(pI, lE.table.id, lSieges[pX]))
      if (lK > 1) lEnsemble++
      continue
    }
    // Aucun table assez grande : on éclate le foyer sur les tables les plus libres
    const lMembres = [...lG.membres]
    const lNoms: string[] = []
    while (lMembres.length) {
      const lE = lTablesUtiles().sort((pA, pB) => pB.libres.length - pA.libres.length || score(pB, lG) - score(pA, lG))[0]
      if (!lE) break
      const lN = Math.min(lE.libres.length, lMembres.length)
      const lSieges = choisirSieges(lE.libres, lN, lE.table.capacite, lE.table.forme === 'ronde')
      lMembres.splice(0, lN).forEach((pI, pX) => asseoir(pI, lE.table.id, lSieges[pX]))
      lNoms.push(lE.table.nom)
    }
    lRestants.push(...lMembres)
    if (lK > 1 && lNoms.length > 1) lEclates.push({ foyer: lG.foyer || lG.membres.map((pI) => pI.prenom).join(' & '), tables: lNoms })
  }

  return {
    affectations: lAff,
    candidats: lCandidats.length,
    restants: lRestants,
    foyersEclates: lEclates,
    foyersEnsemble: lEnsemble,
    parTable: [...lEtat.values()].filter((pE) => pE.nouveaux.length).map((pE) => ({ table: pE.table, nouveaux: pE.nouveaux, libresApres: pE.libres.length })),
    maries: lMariesPlaces,
    temoinsHonneur: lTemoinsHonneur,
  }
}
