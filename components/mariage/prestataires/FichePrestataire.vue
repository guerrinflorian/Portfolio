<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Fiche d'un prestataire (tiroir) : coordonnées, chemin (statut), devis, note ; puis ce qui s'y rattache dans le carnet :
// ses lignes de budget et ses tâches, avec création rapide de l'une ou de l'autre.
import type { Prestataire, StatutPrestataire } from '~/composables/mariage/usePrestatairesMariage'
import { STATUTS_PRESTATAIRE, lienSite, siteLisible } from '~/composables/mariage/usePrestatairesMariage'
import { CATEGORIES_TACHES } from '~/composables/mariage/useTachesMariage'
import { resteAPayer, categorieBudgetPour } from '~/composables/mariage/useBudgetMariage'

const props = defineProps<{ ouvert: boolean; prestataire: Prestataire | null; categories: string[]; modele?: Partial<Prestataire> }>()
const emit = defineEmits<{ fermer: [] }>()

const { creer, maj, supprimer } = usePrestatairesMariage()
const { liste: lLignes, creer: creerLigne, charger: chargerBudget } = useBudgetMariage()
const { liste: lTaches, creer: creerTache, maj: majTache, charger: chargerTaches } = useTachesMariage()
const { toast } = useToast()
const { confirmer } = useConfirmation()

const mVierge = (): Partial<Prestataire> => ({ nom: '', categorie: '', contact: '', email: '', telephone: '', site: '', statut: 'a_contacter', montantDevis: null, acompte: null, note: null, notes: '', ...(props.modele ?? {}) })
const lForm = ref<Partial<Prestataire>>(mVierge())
const lErreur = ref('')
const lCharge = ref(false)
watch(() => [props.ouvert, props.prestataire?.id], () => {
  if (!props.ouvert) return
  lForm.value = props.prestataire ? structuredClone(toRaw(props.prestataire)) : mVierge()
  lErreur.value = ''
  lNouvelleLigne.libelle = ''; lNouvelleLigne.prevu = null
  lNouvelleTache.value = ''
}, { immediate: true })

const mChamps = ['nom', 'categorie', 'contact', 'email', 'telephone', 'site', 'statut', 'montantDevis', 'acompte', 'note', 'notes'] as const
const lModifie = computed(() => !props.prestataire || mChamps.some((pC) => (lForm.value as any)[pC] !== (props.prestataire as any)[pC]))

async function enregistrer() {
  if (!lForm.value.nom?.trim()) { lErreur.value = 'Un nom, pour s’y retrouver.'; return }
  lCharge.value = true
  const lD = Object.fromEntries(mChamps.map((pC) => [pC, typeof (lForm.value as any)[pC] === 'string' ? (lForm.value as any)[pC].trim() : (lForm.value as any)[pC]]))
  const lR = props.prestataire ? await maj(props.prestataire.id, lD) : await creer(lD)
  lCharge.value = false
  if (lR) { toast(props.prestataire ? 'Fiche enregistrée' : `${lR.nom} ajouté au carnet`); emit('fermer') }
}

async function retirer() {
  if (!props.prestataire) return
  const lP = props.prestataire
  const lLiees = lLignesLiees.value.length + lTachesLiees.value.length
  if (!(await confirmer({
    titre: `Supprimer ${lP.nom} ?`,
    message: lLiees ? 'Ses lignes de budget et ses tâches restent dans le carnet, sans lien vers ce prestataire.' : 'La fiche sera supprimée.',
    valider: 'Supprimer', danger: true,
  }))) return
  if (await supprimer(lP.id)) {
    emit('fermer')
    toast(`${lP.nom} supprimé`)
    if (lLiees) { chargerBudget(true); chargerTaches(true) }
  }
}

// ── Contact ───────────────────────────────────────────────────────────────
const lTel = computed(() => (props.prestataire?.telephone ?? '').replace(/[^\d+]/g, ''))

