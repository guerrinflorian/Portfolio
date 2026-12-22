// Auteur : GUERRINF - Florian Guerrin
// Lieux de réception à comparer : fiches, critères pondérés, notes de chacun, coût estimé et classement.

export type StatutLieu = 'a_contacter' | 'contacte' | 'visite_prevue' | 'visite' | 'retenu' | 'ecarte'
export type DisponibiliteLieu = 'a_verifier' | 'a_confirmer' | 'disponible' | 'indisponible'
export type PrestatairesLieu = 'a_verifier' | 'libre' | 'partiel' | 'impose'
export type LitsLieu = 'a_verifier' | 'compris' | 'partiel' | 'en_plus'
export type PlanBLieu = 'a_verifier' | 'oui' | 'partiel' | 'non'
export type EtatPoint = 'non' | 'a_suivre' | 'oui'
export interface PointLieu { id: number; categorie: string; texte: string; etat: EtatPoint; reponse: string; ordre: number }
export interface VerificationLieu { sujet: string; etat: 'confirme' | 'contredit' | 'introuvable'; texte: string; source: string }
export interface InfoLieu { rubrique: string; sujet: string; texte: string; source: string; fiabilite: 'officiel' | 'annuaire' | 'avis' | 'presse' | 'extrait' }
export interface Lieu {
  id: number; nom: string; commune: string; adresse: string; statut: StatutLieu; coupDeCoeur: boolean; disponibilite: DisponibiliteLieu
  dateVisite: string | null; heureVisite: string | null
  prixLocation: number | null; prixPersonne: number | null; frais: number | null; detailPrix: string
  distanceKm: number | null; dureeMin: number | null; capaciteMin: number | null; capaciteMax: number | null; couchages: number | null; litsCompris: LitsLieu; prixChambres: number | null
  logement: string; prestataires: PrestatairesLieu; cuisine: string; pointsForts: string; pointsFaibles: string
  salleNom: string; salleSurface: number | null; salleAssis: number | null; salleDetail: string; planB: PlanBLieu; planBDetail: string; dossier: InfoLieu[]
  contact: string; telephone: string; email: string; site: string; notes: string
  photos: { id: string; url: string }[]; verifications: VerificationLieu[]; verifieLe: string | null; ordre: number
  notesCriteres: Record<string, Record<string, number>>   // { [critereId]: { [identifiant]: 1..5 } }
  constats: Record<string, string>                        // { [critereId]: texte }
  points: PointLieu[]
}
export interface Critere { id: number; nom: string; description: string; poids: number; calcul: '' | 'prix' | 'duree'; ordre: number }
/** Réglages de la comparaison, rangés dans parametres.lieuxReglages. */
export interface ReglagesLieux { convives: number; repas: number | null; dureeMax: number; depart: string }

export const STATUTS_LIEU: { valeur: StatutLieu; libelle: string }[] = [
  { valeur: 'a_contacter', libelle: 'À contacter' },
  { valeur: 'contacte', libelle: 'Contacté' },
  { valeur: 'visite_prevue', libelle: 'Visite prévue' },
  { valeur: 'visite', libelle: 'Visité' },
  { valeur: 'retenu', libelle: 'Retenu' },
  { valeur: 'ecarte', libelle: 'Écarté' },
]
export const DISPOS_LIEU: { valeur: DisponibiliteLieu; libelle: string }[] = [
  { valeur: 'a_verifier', libelle: 'À vérifier' }, { valeur: 'a_confirmer', libelle: 'À confirmer' },
  { valeur: 'disponible', libelle: 'Disponible' }, { valeur: 'indisponible', libelle: 'Indisponible' },
]
export const PRESTATAIRES_LIEU: { valeur: PrestatairesLieu; libelle: string }[] = [
  { valeur: 'a_verifier', libelle: 'À vérifier' }, { valeur: 'libre', libelle: 'Libres' },
  { valeur: 'partiel', libelle: 'En partie, ou sur liste' }, { valeur: 'impose', libelle: 'Imposés' },
]
export const LITS_LIEU: { valeur: LitsLieu; libelle: string }[] = [
  { valeur: 'a_verifier', libelle: 'À demander' }, { valeur: 'compris', libelle: 'Compris' },
  { valeur: 'partiel', libelle: 'Compris en partie' }, { valeur: 'en_plus', libelle: 'En plus' },
]
/** Où se tient la cérémonie laïque s'il pleut ou s'il fait froid. */
export const PLANS_B: { valeur: PlanBLieu; libelle: string }[] = [
  { valeur: 'a_verifier', libelle: 'À demander' }, { valeur: 'oui', libelle: 'Une autre salle couverte' },
  { valeur: 'partiel', libelle: 'Possible, avec réserves' }, { valeur: 'non', libelle: 'Rien de couvert' },
]
/** « 80 m², 55 assis » */
export const salleLisible = (pL: Pick<Lieu, 'salleSurface' | 'salleAssis'>) =>
  [pL.salleSurface != null ? `${pL.salleSurface} m²` : '', pL.salleAssis != null ? `${pL.salleAssis} assis` : ''].filter(Boolean).join(', ')
