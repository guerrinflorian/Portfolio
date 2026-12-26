// Auteur : GUERRINF - Florian Guerrin
// Traiteurs à comparer : fiches, coût ramené à la même base pour tous, critères notés seuls ou à la main, classement.
import type { InfoLieu, NoteCritere, PointLieu, VerificationLieu } from '~/composables/mariage/useLieuxMariage'

export type StatutTraiteur = 'a_contacter' | 'contacte' | 'devis_recu' | 'degustation' | 'retenu' | 'ecarte'
export type Fourni = 'a_verifier' | 'compris' | 'option' | 'non'
export type Materiel = 'a_verifier' | 'oui' | 'probable' | 'partiel' | 'non'
export type MenuType = 'a_verifier' | 'fixe' | 'adaptable' | 'sur_mesure'
export type FormatRepas = 'assis' | 'buffet' | 'cocktail' | 'brunch' | 'barbecue' | 'food_truck' | 'plancha' | 'a_partager'
export interface MenuTraiteur { nom: string; prix: number | null; contenu: string; compris: string; source: string }
export interface Traiteur {
  id: number; nom: string; commune: string; adresse: string; statut: StatutTraiteur; coupDeCoeur: boolean
  disponibilite: 'a_verifier' | 'a_confirmer' | 'disponible' | 'indisponible'; dateRdv: string | null; heureRdv: string | null
  devis: number | null; prixPersonne: number | null; prixPersonneMax: number | null; prixBase: 'affiche' | 'annuaire' | 'avis' | 'devis' | 'inconnu'; prixAnnee: number | null
  frais: number | null; fraisServeurs: number | null; fraisVaisselle: number | null; fraisNappes: number | null; detailPrix: string
  convivesMin: number | null; convivesMax: number | null
  materiel: Materiel; materielDetail: string; serveurs: Fourni; serveursDetail: string; nappes: Fourni; nappesDetail: string
  vaisselle: Fourni; vaisselleDetail: string; decoration: Fourni; decorationDetail: string; boissons: Fourni; boissonsDetail: string
  menuType: MenuType; menuDetail: string; formats: FormatRepas[]; cuisine: string; menus: MenuTraiteur[]
  regimes: string; degustation: string; lendemain: string
  distanceKm: number | null; dureeMin: number | null; dureeMaison: number | null
  avisNote: number | null; avisNombre: number | null; avisSource: string; avisDetail: string; dejaVenu: boolean; dejaVenuDetail: string
  pointsForts: string; pointsFaibles: string; contact: string; telephone: string; email: string; site: string; notes: string
  photos: { id: string; url: string }[]; verifications: VerificationLieu[]; dossier: InfoLieu[]; verifieLe: string | null; ordre: number
  notesCriteres: Record<string, Record<string, number>>; constats: Record<string, string>; points: PointLieu[]
}
export type CalculTraiteur = '' | 'prix' | 'materiel' | 'table' | 'serveurs' | 'menu' | 'avis' | 'duree'
export interface CritereTraiteur { id: number; nom: string; description: string; poids: number; calcul: CalculTraiteur; surCarte: boolean; ordre: number }
/** Rangés dans parametres.traiteursReglages. Montants en centimes par personne. */
export interface ReglagesTraiteurs { convives: number; prixIdeal: number; prixMax: number; estimServeurs: number; estimVaisselle: number; estimNappes: number; dureeMax: number }

