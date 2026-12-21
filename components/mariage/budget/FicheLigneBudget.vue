<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Fiche d'une ligne de budget (tiroir) : montants prévu / réel / payé, échéance, prestataire lié.
import type { LigneBudget } from '~/composables/mariage/useBudgetMariage'
import { CATEGORIES_BUDGET, engage, resteAPayer } from '~/composables/mariage/useBudgetMariage'

const props = defineProps<{ ouvert: boolean; ligne: LigneBudget | null; categories: string[]; modele?: Partial<LigneBudget> }>()
const emit = defineEmits<{ fermer: [] }>()

const { creer, maj, supprimer } = useBudgetMariage()
const { liste: lPrestataires } = usePrestatairesMariage()
const { toast } = useToast()
const { confirmer } = useConfirmation()

const mVierge = (): Partial<LigneBudget> => ({ libelle: '', categorie: CATEGORIES_BUDGET[0], prevu: 0, reel: null, paye: 0, echeance: null, prestataireId: null, notes: '', ...(props.modele ?? {}) })
const lForm = ref<Partial<LigneBudget>>(mVierge())
const lErreur = ref('')
const lCharge = ref(false)
watch(() => [props.ouvert, props.ligne?.id], () => {
  if (!props.ouvert) return
  lForm.value = props.ligne ? structuredClone(toRaw(props.ligne)) : mVierge()
  lErreur.value = ''
}, { immediate: true })

const mChamps = ['libelle', 'categorie', 'prevu', 'reel', 'paye', 'echeance', 'prestataireId', 'notes'] as const
const lModifie = computed(() => !props.ligne || mChamps.some((pC) => (lForm.value as any)[pC] !== (props.ligne as any)[pC]))
const lOptionsPresta = computed(() => [...lPrestataires.value]
  .sort((pA, pB) => pA.categorie.localeCompare(pB.categorie, 'fr') || pA.nom.localeCompare(pB.nom, 'fr'))
  .map((pP) => ({ valeur: pP.id, libelle: pP.categorie ? `${pP.nom} · ${pP.categorie}` : pP.nom })))

// Aperçu de la ligne telle qu'elle sera enregistrée
const lApercu = computed(() => {
  const lL = { prevu: lForm.value.prevu ?? 0, reel: lForm.value.reel ?? null, paye: lForm.value.paye ?? 0 } as LigneBudget
  return { engage: engage(lL), reste: resteAPayer(lL), ecart: lL.reel != null ? lL.reel - lL.prevu : 0 }
})
function toutPaye() { lForm.value.paye = lApercu.value.engage }

async function enregistrer() {
  if (!lForm.value.libelle?.trim()) { lErreur.value = 'Un libellé, pour s’y retrouver.'; return }
  lCharge.value = true
  const lD: any = Object.fromEntries(mChamps.map((pC) => [pC, typeof (lForm.value as any)[pC] === 'string' ? (lForm.value as any)[pC].trim() : (lForm.value as any)[pC]]))
  lD.prevu = lD.prevu ?? 0; lD.paye = lD.paye ?? 0; lD.echeance = lD.echeance || null
  const lR = props.ligne ? await maj(props.ligne.id, lD) : await creer(lD)
  lCharge.value = false
  if (lR) { toast(props.ligne ? 'Ligne enregistrée' : 'Dépense ajoutée'); emit('fermer') }
}

async function retirer() {
  if (!props.ligne) return
  const lL = props.ligne
  if (!(await confirmer({ titre: 'Supprimer cette ligne ?', message: `« ${lL.libelle} » (${euros(engage(lL))}) sortira du budget.`, valider: 'Supprimer', danger: true }))) return
  if (await supprimer(lL.id)) {
    emit('fermer')
    const { id: _i, ...lChamps } = lL
    toast('Ligne supprimée', { action: { libelle: 'Annuler', faire: () => creer(lChamps) } })
  }
}
</script>

<template>
  <MTiroir :ouvert="ouvert" :largeur="480" :surtitre="ligne ? (ligne.categorie || 'Budget') : 'Nouvelle dépense'" :titre="ligne ? ligne.libelle : 'Ajouter une dépense'" @fermer="emit('fermer')">
    <form class="fb" @submit.prevent="enregistrer">
      <div class="grille-2">
        <MChamp v-model="lForm.libelle" libelle="Libellé" requis :erreur="lErreur" :autofocus="!ligne" autocomplete="off" />
        <MChamp v-model="lForm.categorie" libelle="Catégorie" liste="fb-categories" autocomplete="off" />
      </div>
      <datalist id="fb-categories"><option v-for="lC in categories" :key="lC" :value="lC" /></datalist>

      <section class="fb__montants">
        <MChamp v-model="lForm.prevu" type="montant" libelle="Prévu" />
        <MChamp v-model="lForm.reel" type="montant" libelle="Réel" aide="Le montant final, une fois connu." />
        <MChamp v-model="lForm.paye" type="montant" libelle="Déjà payé" />
      </section>
      <p class="fb__bilan">
        <template v-if="lApercu.reste">Reste à payer : <b>{{ euros(lApercu.reste) }}</b></template>
        <template v-else-if="lApercu.engage">Tout est réglé.</template>
        <span v-if="lApercu.ecart > 0" class="fb__ecart"> · {{ euros(lApercu.ecart) }} de plus que prévu</span>
        <span v-else-if="lApercu.ecart < 0" class="fb__ecart fb__ecart--mieux"> · {{ euros(-lApercu.ecart) }} de moins que prévu</span>
        <button v-if="lApercu.reste" type="button" class="fb__lien" @click="toutPaye">Marquer comme réglé</button>
      </p>

      <div class="grille-2">
        <MChamp v-model="lForm.echeance" type="date" libelle="Échéance" aide="Date du prochain paiement." />
        <div class="pile">
          <MListe v-model="lForm.prestataireId" :options="lOptionsPresta" vide="Aucun" libelle="Prestataire" />
          <NuxtLink v-if="lForm.prestataireId" :to="`/mariage/prestataires?fiche=${lForm.prestataireId}`" class="fb__lien">Voir sa fiche</NuxtLink>
        </div>
      </div>
      <MChamp v-model="lForm.notes" type="textarea" :lignes="2" libelle="Notes" placeholder="Modalités, numéro de facture…" />
      <button type="submit" hidden />
    </form>

    <template #pied>
      <MBouton v-if="ligne" variante="danger" taille="petit" icone="poubelle" @click="retirer">Supprimer</MBouton>
      <span class="pousse" />
      <MBouton variante="trait" class="masque-mobile" @click="emit('fermer')">Annuler</MBouton>
      <MBouton :charge="lCharge" :disabled="!lModifie" @click="enregistrer">{{ ligne ? 'Enregistrer' : 'Ajouter' }}</MBouton>
    </template>
  </MTiroir>
</template>

<style scoped>
.fb { display: flex; flex-direction: column; gap: 24px; }
.fb__montants { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.fb__bilan { margin-top: -10px; font-size: 14px; color: var(--terre); display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 6px; }
.fb__bilan b { font-weight: 500; color: var(--encre); }
.fb__ecart { color: var(--brique); }
.fb__ecart--mieux { color: var(--sauge-fonce); }
.fb__lien { align-self: flex-start; margin-left: auto; background: none; border: 0; padding: 0; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.pile .fb__lien { margin-left: 0; }
@media (max-width: 480px) { .fb__montants { grid-template-columns: 1fr 1fr; } .fb__montants > :first-child { grid-column: 1 / -1; } }
</style>