export const IMPORTANCES = ['Accessoire', 'Un petit plus', 'Compte', 'Compte beaucoup', 'Décisif']
export const libelleDe = (pListe: { valeur: string; libelle: string }[], pV: string) => pListe.find((pX) => pX.valeur === pV)?.libelle ?? pV

/** 95 → « 1 h 35 » */
export function dureeRoute(pMin: number | null | undefined): string {
  if (pMin == null) return '—'
  if (pMin < 60) return `${pMin} min`
  return `${Math.floor(pMin / 60)} h${pMin % 60 ? ` ${String(pMin % 60).padStart(2, '0')}` : ''}`
}
/** Score global : 78 (sur 100), les étoiles pondérées par le poids des critères. */
export const scoreSur100 = (pNote: number) => Math.round(pNote * 20)
/** 4.25 → « 4,3 » */
export const noteLisible = (pN: number) => pN.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
export const capaciteLisible = (pL: Pick<Lieu, 'capaciteMin' | 'capaciteMax'>) =>
  pL.capaciteMax != null ? (pL.capaciteMin ? `${pL.capaciteMin} à ${pL.capaciteMax}` : `jusqu’à ${pL.capaciteMax}`) : (pL.capaciteMin ? `dès ${pL.capaciteMin}` : '—')

export interface CoutLieu { total: number | null; repas: 'lieu' | 'estime' | 'absent'; chambresAPart: boolean }
/** Coût pour tout le monde : location + chambres + frais + repas (celui du lieu, sinon l'estimation des réglages). */
export function coutLieu(pL: Pick<Lieu, 'prixLocation' | 'prixPersonne' | 'frais' | 'litsCompris' | 'prixChambres'>, pR: ReglagesLieux): CoutLieu {
  if (pL.prixLocation == null && pL.prixPersonne == null) return { total: null, repas: 'absent', chambresAPart: false }
  const lParTete = pL.prixPersonne ?? pR.repas
  return {
    total: (pL.prixLocation ?? 0) + (pL.frais ?? 0) + (pL.prixChambres ?? 0) + (lParTete ?? 0) * pR.convives,
    repas: pL.prixPersonne != null ? 'lieu' : pR.repas != null ? 'estime' : 'absent',
    chambresAPart: pL.litsCompris === 'en_plus' && pL.prixChambres == null,
  }
}

const mRepas = { lieu: 'repas compris', estime: 'repas estimé', absent: 'hors repas' }
/** « hors repas et chambres », « repas compris, hors chambres »… */
export function perimetreCout(pC: CoutLieu): string {
  if (pC.total == null) return ''
  if (!pC.chambresAPart) return mRepas[pC.repas]
  return pC.repas === 'absent' ? 'hors repas et chambres' : `${mRepas[pC.repas]}, hors chambres`
}

