<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Ambiances » : thèmes complets en un clic (mini-aperçus vivants), « Surprenez-moi »,
// et versions enregistrées (sauver la carte actuelle sous un nom, la recharger, la comparer).
import type { FairePart, MariagePourFairePart } from '~/composables/mariage/useFairePart'
import { FP_AMBIANCES, appliquerAmbiance, surprendre, type Ambiance } from '~/composables/mariage/useFairePartAmbiances'
import type { VarianteFairePart } from '~/composables/mariage/useFairePartHistorique'

const props = defineProps<{ fp: FairePart; mariage: MariagePourFairePart }>()
// Remplacement en place : l'objet réactif partagé avec le studio garde son identité (historique, enregistrement).
const remplacer = (pX: FairePart) => Object.assign(props.fp, pX)
const { confirmer } = useConfirmation()
const { liste: lVariantes, sauver, supprimer, lire } = useFairePartVariantes()

const lApercus = computed(() => FP_AMBIANCES.map((pA) => ({ a: pA, fp: appliquerAmbiance(props.fp, pA) })))
function choisir(pA: Ambiance) { remplacer(appliquerAmbiance(props.fp, pA)) }
function surprise() { remplacer(surprendre(props.fp)) }

// Versions
const lNom = ref('')
async function enregistrerVersion() { await sauver(lNom.value || `Version du ${new Date().toLocaleDateString('fr-FR')}`, props.fp); lNom.value = '' }
async function recharger(pV: VarianteFairePart) {
  if (await confirmer({ titre: `Recharger « ${pV.nom} » ?`, message: 'La carte actuelle sera remplacée (vous pourrez revenir en arrière avec Annuler).', valider: 'Recharger' })) remplacer(lire(pV))
}
async function retirer(pV: VarianteFairePart) {
  if (await confirmer({ titre: `Supprimer « ${pV.nom} » ?`, valider: 'Supprimer', danger: true })) supprimer(pV.id)
}
const lComparee = ref<VarianteFairePart | null>(null)
const lFaceComparee = ref<'recto' | 'verso'>('recto')
</script>

<template>
  <div class="fpam">
    <div class="fpam__tete">
      <p class="fpam__intro">Un thème complet : mise en page, papier, encres, polices, ornements, finitions et enveloppe. Vos textes et photos sont gardés.</p>
      <MBouton variante="sauge" icone="rotation" @click="surprise">Surprenez-moi</MBouton>
    </div>

    <div class="fpam__grille">
      <button v-for="lX in lApercus" :key="lX.a.id" type="button" class="fpam__amb" @click="choisir(lX.a)">
        <span class="fpam__vignette" aria-hidden="true"><FairePartCarte :fp="lX.fp" :mariage="mariage" /></span>
        <span class="fpam__nom">{{ lX.a.nom }}</span>
        <span class="fpam__desc">{{ lX.a.description }}</span>
      </button>
    </div>

    <section class="fpam__versions">
      <h3 class="fpam__titre">Vos versions</h3>
      <p class="fpam__aide">Gardez une version avant d’essayer autre chose ; comparez-les côte à côte.</p>
      <form class="fpam__sauver" @submit.prevent="enregistrerVersion">
        <MChamp v-model="lNom" compact placeholder="Nom de la version (ex. « Toscane dorée »)" class="pousse" />
        <MBouton type="submit" variante="trait" taille="petit" icone="plus">Enregistrer</MBouton>
      </form>
      <ul v-if="lVariantes.length" class="fpam__liste">
        <li v-for="lV in lVariantes" :key="lV.id" class="fpam__version">
          <span class="fpam__mini" aria-hidden="true"><FairePartCarte :fp="lire(lV)" :mariage="mariage" /></span>
          <span class="pousse fpam__vnom"><b>{{ lV.nom }}</b><span class="t-discret">{{ depuis(lV.creeLe) }}</span></span>
          <MBoutonIcone icone="oeil" titre="Comparer avec la carte actuelle" @click="lComparee = lV" />
          <MBoutonIcone icone="rotation" titre="Recharger cette version" @click="recharger(lV)" />
          <MBoutonIcone icone="poubelle" titre="Supprimer" danger @click="retirer(lV)" />
        </li>
      </ul>
    </section>

    <MFenetre :ouvert="!!lComparee" :titre="lComparee ? `Comparer avec « ${lComparee.nom} »` : ''" :largeur="860" @fermer="lComparee = null">
      <div v-if="lComparee" class="fpam__comparer">
        <MSegment v-model="lFaceComparee" :options="[{ valeur: 'recto', libelle: 'Recto' }, { valeur: 'verso', libelle: 'Verso' }]" />
        <div class="fpam__duo">
          <figure><FairePartCarte :fp="fp" :mariage="mariage" :face="lFaceComparee" /><figcaption>Carte actuelle</figcaption></figure>
          <figure><FairePartCarte :fp="lire(lComparee)" :mariage="mariage" :face="lFaceComparee" /><figcaption>{{ lComparee.nom }}</figcaption></figure>
        </div>
      </div>
      <template #pied>
        <MBouton variante="discret" @click="lComparee = null">Fermer</MBouton>
        <MBouton v-if="lComparee" variante="encre" icone="rotation" @click="recharger(lComparee); lComparee = null">Reprendre cette version</MBouton>
      </template>
    </MFenetre>
  </div>
