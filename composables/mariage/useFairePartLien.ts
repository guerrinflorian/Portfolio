// Auteur : GUERRINF - Florian Guerrin
// Lien d'invitation d'un invité : https://www.florian-guerrin.fr/m/<jeton>
// const { lien, copier, court } = useLienInvitation()

export function useLienInvitation() {
  const lConfig = useRuntimeConfig()
  const lSite = String(lConfig.public.siteMariage || 'https://www.florian-guerrin.fr').replace(/\/$/, '')

  /** Adresse complète du faire-part en ligne. */
  function lien(pJeton: string): string { return `${lSite}/m/${pJeton}` }

  /** Adresse courte à recopier à la main (sans protocole ni « www. »), imprimée sous le QR code. */
  function court(pJeton: string): string { return lien(pJeton).replace(/^https?:\/\//, '').replace(/^www\./, '') }

  /** Copie le lien dans le presse-papiers et le confirme d'un bandeau « Lien copié ». */
  async function copier(pJeton: string): Promise<void> {
    const { toast, erreur } = useToast()
    const lTexte = lien(pJeton)
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(lTexte)
      else {
        // Repli (contexte non sécurisé, vieux Safari) : zone de texte éphémère.
        const lZone = document.createElement('textarea')
        lZone.value = lTexte; lZone.setAttribute('readonly', ''); lZone.style.position = 'fixed'; lZone.style.opacity = '0'
        document.body.appendChild(lZone); lZone.select(); document.execCommand('copy'); lZone.remove()
      }
      toast('Lien copié')
    } catch { erreur(new Error('Copie impossible : sélectionnez le lien à la main.')) }
  }

  return { lien, court, copier }
}
