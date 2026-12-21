// Auteur : GUERRINF - Florian Guerrin
// Session des mariés (Florian / Lisa).

export interface UtilisateurMariage { id: number; identifiant: string; prenom: string; nom: string }

export function useSessionMariage() {
  const lUtilisateur = useState<UtilisateurMariage | null>('m-utilisateur', () => null)
  const lVerifiee = useState<boolean>('m-session-verifiee', () => false)
  const lApi = useApiMariage()

  async function verifier(): Promise<UtilisateurMariage | null> {
    if (lVerifiee.value) return lUtilisateur.value
    try {
      const lR = await lApi.appel<{ utilisateur: UtilisateurMariage }>('/auth/moi', { silencieux401: true })
      lUtilisateur.value = lR.utilisateur
    } catch { lUtilisateur.value = null }
    lVerifiee.value = true
    return lUtilisateur.value
  }

  async function connexion(pIdentifiant: string, pMotDePasse: string) {
    const lR = await lApi.post<{ utilisateur: UtilisateurMariage }>('/auth/connexion', { identifiant: pIdentifiant.trim().toLowerCase(), motDePasse: pMotDePasse })
    lUtilisateur.value = lR.utilisateur
    lVerifiee.value = true
    return lR.utilisateur
  }

  async function deconnexion() {
    try { await lApi.post('/auth/deconnexion') } catch { /* sans importance */ }
    lUtilisateur.value = null
    await navigateTo('/mariage/connexion')
  }

  return { utilisateur: lUtilisateur, verifier, connexion, deconnexion }
}
