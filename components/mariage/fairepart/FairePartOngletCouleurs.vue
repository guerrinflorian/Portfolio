<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Couleurs » : palettes prêtes (papier, encre, accent) ou couleurs personnalisées
// (pipette native), avec un contrôle discret de lisibilité (contraste encre / papier).
import type { FairePart } from '~/composables/mariage/useFairePart'
import { FP_PALETTES, contraste, type Palette } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ fp: FairePart }>()
function choisir(pP: Palette) { props.fp.couleurs = { palette: pP.id, papier: pP.papier, encre: pP.encre, accent: pP.accent } }
function changer(pCle: 'papier' | 'encre' | 'accent', pV: string) { props.fp.couleurs = { ...props.fp.couleurs, [pCle]: pV, palette: null } }

const lLisibilite = computed(() => {
  const lT = contraste(props.fp.couleurs.encre, props.fp.couleurs.papier)
  const lA = contraste(props.fp.couleurs.accent, props.fp.couleurs.papier)
  const lTexte = lT >= 7 ? 'excellente' : lT >= 4.5 ? 'bonne' : lT >= 3 ? 'juste' : 'insuffisante'
  return { t: lT, a: lA, texte: lTexte, alerte: lT < 4.5, alerteAccent: lA < 1.8 }
})
const mChamps: { cle: 'papier' | 'encre' | 'accent'; libelle: string; aide: string }[] = [
  { cle: 'papier', libelle: 'Papier', aide: 'Fond de la carte' },
  { cle: 'encre', libelle: 'Encre', aide: 'Texte et filets' },
  { cle: 'accent', libelle: 'Accent', aide: 'Ornements, esperluette' },
]
</script>

<template>
  <div class="fpco">
    <fieldset class="fpco-bloc">
      <legend class="t-capitales">Palettes</legend>
      <div class="fpco-palettes" role="radiogroup" aria-label="Palettes">
        <button
          v-for="lP in FP_PALETTES" :key="lP.id" type="button" role="radio" class="fpco-palette"
          :class="{ 'fpco-palette--choisie': fp.couleurs.palette === lP.id }" :aria-checked="fp.couleurs.palette === lP.id" @click="choisir(lP)"
        >
          <span class="fpco-echantillon" :style="{ background: lP.papier, color: lP.encre }">
            <span class="fpco-echantillon__aa">Aa</span><i :style="{ background: lP.accent }" />
          </span>
          <span class="fpco-palette__nom">{{ lP.nom }}</span>
        </button>
      </div>
    </fieldset>

    <fieldset class="fpco-bloc">
      <legend class="t-capitales">Couleurs personnalisées <span v-if="!fp.couleurs.palette" class="fpco-perso">· en cours</span></legend>
      <div class="fpco-champs">
        <label v-for="lC in mChamps" :key="lC.cle" class="fpco-champ">
          <span class="fpco-pipette" :style="{ background: fp.couleurs[lC.cle] }">
            <input type="color" :value="fp.couleurs[lC.cle]" :aria-label="`${lC.libelle} : choisir une couleur`" @input="changer(lC.cle, ($event.target as HTMLInputElement).value)">
          </span>
          <span class="fpco-champ__texte"><b>{{ lC.libelle }}</b><span>{{ lC.aide }}</span></span>
          <input class="fpco-hexa" :value="fp.couleurs[lC.cle]" maxlength="7" spellcheck="false" :aria-label="`${lC.libelle} en hexadécimal`" @change="/^#[0-9a-fA-F]{6}$/.test(($event.target as HTMLInputElement).value) && changer(lC.cle, ($event.target as HTMLInputElement).value.toLowerCase())">
        </label>
      </div>
      <p class="fpco-lisibilite" :class="{ 'fpco-lisibilite--alerte': lLisibilite.alerte }">
        <MStatut :sorte="lLisibilite.alerte ? 'non' : 'oui'" :texte="`Lisibilité ${lLisibilite.texte}`" />
        <span class="t-discret">contraste {{ lLisibilite.t.toFixed(1) }} : 1<template v-if="lLisibilite.alerte"> — foncez l’encre ou éclaircissez le papier</template></span>
      </p>
      <p v-if="lLisibilite.alerteAccent" class="fpco-note">L’accent se distingue à peine du papier : les ornements seront presque invisibles.</p>
    </fieldset>
  </div>
</template>

<style scoped>
.fpco { display: flex; flex-direction: column; gap: 28px; }
.fpco-bloc { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpco-bloc legend { padding: 0; margin-bottom: 10px; }
.fpco-perso { text-transform: none; letter-spacing: 0; color: var(--sauge-fonce); font-weight: 400; }
.fpco-palettes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px 6px; }
.fpco-palette { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 6px 2px; background: none; border: 0; color: var(--terre); }
.fpco-echantillon { position: relative; width: 100%; max-width: 76px; aspect-ratio: 1.3; display: grid; place-items: center; border: 1px solid rgba(51, 37, 27, 0.18); border-radius: var(--r); box-shadow: 0 1px 0 rgba(51, 37, 27, 0.06); }
.fpco-echantillon__aa { font-family: var(--f-titre); font-style: italic; font-size: 22px; line-height: 1; }
.fpco-echantillon i { position: absolute; right: 7px; bottom: 7px; width: 9px; height: 9px; border-radius: 50%; }
.fpco-palette--choisie .fpco-echantillon { outline: 1.5px solid var(--encre); outline-offset: 3px; }
.fpco-palette--choisie { color: var(--encre); }
.fpco-palette__nom { font-size: 11.5px; line-height: 1.2; text-align: center; }
.fpco-champs { display: flex; flex-direction: column; }
.fpco-champ { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px dashed var(--lin); }
.fpco-pipette { position: relative; width: 38px; height: 38px; flex-shrink: 0; border: 1px solid rgba(51, 37, 27, 0.25); border-radius: var(--r); overflow: hidden; }
.fpco-pipette input { position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px); opacity: 0; cursor: pointer; }
.fpco-champ__texte { flex: 1; display: flex; flex-direction: column; font-size: 12.5px; color: var(--terre); }
.fpco-champ__texte b { font-weight: 500; font-size: 14.5px; color: var(--encre); }
.fpco-hexa { width: 86px; border: 0; border-bottom: 1px solid var(--lin-fonce); background: transparent; font-family: var(--f-texte); font-size: 13.5px; letter-spacing: 0.04em; padding: 4px 0; color: var(--encre); }
.fpco-hexa:focus { outline: none; border-color: var(--brun); }
.fpco-lisibilite { margin: 12px 0 0; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 13.5px; }
.fpco-note { margin: 6px 0 0; font-size: 12.5px; color: var(--ocre); }
</style>