// ── Lignes de budget liées ────────────────────────────────────────────────
const lLignesLiees = computed(() => (props.prestataire ? lLignes.value.filter((pL) => pL.prestataireId === props.prestataire!.id) : []))
const lTotalLiees = computed(() => lLignesLiees.value.reduce((pS, pL) => ({ prevu: pS.prevu + pL.prevu, paye: pS.paye + pL.paye, reste: pS.reste + resteAPayer(pL) }), { prevu: 0, paye: 0, reste: 0 }))
const lNouvelleLigne = reactive<{ libelle: string; prevu: number | null }>({ libelle: '', prevu: null })
async function ajouterLigne() {
  const lP = props.prestataire
  if (!lP) return
  const lL = await creerLigne({
    libelle: lNouvelleLigne.libelle.trim() || lP.nom,
    categorie: categorieBudgetPour(lP.categorie),
    prevu: lNouvelleLigne.prevu ?? lP.montantDevis ?? 0,
    paye: 0,
    prestataireId: lP.id,
  })
  if (lL) { toast('Ligne ajoutée au budget'); lNouvelleLigne.libelle = ''; lNouvelleLigne.prevu = null }
}

// ── Tâches liées ──────────────────────────────────────────────────────────
const lTachesLiees = computed(() => (props.prestataire ? lTaches.value.filter((pT) => pT.prestataireId === props.prestataire!.id).sort((pA, pB) => Number(pA.faite) - Number(pB.faite) || pA.ordre - pB.ordre) : []))
const lNouvelleTache = ref('')
async function ajouterTache() {
  const lP = props.prestataire
  const lTitre = lNouvelleTache.value.trim()
  if (!lP || !lTitre) return
  // Rangée dans le chapitre en cours du rétroplanning.
  const lChapitre = CATEGORIES_TACHES.find((pC) => lTaches.value.some((pT) => pT.categorie === pC && !pT.faite)) ?? CATEGORIES_TACHES[0]
  if (await creerTache({ titre: lTitre, prestataireId: lP.id, categorie: lChapitre, pour: 'nous' })) { lNouvelleTache.value = ''; toast('Tâche ajoutée') }
}

function choisirStatut(pS: StatutPrestataire) { lForm.value.statut = pS }
</script>

