<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Fiche d'une tâche (tiroir) : création ou modification, avec prestataire lié.
import type { Tache, PourTache } from '~/composables/mariage/useTachesMariage'
import { CATEGORIES_TACHES } from '~/composables/mariage/useTachesMariage'

const props = defineProps<{ ouvert: boolean; tache: Tache | null; categories: string[]; modele?: Partial<Tache> }>()
const emit = defineEmits<{ fermer: [] }>()

const { maries } = useParametresMariage()
const { creer, maj, supprimer } = useTachesMariage()
const { liste: lPrestataires } = usePrestatairesMariage()
const { toast } = useToast()
const { confirmer } = useConfirmation()

const mVierge = (): Partial<Tache> => ({ titre: '', notes: '', categorie: CATEGORIES_TACHES[0], pour: 'nous', echeance: null, prestataireId: null, faite: false, ...(props.modele ?? {}) })
const lForm = ref<Partial<Tache>>(mVierge())
const lErreur = ref('')
const lCharge = ref(false)
watch(() => [props.ouvert, props.tache?.id], () => {
  if (!props.ouvert) return
  lForm.value = props.tache ? structuredClone(toRaw(props.tache)) : mVierge()
  lErreur.value = ''
}, { immediate: true })

const mChamps = ['titre', 'notes', 'categorie', 'pour', 'echeance', 'prestataireId', 'faite'] as const
const lModifie = computed(() => !props.tache || mChamps.some((pC) => (lForm.value as any)[pC] !== (props.tache as any)[pC]))
const lPour = computed<{ valeur: PourTache; libelle: string }[]>(() => [
  { valeur: 'florian', libelle: maries.value.prenom1 },
  { valeur: 'lisa', libelle: maries.value.prenom2 },
  { valeur: 'nous', libelle: 'Les deux' },
])
const lOptionsPresta = computed(() => [...lPrestataires.value]
  .sort((pA, pB) => pA.categorie.localeCompare(pB.categorie, 'fr') || pA.nom.localeCompare(pB.nom, 'fr'))
  .map((pP) => ({ valeur: pP.id, libelle: pP.categorie ? `${pP.nom} · ${pP.categorie}` : pP.nom })))

async function enregistrer() {
  if (!lForm.value.titre?.trim()) { lErreur.value = 'Un titre, même court.'; return }
  lCharge.value = true
  const lDonnees = Object.fromEntries(mChamps.map((pC) => [pC, typeof (lForm.value as any)[pC] === 'string' ? (lForm.value as any)[pC].trim() : (lForm.value as any)[pC]]))
  if (!lDonnees.echeance) lDonnees.echeance = null
  const lR = props.tache ? await maj(props.tache.id, lDonnees) : await creer(lDonnees)
  lCharge.value = false
  if (lR) { toast(props.tache ? 'Tâche enregistrée' : 'Tâche ajoutée'); emit('fermer') }
}

async function retirer() {
  if (!props.tache) return
  const lT = props.tache
  if (!(await confirmer({ titre: 'Supprimer cette tâche ?', message: `« ${lT.titre} » disparaîtra de la liste.`, valider: 'Supprimer', danger: true }))) return
  if (await supprimer(lT.id)) {
    emit('fermer')
    const { id: _i, faiteLe: _f, ...lChamps } = lT
    toast('Tâche supprimée', { action: { libelle: 'Annuler', faire: () => creer(lChamps) } })
  }
}
</script>

<template>
  <MTiroir :ouvert="ouvert" :largeur="480" :surtitre="tache ? (tache.categorie || 'Tâche') : 'Nouvelle tâche'" :titre="tache ? 'La tâche' : 'Ajouter une tâche'" @fermer="emit('fermer')">
    <form class="ft" @submit.prevent="enregistrer">
      <MChamp v-model="lForm.titre" libelle="Ce qu'il faut faire" requis :erreur="lErreur" autofocus autocomplete="off" />
      <MChamp v-model="lForm.notes" type="textarea" :lignes="3" libelle="Notes" placeholder="Un numéro, une adresse, ce qui a été convenu…" />

      <div class="pile">
        <span class="t-capitales">Qui s'en occupe</span>
        <div class="ft__pour">
          <button v-for="lP in lPour" :key="lP.valeur" type="button" class="ft__choix" :class="{ 'ft__choix--actif': lForm.pour === lP.valeur }" @click="lForm.pour = lP.valeur">
            <SceauPour :pour="lP.valeur" /><span>{{ lP.libelle }}</span>
          </button>
        </div>
      </div>

      <div class="grille-2">
        <MChamp v-model="lForm.echeance" type="date" libelle="Échéance" />
        <MChamp v-model="lForm.categorie" libelle="Chapitre" liste="ft-categories" autocomplete="off" />
      </div>
      <datalist id="ft-categories"><option v-for="lC in categories" :key="lC" :value="lC" /></datalist>

      <div class="pile">
        <MListe v-model="lForm.prestataireId" :options="lOptionsPresta" vide="Aucun prestataire" libelle="Prestataire lié" />
        <NuxtLink v-if="lForm.prestataireId" :to="`/mariage/prestataires?fiche=${lForm.prestataireId}`" class="ft__lien">Voir sa fiche</NuxtLink>
      </div>

      <MCase v-if="tache" v-model="lForm.faite">{{ lForm.faite ? (tache.faiteLe ? `Faite ${depuis(tache.faiteLe)}` : 'Faite') : 'Pas encore faite' }}</MCase>
      <button type="submit" hidden />
    </form>

    <template #pied>
      <MBouton v-if="tache" variante="danger" taille="petit" icone="poubelle" @click="retirer">Supprimer</MBouton>
      <span class="pousse" />
      <MBouton variante="trait" class="masque-mobile" @click="emit('fermer')">Annuler</MBouton>
      <MBouton :charge="lCharge" :disabled="!lModifie" @click="enregistrer">{{ tache ? 'Enregistrer' : 'Ajouter' }}</MBouton>
    </template>
  </MTiroir>
</template>

<style scoped>
.ft { display: flex; flex-direction: column; gap: 24px; }
.ft__pour { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.ft__choix { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 6px; background: transparent; border: 1px solid var(--lin); border-radius: var(--r); font: inherit; font-size: 14px; color: var(--encre); transition: border-color var(--transition), box-shadow var(--transition); }
.ft__choix:hover { border-color: var(--lin-fonce); }
.ft__choix--actif { border-color: var(--encre); background: var(--papier-clair); box-shadow: inset 0 0 0 1px var(--encre); }
.ft__lien { align-self: flex-start; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
@media (max-width: 420px) { .ft__choix span { font-size: 13px; } }
</style>
