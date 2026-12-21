// Auteur : GUERRINF - Florian Guerrin
// Collection générique branchée sur l'API (liste partagée entre pages, mises à jour optimistes).
// const { liste, charger, creer, maj, supprimer } = useRessourceMariage<Tache>('taches', '/admin/taches', 'taches')

export function useRessourceMariage<T extends { id: number }>(pCle: string, pChemin: string, pChampListe: string) {
  const lListe = useState<T[]>(`m-r-${pCle}`, () => [])
  const lChargee = useState<boolean>(`m-r-${pCle}-ok`, () => false)
  const lEnCours = ref(false)
  const lApi = useApiMariage()
  const { erreur } = useToast()

  async function charger(pForcer = false) {
    if (lChargee.value && !pForcer) return lListe.value
    lEnCours.value = true
    try {
      const lR = await lApi.get<Record<string, T[]>>(pChemin)
      lListe.value = lR[pChampListe] ?? []
      lChargee.value = true
    } catch (pErr) { erreur(pErr) } finally { lEnCours.value = false }
    return lListe.value
  }

  async function creer(pDonnees: Partial<T>): Promise<T | null> {
    try {
      const lNouveau = await lApi.post<T>(pChemin, pDonnees)
      lListe.value = [...lListe.value, lNouveau]
      return lNouveau
    } catch (pErr) { erreur(pErr); return null }
  }

  /** Modification optimiste : l'écran change tout de suite, retour arrière si l'API refuse. */
  async function maj(pId: number, pModif: Partial<T>): Promise<T | null> {
    const lIndex = lListe.value.findIndex((pE) => pE.id === pId)
    if (lIndex < 0) return null
    const lAvant = lListe.value[lIndex]
    lListe.value.splice(lIndex, 1, { ...lAvant, ...pModif })
    try {
      const lR = await lApi.patch<T>(`${pChemin}/${pId}`, pModif)
      const lI2 = lListe.value.findIndex((pE) => pE.id === pId)
      if (lI2 >= 0) lListe.value.splice(lI2, 1, lR)
      return lR
    } catch (pErr) {
      const lI2 = lListe.value.findIndex((pE) => pE.id === pId)
      if (lI2 >= 0) lListe.value.splice(lI2, 1, lAvant)
      erreur(pErr); return null
    }
  }

  async function supprimer(pId: number): Promise<boolean> {
    const lAvant = lListe.value
    lListe.value = lListe.value.filter((pE) => pE.id !== pId)
    try { await lApi.del(`${pChemin}/${pId}`); return true } catch (pErr) { lListe.value = lAvant; erreur(pErr); return false }
  }

  /** Remplace localement des éléments renvoyés par l'API (ex. modification groupée). */
  function remplacer(pElements: T[]) {
    const lParId = new Map(pElements.map((pE) => [pE.id, pE]))
    lListe.value = lListe.value.map((pE) => lParId.get(pE.id) ?? pE)
  }

  return { liste: lListe, chargee: lChargee, enCours: lEnCours, charger, creer, maj, supprimer, remplacer }
}