export interface NoteCritere { valeur: number | null; calculee: boolean }
export interface BilanLieu { lieu: Lieu; cout: CoutLieu; notes: Record<number, NoteCritere>; note: number | null; score: number | null; couverture: number; rang: number | null }

const borner = (pN: number) => Math.min(5, Math.max(1, pN))

/**
 * Classement : moyenne des notes, pondérée par l'importance des critères.
 * - la note d'un critère est la moyenne de celles que vous avez mises ;
 * - à défaut, prix et route peuvent se noter seuls (critère.calcul) ;
 * - il faut au moins la moitié du poids des critères pour entrer au classement, sinon une seule note suffirait à être premier.
 */
export function dresserBilans(pLieux: Lieu[], pCriteres: Critere[], pR: ReglagesLieux): BilanLieu[] {
  const lCouts = new Map(pLieux.map((pL) => [pL.id, coutLieu(pL, pR)]))
  // Le prix ne se note que si tous les lieux en lice se comparent à périmètre égal (repas compris partout).
  const lEnLice = pLieux.filter((pL) => pL.statut !== 'ecarte').map((pL) => lCouts.get(pL.id)!).filter((pC) => pC.total != null)
  const lComparables = lEnLice.some((pC) => pC.repas === 'absent') ? [] : lEnLice.map((pC) => pC.total!)
  const lMin = Math.min(...lComparables); const lMax = Math.max(...lComparables)
  const lPoidsTotal = pCriteres.reduce((pS, pC) => pS + pC.poids, 0)

  function noteDe(pL: Lieu, pC: Critere): NoteCritere {
    const lDonnees = Object.values(pL.notesCriteres[pC.id] ?? {})
    if (lDonnees.length) return { valeur: lDonnees.reduce((pS, pN) => pS + pN, 0) / lDonnees.length, calculee: false }
    if (pC.calcul === 'duree' && pL.dureeMin != null) {
      // 5 jusqu'à 30 min, 2 à la limite que l'on s'est fixée, 1 au-delà
      const lV = pL.dureeMin > pR.dureeMax ? 1 : 5 - (3 * Math.max(0, pL.dureeMin - 30)) / Math.max(1, pR.dureeMax - 30)
      return { valeur: borner(lV), calculee: true }
    }
    const lCout = lCouts.get(pL.id)!
    if (pC.calcul === 'prix' && lCout.repas !== 'absent' && lComparables.length > 1 && lMax > lMin) {
      return { valeur: borner(5 - (4 * (lCout.total! - lMin)) / (lMax - lMin)), calculee: true }
    }
    return { valeur: null, calculee: false }
  }

  const lBilans: BilanLieu[] = pLieux.map((pL) => {
    const lNotes: Record<number, NoteCritere> = {}
    let lSomme = 0; let lPoids = 0; let lALaMain = false
    for (const lC of pCriteres) {
      const lN = noteDe(pL, lC)
      lNotes[lC.id] = lN
      if (lN.valeur != null && !lN.calculee) lALaMain = true
      if (lN.valeur != null) { lSomme += lN.valeur * lC.poids; lPoids += lC.poids }
    }
    const lNote = lPoids ? lSomme / lPoids : null
    // Pas de score tant que personne n'a noté : prix et route seuls ne disent rien d'un lieu.
    return { lieu: pL, cout: lCouts.get(pL.id)!, notes: lNotes, note: lNote, score: lNote != null && lALaMain ? scoreSur100(lNote) : null, couverture: lPoidsTotal ? lPoids / lPoidsTotal : 0, rang: null }
  })
  lBilans.filter((pB) => pB.score != null && pB.couverture >= 0.5 && pB.lieu.statut !== 'ecarte' && pB.lieu.disponibilite !== 'indisponible')
    .sort((pA, pB) => pB.note! - pA.note! || pA.lieu.ordre - pB.lieu.ordre)
    .forEach((pB, pI) => { pB.rang = pI + 1 })
  return lBilans
}

