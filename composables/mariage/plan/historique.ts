// Auteur : GUERRINF - Florian Guerrin
// Annuler / rétablir pour le plan de table. Chaque action sait se défaire et se refaire.
// Une table supprimée puis recréée change d'identifiant : `alias` garde la correspondance
// pour que les actions plus anciennes de l'historique visent toujours la bonne table.

export interface ActionPlan { libelle: string; defaire: () => Promise<unknown> | unknown; refaire: () => Promise<unknown> | unknown }

export function useHistoriquePlan(pMax = 60) {
  const lPasse = shallowRef<ActionPlan[]>([])
  const lFutur = shallowRef<ActionPlan[]>([])
  const lOccupe = ref(false)
  const lAlias = new Map<number, number>()

  function noter(pA: ActionPlan) {
    lPasse.value = [...lPasse.value.slice(-(pMax - 1)), pA]
    lFutur.value = []
    return pA
  }
  async function annuler(): Promise<ActionPlan | null> {
    if (lOccupe.value || !lPasse.value.length) return null
    const lA = lPasse.value[lPasse.value.length - 1]
    lOccupe.value = true
    try {
      await lA.defaire()
      lPasse.value = lPasse.value.slice(0, -1)
      lFutur.value = [...lFutur.value, lA]
      return lA
    } finally { lOccupe.value = false }
  }
  async function retablir(): Promise<ActionPlan | null> {
    if (lOccupe.value || !lFutur.value.length) return null
    const lA = lFutur.value[lFutur.value.length - 1]
    lOccupe.value = true
    try {
      await lA.refaire()
      lFutur.value = lFutur.value.slice(0, -1)
      lPasse.value = [...lPasse.value, lA]
      return lA
    } finally { lOccupe.value = false }
  }
  /** Annule seulement si cette action est toujours la dernière (bouton « Annuler » d'un message). */
  async function annulerSi(pA: ActionPlan) { return lPasse.value[lPasse.value.length - 1] === pA ? annuler() : null }

  function aliaser(pAncien: number, pNouveau: number) { if (pAncien !== pNouveau) lAlias.set(pAncien, pNouveau) }
  function resoudre(pId: number): number { let lId = pId; for (let lI = 0; lI < 50 && lAlias.has(lId); lI++) lId = lAlias.get(lId)!; return lId }

  return {
    peutAnnuler: computed(() => lPasse.value.length > 0 && !lOccupe.value),
    peutRetablir: computed(() => lFutur.value.length > 0 && !lOccupe.value),
    prochainAnnuler: computed(() => lPasse.value[lPasse.value.length - 1]?.libelle ?? null),
    prochainRetablir: computed(() => lFutur.value[lFutur.value.length - 1]?.libelle ?? null),
    occupe: lOccupe,
    noter, annuler, retablir, annulerSi, aliaser, resoudre,
  }
}
