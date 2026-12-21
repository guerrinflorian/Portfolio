<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Décor » : ornements (bibliothèque de dessins au trait, jusqu'à six couches réglables :
// position, couleur, taille, densité), cadre, séparateur et monogramme.
import type { FairePart } from '~/composables/mariage/useFairePart'
import { FP_MOTIFS, vignetteMotif, motifFP } from '~/composables/mariage/useFairePartMotifs'
import { FP_CADRES, recetteModele, type CadreCarte, type PlacementOrnement } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ fp: FairePart }>()

// ── Bibliothèque ──
const lBiblio = ref(false)
const lFamille = ref<string>('Tous')
const lRecherche = ref('')
const mFamilles = ['Tous', 'Feuillages', 'Fleurs', 'Fruits', 'Symboles', 'Ornements']
const lMotifs = computed(() => {
  const lQ = normaliser(lRecherche.value)
  return FP_MOTIFS.filter((pM) => (lFamille.value === 'Tous' || pM.famille === lFamille.value) && (!lQ || normaliser(`${pM.nom} ${pM.famille}`).includes(lQ)))
})
function ajouter(pId: string) {
  const lM = motifFP(pId)!
  const lPris = new Set(props.fp.ornements.map((pO) => pO.placement))
  const lPlacement: PlacementOrnement = (['haut', 'coinsBas', 'cotes', 'bas', 'coins'] as PlacementOrnement[]).find((pP) => !lPris.has(pP)) ?? 'haut'
  props.fp.ornements.push({ id: `o${Date.now().toString(36)}`, motif: pId, placement: lM.sorte === 'objet' && lPlacement === 'cotes' ? 'bas' : lPlacement, couleur: 'accent', taille: 1, densite: 1 })
  lBiblio.value = false
}
const mPlacements: { valeur: PlacementOrnement; libelle: string }[] = [
  { valeur: 'haut', libelle: 'En haut' }, { valeur: 'bas', libelle: 'En bas' }, { valeur: 'coins', libelle: 'Deux coins opposés' },
  { valeur: 'coinsHaut', libelle: 'Coins du haut' }, { valeur: 'coinsBas', libelle: 'Coins du bas' }, { valeur: 'coins4', libelle: 'Quatre coins' },
  { valeur: 'cotes', libelle: 'De part et d’autre' }, { valeur: 'encadrement', libelle: 'Encadrement' },
]
const lCouleurs = computed(() => [
  { valeur: 'accent', libelle: 'Accent' }, { valeur: 'encre', libelle: 'Encre (fruits en accent)' },
  ...(props.fp.finition.dorure !== 'aucune' ? [{ valeur: 'dorure', libelle: 'Dorure' }] : []),
  { valeur: 'perso', libelle: 'Autre couleur…' },
])
function couleurCouche(pI: number, pV: string) {
  props.fp.ornements[pI].couleur = pV === 'perso' ? props.fp.couleurs.accent : pV
}
const estHexa = (pV: string) => pV.startsWith('#')
function deplacer(pI: number, pD: number) { const lO = props.fp.ornements; const lJ = pI + pD; if (lJ < 0 || lJ >= lO.length) return; [lO[pI], lO[lJ]] = [lO[lJ], lO[pI]] }
const lSquelettePropre = computed(() => recetteModele(props.fp.modele).squelette !== 'centre')