<template>
  <MTiroir
    :ouvert="ouvert" :largeur="540"
    :surtitre="prestataire ? (prestataire.categorie || 'Prestataire') : 'Nouvelle fiche'"
    :titre="prestataire ? prestataire.nom : 'Ajouter un prestataire'"
    @fermer="emit('fermer')"
  >
    <div class="fp">
      <!-- Contact en un geste -->
      <div v-if="prestataire && (prestataire.telephone || prestataire.email || prestataire.site)" class="fp__contact">
        <a v-if="prestataire.telephone" :href="`tel:${lTel}`" class="fp__geste"><MIcone nom="telephone" :taille="16" /><span>Appeler</span></a>
        <a v-if="prestataire.email" :href="`mailto:${prestataire.email}`" class="fp__geste"><MIcone nom="mail" :taille="16" /><span>Écrire</span></a>
        <a v-if="prestataire.site" :href="lienSite(prestataire.site)" target="_blank" rel="noopener" class="fp__geste"><MIcone nom="lien" :taille="16" /><span>{{ siteLisible(prestataire.site) }}</span></a>
      </div>

      <form class="fp" @submit.prevent="enregistrer">
      <section class="fp__bloc">
        <div class="grille-2">
          <MChamp v-model="lForm.nom" libelle="Nom" requis :erreur="lErreur" :autofocus="!prestataire" autocomplete="off" />
          <MChamp v-model="lForm.categorie" libelle="Catégorie" liste="fp-categories" placeholder="Traiteur, photographe…" autocomplete="off" />
        </div>
        <datalist id="fp-categories"><option v-for="lC in categories" :key="lC" :value="lC" /></datalist>
      </section>

      <section class="fp__bloc">
        <p class="t-capitales">Où en est-on</p>
        <ol class="fp__chemin">
          <li v-for="lS in STATUTS_PRESTATAIRE.filter((pS) => pS.valeur !== 'ecarte')" :key="lS.valeur">
            <button type="button" class="fp__etape" :class="{ 'fp__etape--actif': lForm.statut === lS.valeur }" @click="choisirStatut(lS.valeur)">
              <StatutPrestataire :statut="lS.valeur" seul /><span>{{ lS.libelle }}</span>
            </button>
          </li>
        </ol>
        <button type="button" class="fp__ecarter" :class="{ 'fp__ecarter--actif': lForm.statut === 'ecarte' }" @click="choisirStatut(lForm.statut === 'ecarte' ? 'devis_recu' : 'ecarte')">
          <StatutPrestataire statut="ecarte" seul /> {{ lForm.statut === 'ecarte' ? 'Écarté (toucher pour le reprendre)' : 'Écarter ce prestataire' }}
        </button>
      </section>

      <section class="fp__bloc">
        <div class="grille-2">
          <MChamp v-model="lForm.montantDevis" type="montant" libelle="Devis" />
          <MChamp v-model="lForm.acompte" type="montant" libelle="Acompte versé" />
        </div>
        <div class="pile">
          <span class="t-capitales">Notre impression</span>
          <NoteEtoiles v-model="lForm.note" modifiable :taille="22" />
        </div>
      </section>

      <section class="fp__bloc">
        <p class="t-capitales">Coordonnées</p>
        <MChamp v-model="lForm.contact" libelle="Interlocuteur" compact autocomplete="off" />
        <div class="grille-2">
          <MChamp v-model="lForm.telephone" type="tel" libelle="Téléphone" compact />
          <MChamp v-model="lForm.email" type="email" libelle="E-mail" compact />
        </div>
        <MChamp v-model="lForm.site" libelle="Site" placeholder="www.…" compact autocomplete="off" />
        <MChamp v-model="lForm.notes" type="textarea" :lignes="3" libelle="Notes" placeholder="Ce qui est compris, les conditions, l’impression laissée…" compact />
      </section>
      <button type="submit" hidden />
      </form>

      <template v-if="prestataire">
        <div class="filet-orne"><i /></div>

        <!-- Au budget -->
        <section class="fp__bloc">
          <div class="ligne">
            <p class="t-capitales pousse">Au budget</p>
            <NuxtLink to="/mariage/budget" class="fp__petit-lien">Le budget</NuxtLink>
          </div>
          <ul v-if="lLignesLiees.length" class="fp__liste">
            <li v-for="lL in lLignesLiees" :key="lL.id">
              <NuxtLink :to="`/mariage/budget?ligne=${lL.id}`" class="pousse fp__lien-ligne">{{ lL.libelle }}</NuxtLink>
              <span class="fp__montant">{{ euros(lL.reel ?? lL.prevu) }}</span>
              <span class="fp__paye" :class="{ 'fp__paye--solde': !resteAPayer(lL) }">{{ resteAPayer(lL) ? `${euros(lL.paye)} payés` : 'réglé' }}</span>
            </li>
            <li v-if="lLignesLiees.length > 1" class="fp__total"><span class="pousse">Total</span><span class="fp__montant">{{ euros(lTotalLiees.prevu) }}</span><span class="fp__paye">reste {{ euros(lTotalLiees.reste) }}</span></li>
          </ul>
          <p v-else class="t-discret t-italique fp__vide">Rien au budget pour ce prestataire.</p>
          <form class="fp__ajout" @submit.prevent="ajouterLigne">
            <input v-model="lNouvelleLigne.libelle" class="fp__ajout-champ" :placeholder="prestataire.nom" aria-label="Libellé de la ligne de budget">
            <MChamp v-model="lNouvelleLigne.prevu" type="montant" compact :placeholder="prestataire.montantDevis ? String(prestataire.montantDevis / 100) : '0'" class="fp__ajout-montant" />
            <MBouton type="submit" variante="trait" taille="petit" icone="plus">Au budget</MBouton>
          </form>
        </section>

        <!-- Tâches -->
        <section class="fp__bloc">
          <div class="ligne">
            <p class="t-capitales pousse">À faire avec lui</p>
            <NuxtLink to="/mariage/taches" class="fp__petit-lien">Les tâches</NuxtLink>
          </div>
          <ul v-if="lTachesLiees.length" class="fp__liste fp__liste--taches">
            <li v-for="lT in lTachesLiees" :key="lT.id" :class="{ 'fp__tache--faite': lT.faite }">
              <CaseTache :model-value="lT.faite" :titre="lT.titre" @update:model-value="(pV) => majTache(lT.id, { faite: pV })" />
              <NuxtLink :to="`/mariage/taches?fiche=${lT.id}`" class="pousse fp__lien-tache">{{ lT.titre }}</NuxtLink>
              <span v-if="lT.echeance" class="fp__echeance" :class="{ 'fp__echeance--retard': !lT.faite && lT.echeance < aujourdhui() }">{{ dateBreve(lT.echeance) }}</span>
            </li>
          </ul>
          <form class="fp__ajout" @submit.prevent="ajouterTache">
            <input v-model="lNouvelleTache" class="fp__ajout-champ" placeholder="Rappeler pour la dégustation…" aria-label="Nouvelle tâche liée">
            <MBouton type="submit" variante="trait" taille="petit" icone="plus" :disabled="!lNouvelleTache.trim()">Tâche</MBouton>
          </form>
        </section>
      </template>
    </div>

    <template #pied>
      <MBouton v-if="prestataire" variante="danger" taille="petit" icone="poubelle" @click="retirer">Supprimer</MBouton>
      <span class="pousse" />
      <MBouton variante="trait" class="masque-mobile" @click="emit('fermer')">Fermer</MBouton>
      <MBouton :charge="lCharge" :disabled="!lModifie" @click="enregistrer">{{ prestataire ? 'Enregistrer' : 'Ajouter' }}</MBouton>
    </template>
  </MTiroir>