export function useLieuxMariage() {
  const lRessource = useRessourceMariage<Lieu>('lieux', '/admin/lieux', 'lieux')
  const lApi = useApiMariage()
  const { erreur } = useToast()

  /** Sous-routes d'un lieu (notes, constats, points) : l'API renvoie la fiche entière. */
  async function agir(pMethode: 'post' | 'put' | 'patch' | 'del', pChemin: string, pCorps?: any): Promise<Lieu | null> {
    try {
      const lL = await lApi[pMethode]<Lieu>(`/admin/lieux/${pChemin}`, pCorps)
      lRessource.remplacer([lL])
      return lL
    } catch (pErr) { erreur(pErr); return null }
  }
  return {
    ...lRessource,
    noter: (pLieu: number, pCritere: number, pNote: number | null) => agir('put', `${pLieu}/notes/${pCritere}`, { note: pNote }),
    constater: (pLieu: number, pCritere: number, pTexte: string) => agir('put', `${pLieu}/constats/${pCritere}`, { texte: pTexte }),
    ajouterPoint: (pLieu: number, pPoint: Partial<PointLieu>) => agir('post', `${pLieu}/points`, pPoint),
    majPoint: (pLieu: number, pId: number, pPoint: Partial<PointLieu>) => agir('patch', `${pLieu}/points/${pId}`, pPoint),
    retirerPoint: (pLieu: number, pId: number) => agir('del', `${pLieu}/points/${pId}`),
    reprendrePoints: (pLieu: number, pDepuis: number) => agir('post', `${pLieu}/points/reprendre`, { depuis: pDepuis }),
  }
}

export function useCriteresMariage() {
  const lRessource = useRessourceMariage<Critere>('criteres', '/admin/criteres', 'criteres')
  const lApi = useApiMariage()
  const { erreur } = useToast()
  async function ordonner(pIds: number[]) {
    const lAvant = lRessource.liste.value
    lRessource.liste.value = pIds.map((pId) => lAvant.find((pC) => pC.id === pId)!).filter(Boolean)
    try { lRessource.liste.value = (await lApi.put<{ criteres: Critere[] }>('/admin/criteres/ordre', { ids: pIds })).criteres } catch (pErr) { lRessource.liste.value = lAvant; erreur(pErr) }
  }
  return { ...lRessource, ordonner }
}

export function useReglagesLieux() {
  const { parametres, enregistrer } = useParametresMariage()
  const { erreur } = useToast()
  const reglages = computed<ReglagesLieux>(() => ({ convives: 50, repas: null, dureeMax: 120, depart: '', ...(parametres.value.lieuxReglages ?? {}) }))
  async function regler(pModif: Partial<ReglagesLieux>) {
    try { await enregistrer({ lieuxReglages: { ...reglages.value, ...pModif } }) } catch (pErr) { erreur(pErr) }
  }
  return { reglages, regler }
}

/** Trajet en voiture entre deux adresses (OpenStreetMap : Nominatim puis OSRM), appelé depuis le navigateur. */
export async function calculerRoute(pDepart: string, pArrivee: string): Promise<{ km: number; min: number; trouve: string }> {
  async function situer(pQ: string) {
    const lR = await $fetch<any[]>('https://nominatim.openstreetmap.org/search', { query: { format: 'json', limit: 1, q: pQ } })
    if (!lR.length) throw new Error(`Adresse introuvable : ${pQ}`)
    return lR[0] as { lat: string; lon: string; display_name: string }
  }
  const lA = await situer(pDepart)
  const lB = await situer(pArrivee)
  const lR = await $fetch<any>(`https://router.project-osrm.org/route/v1/driving/${lA.lon},${lA.lat};${lB.lon},${lB.lat}`, { query: { overview: 'false' } })
  const lT = lR.routes?.[0]
  if (!lT) throw new Error('Aucun trajet trouvé entre ces deux adresses.')
  return { km: Math.round(lT.distance / 1000), min: Math.round(lT.duration / 60), trouve: lB.display_name }
}