// ── Cadre, séparateur, monogramme ──
const mSeparateurs: { valeur: FairePart['separateur']; libelle: string }[] = [
  { valeur: 'aucun', libelle: 'Aucun' }, { valeur: 'fleuron', libelle: 'Fleuron' }, { valeur: 'filet', libelle: 'Filet' },
  { valeur: 'losange', libelle: 'Losange' }, { valeur: 'brin', libelle: 'Brin' }, { valeur: 'etoile', libelle: 'Étoile' },
]
const mMonos: { valeur: FairePart['monogramme']['style']; libelle: string }[] = [
  { valeur: 'aucun', libelle: 'Aucun' }, { valeur: 'couronne', libelle: 'Couronne' }, { valeur: 'cercle', libelle: 'Cercle' },
  { valeur: 'ecusson', libelle: 'Écusson' }, { valeur: 'cartouche', libelle: 'Cartouche' }, { valeur: 'entrelace', libelle: 'Entrelacé' },
  { valeur: 'sceau', libelle: 'Sceau' }, { valeur: 'date', libelle: 'Monogramme-date' },
]
const lBranches = FP_MOTIFS.filter((pM) => pM.sorte === 'branche').map((pM) => ({ valeur: pM.id, libelle: pM.nom }))
/** Petit schéma de chaque cadre (boîte 30 × 40). */
function schemaCadre(pC: CadreCarte): string {
  const r = (i: number) => `M${i} ${i}H${30 - i}V${40 - i}H${i}Z`
  return ({
    aucun: '', filet: r(3), double: `${r(2.5)}${r(4.5)}`, anglais: 'M4 4H26M4 5.5H26M4 36H26M4 34.5H26', coins: `${r(3.5)}M2 7V2H7M23 2H28V7M2 33V38H7M23 38H28V33`,
    artdeco: `${r(2)}M2 7H5V5H7V2M28 7H25V5H23V2M2 33H5V35H7V38M28 33H25V35H23V38`, arche: 'M4 37V15A11 11 0 0 1 26 15V37Z', feston: 'M3 3q2-2 4 0t4 0 4 0 4 0 4 0 4 0V37q-2 2-4 0t-4 0-4 0-4 0-4 0-4 0Z',
    pointilles: r(3), frange: 'M1 2l3 1 3-1 3 1 4-1 3 1 4-1 3 1 4-1 1 2-1 3 1 4-1 3 1 4-1 3 1 4-1 3 1 4-1 3-3 1-4-1-3 1-4-1-3 1-4-1-3 1-3-1 1-3-1-4 1-3-1-4 1-3-1-4 1-3-1-4Z',
    timbre: `M2 2H28V38H2Z${r(4.5)}`, ticket: 'M5 2H25A3 3 0 0 0 28 5V17A3 3 0 0 0 28 23V35A3 3 0 0 0 25 38H5A3 3 0 0 0 2 35V23A3 3 0 0 0 2 17V5A3 3 0 0 0 5 2Z',
  } as Record<string, string>)[pC] ?? ''
}
</script>

