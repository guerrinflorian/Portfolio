// Auteur : GUERRINF - Florian Guerrin
// Pages des mariés : exige une session (vérifiée côté navigateur, le cookie appartient à api.florian-guerrin.fr).
export default defineNuxtRouteMiddleware(async (pVers) => {
  if (import.meta.server) return
  const { verifier } = useSessionMariage()
  const lU = await verifier()
  if (!lU) return navigateTo({ path: '/mariage/connexion', query: { retour: pVers.fullPath } })
})
