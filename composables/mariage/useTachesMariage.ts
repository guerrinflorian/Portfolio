// Auteur : GUERRINF - Florian Guerrin
// Tâches du rétroplanning : liste partagée, catégories du carnet, réordonnancement.

export type PourTache = 'florian' | 'lisa' | 'nous'
export interface Tache {
  id: number; titre: string; notes: string; echeance: string | null; pour: PourTache; faite: boolean; faiteLe: string | null
  categorie: string; prestataireId: number | null; ordre: number
}

/** Les chapitres du rétroplanning, dans l'ordre ; les catégories créées viennent après. */
export const CATEGORIES_TACHES = ['12 mois avant', '6 mois avant', '3 mois avant', '1 mois avant', 'La semaine J']

export const enRetard = (pT: Tache) => !pT.faite && !!pT.echeance && pT.echeance < aujourdhui()

export function useTachesMariage() {
  const lR = useRessourceMariage<Tache>('taches', '/admin/taches', 'taches')
  const lApi = useApiMariage()
  const { erreur } = useToast()

  /** Enregistre un nouvel ordre complet (ids dans l'ordre voulu). Optimiste. */
  async function reordonner(pIds: number[]) {
    const lAvant = lR.liste.value
    const lRang = new Map(pIds.map((pId, pI) => [pId, pI]))
    lR.liste.value = lR.liste.value.map((pT) => (lRang.has(pT.id) ? { ...pT, ordre: lRang.get(pT.id)! } : pT))
    try {
      const lRes = await lApi.put<{ taches: Tache[] }>('/admin/taches/ordre', { ids: pIds })
      lR.liste.value = lRes.taches
      return true
    } catch (pErr) { lR.liste.value = lAvant; erreur(pErr); return false }
  }

  return { ...lR, reordonner }
}