export const STATUTS_TRAITEUR: { valeur: StatutTraiteur; libelle: string }[] = [
  { valeur: 'a_contacter', libelle: 'À contacter' }, { valeur: 'contacte', libelle: 'Contacté' }, { valeur: 'devis_recu', libelle: 'Devis reçu' },
  { valeur: 'degustation', libelle: 'Dégustation' }, { valeur: 'retenu', libelle: 'Retenu' }, { valeur: 'ecarte', libelle: 'Écarté' },
]
export const FOURNI: { valeur: Fourni; libelle: string }[] = [
  { valeur: 'a_verifier', libelle: 'À demander' }, { valeur: 'compris', libelle: 'Compris' }, { valeur: 'option', libelle: 'En option' }, { valeur: 'non', libelle: 'Non fourni' },
]
export const MATERIELS: { valeur: Materiel; libelle: string }[] = [
  { valeur: 'a_verifier', libelle: 'À demander' }, { valeur: 'oui', libelle: 'Vient équipé' }, { valeur: 'probable', libelle: 'Équipé, à confirmer' },
  { valeur: 'partiel', libelle: 'En partie' }, { valeur: 'non', libelle: 'Pas équipé' },
]
export const MENU_TYPES: { valeur: MenuType; libelle: string }[] = [
  { valeur: 'a_verifier', libelle: 'À demander' }, { valeur: 'sur_mesure', libelle: 'Sur mesure' }, { valeur: 'adaptable', libelle: 'Menus adaptables' }, { valeur: 'fixe', libelle: 'Menus fixes' },
]
export const FORMATS: { valeur: FormatRepas; libelle: string }[] = [
  { valeur: 'assis', libelle: 'Repas assis' }, { valeur: 'buffet', libelle: 'Buffet' }, { valeur: 'cocktail', libelle: 'Cocktail' }, { valeur: 'a_partager', libelle: 'Plats à partager' },
  { valeur: 'plancha', libelle: 'Plancha, brasero' }, { valeur: 'barbecue', libelle: 'Barbecue' }, { valeur: 'food_truck', libelle: 'Food-truck' }, { valeur: 'brunch', libelle: 'Brunch' },
]
export const BASES_PRIX: { valeur: Traiteur['prixBase']; libelle: string }[] = [
  { valeur: 'inconnu', libelle: 'Inconnu' }, { valeur: 'affiche', libelle: 'Tarif du traiteur' }, { valeur: 'annuaire', libelle: 'Annuaire, « à partir de »' },
  { valeur: 'avis', libelle: 'Cité par un client' }, { valeur: 'devis', libelle: 'Notre devis' },
]
export const CALCULS_TRAITEUR: { valeur: CalculTraiteur; libelle: string }[] = [
  { valeur: '', libelle: 'À la main' }, { valeur: 'prix', libelle: 'D’après le coût' }, { valeur: 'materiel', libelle: 'D’après le matériel' }, { valeur: 'table', libelle: 'Nappes, vaisselle, déco' },
  { valeur: 'serveurs', libelle: 'D’après le service' }, { valeur: 'menu', libelle: 'D’après les menus' }, { valeur: 'avis', libelle: 'D’après les avis' }, { valeur: 'duree', libelle: 'D’après la route' },
]
/** Ce que le traiteur apporte, dans l'ordre de nos priorités. */
export const APPORTS: { cle: 'serveurs' | 'nappes' | 'vaisselle' | 'decoration' | 'boissons'; libelle: string }[] = [
  { cle: 'nappes', libelle: 'Nappes' }, { cle: 'vaisselle', libelle: 'Vaisselle' }, { cle: 'decoration', libelle: 'Décoration' }, { cle: 'serveurs', libelle: 'Serveurs' }, { cle: 'boissons', libelle: 'Boissons' },
]

const mEntier = (pC: number) => Math.round(pC / 100).toLocaleString('fr-FR')
/** « 45 à 60 € », « dès 45 € » */
export function prixLisible(pT: Pick<Traiteur, 'prixPersonne' | 'prixPersonneMax' | 'prixBase'>): string {
  if (pT.prixPersonne == null) return 'à demander'
  if (pT.prixPersonneMax != null && pT.prixPersonneMax > pT.prixPersonne) return `${mEntier(pT.prixPersonne)} à ${mEntier(pT.prixPersonneMax)} €`
  return `${pT.prixBase === 'annuaire' ? 'dès ' : ''}${mEntier(pT.prixPersonne)} €`
}

const prixIncertain = (pT: Pick<Traiteur, 'prixBase'>) => pT.prixBase === 'annuaire' || pT.prixBase === 'avis'