</template>

<style scoped>
.fpam { display: flex; flex-direction: column; gap: 22px; }
.fpam__tete { display: flex; align-items: flex-start; gap: 14px; }
.fpam__intro { margin: 0; flex: 1; font-size: 13.5px; color: var(--terre); }
.fpam__grille { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px 12px; }
.fpam__amb { display: flex; flex-direction: column; gap: 3px; padding: 8px 8px 10px; text-align: left; background: none; border: 1px solid transparent; border-radius: var(--r); color: var(--encre); transition: background var(--transition), border-color var(--transition); }
.fpam__amb:hover { background: var(--papier-clair); border-color: var(--lin); }
.fpam__amb:active { border-color: var(--encre); }
.fpam__vignette { display: block; pointer-events: none; margin-bottom: 6px; box-shadow: 0 1px 0 rgba(90, 63, 46, 0.08), 0 10px 16px -12px rgba(51, 37, 27, 0.5); }
.fpam__nom { font-family: var(--f-titre); font-size: 18px; font-weight: 500; line-height: 1.1; }
.fpam__desc { font-size: 12px; color: var(--terre); line-height: 1.35; }
.fpam__versions { display: flex; flex-direction: column; gap: 10px; border-top: 1px dashed var(--lin); padding-top: 18px; }
.fpam__titre { margin: 0; font-family: var(--f-titre); font-weight: 500; font-size: 21px; }
.fpam__aide { margin: -6px 0 0; font-size: 12.5px; color: var(--terre); }
.fpam__sauver { display: flex; align-items: flex-end; gap: 8px; }
.fpam__liste { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.fpam__version { display: flex; align-items: center; gap: 6px; padding: 8px 0; border-bottom: 1px solid var(--lin); }
.fpam__mini { width: 38px; flex-shrink: 0; pointer-events: none; box-shadow: var(--ombre-feuillet); }
.fpam__vnom { display: flex; flex-direction: column; min-width: 0; }
.fpam__vnom b { font-weight: 500; font-size: 14.5px; }
.fpam__comparer { display: flex; flex-direction: column; gap: 16px; }
.fpam__duo { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.fpam__duo figure { margin: 0; }
.fpam__duo figure > :first-child { box-shadow: var(--ombre-levee); }
.fpam__duo figcaption { margin-top: 8px; text-align: center; font-family: var(--f-titre); font-style: italic; font-size: 16px; }
</style>
