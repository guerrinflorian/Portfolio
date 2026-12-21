// Auteur : GUERRINF - Florian Guerrin
// Invités : liste partagée (page Invités, plan de table, tableau de bord) + opérations propres aux invités.

export type Cote = 'florian' | 'lisa' | 'commun'
export type EtatInvite = 'sur' | 'peut_etre' | 'non'
export interface ReponseInvite { presence: boolean; reponses: Record<string, any>; message: string; envoyeeLe: string; modifieeLe: string }
export interface Invite {
  id: number; prenom: string; nom: string; type: string; cote: Cote; etat: EtatInvite; foyer: string
  estTemoin?: boolean  // témoin de mariage (indépendant du type)
  estMarie?: boolean   // Florian et Lisa eux-mêmes : comptés et placés, sans faire-part ni réponse
  email: string; telephone: string; adresse: string; notes: string; jeton: string
  envoyeLe: string | null; vuLe: string | null; reponse: ReponseInvite | null
  tableId: number | null; place: number | null; ordre: number
  creeLe: string; modifieLe: string; creePar: number | null; modifiePar: number | null
}

export const ETATS: { valeur: EtatInvite; libelle: string }[] = [
  { valeur: 'sur', libelle: 'Invité·e' },
  { valeur: 'peut_etre', libelle: 'Peut-être' },
  { valeur: 'non', libelle: 'Pas cette fois' },
]
export const COTES: { valeur: Cote; libelle: string }[] = [
  { valeur: 'florian', libelle: 'Florian' },
  { valeur: 'lisa', libelle: 'Lisa' },
  { valeur: 'commun', libelle: 'Commun' },
]

/** oui | non | attente (les mariés sont toujours « oui » : ils seront là !) */
export function etatReponse(pI: Invite): 'oui' | 'non' | 'attente' {
  if (pI.estMarie) return 'oui'
  return pI.reponse == null ? 'attente' : pI.reponse.presence ? 'oui' : 'non'
}
export function nomComplet(pI: Pick<Invite, 'prenom' | 'nom'>): string {
  return `${pI.prenom} ${pI.nom}`.trim()
}

export function useInvitesMariage() {
  const lR = useRessourceMariage<Invite>('invites', '/admin/invites', 'invites')
  const lApi = useApiMariage()
  const { erreur } = useToast()

  async function lot(pIds: number[], pModif: Partial<Pick<Invite, 'type' | 'cote' | 'etat' | 'foyer' | 'envoyeLe' | 'estTemoin'>>) {
    const lAvant = structuredClone(toRaw(lR.liste.value))
    lR.liste.value = lR.liste.value.map((pI) => (pIds.includes(pI.id) ? { ...pI, ...pModif } : pI))
    try {
      const lRes = await lApi.post<{ invites: Invite[] }>('/admin/invites/lot', { ids: pIds, modif: pModif })
      lR.remplacer(lRes.invites)
      return true
    } catch (pErr) { lR.liste.value = lAvant; erreur(pErr); return false }
  }

  async function supprimerPlusieurs(pIds: number[]) {
    const lAvant = lR.liste.value
    lR.liste.value = lR.liste.value.filter((pI) => !pIds.includes(pI.id))
    try { for (const lId of pIds) await lApi.del(`/admin/invites/${lId}`); return true } catch (pErr) { lR.liste.value = lAvant; erreur(pErr); await lR.charger(true); return false }
  }

  async function nouveauJeton(pId: number) {
    try { const lI = await lApi.post<Invite>(`/admin/invites/${pId}/nouveau-jeton`); lR.remplacer([lI]); return lI } catch (pErr) { erreur(pErr); return null }
  }

  async function importer(pLignes: Partial<Invite>[]) {
    const lRes = await lApi.post<{ crees: number; invites: Invite[] }>('/admin/invites/import', { lignes: pLignes })
    await lR.charger(true)
    return lRes.crees
  }

  /** Recrée un invité supprimé (bouton « Annuler »). */
  async function restaurer(pI: Invite) {
    const { id: _i, jeton: _j, reponse: _r, creeLe: _c, modifieLe: _m, creePar: _cp, modifiePar: _mp, vuLe: _v, ...lChamps } = pI
    return lR.creer(lChamps as Partial<Invite>)
  }

  return { ...lR, lot, supprimerPlusieurs, nouveauJeton, importer, restaurer }
}
