<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio, onglet « Finitions » : dorure à chaud (or, or rose, argent, cuivre) et ce qu'elle couvre,
// relief (letterpress, gaufrage), texture du papier, et options d'impression.
import type { FairePart } from '~/composables/mariage/useFairePart'
import { FP_DORURES, FP_TEXTURES, papierSombre } from '~/composables/mariage/useFairePartStyle'

const props = defineProps<{ fp: FairePart }>()
const lDorures = computed(() => [{ valeur: 'aucune', libelle: 'Aucune', fond: 'var(--papier-clair)' }, ...Object.entries(FP_DORURES).map(([lV, lD]) => ({
  valeur: lV, libelle: lD.libelle, fond: `linear-gradient(120deg, ${lD.fonce}, ${lD.moyen} 35%, ${lD.clair} 50%, ${lD.moyen} 65%, ${lD.fonce})`,
}))])
const mReliefs: { valeur: FairePart['finition']['relief']; libelle: string; aide: string }[] = [
  { valeur: 'aucun', libelle: 'Impression à plat', aide: 'Encre posée sur le papier.' },
  { valeur: 'letterpress', libelle: 'Letterpress', aide: 'Le texte est foulé dans le papier, en creux.' },
  { valeur: 'gaufrage', libelle: 'Gaufrage', aide: 'Ornements et cadre en relief, sans encre.' },
]
const lSombre = computed(() => papierSombre(props.fp.couleurs.papier))
const mTextures: Record<string, string> = {
  lisse: 'var(--papier-clair)',
  grain: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .16 0 0 0 .2 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\"), var(--papier-clair)",
  verge: 'repeating-linear-gradient(0deg, transparent 0 2px, rgba(80,60,40,.12) 2px 2.6px), repeating-linear-gradient(90deg, transparent 0 18px, rgba(80,60,40,.16) 18px 19px), var(--papier-clair)',
  coton: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.3' numOctaves='4'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\"), var(--papier-clair)",
  aquarelle: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.09' numOctaves='5'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .4 -.1'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\"), var(--papier-clair)",
}
</script>

<template>
  <div class="fpfi">
    <fieldset class="fpfi-bloc">
      <legend class="t-capitales">Dorure à chaud</legend>
      <div class="fpfi-pastilles" role="radiogroup" aria-label="Dorure">
        <button v-for="lD in lDorures" :key="lD.valeur" type="button" role="radio" class="fpfi-pastille" :class="{ 'fpfi-pastille--choisie': fp.finition.dorure === lD.valeur }" :aria-checked="fp.finition.dorure === lD.valeur" @click="fp.finition.dorure = lD.valeur as any">
          <span class="fpfi-metal" :style="{ background: lD.fond }"><MIcone v-if="lD.valeur === 'aucune'" nom="croix" :taille="16" /></span>
          <span>{{ lD.libelle }}</span>
        </button>
      </div>
      <MSegment
        v-if="fp.finition.dorure !== 'aucune'" v-model="fp.finition.dorureSur"
        :options="[{ valeur: 'noms', libelle: 'Prénoms' }, { valeur: 'ornements', libelle: 'Ornements' }, { valeur: 'noms-ornements', libelle: 'Prénoms et ornements' }, { valeur: 'tout', libelle: 'Tout le décor' }]"
      />
    </fieldset>

    <fieldset class="fpfi-bloc">
      <legend class="t-capitales">Relief</legend>
      <div class="fpfi-reliefs" role="radiogroup" aria-label="Relief">
        <button v-for="lR in mReliefs" :key="lR.valeur" type="button" role="radio" class="fpfi-relief" :class="{ 'fpfi-relief--choisi': fp.finition.relief === lR.valeur }" :aria-checked="fp.finition.relief === lR.valeur" @click="fp.finition.relief = lR.valeur">
          <span class="fpfi-relief__ex" :class="`fpfi-relief__ex--${lR.valeur}`">Aa</span>
          <span class="fpfi-relief__texte"><b>{{ lR.libelle }}</b><span>{{ lR.aide }}</span></span>
        </button>
      </div>
      <p v-if="lSombre && fp.finition.relief !== 'aucun'" class="fpfi-note">Sur papier sombre, le relief reste très discret.</p>
    </fieldset>

    <fieldset class="fpfi-bloc">
      <legend class="t-capitales">Texture du papier</legend>
      <div class="fpfi-pastilles" role="radiogroup" aria-label="Texture">
        <button v-for="lT in FP_TEXTURES" :key="lT.valeur" type="button" role="radio" class="fpfi-pastille" :class="{ 'fpfi-pastille--choisie': fp.finition.texture === lT.valeur }" :aria-checked="fp.finition.texture === lT.valeur" @click="fp.finition.texture = lT.valeur">
          <span class="fpfi-metal fpfi-texture" :style="{ background: mTextures[lT.valeur] }" />
          <span>{{ lT.libelle }}</span>
        </button>
      </div>
    </fieldset>

    <fieldset class="fpfi-bloc">
      <legend class="t-capitales">À l’impression</legend>
      <MInterrupteur v-model="fp.finition.dorureAplat" libelle="Dorure imprimée en aplat doré (imprimante de bureau)" />
      <MInterrupteur v-model="fp.finition.imprimerTexture" libelle="Imprimer aussi la texture du papier" />
      <p class="fpfi-note">Les reflets et le relief sont des effets d’écran. Pour une vraie dorure à chaud ou un letterpress, confiez le PDF à un imprimeur : le reste de la carte est prêt.</p>
    </fieldset>
  </div>
