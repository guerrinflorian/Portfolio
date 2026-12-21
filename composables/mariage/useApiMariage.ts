// Auteur : GUERRINF - Florian Guerrin
// Client de l'API mariage (VPS). Cookie de session sur api.florian-guerrin.fr → credentials: 'include'.
// Contrat : /srv/florian/docs/API.md

export class ErreurApi extends Error {
  constructor(public statut: number, message: string, public champ?: string) { super(message) }
}

export function useApiMariage() {
  const lConfig = useRuntimeConfig()
  const lBase = String(lConfig.public.apiMariage || 'https://api.florian-guerrin.fr').replace(/\/$/, '')

  async function appel<T = any>(pChemin: string, pOptions: { method?: string; body?: any; query?: Record<string, any>; silencieux401?: boolean } = {}): Promise<T> {
    try {
      return await $fetch<T>(lBase + pChemin, {
        method: (pOptions.method ?? 'GET') as any,
        body: pOptions.body,
        query: pOptions.query,
        credentials: 'include',
      })
    } catch (pErr: any) {
      const lStatut = pErr?.response?.status ?? 0
      const lDonnees = pErr?.data ?? pErr?.response?._data
      const lMessage = lDonnees?.erreur
        ?? (lStatut === 0 ? 'Le serveur du carnet ne répond pas. Vérifiez la connexion.' : `Erreur ${lStatut}`)
      if (lStatut === 401 && !pOptions.silencieux401 && import.meta.client && pChemin.startsWith('/admin')) {
        useState('m-utilisateur').value = null
        const lRoute = useRoute()
        if (!lRoute.path.startsWith('/mariage/connexion')) navigateTo({ path: '/mariage/connexion', query: { retour: lRoute.fullPath } })
      }
      throw new ErreurApi(lStatut, lMessage, lDonnees?.champ)
    }
  }

  return {
    base: lBase,
    get: <T = any>(pC: string, pQ?: Record<string, any>) => appel<T>(pC, { query: pQ }),
    post: <T = any>(pC: string, pB?: any) => appel<T>(pC, { method: 'POST', body: pB ?? {} }),
    patch: <T = any>(pC: string, pB: any) => appel<T>(pC, { method: 'PATCH', body: pB }),
    put: <T = any>(pC: string, pB: any) => appel<T>(pC, { method: 'PUT', body: pB }),
    del: <T = any>(pC: string) => appel<T>(pC, { method: 'DELETE' }),
    appel,
  }
}
