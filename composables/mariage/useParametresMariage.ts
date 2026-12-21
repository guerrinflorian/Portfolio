// Auteur : GUERRINF - Florian Guerrin
// Paramètres du mariage (date, lieux, mariés, types d'invités, faire-part…), partagés par toutes les pages.

export interface LieuMariage { id: string; titre: string; nom: string; adresse: string; heure: string; lienCarte: string }
export interface ParametresMariage {
  maries: { prenom1: string; nom1: string; prenom2: string; nom2: string }
  date: string | null
  heure: string | null
  lieux: LieuMariage[]
  dateLimiteReponse: string | null
  reponsesOuvertes: boolean
  budgetTotal: number | null
  typesInvite: string[]
  fairePart?: Record<string, any>
  [cle: string]: any
}

const mDefauts: ParametresMariage = {
  maries: { prenom1: 'Florian', nom1: 'GUERRIN', prenom2: 'Lisa', nom2: 'RAVAGLI' },
  date: null, heure: null, lieux: [], dateLimiteReponse: null, reponsesOuvertes: true, budgetTotal: null,
  typesInvite: ['Famille', 'Amis', 'Collègues', 'Voisins'],
}

export function useParametresMariage() {
  const lParam = useState<ParametresMariage>('m-parametres', () => structuredClone(mDefauts))
  const lCharges = useState<boolean>('m-parametres-charges', () => false)
  const lApi = useApiMariage()

  async function charger(pForcer = false) {
    if (lCharges.value && !pForcer) return lParam.value
    const lR = await lApi.get<ParametresMariage>('/admin/parametres')
    lParam.value = { ...structuredClone(mDefauts), ...lR, maries: { ...mDefauts.maries, ...(lR.maries ?? {}) } }
    lCharges.value = true
    return lParam.value
  }

  async function enregistrer(pModif: Partial<ParametresMariage>) {
    const lAvant = structuredClone(toRaw(lParam.value))
    lParam.value = { ...lParam.value, ...pModif }
    try {
      const lR = await lApi.patch<ParametresMariage>('/admin/parametres', pModif)
      lParam.value = { ...structuredClone(mDefauts), ...lR, maries: { ...mDefauts.maries, ...(lR.maries ?? {}) } }
    } catch (pErr) { lParam.value = lAvant; throw pErr }
  }

  const maries = computed(() => lParam.value.maries)
  /** Nombre de jours avant le jour J (null si pas de date). */
  const joursRestants = computed(() => {
    if (!lParam.value.date) return null
    const lJ = new Date(`${lParam.value.date}T00:00:00`)
    const lAuj = new Date(); lAuj.setHours(0, 0, 0, 0)
    return Math.round((lJ.getTime() - lAuj.getTime()) / 86400000)
  })

  return { parametres: lParam, charges: lCharges, charger, enregistrer, maries, joursRestants }
}