export interface PosteCout { nom: string; montant: number; estime: boolean }
export interface CoutTraiteur { total: number | null; parPersonne: number | null; estime: number; postes: PosteCout[]; devis: boolean }
type PourCout = Pick<Traiteur, 'devis' | 'prixPersonne' | 'prixBase' | 'frais' | 'serveurs' | 'fraisServeurs' | 'vaisselle' | 'fraisVaisselle' | 'nappes' | 'fraisNappes'>
/**
 * Coût pour tout le monde, à la même base pour tous : repas + service + vaisselle + nappes + frais, hors boissons.
 * Un poste qui n'est pas compris et dont on ignore le prix est estimé avec les montants des réglages. Un devis reçu remplace tout.
 * Un « à partir de » d'annuaire ne dit pas ce qu'il couvre : on y ajoute les mêmes estimations, même si le traiteur fournit tout par ailleurs.
 */
export function coutTraiteur(pT: PourCout, pR: ReglagesTraiteurs): CoutTraiteur {
  const lTete = (pTotal: number) => Math.round(pTotal / pR.convives)
  if (pT.devis != null) return { total: pT.devis, parPersonne: lTete(pT.devis), estime: 0, postes: [{ nom: 'Devis reçu', montant: pT.devis, estime: false }], devis: true }
  if (pT.prixPersonne == null) return { total: null, parPersonne: null, estime: 0, postes: [], devis: false }
  const lPostes: PosteCout[] = [{ nom: `Repas, ${mEntier(pT.prixPersonne)} € × ${pR.convives}`, montant: pT.prixPersonne * pR.convives, estime: false }]
  const poste = (pNom: string, pEtat: Fourni, pConnu: number | null, pEstim: number) => {
    if (pEtat === 'compris' && !prixIncertain(pT)) return
    lPostes.push({ nom: pNom, montant: pConnu ?? pEstim * pR.convives, estime: pConnu == null })
  }
  poste('Service', pT.serveurs, pT.fraisServeurs, pR.estimServeurs)
  poste('Vaisselle', pT.vaisselle, pT.fraisVaisselle, pR.estimVaisselle)
  poste('Nappes et serviettes', pT.nappes, pT.fraisNappes, pR.estimNappes)
  if (pT.frais) lPostes.push({ nom: 'Autres frais', montant: pT.frais, estime: false })
  const lTotal = lPostes.reduce((pS, pP) => pS + pP.montant, 0)
  return { total: lTotal, parPersonne: lTete(lTotal), estime: lPostes.filter((pP) => pP.estime).reduce((pS, pP) => pS + pP.montant, 0), postes: lPostes, devis: false }
}

export interface NoteTraiteur extends NoteCritere { inconnue?: boolean }
export interface BilanTraiteur { traiteur: Traiteur; cout: CoutTraiteur; notes: Record<number, NoteTraiteur>; note: number | null; score: number | null; notee: boolean; nous: number | null; rang: number | null }

const mInconnu = 2
const mFourni: Record<Fourni, number> = { compris: 5, option: 3.5, a_verifier: mInconnu, non: 1 }
const mMateriel: Record<Materiel, number> = { oui: 5, probable: 4, partiel: 2.5, a_verifier: mInconnu, non: 1 }
const mMenu: Record<MenuType, number> = { sur_mesure: 5, adaptable: 4, fixe: 2.5, a_verifier: mInconnu }
const borner = (pN: number) => Math.min(5, Math.max(1, pN))

/** Note qu'un critère se donne seul d'après la fiche. Une info inconnue compte 2 sur 5 : ni éliminée, ni favorisée. */
function noteCalculee(pT: Traiteur, pCalcul: CalculTraiteur, pCout: CoutTraiteur, pR: ReglagesTraiteurs): NoteTraiteur {
  const lSu = (pV: number, pInconnue = false): NoteTraiteur => ({ valeur: borner(pV), calculee: true, inconnue: pInconnue })
  const lRien = lSu(mInconnu, true)
  switch (pCalcul) {
    case 'prix': {
      if (pCout.parPersonne == null) return lRien
      const lN = 5 - (4 * (pCout.parPersonne - pR.prixIdeal)) / Math.max(1, pR.prixMax - pR.prixIdeal)
      // Un prix d'appel ne vaut pas un vrai tarif : il ne peut pas atteindre la meilleure note.
      return lSu(!pCout.devis && prixIncertain(pT) ? Math.min(3.5, lN) : lN)
    }
    case 'materiel': return lSu(mMateriel[pT.materiel], pT.materiel === 'a_verifier')
    case 'serveurs': return lSu(mFourni[pT.serveurs], pT.serveurs === 'a_verifier')
    case 'table': return lSu(mFourni[pT.nappes] * 0.4 + mFourni[pT.vaisselle] * 0.4 + mFourni[pT.decoration] * 0.2, [pT.nappes, pT.vaisselle, pT.decoration].every((pV) => pV === 'a_verifier'))
    case 'menu': return lSu(mMenu[pT.menuType], pT.menuType === 'a_verifier')
    case 'avis': {
      if (pT.avisNote == null) return lRien
      // Une poignée d'avis pèse moins qu'une centaine : on tempère vers 4. Puis 3 sur 5 → 1, 5 sur 5 → 5.
      const lN = pT.avisNombre ?? 1
      return lSu(1 + ((pT.avisNote * lN + 4 * 5) / (lN + 5) - 3) * 2)
    }
    case 'duree': return pT.dureeMin == null ? lRien : lSu(5 - (3 * Math.max(0, pT.dureeMin - 30)) / Math.max(1, pR.dureeMax - 30))
    default: return { valeur: null, calculee: false }
  }
}

