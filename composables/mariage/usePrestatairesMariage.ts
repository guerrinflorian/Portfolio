// Auteur : GUERRINF - Florian Guerrin
// Prestataires : liste partagée (pages Prestataires, Budget, Tâches) et vocabulaire des statuts.

export type StatutPrestataire = 'a_contacter' | 'contacte' | 'devis_recu' | 'reserve' | 'paye' | 'ecarte'
export interface Prestataire {
  id: number; nom: string; categorie: string; contact: string; email: string; telephone: string; site: string
  statut: StatutPrestataire; montantDevis: number | null; acompte: number | null; note: number | null; notes: string
  ordre: number; creeLe: string; modifieLe: string
}

/** Le chemin d'un prestataire, dans l'ordre ; « écarté » est une sortie de route. */
export const STATUTS_PRESTATAIRE: { valeur: StatutPrestataire; libelle: string; court: string }[] = [
  { valeur: 'a_contacter', libelle: 'À contacter', court: 'À contacter' },
  { valeur: 'contacte', libelle: 'Contacté', court: 'Contacté' },
  { valeur: 'devis_recu', libelle: 'Devis reçu', court: 'Devis' },
  { valeur: 'reserve', libelle: 'Réservé', court: 'Réservé' },
  { valeur: 'paye', libelle: 'Payé', court: 'Payé' },
  { valeur: 'ecarte', libelle: 'Écarté', court: 'Écarté' },
]
export const libelleStatut = (pS: StatutPrestataire) => STATUTS_PRESTATAIRE.find((pX) => pX.valeur === pS)?.libelle ?? pS

/** Étape suivante sur le chemin (null si payé ou écarté). */
export function statutSuivant(pS: StatutPrestataire): StatutPrestataire | null {
  const lChemin: StatutPrestataire[] = ['a_contacter', 'contacte', 'devis_recu', 'reserve', 'paye']
  const lI = lChemin.indexOf(pS)
  return lI >= 0 && lI < lChemin.length - 1 ? lChemin[lI + 1] : null
}

/** Catégories proposées (les catégories déjà utilisées s'y ajoutent). */
export const CATEGORIES_PRESTATAIRE = [
  'Lieu de réception', 'Traiteur', 'Photographe', 'Vidéaste', 'DJ', 'Musiciens', 'Fleuriste', 'Pâtissier',
  'Robe & tenues', 'Coiffure & maquillage', 'Décoration', 'Officiant', 'Transport', 'Papeterie', 'Hébergement',
]

/** Lien web cliquable même si l'adresse a été saisie sans « https:// ». */
export function lienSite(pSite: string): string {
  const lS = pSite.trim()
  return /^https?:\/\//i.test(lS) ? lS : `https://${lS}`
}
export function siteLisible(pSite: string): string {
  return pSite.trim().replace(/^https?:\/\//i, '').replace(/^www\./, '').replace(/\/$/, '')
}

export function usePrestatairesMariage() {
  return useRessourceMariage<Prestataire>('prestataires', '/admin/prestataires', 'prestataires')
}