<template>
  <div class="fpde">
    <!-- Ornements -->
    <fieldset class="fpde-bloc">
      <legend class="t-capitales">Ornements</legend>
      <p v-if="lSquelettePropre" class="fpde-note">Ce modèle a sa propre composition : les ornements s’y posent par-dessus. Préférez les coins ou les côtés.</p>
      <ol v-if="fp.ornements.length" class="fpde-couches">
        <li v-for="(lO, lI) in fp.ornements" :key="lO.id" class="fpde-couche">
          <div class="fpde-couche__tete">
            <svg class="fpde-couche__vignette" :viewBox="vignetteMotif(lO.motif).vue" aria-hidden="true"><FairePartDessin :groupes="vignetteMotif(lO.motif).groupes" :trait="0.9" :peinture="lO.couleur.startsWith('#') ? lO.couleur : 'var(--sauge-fonce)'" /></svg>
            <span class="pousse fpde-couche__nom">{{ motifFP(lO.motif)?.nom }}</span>
            <MBoutonIcone icone="chevronH" titre="Passer dessous" :taille="30" :disabled="lI === 0" @click="deplacer(lI, -1)" />
            <MBoutonIcone icone="chevronB" titre="Passer dessus" :taille="30" :disabled="lI === fp.ornements.length - 1" @click="deplacer(lI, 1)" />
            <MBoutonIcone icone="poubelle" titre="Retirer cet ornement" :taille="30" danger @click="fp.ornements.splice(lI, 1)" />
          </div>
          <div class="fpde-couche__reglages">
            <MListe v-model="lO.placement" :options="mPlacements" compact libelle="Position" />
            <div class="fpde-couleur">
              <MListe :model-value="estHexa(lO.couleur) ? 'perso' : lO.couleur" :options="lCouleurs" compact libelle="Couleur" @update:model-value="couleurCouche(lI, $event)" />
              <input v-if="estHexa(lO.couleur)" type="color" :value="lO.couleur" class="fpde-pipette" aria-label="Couleur de l’ornement" @input="lO.couleur = ($event.target as HTMLInputElement).value">
            </div>
            <label class="fpde-curseur"><span>Taille</span><input v-model.number="lO.taille" type="range" min="0.5" max="1.6" step="0.05"></label>
            <label class="fpde-curseur"><span>Densité</span><input v-model.number="lO.densite" type="range" min="0.5" max="1.8" step="0.05"></label>
          </div>
        </li>
      </ol>
      <MBouton v-if="fp.ornements.length < 6" variante="trait" icone="plus" @click="lBiblio = !lBiblio">{{ lBiblio ? 'Fermer la bibliothèque' : 'Ajouter un ornement' }}</MBouton>

      <div v-if="lBiblio" class="fpde-biblio apparait">
        <div class="fpde-biblio__filtres">
          <div class="fpde-puces"><button v-for="lF in mFamilles" :key="lF" type="button" class="fpde-puce" :class="{ 'fpde-puce--active': lFamille === lF }" @click="lFamille = lF">{{ lF }}</button></div>
          <MChamp v-model="lRecherche" compact placeholder="Chercher : olivier, citron, colombe…"><template #avant><MIcone nom="recherche" :taille="15" /></template></MChamp>
        </div>
        <div class="fpde-grille">
          <button v-for="lM in lMotifs" :key="lM.id" type="button" class="fpde-motif" :title="lM.nom" @click="ajouter(lM.id)">
            <svg :viewBox="vignetteMotif(lM.id).vue" aria-hidden="true"><FairePartDessin :groupes="vignetteMotif(lM.id).groupes" :trait="0.75" peinture="var(--sauge-fonce)" /></svg>
            <span>{{ lM.nom }}</span>
          </button>
          <p v-if="!lMotifs.length" class="t-italique t-discret">Aucun dessin ne correspond.</p>
        </div>
      </div>
    </fieldset>

    <!-- Cadre -->
    <fieldset class="fpde-bloc">
      <legend class="t-capitales">Cadre</legend>
      <div class="fpde-cadres" role="radiogroup" aria-label="Cadre">
        <button v-for="lC in FP_CADRES" :key="lC.valeur" type="button" role="radio" class="fpde-cadre" :class="{ 'fpde-cadre--choisi': fp.cadre === lC.valeur }" :aria-checked="fp.cadre === lC.valeur" @click="fp.cadre = lC.valeur">
          <svg viewBox="0 0 30 40" aria-hidden="true"><rect x="0.5" y="0.5" width="29" height="39" fill="var(--papier-clair)" stroke="var(--lin)" /><path :d="schemaCadre(lC.valeur)" fill="none" stroke="var(--brun)" stroke-width="0.8" :stroke-dasharray="lC.valeur === 'pointilles' ? '0.1 1.6' : undefined" stroke-linecap="round" /></svg>
          <span>{{ lC.libelle }}</span>
        </button>
      </div>
    </fieldset>

    <!-- Séparateur -->
    <fieldset class="fpde-bloc">
      <legend class="t-capitales">Séparateur (avant la date)</legend>
      <MSegment v-model="fp.separateur" :options="mSeparateurs" />
    </fieldset>

    <!-- Monogramme -->
    <fieldset class="fpde-bloc">
      <legend class="t-capitales">Monogramme</legend>
      <div class="fpde-monos" role="radiogroup" aria-label="Monogramme">
        <button v-for="lM in mMonos" :key="lM.valeur" type="button" role="radio" class="fpde-mono" :class="{ 'fpde-mono--choisi': fp.monogramme.style === lM.valeur }" :aria-checked="fp.monogramme.style === lM.valeur" @click="fp.monogramme.style = lM.valeur">{{ lM.libelle }}</button>
      </div>
      <div class="grille-2 fpde-mono-reglages">
        <MChamp v-model="fp.textes.monogramme" libelle="Initiales" placeholder="F & L" compact />
        <MListe v-if="fp.monogramme.style === 'couronne' || fp.monogramme.style === 'ecusson'" v-model="fp.monogramme.motif" :options="lBranches" libelle="Feuillage" compact />
      </div>
    </fieldset>
  </div>
