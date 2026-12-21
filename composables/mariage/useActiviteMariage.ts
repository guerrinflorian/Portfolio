// Auteur : GUERRINF - Florian Guerrin
// Journal d'activité / nouvelles (réponses d'invités, ouvertures, actions de l'autre marié·e).

export interface ElementActivite { id: number; sorte: 'reponse' | 'vu' | 'modif'; message: string; utilisateurId: number | null; inviteId: number | null; creeLe: string; lu: boolean }

let mMinuterie: ReturnType<typeof setInterval> | null = null

export function useActiviteMariage() {
  const lElements = useState<ElementActivite[]>('m-activite', () => [])
  const lNonLus = useState<number>('m-activite-nonlus', () => 0)
  const lApi = useApiMariage()

  async function charger() {
    try {
      const lR = await lApi.get<{ elements: ElementActivite[]; nonLus: number }>('/admin/activite', { limite: 60 })
      lElements.value = lR.elements
      lNonLus.value = lR.nonLus
    } catch { /* silencieux : simple relevé */ }
  }
  async function toutLu() {
    const lDernier = lElements.value.reduce((pM, pE) => Math.max(pM, pE.id), 0)
    if (!lDernier) return
    lElements.value = lElements.value.map((pE) => ({ ...pE, lu: true }))
    lNonLus.value = 0
    try { await lApi.post('/admin/activite/lu', { jusqua: lDernier }) } catch { /* */ }
  }
  function demarrer() {
    if (mMinuterie || import.meta.server) return
    charger()
    mMinuterie = setInterval(() => { if (document.visibilityState === 'visible') charger() }, 45000)
  }
  function arreter() { if (mMinuterie) clearInterval(mMinuterie); mMinuterie = null }

  return { elements: lElements, nonLus: lNonLus, charger, toutLu, demarrer, arreter }
}
