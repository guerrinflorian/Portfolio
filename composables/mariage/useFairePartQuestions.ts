// Auteur : GUERRINF - Florian Guerrin
// Questions du formulaire de réponse (API /admin/questions) : types, mise en forme des valeurs, ordre.

import type { MariagePourFairePart } from './useFairePart'

export type TypeQuestion = 'texte_court' | 'texte_long' | 'choix_unique' | 'choix_multiple' | 'oui_non' | 'nombre'
export interface OptionQuestion { id: string; libelle: string }
export interface QuestionMariage {
  id: number; libelle: string; aide: string; type: TypeQuestion; options: OptionQuestion[]
  obligatoire: boolean; siPresent: boolean; active: boolean; ordre: number
}
export interface ReponseFairePart { presence: boolean; reponses: Record<string, any>; message: string; envoyeeLe?: string; modifieeLe?: string }

/** Réponse de GET /public/m/:jeton (page invité). */
export interface DonneesInvitation {
  invite: { prenom: string; nom: string }
  mariage: MariagePourFairePart
  fairePart: Record<string, any> | null
  questions: QuestionMariage[]
  reponse: ReponseFairePart | null
  modifiable: boolean
}

export const FP_TYPES_QUESTION: { valeur: TypeQuestion; libelle: string; exemple: string }[] = [
  { valeur: 'texte_court', libelle: 'Texte court', exemple: 'Une ligne' },
  { valeur: 'texte_long', libelle: 'Texte long', exemple: 'Quelques phrases' },
  { valeur: 'choix_unique', libelle: 'Choix unique', exemple: 'Une réponse parmi plusieurs' },
  { valeur: 'choix_multiple', libelle: 'Cases à cocher', exemple: 'Plusieurs réponses possibles' },
  { valeur: 'oui_non', libelle: 'Oui ou non', exemple: 'Deux choix' },
  { valeur: 'nombre', libelle: 'Nombre', exemple: 'Une quantité' },
]
export const avecOptions = (pT: TypeQuestion) => pT === 'choix_unique' || pT === 'choix_multiple'

export function valeurVide(pV: unknown): boolean {
  return pV === undefined || pV === null || (typeof pV === 'string' && pV.trim() === '') || (Array.isArray(pV) && pV.length === 0)
}

/** Valeur lisible d'une réponse (récapitulatif, page Réponses). */
export function libelleValeur(pQ: QuestionMariage, pV: any): string {
  if (valeurVide(pV)) return ''
  switch (pQ.type) {
    case 'choix_unique': return pQ.options.find((pO) => pO.id === pV)?.libelle ?? ''
    case 'choix_multiple': return (Array.isArray(pV) ? pV : []).map((pId) => pQ.options.find((pO) => pO.id === pId)?.libelle).filter(Boolean).join(', ')
    case 'oui_non': return pV === true ? 'Oui' : pV === false ? 'Non' : ''
    case 'nombre': return String(pV)
    default: return String(pV)
  }
}

/** Questions des mariés : liste partagée + réordonnancement. */
export function useQuestionsMariage() {
  const lR = useRessourceMariage<QuestionMariage>('questions', '/admin/questions', 'questions')
  const lApi = useApiMariage()
  const { erreur } = useToast()
  async function ordonner(pIds: number[]) {
    const lAvant = lR.liste.value
    const lParId = new Map(lAvant.map((pQ) => [pQ.id, pQ]))
    lR.liste.value = pIds.map((pId, pI) => ({ ...lParId.get(pId)!, ordre: pI }))
    try {
      const lRep = await lApi.put<{ questions: QuestionMariage[] }>('/admin/questions/ordre', { ids: pIds })
      lR.liste.value = lRep.questions
    } catch (pErr) { lR.liste.value = lAvant; erreur(pErr) }
  }
  return { ...lR, ordonner }
}
