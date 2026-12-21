// Auteur : GUERRINF - Florian Guerrin
// Bandeaux de confirmation. toast('Enregistré') ; toast('Invité supprimé', { action: { libelle: 'Annuler', faire } })

export interface Toast { id: number; texte: string; sorte: 'ok' | 'erreur'; action?: { libelle: string; faire: () => void } }

let mCompteur = 0
export function useToast() {
  const lListe = useState<Toast[]>('m-toasts', () => [])
  function retirer(pId: number) { lListe.value = lListe.value.filter((pT) => pT.id !== pId) }
  function toast(pTexte: string, pOptions: { sorte?: 'ok' | 'erreur'; action?: Toast['action']; duree?: number } = {}) {
    const lId = ++mCompteur
    lListe.value = [...lListe.value.slice(-2), { id: lId, texte: pTexte, sorte: pOptions.sorte ?? 'ok', action: pOptions.action }]
    setTimeout(() => retirer(lId), pOptions.duree ?? (pOptions.action ? 6000 : 2600))
  }
  function erreur(pErr: unknown) { toast(pErr instanceof Error ? pErr.message : String(pErr), { sorte: 'erreur', duree: 5000 }) }
  return { liste: lListe, toast, erreur, retirer }
}