/** Score sur 100 : nos notes d'abord, le calcul à défaut, pondérés par l'importance de chaque critère. */
export function dresserBilansTraiteurs(pTraiteurs: Traiteur[], pCriteres: CritereTraiteur[], pR: ReglagesTraiteurs): BilanTraiteur[] {
  const lBilans = pTraiteurs.map((pT): BilanTraiteur => {
    const lCout = coutTraiteur(pT, pR)
    const lNotes: Record<number, NoteTraiteur> = {}
    let lSomme = 0; let lPoids = 0; let lSommeNous = 0; let lPoidsNous = 0
    for (const lC of pCriteres) {
      const lDonnees = Object.values(pT.notesCriteres[lC.id] ?? {})
      const lN: NoteTraiteur = lDonnees.length ? { valeur: lDonnees.reduce((pS, pN) => pS + pN, 0) / lDonnees.length, calculee: false } : noteCalculee(pT, lC.calcul, lCout, pR)
      lNotes[lC.id] = lN
      if (lN.valeur == null) continue
      lSomme += lN.valeur * lC.poids; lPoids += lC.poids
      if (!lN.calculee) { lSommeNous += lN.valeur * lC.poids; lPoidsNous += lC.poids }
    }
    const lNote = lPoids ? lSomme / lPoids : null
    return { traiteur: pT, cout: lCout, notes: lNotes, note: lNote, score: lNote == null ? null : Math.round(lNote * 20), notee: lPoidsNous > 0, nous: lPoidsNous ? lSommeNous / lPoidsNous : null, rang: null }
  })
  lBilans.filter((pB) => pB.note != null && pB.traiteur.statut !== 'ecarte' && pB.traiteur.disponibilite !== 'indisponible')
    .sort((pA, pB) => pB.note! - pA.note! || pA.traiteur.ordre - pB.traiteur.ordre)
    .forEach((pB, pI) => { pB.rang = pI + 1 })
  return lBilans
}

export function useTraiteursMariage() {
  const lRessource = useRessourceMariage<Traiteur>('traiteurs', '/admin/traiteurs', 'traiteurs')
  const lApi = useApiMariage()
  const { erreur } = useToast()
  async function agir(pMethode: 'post' | 'put' | 'patch' | 'del', pChemin: string, pCorps?: any): Promise<Traiteur | null> {
    try {
      const lT = await lApi[pMethode]<Traiteur>(`/admin/traiteurs/${pChemin}`, pCorps)
      lRessource.remplacer([lT])
      return lT
    } catch (pErr) { erreur(pErr); return null }
  }
  return {
    ...lRessource,
    noter: (pId: number, pCritere: number, pNote: number | null) => agir('put', `${pId}/notes/${pCritere}`, { note: pNote }),
    constater: (pId: number, pCritere: number, pTexte: string) => agir('put', `${pId}/constats/${pCritere}`, { texte: pTexte }),
    ajouterPoint: (pId: number, pPoint: Partial<PointLieu>) => agir('post', `${pId}/points`, pPoint),
    majPoint: (pId: number, pPoint: number, pModif: Partial<PointLieu>) => agir('patch', `${pId}/points/${pPoint}`, pModif),
    retirerPoint: (pId: number, pPoint: number) => agir('del', `${pId}/points/${pPoint}`),
  }
}

