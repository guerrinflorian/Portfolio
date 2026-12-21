<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Aperçu en direct du studio : recto, verso, enveloppe (fermée / ouverte), page invité sur téléphone.
import { avecPrenom, composerFairePart, FP_INVITE_EXEMPLE, type FairePart, type MariagePourFairePart } from '~/composables/mariage/useFairePart'
import type { DonneesInvitation, QuestionMariage, ReponseFairePart } from '~/composables/mariage/useFairePartQuestions'

type VueApercu = 'recto' | 'verso' | 'enveloppe' | 'telephone'
const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart; questions: QuestionMariage[] }>()
const lVue = defineModel<VueApercu>('vue', { default: 'recto' })

const lC = computed(() => composerFairePart(props.fp, props.mariage))
const lEnveloppeOuverte = ref(false)
const lCle = ref(0)  // remonte l'aperçu téléphone (rejouer l'ouverture)

const lDonnees = computed<DonneesInvitation>(() => ({
  invite: FP_INVITE_EXEMPLE, mariage: props.mariage, fairePart: props.fp,
  questions: props.questions.filter((pQ) => pQ.active), reponse: null, modifiable: true,
}))
// L'aperçu n'envoie rien : il simule une réponse pour montrer le remerciement.
async function envoyerFactice(pR: { presence: boolean; reponses: Record<string, any>; message: string }): Promise<ReponseFairePart> {
  await new Promise((pOk) => setTimeout(pOk, 350))
  useToast().toast('Aperçu : rien n’a été envoyé')
  return { ...pR, envoyeeLe: new Date().toISOString() }
}
const mVues: { valeur: VueApercu; libelle: string }[] = [
  { valeur: 'recto', libelle: 'Recto' }, { valeur: 'verso', libelle: 'Verso' },
  { valeur: 'enveloppe', libelle: 'Enveloppe' }, { valeur: 'telephone', libelle: 'Téléphone' },
]
</script>

<template>
  <div class="fpa">
    <div class="fpa__barre">
      <MSegment v-model="lVue" :options="mVues" />
    </div>

    <div class="fpa__table" :class="`fpa__table--${lVue}`">
      <template v-if="lVue === 'recto' || lVue === 'verso'">
        <div class="fpa__carte" :key="lVue"><FairePartCarte :fp="fp" :mariage="mariage" :face="lVue" /></div>
        <p class="fpa__legende">Carte 127 × 178 mm (5 × 7 pouces)<template v-if="lVue === 'verso'"> · chaque invité reçoit son propre QR code</template></p>
      </template>

      <template v-else-if="lVue === 'enveloppe'">
        <div class="fpa__enveloppe">
          <FairePartEnveloppe
            :couleur="fp.enveloppe.couleur" :doublure="fp.enveloppe.doublure" :cire="fp.enveloppe.cachet"
            :lettres="lC.monogramme" :destinataire="avecPrenom(fp.textes.destinataire, FP_INVITE_EXEMPLE.prenom)"
            :ouverte="lEnveloppeOuverte" interactive @ouvrir="lEnveloppeOuverte = true"
          >
            <FairePartCarte :fp="fp" :mariage="mariage" />
          </FairePartEnveloppe>
        </div>
        <MBouton variante="discret" taille="petit" :icone="lEnveloppeOuverte ? 'enveloppeOuverte' : 'fairepart'" @click="lEnveloppeOuverte = !lEnveloppeOuverte">
          {{ lEnveloppeOuverte ? 'Refermer' : 'Ouvrir pour voir la doublure' }}
        </MBouton>
      </template>

      <template v-else>
        <div class="fpa__telephone">
          <p class="fpa__adresse"><MIcone nom="lien" :taille="12" />florian-guerrin.fr/m/…</p>
          <div class="fpa__ecran carnet">
            <FairePartInvitation :key="lCle" :donnees="lDonnees" apercu :envoyer="envoyerFactice" />
          </div>
        </div>
        <MBouton variante="discret" taille="petit" icone="rotation" @click="lCle++">Rejouer l’ouverture</MBouton>
      </template>
    </div>
  </div>
</template>

<style scoped>
.fpa { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.fpa__table {
  display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 30px 20px 22px;
  background: var(--papier-fonce); border: 1px solid var(--lin); border-radius: var(--r);
  min-height: 560px; justify-content: center;
}
.fpa__carte { width: min(100%, 430px); box-shadow: 0 1px 0 rgba(90, 63, 46, 0.08), 0 22px 36px -24px rgba(51, 37, 27, 0.55); animation: carnet-monte 260ms ease both; }
.fpa__legende { margin: 0; font-size: 12.5px; color: var(--terre); text-align: center; }
.fpa__enveloppe { width: min(100%, 470px); margin-top: 150px; margin-bottom: 10px; }
.fpa__telephone {
  width: 390px; max-width: 100%; display: flex; flex-direction: column;
  border: 1px solid var(--lin-fonce); border-radius: var(--r); background: var(--papier-clair); box-shadow: var(--ombre-levee); overflow: hidden;
}
.fpa__adresse { margin: 0; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 8px; font-size: 11.5px; color: var(--terre); border-bottom: 1px solid var(--lin); background: var(--papier-clair); }
.fpa__ecran { height: min(744px, calc(100vh - 260px)); min-height: 520px; overflow-y: auto; overscroll-behavior: contain; }
</style>
