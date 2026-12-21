// Auteur : GUERRINF - Florian Guerrin
// Budget : lignes de dépenses (montants en centimes). L'enveloppe est parametres.budgetTotal.

export interface LigneBudget {
  id: number; libelle: string; categorie: string; prevu: number; reel: number | null; paye: number
  echeance: string | null; prestataireId: number | null; notes: string; ordre: number
}

/** Catégories proposées (les catégories déjà utilisées s'y ajoutent). */
export const CATEGORIES_BUDGET = [
  'Lieu', 'Traiteur', 'Photo & vidéo', 'Musique', 'Tenues', 'Beauté', 'Alliances', 'Fleurs & décoration',
  'Papeterie', 'Transport', 'Cérémonie', 'Hébergement', 'Cadeaux', 'Divers',
]

const mVersBudget: Record<string, string> = {
  'Lieu de réception': 'Lieu', Traiteur: 'Traiteur', Pâtissier: 'Traiteur', Photographe: 'Photo & vidéo', Vidéaste: 'Photo & vidéo',
  DJ: 'Musique', Musiciens: 'Musique', Fleuriste: 'Fleurs & décoration', Décoration: 'Fleurs & décoration', 'Robe & tenues': 'Tenues',
  'Coiffure & maquillage': 'Beauté', Transport: 'Transport', Papeterie: 'Papeterie', Hébergement: 'Hébergement', Officiant: 'Cérémonie',
}
/** Catégorie de budget correspondant au métier d'un prestataire. */
export const categorieBudgetPour = (pMetier: string) => mVersBudget[pMetier] ?? pMetier

/** Montant engagé : le réel s'il est connu, sinon le prévu. */
export const engage = (pL: LigneBudget) => pL.reel ?? pL.prevu
/** Ce qu'il reste à régler sur la ligne. */
export const resteAPayer = (pL: LigneBudget) => Math.max(0, engage(pL) - pL.paye)

export function useBudgetMariage() {
  return useRessourceMariage<LigneBudget>('budget', '/admin/budget', 'lignes')
}