export function useCriteresTraiteurs() {
  const lRessource = useRessourceMariage<CritereTraiteur>('criteres-traiteurs', '/admin/criteres-traiteurs', 'criteres')
  const lApi = useApiMariage()
  const { erreur } = useToast()
  async function ordonner(pIds: number[]) {
    const lAvant = lRessource.liste.value
    lRessource.liste.value = pIds.map((pId) => lAvant.find((pC) => pC.id === pId)!).filter(Boolean)
    try { lRessource.liste.value = (await lApi.put<{ criteres: CritereTraiteur[] }>('/admin/criteres-traiteurs/ordre', { ids: pIds })).criteres } catch (pErr) { lRessource.liste.value = lAvant; erreur(pErr) }
  }
  return { ...lRessource, ordonner }
}

export function useReglagesTraiteurs() {
  const { parametres, enregistrer } = useParametresMariage()
  const { erreur } = useToast()
  const reglages = computed<ReglagesTraiteurs>(() => ({
    convives: parametres.value.lieuxReglages?.convives ?? 45, prixIdeal: 5000, prixMax: 11000, estimServeurs: 1300, estimVaisselle: 600, estimNappes: 300, dureeMax: 90,
    ...(parametres.value.traiteursReglages ?? {}),
  }))
  async function regler(pModif: Partial<ReglagesTraiteurs>) {
    try { await enregistrer({ traiteursReglages: { ...(parametres.value.traiteursReglages ?? {}), ...pModif } }) } catch (pErr) { erreur(pErr) }
  }
  return { reglages, regler }
}

// ── Filtres ───────────────────────────────────────────────────────────────
export type CocheTraiteur = 'materiel' | 'nappes' | 'vaisselle' | 'decoration' | 'serveurs' | 'souple' | 'dejaVenu' | 'prixConnu' | 'coeur'
export interface FiltresTraiteurs { texte: string; prixMax: number | null; format: FormatRepas | null; statut: StatutTraiteur | null; dureeMax: number | null; coches: CocheTraiteur[] }
export const filtresVierges = (): FiltresTraiteurs => ({ texte: '', prixMax: null, format: null, statut: null, dureeMax: null, coches: [] })
const fourni = (pV: Fourni) => pV === 'compris' || pV === 'option'
const mCoches: Record<CocheTraiteur, (pT: Traiteur) => boolean> = {
  materiel: (pT) => pT.materiel === 'oui' || pT.materiel === 'probable',
  nappes: (pT) => fourni(pT.nappes), vaisselle: (pT) => fourni(pT.vaisselle), decoration: (pT) => fourni(pT.decoration), serveurs: (pT) => fourni(pT.serveurs),
  souple: (pT) => pT.menuType === 'adaptable' || pT.menuType === 'sur_mesure',
  dejaVenu: (pT) => pT.dejaVenu, prixConnu: (pT) => pT.prixPersonne != null || pT.devis != null, coeur: (pT) => pT.coupDeCoeur,
}
export function filtrerTraiteurs(pBilans: BilanTraiteur[], pF: FiltresTraiteurs): BilanTraiteur[] {
  const lMots = normaliser(pF.texte).split(/\s+/).filter(Boolean)
  return pBilans.filter(({ traiteur: lT, cout: lC }) => {
    if (pF.prixMax != null && (lC.parPersonne == null || lC.parPersonne > pF.prixMax)) return false
    if (pF.format && !lT.formats.includes(pF.format)) return false
    if (pF.statut && lT.statut !== pF.statut) return false
    if (pF.dureeMax != null && (lT.dureeMin == null || lT.dureeMin > pF.dureeMax)) return false
    if (!pF.coches.every((pX) => mCoches[pX](lT))) return false
    if (!lMots.length) return true
    const lFoin = normaliser([lT.nom, lT.commune, lT.cuisine, lT.menuDetail, lT.regimes, ...lT.menus.map((pM) => `${pM.nom} ${pM.contenu}`)].join(' '))
    return lMots.every((pM) => lFoin.includes(pM))
  })
}