</template>

<style scoped>
.fpfi { display: flex; flex-direction: column; gap: 28px; }
.fpfi-bloc { border: 0; padding: 0; margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.fpfi-bloc legend { padding: 0; margin-bottom: 10px; }
.fpfi-pastilles { display: flex; flex-wrap: wrap; gap: 6px 4px; }
.fpfi-pastille { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 72px; padding: 6px 2px 4px; background: none; border: 0; font-size: 11.5px; color: var(--terre); }
.fpfi-metal { width: 46px; height: 46px; display: grid; place-items: center; border: 1px solid rgba(51, 37, 27, 0.18); border-radius: 50%; color: var(--sable); }
.fpfi-texture { border-radius: var(--r); }
.fpfi-pastille--choisie { color: var(--encre); }
.fpfi-pastille--choisie .fpfi-metal { outline: 1.5px solid var(--encre); outline-offset: 3px; }
.fpfi-reliefs { display: flex; flex-direction: column; gap: 6px; }
.fpfi-relief { display: flex; align-items: center; gap: 14px; padding: 8px 12px; text-align: left; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); color: var(--encre); }
.fpfi-relief--choisi { border-color: var(--encre); box-shadow: inset 0 0 0 1px var(--encre); }
.fpfi-relief__ex { width: 46px; height: 38px; display: grid; place-items: center; background: #ece3d3; font-family: var(--f-titre); font-size: 24px; color: var(--brun); border-radius: var(--r); }
.fpfi-relief__ex--letterpress { text-shadow: 0 1px 0 rgba(255, 255, 255, 0.7), 0 -1px 0 rgba(40, 25, 15, 0.3); color: #6d5442; }
.fpfi-relief__ex--gaufrage { color: #ece3d3; text-shadow: 1px 1px 0 rgba(255, 255, 255, 0.9), -1px -1px 0 rgba(60, 40, 25, 0.35); }
.fpfi-relief__texte { display: flex; flex-direction: column; font-size: 12.5px; color: var(--terre); }
.fpfi-relief__texte b { font-weight: 500; font-size: 14.5px; color: var(--encre); }
.fpfi-note { margin: 0; font-size: 12.5px; color: var(--terre); line-height: 1.5; }
</style>
