<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// IV. Faire-part — le studio : éditeur à gauche, en trois chapitres (La carte · Contenu · En ligne),
// aperçu en direct à droite. Chaque modification est enregistrée d'elle-même, sans bouton,
// quelques instants après la dernière frappe (parametres.fairePart, voir docs/FAIRE-PART.md).
import { fairePartPourEnregistrement, fusionnerFairePart, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Faire-part · Carnet de mariage' })

const { parametres, charger, enregistrer } = useParametresMariage()
const { liste: lQuestions, charger: chargerQuestions } = useQuestionsMariage()
const lApi = useApiMariage()
const { erreur } = useToast()

type Onglet = 'ambiances' | 'modele' | 'couleurs' | 'typo' | 'decor' | 'finitions' | 'textes' | 'images' | 'elements' | 'verso' | 'enveloppe' | 'page' | 'questions'
type Vue = 'recto' | 'verso' | 'enveloppe' | 'telephone'
const lOnglet = ref<Onglet>('ambiances')
const lVue = ref<Vue>('recto')
const lApercuMobile = ref(false)

const lFp = ref<FairePart | null>(null)
const lErreurChargement = ref('')
// Annuler / rétablir (boutons + Ctrl+Z / Ctrl+Maj+Z) ; élément libre sélectionné dans l'aperçu.
const { annuler, retablir, peutAnnuler, peutRetablir } = useFairePartHistorique(lFp)
const lSelectionElement = useSelectionElement()

const lMariage = computed<MariagePourFairePart>(() => ({
  maries: parametres.value.maries, date: parametres.value.date, heure: parametres.value.heure,
  lieux: parametres.value.lieux ?? [], dateLimiteReponse: parametres.value.dateLimiteReponse,
}))

async function demarrer() {
  lErreurChargement.value = ''
  try {
    await charger()
    lFp.value = fusionnerFairePart(parametres.value.fairePart, lApi.base)
    chargerQuestions()
  } catch (pErr: any) { lErreurChargement.value = pErr?.message ?? 'Chargement impossible.' }
}
onMounted(demarrer)

// ── Enregistrement différé ──
type EtatEnr = 'propre' | 'modifie' | 'enregistrement' | 'enregistre' | 'erreur'
const lEtatEnr = ref<EtatEnr>('propre')
let mMinuterie: ReturnType<typeof setTimeout> | null = null
let mEnCours: Promise<void> | null = null
let mDernierEnvoye = ''

watch(lFp, (pFp, pAvant) => {
  if (!pFp || !pAvant) { if (pFp) mDernierEnvoye = JSON.stringify(fairePartPourEnregistrement(pFp)); return }
  lEtatEnr.value = 'modifie'
  if (mMinuterie) clearTimeout(mMinuterie)
  mMinuterie = setTimeout(sauver, 900)
}, { deep: true })

async function sauver() {
  if (mMinuterie) { clearTimeout(mMinuterie); mMinuterie = null }
  if (!lFp.value) return
  const lCorps = fairePartPourEnregistrement(lFp.value)
  const lTexte = JSON.stringify(lCorps)
  if (lTexte === mDernierEnvoye) { if (lEtatEnr.value !== 'erreur') lEtatEnr.value = 'enregistre'; return }
  if (mEnCours) await mEnCours
  lEtatEnr.value = 'enregistrement'
  mEnCours = (async () => {
    try {
      await enregistrer({ fairePart: lCorps })
      mDernierEnvoye = lTexte
      lEtatEnr.value = lEtatEnr.value === 'modifie' ? 'modifie' : 'enregistre'
    } catch (pErr) { lEtatEnr.value = 'erreur'; erreur(pErr) }
  })()
  await mEnCours
  mEnCours = null
}
// Ne rien perdre en quittant la page
onBeforeRouteLeave(async () => { if (lEtatEnr.value === 'modifie') await sauver() })
function avantDechargement(pE: BeforeUnloadEvent) {
  if (lEtatEnr.value === 'modifie' || lEtatEnr.value === 'enregistrement') { sauver(); pE.preventDefault() }
}
onMounted(() => window.addEventListener('beforeunload', avantDechargement))
onBeforeUnmount(() => { window.removeEventListener('beforeunload', avantDechargement); if (mMinuterie) clearTimeout(mMinuterie) })

const lLibelleEtat = computed(() => ({
  propre: '', modifie: 'Modifié…', enregistrement: 'Enregistrement…', enregistre: 'Enregistré', erreur: 'Non enregistré',
}[lEtatEnr.value]))

// L'aperçu suit l'onglet : l'enveloppe pour l'enveloppe, le téléphone pour les questions.
watch(lOnglet, (pO) => {
  if (pO === 'enveloppe') lVue.value = 'enveloppe'
  else if (pO === 'questions' || pO === 'page') lVue.value = 'telephone'
  else if (pO === 'verso') lVue.value = 'verso'
  else if (lVue.value === 'enveloppe' || lVue.value === 'telephone') lVue.value = 'recto'
  if (pO !== 'elements') lSelectionElement.value = null
})

// Trois chapitres, chacun ses onglets (l'onglet « Page invité » est ajouté par la partie enveloppe / page).
const mChapitres: { id: string; libelle: string; onglets: { valeur: Onglet; libelle: string }[] }[] = [
  { id: 'carte', libelle: 'La carte', onglets: [
    { valeur: 'ambiances', libelle: 'Ambiances' }, { valeur: 'modele', libelle: 'Modèle' }, { valeur: 'couleurs', libelle: 'Couleurs' },
    { valeur: 'typo', libelle: 'Polices' }, { valeur: 'decor', libelle: 'Décor' }, { valeur: 'finitions', libelle: 'Finitions' },
  ] },
  { id: 'contenu', libelle: 'Contenu', onglets: [
    { valeur: 'textes', libelle: 'Textes' }, { valeur: 'images', libelle: 'Photo & images' }, { valeur: 'elements', libelle: 'Éléments' }, { valeur: 'verso', libelle: 'Verso' },
  ] },
  { id: 'enligne', libelle: 'En ligne', onglets: [{ valeur: 'enveloppe', libelle: 'Enveloppe' }, { valeur: 'page', libelle: 'Page invité' }, { valeur: 'questions', libelle: 'Questions' }] },
]
const lChapitre = computed(() => mChapitres.find((pC) => pC.onglets.some((pO) => pO.valeur === lOnglet.value)) ?? mChapitres[0])
function ouvrirChapitre(pId: string) { const lC = mChapitres.find((pX) => pX.id === pId); if (lC && lC.id !== lChapitre.value.id) lOnglet.value = lC.onglets[0].valeur }
const lQuestionsActives = computed(() => lQuestions.value.filter((pQ) => pQ.active).sort((pA, pB) => pA.ordre - pB.ordre))
</script>

<template>
  <div class="fps">
    <MEntete chapitre="IV" titre="Faire-part" sous-titre="La carte imprimée, l’enveloppe en ligne et les questions posées à vos invités.">
      <span class="fps-etat" :class="`fps-etat--${lEtatEnr}`" aria-live="polite">
        <MIcone v-if="lEtatEnr === 'enregistre'" nom="coche" :taille="14" />
        <MIcone v-else-if="lEtatEnr === 'erreur'" nom="alerte" :taille="14" />
        {{ lLibelleEtat }}
        <button v-if="lEtatEnr === 'erreur'" type="button" class="fps-etat__reessayer" @click="sauver">Réessayer</button>
      </span>
      <MBouton variante="trait" icone="reponses" to="/mariage/reponses" class="masque-mobile">Réponses</MBouton>
      <MBouton variante="encre" icone="imprimer" @click="navigateTo('/mariage/imprimer?tous=1', { open: { target: '_blank' } })">Imprimer</MBouton>
    </MEntete>

    <div v-if="lErreurChargement" class="feuillet fps-erreur">
      <MVide titre="Le faire-part ne s’ouvre pas" :texte="lErreurChargement" dessin="enveloppe">
        <MBouton variante="trait" icone="rotation" @click="demarrer">Réessayer</MBouton>
      </MVide>
    </div>

    <div v-else-if="!lFp" class="fps-attente t-italique">Ouverture du studio…</div>

    <div v-else class="fps-atelier apparait">
      <section class="fps-editeur" aria-label="Réglages du faire-part">
        <div class="fps-onglets">
          <div class="fps-chapitres">
            <button v-for="lC in mChapitres" :key="lC.id" type="button" class="fps-chapitre" :class="{ 'fps-chapitre--actif': lC.id === lChapitre.id }" @click="ouvrirChapitre(lC.id)">{{ lC.libelle }}</button>
            <span class="pousse" />
            <MBoutonIcone icone="annuler" titre="Annuler (Ctrl+Z)" :taille="30" :disabled="!peutAnnuler" @click="annuler" />
            <MBoutonIcone icone="rotation" titre="Rétablir (Ctrl+Maj+Z)" :taille="30" :disabled="!peutRetablir" @click="retablir" />
          </div>
          <MSegment v-model="lOnglet" :options="lChapitre.onglets" />
        </div>
        <div class="fps-panneau">
          <FairePartOngletAmbiances v-if="lOnglet === 'ambiances'" :fp="lFp" :mariage="lMariage" />
          <FairePartOngletModele v-else-if="lOnglet === 'modele'" :fp="lFp" :mariage="lMariage" />
          <FairePartOngletCouleurs v-else-if="lOnglet === 'couleurs'" :fp="lFp" />
          <FairePartOngletTypo v-else-if="lOnglet === 'typo'" :fp="lFp" :mariage="lMariage" />
          <FairePartOngletDecor v-else-if="lOnglet === 'decor'" :fp="lFp" />
          <FairePartOngletFinitions v-else-if="lOnglet === 'finitions'" :fp="lFp" />
          <FairePartOngletElements v-else-if="lOnglet === 'elements'" :fp="lFp" :face="lVue === 'verso' ? 'verso' : 'recto'" />
          <FairePartOngletVerso v-else-if="lOnglet === 'verso'" :fp="lFp" />
          <FairePartOngletTextes v-else-if="lOnglet === 'textes'" :fp="lFp" :mariage="lMariage" />
          <FairePartOngletImages v-else-if="lOnglet === 'images'" :fp="lFp" />
          <FairePartOngletEnveloppe v-else-if="lOnglet === 'enveloppe'" :fp="lFp" />
          <FairePartOngletPage v-else-if="lOnglet === 'page'" :fp="lFp" :mariage="lMariage" />
          <FairePartQuestionsEditeur v-else />
        </div>
      </section>

      <section class="fps-apercu masque-mobile" aria-label="Aperçu">
        <FairePartApercu v-model:vue="lVue" :fp="lFp" :mariage="lMariage" :questions="lQuestionsActives" />
      </section>
    </div>

    <!-- Téléphone : l'aperçu s'ouvre en plein écran -->
    <button v-if="lFp" type="button" class="fps-bascule seulement-mobile" @click="lApercuMobile = true">
      <MIcone nom="oeil" :taille="18" />Aperçu
    </button>
    <Teleport to="body">
      <Transition name="fps-plein">
        <div v-if="lApercuMobile && lFp" class="carnet carnet-grain fps-plein" role="dialog" aria-label="Aperçu du faire-part">
          <div class="fps-plein__tete">
            <span class="t-capitales pousse">Aperçu</span>
            <MBoutonIcone icone="croix" titre="Fermer l’aperçu" @click="lApercuMobile = false" />
          </div>
          <FairePartApercu v-model:vue="lVue" :fp="lFp" :mariage="lMariage" :questions="lQuestionsActives" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.fps-etat { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; color: var(--terre); min-width: 110px; justify-content: flex-end; transition: opacity var(--transition); }
.fps-etat--propre { opacity: 0; }
.fps-etat--enregistre { color: var(--sauge-fonce); }
.fps-etat--erreur { color: var(--brique); }
.fps-etat__reessayer { background: none; border: 0; padding: 0 0 0 4px; font: inherit; color: var(--brique); text-decoration: underline; text-underline-offset: 3px; }
.fps-attente { min-height: 40vh; display: grid; place-items: center; color: var(--terre); font-size: 20px; }
.fps-erreur { margin-top: 24px; }

.fps-atelier { display: grid; grid-template-columns: minmax(340px, 430px) minmax(0, 1fr); gap: 36px; margin-top: 26px; align-items: start; }
.fps-editeur { min-width: 0; }
.fps-onglets { position: sticky; top: 0; z-index: 5; background: var(--papier); padding-top: 4px; }
.fps-chapitres { display: flex; align-items: center; gap: 4px; margin-bottom: 2px; }
.fps-chapitre { padding: 6px 12px 6px 0; background: none; border: 0; font-family: var(--f-titre); font-size: 19px; color: var(--sable); }
.fps-chapitre + .fps-chapitre { padding-left: 12px; border-left: 1px solid var(--lin); }
.fps-chapitre--actif { color: var(--encre); font-style: italic; }
.fps-panneau { padding: 24px 2px 40px; }
.fps-apercu { position: sticky; top: 16px; }
@media (max-width: 1100px) { .fps-atelier { grid-template-columns: minmax(300px, 380px) minmax(0, 1fr); gap: 24px; } }
@media (max-width: 720px) {
  .fps-atelier { grid-template-columns: 1fr; margin-top: 16px; }
  .fps-onglets { top: 57px; margin: 0 -16px; padding: 0 16px; }
}
.fps-bascule {
  position: fixed; right: 16px; bottom: calc(78px + env(safe-area-inset-bottom)); z-index: 55;
  align-items: center; gap: 8px; height: 44px; padding: 0 16px;
  background: var(--encre); color: var(--papier-clair); border: 0; border-radius: var(--r); box-shadow: var(--ombre-levee);
  font-size: 12px; font-weight: 500; letter-spacing: 0.13em; text-transform: uppercase;
}
.fps-bascule.seulement-mobile { display: none; }
@media (max-width: 720px) { .fps-bascule.seulement-mobile { display: inline-flex; } }
.fps-plein { position: fixed; inset: 0; z-index: 200; overflow-y: auto; padding: calc(8px + env(safe-area-inset-top)) 12px calc(24px + env(safe-area-inset-bottom)); }
.fps-plein__tete { display: flex; align-items: center; gap: 8px; padding: 4px 0 8px; }
.fps-plein :deep(.fpa__table) { padding: 20px 10px; min-height: 0; }
.fps-plein :deep(.fpa__telephone) { width: 100%; }
.fps-plein-enter-active, .fps-plein-leave-active { transition: opacity 200ms, transform 200ms; }
.fps-plein-enter-from, .fps-plein-leave-to { opacity: 0; transform: translateY(12px); }
</style>
