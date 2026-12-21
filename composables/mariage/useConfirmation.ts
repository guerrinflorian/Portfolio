// Auteur : GUERRINF - Florian Guerrin
// Confirmation impérative : if (await confirmer({ titre, message, valider: 'Supprimer', danger: true })) …

interface EtatConfirmation { ouvert: boolean; titre: string; message: string; valider: string; annuler: string; danger: boolean }
let mResoudre: ((pV: boolean) => void) | null = null

export function useConfirmation() {
  const lEtat = useState<EtatConfirmation>('m-confirmation', () => ({ ouvert: false, titre: '', message: '', valider: 'Confirmer', annuler: 'Annuler', danger: false }))
  function confirmer(pO: { titre: string; message?: string; valider?: string; annuler?: string; danger?: boolean }): Promise<boolean> {
    lEtat.value = { ouvert: true, titre: pO.titre, message: pO.message ?? '', valider: pO.valider ?? 'Confirmer', annuler: pO.annuler ?? 'Annuler', danger: pO.danger ?? false }
    return new Promise((pR) => { mResoudre = pR })
  }
  function repondre(pV: boolean) { lEtat.value = { ...lEtat.value, ouvert: false }; mResoudre?.(pV); mResoudre = null }
  return { etat: lEtat, confirmer, repondre }
}
