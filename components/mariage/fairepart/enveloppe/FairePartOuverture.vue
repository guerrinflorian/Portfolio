<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Scène d'arrivée de la page invité : l'enveloppe posée, une consigne, puis l'ouverture choisie dans le studio.
// Toute l'enveloppe est la cible du toucher (cachet compris) ; clavier : Entrée ou Espace.
import { composerFairePart, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'
import { infosEnveloppe } from '~/composables/mariage/useFairePartOuverture'

const props = withDefaults(defineProps<{
  fp: FairePart
  mariage: MariagePourFairePart
  destinataire: string
  apercu?: boolean
}>(), { apercu: false })
const emit = defineEmits<{ ouverte: []; effet: [] }>()

const lC = computed(() => composerFairePart(props.fp, props.mariage))
const lEnv = computed(() => props.fp.enveloppe)
const lSeq = useSequenceOuverture(() => lEnv.value, () => emit('ouverte'))
watch(() => lSeq.etat.effet, (pV) => { if (pV) emit('effet') })
// L'aperçu suit les réglages : un changement d'animation ou de timbre remet l'enveloppe à son point de départ.
watch(() => [lEnv.value.animation, lEnv.value.timbre], () => { if (!lSeq.enCours.value) lSeq.reinitialiser() })

const lInfos = computed(() => infosEnveloppe(props.mariage, lC.value))
function ouvrir() { lSeq.ouvrir() }
function touche(pE: KeyboardEvent) { if (pE.key === 'Enter' || pE.key === ' ') { pE.preventDefault(); ouvrir() } }
defineExpose({ reinitialiser: lSeq.reinitialiser })
</script>

<template>
  <section class="fpo" :class="{ 'fpo--fondu': lSeq.etat.fondu, 'fpo--apercu': apercu, 'fpo--recto': lSeq.etat.face === 'recto' }">
    <p class="fpo__haut t-capitales">{{ lInfos.noms }}</p>
    <div
      class="fpo__enveloppe" role="button" tabindex="0" :aria-label="`Ouvrir l’enveloppe — ${destinataire}`"
      :aria-disabled="lSeq.enCours.value || undefined" @click="ouvrir" @keydown="touche"
    >
      <FairePartEnveloppe
        :env="lEnv" :lettres="lC.monogramme" :destinataire="destinataire" :noms="lInfos.noms"
        :date-gravee="lInfos.dateGravee" :date-timbre="lInfos.dateTimbre" :annee="lInfos.annee" :ville="lInfos.ville"
        :face="lSeq.etat.face" :cachet="lSeq.etat.cachet" :lien-parti="lSeq.etat.lienParti" :ouverte="lSeq.etat.ouverte"
        :carte="lSeq.etat.carte" :calque-leve="lSeq.etat.calqueLeve" :nom-au-dos="!commenceParLeRecto(lEnv)"
      >
        <FairePartCarte :fp="fp" :mariage="mariage" />
      </FairePartEnveloppe>
    </div>
    <p class="fpo__consigne" :class="{ 'fpo__consigne--cachee': lSeq.enCours.value || lSeq.terminee.value }" aria-live="polite">
      <span class="fpo__tactile">Touchez l’enveloppe pour l’ouvrir</span><span class="fpo__souris">Cliquez sur l’enveloppe pour l’ouvrir</span>
    </p>
  </section>
</template>

<style scoped>
.fpo {
  min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px;
  padding: 40px 20px calc(40px + env(safe-area-inset-bottom)); transition: opacity 340ms ease, transform 340ms ease; container-type: inline-size;
}
.fpo--apercu { min-height: 744px; }
.fpo--fondu { opacity: 0; transform: translateY(-10px); }
.fpo__haut { margin: 0; letter-spacing: 0.3em; text-align: center; }
.fpo__enveloppe { width: min(88%, 540px); margin-top: 8cqw; cursor: pointer; -webkit-tap-highlight-color: transparent; outline: none; border-radius: var(--r); }
.fpo__enveloppe:focus-visible { outline: 1.5px solid var(--brun); outline-offset: 10px; }
.fpo__enveloppe[aria-disabled] { cursor: default; }
@container (min-width: 700px) { .fpo__enveloppe { margin-top: 140px; } }
.fpo__consigne { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 19px; color: var(--terre); text-align: center; transition: opacity 200ms; animation: fpo-respire 3.2s ease-in-out 1.2s infinite; }
.fpo__consigne--cachee { opacity: 0; animation: none; }
@keyframes fpo-respire { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
.fpo__souris { display: none; }
@media (hover: hover) and (pointer: fine) { .fpo:not(.fpo--apercu) .fpo__tactile { display: none; } .fpo:not(.fpo--apercu) .fpo__souris { display: inline; } }
</style>