</template>

<style scoped>
.fp { display: flex; flex-direction: column; gap: 26px; }
.fp__bloc { display: flex; flex-direction: column; gap: 14px; }

.fp__contact { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: -6px; }
.fp__geste {
  display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px; max-width: 100%;
  border: 1px solid var(--lin-fonce); border-radius: var(--r); color: var(--brun); text-decoration: none; font-size: 14px;
  transition: border-color var(--transition), background var(--transition);
}
.fp__geste span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fp__geste:hover { border-color: var(--brun); background: var(--papier-clair); }

/* Le chemin : cinq étapes reliées par un filet */
.fp__chemin { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); position: relative; }
.fp__chemin::before { content: ''; position: absolute; left: 10%; right: 10%; top: 15px; height: 1px; background: var(--lin-fonce); }
.fp__etape {
  position: relative; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 2px 6px;
  background: none; border: 0; font: inherit; font-size: 12px; line-height: 1.2; color: var(--terre); text-align: center; border-radius: var(--r);
}
.fp__etape :deep(.sp__signe) { width: 15px; height: 15px; background: var(--papier); border-radius: 50%; box-shadow: 0 0 0 3px var(--papier); }
.fp__etape:hover { color: var(--encre); }
.fp__etape--actif { color: var(--encre); font-weight: 500; }
.fp__etape--actif::after { content: ''; position: absolute; left: 25%; right: 25%; bottom: 0; height: 1.5px; background: var(--brun); }
.fp__ecarter { align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; background: none; border: 0; padding: 4px 0; font: inherit; font-size: 13px; color: var(--terre); }
.fp__ecarter:hover, .fp__ecarter--actif { color: var(--brique); }

.fp__liste { list-style: none; margin: 0; padding: 0; }
.fp__liste li { display: flex; align-items: baseline; gap: 12px; padding: 8px 0; border-bottom: 1px dotted var(--lin); font-size: 14px; }
.fp__liste--taches li { align-items: center; padding: 6px 0; }
.fp__lien-ligne, .fp__lien-tache { color: var(--encre); text-decoration: none; }
.fp__lien-ligne:hover, .fp__lien-tache:hover { text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.fp__tache--faite .fp__lien-tache { color: var(--terre); text-decoration: line-through; text-decoration-color: var(--sable); }
.fp__montant { font-variant-numeric: tabular-nums; }
.fp__paye { min-width: 96px; text-align: right; font-size: 12.5px; color: var(--terre); }
.fp__paye--solde { color: var(--sauge-fonce); font-family: var(--f-titre); font-style: italic; font-size: 14px; }
.fp__total { border-bottom: 0 !important; border-top: 3px double var(--lin-fonce); color: var(--terre); }
.fp__echeance { font-size: 12.5px; color: var(--terre); }
.fp__echeance--retard { color: var(--brique); }
.fp__vide { margin: -4px 0 0; font-size: 15px; }
.fp__ajout { display: flex; align-items: flex-end; gap: 12px; }
.fp__ajout-champ { flex: 1; min-width: 0; border: 0; border-bottom: 1px solid var(--lin-fonce); background: transparent; font: inherit; font-size: 14px; padding: 6px 0; outline: 0; color: var(--encre); }
.fp__ajout-champ:focus { border-bottom-color: var(--brun); }
.fp__ajout-champ::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 16px; }
.fp__ajout-montant { width: 104px; flex-shrink: 0; }
.fp__petit-lien { font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }

@media (max-width: 480px) {
  .fp__etape { font-size: 11px; }
  .fp__ajout { flex-wrap: wrap; }
  .fp__ajout-champ { flex-basis: 100%; }
  .fp__ajout-montant { flex: 1; width: auto; }
}
</style>