</template>

<style scoped>
.fpde { display: flex; flex-direction: column; gap: 28px; }
.fpde-bloc { border: 0; padding: 0; margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
.fpde-bloc legend { padding: 0; margin-bottom: 10px; }
.fpde-note { margin: 0; font-size: 12.5px; color: var(--terre); }
.fpde-couches { list-style: none; margin: 0; padding: 0; width: 100%; display: flex; flex-direction: column; gap: 10px; }
.fpde-couche { padding: 10px 12px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); display: flex; flex-direction: column; gap: 10px; }
.fpde-couche__tete { display: flex; align-items: center; gap: 4px; }
.fpde-couche__vignette { width: 54px; height: 32px; }
.fpde-couche__nom { font-family: var(--f-titre); font-size: 17px; font-weight: 500; }
.fpde-couche__reglages { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
.fpde-couleur { display: flex; align-items: flex-end; gap: 6px; }
.fpde-couleur > :first-child { flex: 1; }
.fpde-pipette { width: 30px; height: 30px; padding: 0; border: 1px solid var(--lin-fonce); border-radius: var(--r); background: none; }
.fpde-curseur { display: flex; flex-direction: column; gap: 2px; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--terre); font-weight: 500; }
.fpde-curseur input { accent-color: var(--brun); }
.fpde-biblio { width: 100%; padding: 12px; border: 1px dashed var(--lin-fonce); border-radius: var(--r); display: flex; flex-direction: column; gap: 12px; }
.fpde-biblio__filtres { display: flex; flex-direction: column; gap: 8px; }
.fpde-puces { display: flex; flex-wrap: wrap; gap: 4px 12px; }
.fpde-puce { background: none; border: 0; border-bottom: 1.5px solid transparent; padding: 3px 0; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--terre); font-weight: 500; }
.fpde-puce--active { color: var(--encre); border-bottom-color: var(--brun); }
.fpde-grille { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; max-height: 420px; overflow-y: auto; }
.fpde-motif { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 4px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); font-size: 11px; color: var(--terre); }
.fpde-motif:hover { border-color: var(--brun); color: var(--encre); }
.fpde-motif svg { width: 100%; height: 46px; }
.fpde-cadres { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; width: 100%; }
.fpde-cadre { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 4px 0; background: none; border: 0; font-size: 10.5px; line-height: 1.15; color: var(--terre); text-align: center; }
.fpde-cadre svg { width: 34px; height: 45px; overflow: visible; }
.fpde-cadre--choisi svg { outline: 1.5px solid var(--encre); outline-offset: 2px; }
.fpde-cadre--choisi { color: var(--encre); }
.fpde-monos { display: flex; flex-wrap: wrap; gap: 6px; }
.fpde-mono { padding: 7px 11px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); font-size: 13px; color: var(--encre); }
.fpde-mono--choisi { border-color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); }
.fpde-mono-reglages { width: 100%; }
@media (max-width: 720px) { .fpde-cadres { grid-template-columns: repeat(4, 1fr); } .fpde-grille { grid-template-columns: repeat(3, 1fr); } }
</style>
