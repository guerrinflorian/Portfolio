<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Aperçu de l'enveloppe dans le studio : côté adresse, dos (cachet), ouverte (doublure, calque),
// et « Jouer l'ouverture » qui rejoue la mise en scène choisie, effet compris.
import { avecPrenom, composerFairePart, FP_INVITE_EXEMPLE, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'
import { FP_CIRES_PLUS, melangerTeintes, teintesEnveloppe } from '~/composables/mariage/useFairePartPage'
import { infosEnveloppe } from '~/composables/mariage/useFairePartOuverture'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()
const lC = computed(() => composerFairePart(props.fp, props.mariage))
const lInfos = computed(() => infosEnveloppe(props.mariage, lC.value))
const lEnv = computed(() => props.fp.enveloppe)

type Pose = 'recto' | 'dos' | 'ouverte'
const lPose = ref<Pose>('dos')
const lSeq = useSequenceOuverture(() => lEnv.value)
const lJeu = ref(false)
const lEffet = ref(0)
watch(() => lSeq.etat.effet, (pV) => { if (pV) lEffet.value++ })

function poser(pP: Pose) {
  lJeu.value = false
  lPose.value = pP
  if (pP === 'ouverte') lSeq.montrerOuverte()
  else { lSeq.reinitialiser(); lSeq.etat.face = pP }
}
function jouer() {
  lJeu.value = true
  lSeq.reinitialiser()
  setTimeout(() => lSeq.ouvrir({ sansFondu: true }), 420)
}
watch(() => lSeq.terminee.value, (pT) => { if (pT && lJeu.value) lPose.value = 'ouverte' })
// Changer de timbre / d'animation montre la face concernée
watch(() => lEnv.value.timbre, (pT, pAvant) => { if (pT !== 'aucun' && pT !== pAvant) poser('recto') })
watch(() => [lEnv.value.doublure, lEnv.value.doublureEncre, lEnv.value.doublureFond, lEnv.value.doublureImage, lEnv.value.calque], () => { if (lPose.value !== 'ouverte') poser('ouverte') })
watch(() => [lEnv.value.cachet, lEnv.value.cachetEmpreinte, lEnv.value.cachetForme, lEnv.value.lien, lEnv.value.brin, lEnv.value.forme], () => { if (lPose.value === 'ouverte') poser('dos') })
onMounted(() => poser(lEnv.value.timbre !== 'aucun' ? 'recto' : 'dos'))
// Volet ouvert dans l'onglet Enveloppe → face montrée
const lPoseDemandee = useState<string | null>('fp-pose-enveloppe', () => null)
watch(lPoseDemandee, (pP) => { if (pP === 'recto' || pP === 'dos' || pP === 'ouverte') poser(pP) })

const lCouleursEffet = computed(() => {
  const lT = teintesEnveloppe(lEnv.value); const lCire = FP_CIRES_PLUS[lEnv.value.cachet]?.cire ?? '#8f3f30'
  return lEnv.value.effet === 'petales'
    ? [melangerTeintes(lCire, '#ffffff', 0.62), melangerTeintes(lCire, '#ffffff', 0.78), '#f6efe4', melangerTeintes(lT.doublureEncre, '#ffffff', 0.7)]
    : [melangerTeintes(lT.fond, '#ffffff', 0.15), '#f6efe4', melangerTeintes(lT.doublureEncre, '#ffffff', 0.35), melangerTeintes(lCire, '#ffffff', 0.45), '#e3d5bd']
})
const mPoses: { valeur: Pose; libelle: string }[] = [{ valeur: 'recto', libelle: 'Côté adresse' }, { valeur: 'dos', libelle: 'Dos' }, { valeur: 'ouverte', libelle: 'Ouverte' }]
</script>

<template>
  <div class="fpea">
    <div class="fpea__scene" :class="{ 'fpea__scene--haute': lSeq.etat.carte !== 'dedans' }">
      <div class="fpea__enveloppe">
        <FairePartEnveloppe
          :env="lEnv" :lettres="lC.monogramme" :destinataire="avecPrenom(fp.textes.destinataire, FP_INVITE_EXEMPLE.prenom)"
          :noms="lInfos.noms" :date-gravee="lInfos.dateGravee" :date-timbre="lInfos.dateTimbre" :annee="lInfos.annee" :ville="lInfos.ville"
          :face="lSeq.etat.face" :cachet="lSeq.etat.cachet" :lien-parti="lSeq.etat.lienParti" :ouverte="lSeq.etat.ouverte"
          :carte="lSeq.etat.carte" :calque-leve="lSeq.etat.calqueLeve" :nom-au-dos="!commenceParLeRecto(lEnv)"
        >
          <FairePartCarte :fp="fp" :mariage="mariage" />
        </FairePartEnveloppe>
      </div>
      <FairePartEffet v-if="lEffet && lEnv.effet !== 'aucun'" :key="lEffet" :sorte="lEnv.effet as 'petales' | 'confettis'" :couleurs="lCouleursEffet" :fixe="false" />
    </div>
    <div class="fpea__commandes">
      <div class="fpea__poses" role="radiogroup" aria-label="Vue de l’enveloppe">
        <button
          v-for="lP in mPoses" :key="lP.valeur" type="button" role="radio" class="fpea__pose" :aria-checked="!lJeu && lPose === lP.valeur"
          :class="{ 'fpea__pose--choisie': !lJeu && lPose === lP.valeur }" @click="poser(lP.valeur)"
        >{{ lP.libelle }}</button>
      </div>
      <MBouton variante="trait" taille="petit" icone="rotation" :disabled="lSeq.enCours.value" @click="jouer">Jouer l’ouverture</MBouton>
    </div>
  </div>
</template>

<style scoped>
.fpea { position: relative; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 18px; }
.fpea__scene { position: relative; width: 100%; display: flex; justify-content: center; padding: 60px 0 10px; transition: padding 400ms; overflow: hidden; }
.fpea__scene--haute { padding-top: 260px; }
.fpea__enveloppe { width: min(100%, 470px); }
.fpea__commandes { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 18px; }
.fpea__poses { display: flex; border: 1px solid var(--lin-fonce); border-radius: var(--r); background: var(--papier-clair); }
.fpea__pose { min-height: 34px; padding: 0 12px; border: 0; background: none; font-size: 11px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; color: var(--terre); }
.fpea__pose + .fpea__pose { border-left: 1px solid var(--lin); }
.fpea__pose--choisie { background: var(--encre); color: var(--papier-clair); }
</style>
