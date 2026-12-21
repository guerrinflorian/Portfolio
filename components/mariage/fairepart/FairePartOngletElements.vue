<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Éléments » : petits éléments à poser librement sur la carte (badge, ruban, washi tape,
// timbre, oblitération, cœur, étiquette, texte, dessins de la bibliothèque). On les place, déplace,
// redimensionne et fait pivoter directement dans l'aperçu ; les réglages fins sont ici.
import type { ElementCarte, FairePart, SorteElement } from '~/composables/mariage/useFairePart'
import { FP_MOTIFS, vignetteMotif } from '~/composables/mariage/useFairePartMotifs'

const props = defineProps<{ fp: FairePart; face?: 'recto' | 'verso' }>()
const lSelection = useSelectionElement()

const mBiblio: { sorte: SorteElement; nom: string; texte?: string; l: number; motif?: string; police?: ElementCarte['police'] }[] = [
  { sorte: 'savethedate', nom: 'Save the date', l: 24 },
  { sorte: 'ruban', nom: 'Ruban', texte: 'Nous nous marions', l: 56, police: 'script' },
  { sorte: 'washi', nom: 'Washi tape', l: 28 },
  { sorte: 'timbre', nom: 'Timbre', l: 18, motif: 'colombe' },
  { sorte: 'obliteration', nom: 'Oblitération', l: 34 },
  { sorte: 'coeur', nom: 'Cœur', l: 10 },
  { sorte: 'etiquette', nom: 'Étiquette', texte: 'Le grand jour', l: 34, police: 'script' },
  { sorte: 'texte', nom: 'Texte libre', texte: 'Enfin !', l: 30, police: 'script' },
]
const lMotifsLibres = FP_MOTIFS.filter((pM) => pM.sorte === 'objet')
const lFace = computed(() => props.face ?? 'recto')

function ajouter(pB: (typeof mBiblio)[number] | { sorte: 'motif'; motif: string; l: number }) {
  const lE: ElementCarte = {
    id: `e${Date.now().toString(36)}`, sorte: pB.sorte, face: lFace.value,
    x: 50 + (Math.random() - 0.5) * 20, y: 30 + Math.random() * 20, l: pB.l, r: pB.sorte === 'washi' ? -8 : pB.sorte === 'savethedate' || pB.sorte === 'timbre' ? 6 : 0,
    texte: 'texte' in pB ? (pB.texte ?? '') : '', motif: 'motif' in pB ? (pB.motif ?? 'coeur') : 'coeur',
    couleur: 'accent', police: 'police' in pB ? (pB.police ?? 'script') : 'script',
  }
  props.fp.elements.push(lE)
  lSelection.value = lE.id
}
const lListe = computed(() => props.fp.elements)
const lChoisi = computed(() => props.fp.elements.find((pE) => pE.id === lSelection.value) ?? null)
function retirer(pId: string) { const lI = props.fp.elements.findIndex((pE) => pE.id === pId); if (lI >= 0) props.fp.elements.splice(lI, 1); if (lSelection.value === pId) lSelection.value = null }
function dupliquer(pE: ElementCarte) { const lC = { ...pE, id: `e${Date.now().toString(36)}`, x: pE.x + 4, y: pE.y + 4 }; props.fp.elements.push(lC); lSelection.value = lC.id }
function premierPlan(pE: ElementCarte, pD: 1 | -1) {
  const lI = props.fp.elements.indexOf(pE); const lJ = lI + pD
  if (lJ < 0 || lJ >= props.fp.elements.length) return
  const lL = props.fp.elements; [lL[lI], lL[lJ]] = [lL[lJ], lL[lI]]
}
const mNoms: Record<string, string> = { savethedate: 'Save the date', ruban: 'Ruban', washi: 'Washi tape', timbre: 'Timbre', obliteration: 'Oblitération', coeur: 'Cœur', etiquette: 'Étiquette', texte: 'Texte', motif: 'Dessin' }
const avecTexte = (pE: ElementCarte) => ['savethedate', 'ruban', 'etiquette', 'texte', 'timbre', 'obliteration'].includes(pE.sorte)
const avecPolice = (pE: ElementCarte) => ['ruban', 'etiquette', 'texte'].includes(pE.sorte)
const avecMotif = (pE: ElementCarte) => pE.sorte === 'motif' || pE.sorte === 'timbre'
const lCouleurs = computed(() => [{ valeur: 'accent', libelle: 'Accent' }, { valeur: 'encre', libelle: 'Encre' }, ...(props.fp.finition.dorure !== 'aucune' ? [{ valeur: 'dorure', libelle: 'Dorure' }] : []), { valeur: 'perso', libelle: 'Autre…' }])
</script>

<template>
  <div class="fpel-o">
    <p class="fpel-o__intro">Touchez un élément pour le poser sur la carte ({{ lFace }}), puis faites-le glisser dans l’aperçu. Poignée carrée : taille ; poignée ronde : rotation.</p>

    <div class="fpel-o__biblio">
      <button v-for="lB in mBiblio" :key="lB.sorte" type="button" class="fpel-o__ajout" @click="ajouter(lB)">
        <span class="fpel-o__icone" :class="`fpel-o__icone--${lB.sorte}`" aria-hidden="true" />{{ lB.nom }}
      </button>
    </div>
    <details class="fpel-o__dessins">
      <summary>Un dessin de la bibliothèque…</summary>
      <div class="fpel-o__grille">
        <button v-for="lM in lMotifsLibres" :key="lM.id" type="button" class="fpel-o__motif" :title="lM.nom" @click="ajouter({ sorte: 'motif', motif: lM.id, l: 20 })">
          <svg :viewBox="vignetteMotif(lM.id).vue" aria-hidden="true"><FairePartDessin :groupes="vignetteMotif(lM.id).groupes" :trait="0.75" peinture="var(--sauge-fonce)" /></svg>
          <span>{{ lM.nom }}</span>
        </button>
      </div>
    </details>

    <ul v-if="lListe.length" class="fpel-o__liste">
      <li v-for="lE in lListe" :key="lE.id" class="fpel-o__ligne" :class="{ 'fpel-o__ligne--choisie': lSelection === lE.id }">
        <button type="button" class="fpel-o__nom pousse" @click="lSelection = lSelection === lE.id ? null : lE.id">
          <b>{{ mNoms[lE.sorte] }}</b><span class="t-discret">{{ lE.face }}<template v-if="lE.texte"> · « {{ lE.texte.slice(0, 24) }} »</template></span>
        </button>
        <MBoutonIcone icone="copier" titre="Dupliquer" :taille="30" @click="dupliquer(lE)" />
        <MBoutonIcone icone="poubelle" titre="Retirer" :taille="30" danger @click="retirer(lE.id)" />
      </li>
    </ul>

    <section v-if="lChoisi" class="fpel-o__reglages apparait">
      <p class="t-capitales">{{ mNoms[lChoisi.sorte] }} sélectionné</p>
      <MChamp v-if="avecTexte(lChoisi)" v-model="lChoisi.texte" :type="lChoisi.sorte === 'texte' ? 'textarea' : 'text'" :lignes="2" libelle="Texte" compact :placeholder="lChoisi.sorte === 'savethedate' ? 'Save the date' : ''" />
      <div class="grille-2">
        <div class="fpel-o__couleur">
          <MListe :model-value="lChoisi.couleur.startsWith('#') ? 'perso' : lChoisi.couleur" :options="lCouleurs" libelle="Couleur" compact @update:model-value="lChoisi.couleur = $event === 'perso' ? fp.couleurs.accent : $event" />
          <input v-if="lChoisi.couleur.startsWith('#')" type="color" :value="lChoisi.couleur" aria-label="Couleur de l’élément" @input="lChoisi.couleur = ($event.target as HTMLInputElement).value">
        </div>
        <MListe v-if="avecPolice(lChoisi)" v-model="lChoisi.police" :options="[{ valeur: 'script', libelle: 'Écriture' }, { valeur: 'texte', libelle: 'Italique' }, { valeur: 'capitales', libelle: 'Capitales' }]" libelle="Police" compact />
        <MListe v-if="avecMotif(lChoisi)" v-model="lChoisi.motif" :options="lMotifsLibres.map((pM) => ({ valeur: pM.id, libelle: pM.nom }))" libelle="Dessin" compact />
        <MListe v-model="lChoisi.face" :options="[{ valeur: 'recto', libelle: 'Recto' }, { valeur: 'verso', libelle: 'Verso' }]" libelle="Face" compact />
      </div>
      <label class="fpel-o__curseur"><span>Taille</span><input v-model.number="lChoisi.l" type="range" min="4" max="90" step="0.5"><b>{{ Math.round(lChoisi.l) }} %</b></label>
      <label class="fpel-o__curseur"><span>Rotation</span><input v-model.number="lChoisi.r" type="range" min="-180" max="180" step="1"><b>{{ lChoisi.r }}°</b></label>
      <div class="ligne">
        <MBouton variante="discret" taille="petit" icone="chevronH" @click="premierPlan(lChoisi, 1)">Devant</MBouton>
        <MBouton variante="discret" taille="petit" icone="chevronB" @click="premierPlan(lChoisi, -1)">Derrière</MBouton>
        <span class="pousse" />
        <MBouton variante="discret" taille="petit" @click="lSelection = null">Terminé</MBouton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.fpel-o { display: flex; flex-direction: column; gap: 16px; }
.fpel-o__intro { margin: 0; font-size: 13px; color: var(--terre); }
.fpel-o__biblio { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.fpel-o__ajout { display: flex; align-items: center; gap: 10px; padding: 9px 10px; text-align: left; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); font-size: 13.5px; color: var(--encre); }
.fpel-o__ajout:hover { border-color: var(--brun); }
.fpel-o__icone { width: 22px; height: 22px; flex-shrink: 0; border: 1.2px solid var(--sauge-fonce); }
.fpel-o__icone--savethedate, .fpel-o__icone--obliteration { border-radius: 50%; }
.fpel-o__icone--ruban { height: 10px; border-width: 1.2px 0; }
.fpel-o__icone--washi { height: 9px; background: color-mix(in srgb, var(--sauge) 45%, transparent); border: 0; transform: rotate(-8deg); }
.fpel-o__icone--timbre { border-style: dotted; border-width: 2px; }
.fpel-o__icone--coeur { border: 0; background: no-repeat center / contain url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 20C5 15 3 11 4.5 8 6 5 10 5.5 12 9c2-3.5 6-4 7.5-1 1.5 3-.5 7-7.5 12Z' fill='none' stroke='%235d6d53' stroke-width='1.3'/%3E%3C/svg%3E"); }
.fpel-o__icone--etiquette { clip-path: polygon(25% 0, 100% 0, 100% 100%, 25% 100%, 0 50%); background: var(--sauge-pale); border: 0; }
.fpel-o__icone--texte { border: 0; font-family: var(--f-titre); font-style: italic; }
.fpel-o__icone--texte::before { content: 'Aa'; font-size: 17px; color: var(--sauge-fonce); }
.fpel-o__dessins summary { cursor: pointer; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--brun); }
.fpel-o__grille { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 10px; }
.fpel-o__motif { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 4px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); font-size: 11px; color: var(--terre); }
.fpel-o__motif svg { width: 100%; height: 42px; }
.fpel-o__liste { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--lin); }
.fpel-o__ligne { display: flex; align-items: center; gap: 4px; padding: 4px 0; border-bottom: 1px solid var(--lin); }
.fpel-o__ligne--choisie { background: var(--sauge-pale); }
.fpel-o__nom { display: flex; flex-direction: column; text-align: left; padding: 6px 4px; background: none; border: 0; color: var(--encre); min-width: 0; }
.fpel-o__nom b { font-weight: 500; font-size: 14px; }
.fpel-o__reglages { display: flex; flex-direction: column; gap: 14px; padding: 14px; background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); }
.fpel-o__reglages > .t-capitales { margin: 0; }
.fpel-o__couleur { display: flex; align-items: flex-end; gap: 6px; }
.fpel-o__couleur > :first-child { flex: 1; }
.fpel-o__couleur input { width: 30px; height: 30px; padding: 0; border: 1px solid var(--lin-fonce); border-radius: var(--r); }
.fpel-o__curseur { display: grid; grid-template-columns: 70px 1fr 44px; align-items: center; gap: 10px; font-size: 13px; }
.fpel-o__curseur input { accent-color: var(--brun); }
.fpel-o__curseur b { font-weight: 400; font-size: 12.5px; color: var(--terre); text-align: right; }
</style>
