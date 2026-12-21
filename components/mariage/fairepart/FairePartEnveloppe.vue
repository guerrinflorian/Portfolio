<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Enveloppe en ligne, dessinée en SVG, recto (côté adresse : nom calligraphié, timbre oblitéré) et dos
// (rabat doublé, cachet de cire, ruban ou ficelle, brin séché). Quatre formes de rabat.
// Composant d'affichage : c'est le parent (FairePartOuverture) qui enchaîne les états
//   face recto → dos (retournement) · cachet posé → fêlé / brisé / sauté · lien retiré · rabat ouvert
//   · carte dedans → sortie → devant (elle vient se poser devant l'enveloppe).
// Pas de dégradé : le volume des plis vient de voiles plats ; seule la cire est éclairée (relief).
// Fluidité : seules des propriétés transform / opacity sont animées ; aucune ombre floue sur un parent animé.
import '@fontsource/pinyon-script/400.css'
import '@fontsource/mrs-saint-delafield/400.css'
import '@fontsource/great-vibes/400.css'
import '@fontsource/parisienne/400.css'
import '@fontsource/la-belle-aurore/400.css'
import { fusionnerEnveloppe, geometrieRabat, teintesEnveloppe, FP_ECRITURES, type EnveloppeFairePart } from '~/composables/mariage/useFairePartPage'

const props = withDefaults(defineProps<{
  env?: Partial<EnveloppeFairePart> | null
  lettres?: [string, string]
  destinataire?: string
  noms?: string              // « Florian & Lisa » (bande de papier, adresse de l'expéditeur, calque)
  dateGravee?: string        // « 25 · IX · 2027 »
  dateTimbre?: string        // « 25 · IX »
  annee?: string
  ville?: string             // oblitération
  face?: 'dos' | 'recto'
  cachet?: 'pose' | 'fissure' | 'brise' | 'saute'
  lienParti?: boolean
  ouverte?: boolean
  carte?: 'dedans' | 'sortie' | 'devant'
  calqueLeve?: boolean
  nomAuDos?: boolean
  // ── compatibilité (anciens appels) ──
  couleur?: string; doublure?: string; cire?: string; sortie?: boolean; interactive?: boolean
}>(), {
  env: null, lettres: () => ['F', 'L'] as [string, string], destinataire: '', noms: '', dateGravee: '', dateTimbre: '', annee: '', ville: '',
  face: 'dos', cachet: 'pose', lienParti: false, ouverte: false, carte: 'dedans', calqueLeve: false, nomAuDos: true,
  couleur: undefined, doublure: undefined, cire: undefined, sortie: false, interactive: false,
})
const emit = defineEmits<{ ouvrir: [] }>()

const lId = useId()
const lE = computed(() => fusionnerEnveloppe(props.env ?? { couleur: props.couleur, doublure: props.doublure, cachet: props.cire }))
const lT = computed(() => teintesEnveloppe(lE.value))
const lTexture = computed(() => textureEnveloppe(lE.value.texture))
const lCarte = computed(() => (props.sortie && props.carte === 'dedans' ? 'sortie' : props.carte))
const lEcriture = computed(() => FP_ECRITURES.find((pX) => pX.valeur === lE.value.ecriture) ?? FP_ECRITURES[0])

const lForme = computed(() => geometrieRabat(lE.value.forme))
const lYpc = computed(() => (lForme.value.y / 114) * 100)
const lTailleCachet = computed(() => ({ petit: 16.5, moyen: 21, grand: 26 }[lE.value.cachetTaille]))
// sous le cachet : centre du cachet + sa demi-hauteur (en % de la hauteur) + un interligne
const lNomHaut = computed(() => Math.min(86, lYpc.value + (lTailleCachet.value * 162 / 114) / 2 + 11))
// Recto : le nom évite le ruban, qui fait le tour de l'enveloppe à la hauteur du cachet.
const lNomRecto = computed(() => {
  if (lE.value.lien === 'aucun') return 57
  const lDemi = lE.value.lien === 'bande' ? 11 : 4.5
  const lHaut = ((lForme.value.y - lDemi) / 114) * 100; const lBas = ((lForme.value.y + lDemi) / 114) * 100
  return lBas < 50 ? 62 : lHaut > 64 ? 50 : Math.min(78, lBas + 14)
})

// ── Retournement (recto ↔ dos) : deux demi-tours, la face change à 90° ──
const lFaceVue = ref<'dos' | 'recto'>(props.face)
const lCorps = ref<HTMLElement | null>(null)
watch(() => props.face, async (pF) => {
  const lEl = lCorps.value
  const lSobre = import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!lEl || lSobre || typeof lEl.animate !== 'function') { lFaceVue.value = pF; return }
  const lSens = pF === 'dos' ? 1 : -1
  await lEl.animate([{ transform: 'rotateY(0deg) scale(1)' }, { transform: `rotateY(${90 * lSens}deg) scale(1.05)` }], { duration: 320, easing: 'cubic-bezier(.5,0,.9,.5)' }).finished.catch(() => {})
  lFaceVue.value = pF
  await nextTick()
  await lEl.animate([{ transform: `rotateY(${-90 * lSens}deg) scale(1.05)` }, { transform: 'rotateY(0deg) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.15,.6,.25,1)' }).finished.catch(() => {})
})

const lStyle = computed(() => ({
  '--env-fond': lT.value.fond, '--env-pli': lT.value.pli, '--env-ecriture': lT.value.ecriture,
  '--env-police': lEcriture.value.police, '--env-echelle': String(lEcriture.value.echelle),
  '--env-cachet': `${lTailleCachet.value}%`, '--env-y': `${lYpc.value}%`, '--env-nom': `${lNomHaut.value}%`, '--env-nom-recto': `${lNomRecto.value}%`,
}))
const lMotif = computed(() => `url(#${lId}-doublure)`)
const lTex = computed(() => `url(#${lId}-tex)`)
</script>

<template>
  <div
    class="fpenv" :style="lStyle"
    :class="[`fpenv--${lE.forme}`, `fpenv--ecriture-${lE.ecriture}`, {
      'fpenv--ouverte': ouverte, 'fpenv--sortie': lCarte === 'sortie', 'fpenv--devant': lCarte === 'devant',
      'fpenv--lien-parti': lienParti, 'fpenv--interactive': interactive && !ouverte, 'fpenv--recto': lFaceVue === 'recto',
    }]"
  >
    <!-- Motifs partagés par les dessins de l'enveloppe -->
    <svg class="fpenv__defs" width="0" height="0" aria-hidden="true">
      <defs>
        <FairePartDoublure
          :id="`${lId}-doublure`" :motif="lE.doublure" :encre="lT.doublureEncre" :fond="lT.doublureFond"
          :echelle="lE.doublureEchelle" :image="lE.doublureImage" :uni="lT.pli"
        />
        <pattern v-if="lTexture" :id="`${lId}-tex`" width="60" height="60" patternUnits="userSpaceOnUse">
          <image :href="lTexture" width="60" height="60" preserveAspectRatio="none" />
        </pattern>
      </defs>
    </svg>

    <div ref="lCorps" class="fpenv__corps">
      <!-- ombre portée : un simple rectangle, posé une fois pour toutes -->
      <div class="fpenv__ombre" aria-hidden="true" />

      <!-- ═══ RECTO : côté adresse ═══ -->
      <div v-if="lFaceVue === 'recto'" class="fpenv__recto">
        <svg class="fpenv__plein" viewBox="0 0 162 114" preserveAspectRatio="none" aria-hidden="true">
          <rect width="162" height="114" :fill="lT.fond" />
          <rect v-if="lTexture" width="162" height="114" :fill="lTex" />
          <path d="M0 0h162v114H0Z" fill="none" stroke="#000" stroke-opacity="0.06" stroke-width="0.6" />
        </svg>
        <div class="fpenv__expediteur" aria-hidden="true">
          <span>{{ noms }}</span><span v-if="dateGravee">{{ dateGravee }}</span>
        </div>
        <div v-if="lE.timbre !== 'aucun'" class="fpenv__timbre">
          <FairePartTimbre :dessin="lE.timbre" :valeur="lE.timbreValeur" :oblitere="lE.timbreOblitere" :ville="ville" :date="dateTimbre" :annee="annee" />
        </div>
        <FairePartLien v-if="lE.lien !== 'aucun'" class="fpenv__lien" :lien="lE.lien" :couleur="lE.lienCouleur" :y="lForme.y" :noms="noms" face="recto" />
        <p v-if="destinataire" class="fpenv__nom fpenv__nom--recto">{{ destinataire }}</p>
      </div>

      <!-- ═══ DOS : rabat, cachet ═══ -->
      <div v-else class="fpenv__dos">
        <!-- intérieur du dos : la doublure se voit par l'ouverture -->
        <svg class="fpenv__plein fpenv__interieur" viewBox="0 0 162 114" preserveAspectRatio="none" aria-hidden="true">
          <rect width="162" height="114" :fill="lT.pli" />
          <path d="M5 0h152v64H5z" :fill="lMotif" />
        </svg>

        <!-- la carte, glissée dans la poche -->
        <div class="fpenv__logement">
          <div class="fpenv__carte">
            <slot />
            <div v-if="lE.calque" class="fpenv__calque" :class="{ 'fpenv__calque--leve': calqueLeve }" aria-hidden="true">
              <span class="fpenv__calque-noms">{{ noms }}</span>
              <span v-if="dateGravee" class="fpenv__calque-date">{{ dateGravee }}</span>
            </div>
          </div>
        </div>

        <!-- poche : rabats latéraux et rabat du bas -->
        <svg class="fpenv__plein fpenv__poche" viewBox="0 0 162 114" preserveAspectRatio="none" aria-hidden="true">
          <template v-if="lForme.poche === 'pointe'">
            <path d="M0 0 81 60 162 0v114H0Z" :fill="lT.fond" />
            <path v-if="lTexture" d="M0 0 81 60 162 0v114H0Z" :fill="lTex" />
            <path d="M0 0 81 60 0 114Z" fill="#000" opacity="0.035" />
            <path d="M162 0 81 60 162 114Z" fill="#000" opacity="0.035" />
          </template>
          <template v-else>
            <path d="M0 4.6h64.4c2.6 0 3.8 1 4.8 3.2 2.2 4.8 6.6 7.4 11.8 7.4s9.6-2.6 11.8-7.4c1-2.2 2.2-3.2 4.8-3.2H162V114H0Z" :fill="lT.fond" />
            <path v-if="lTexture" d="M0 4.6h64.4c2.6 0 3.8 1 4.8 3.2 2.2 4.8 6.6 7.4 11.8 7.4s9.6-2.6 11.8-7.4c1-2.2 2.2-3.2 4.8-3.2H162V114H0Z" :fill="lTex" />
            <path d="M0 4.6h64.4c2.6 0 3.8 1 4.8 3.2 2.2 4.8 6.6 7.4 11.8 7.4s9.6-2.6 11.8-7.4c1-2.2 2.2-3.2 4.8-3.2H162" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="0.5" />
            <path d="M0 4.6 26 114H0Z" fill="#000" opacity="0.03" /><path d="M162 4.6 136 114h26Z" fill="#000" opacity="0.03" />
          </template>
          <path d="M0 114 70 55c6-4.6 16-4.6 22 0l70 59Z" fill="#fff" opacity="0.07" />
          <path d="M0 114 70 55c6-4.6 16-4.6 22 0l70 59" fill="none" :stroke="lT.pli" stroke-width="0.5" />
          <path d="M.5 114.4 70.6 55.8" fill="none" stroke="#000" stroke-width="0.4" opacity="0.12" transform="translate(0 0.7)" />
        </svg>

        <p v-if="destinataire && nomAuDos" class="fpenv__nom fpenv__nom--dos">{{ destinataire }}</p>

        <!-- rabat : face extérieure (papier) / face intérieure (doublure) -->
        <div class="fpenv__rabat" aria-hidden="true">
          <svg class="fpenv__face fpenv__face--ext" viewBox="0 0 162 114" preserveAspectRatio="none">
            <path :d="lForme.rabat" :fill="lT.fond" />
            <path v-if="lTexture" :d="lForme.rabat" :fill="lTex" />
            <path :d="lForme.rabat" fill="#fff" opacity="0.05" />
            <path :d="lForme.rabat" fill="none" :stroke="lT.pli" stroke-width="0.6" />
            <path :d="lForme.rabat" fill="none" stroke="#000" stroke-width="0.5" opacity="0.09" transform="translate(0 0.9)" />
          </svg>
          <svg class="fpenv__face fpenv__face--int" viewBox="0 0 162 114" preserveAspectRatio="none">
            <!-- dessinée en miroir : la double bascule (face + rabat) la remet pointe en haut -->
            <g transform="matrix(1 0 0 -1 0 114)">
              <path :d="lForme.rabat" :fill="lT.fond" />
              <path :d="lForme.rabat" :fill="lMotif" transform="translate(81 0) scale(0.915 0.885) translate(-81 0)" />
            </g>
          </svg>
        </div>

        <!-- brin séché, glissé sous le lien et le cachet -->
        <div v-if="lE.brin !== 'aucun'" class="fpenv__brin"><FairePartBrin :brin="lE.brin" /></div>
        <div v-if="lE.lien !== 'aucun'" class="fpenv__lien-couche">
          <FairePartLien :lien="lE.lien" :couleur="lE.lienCouleur" :y="lForme.y" :noms="noms" :date="dateGravee" />
        </div>

        <!-- cachet -->
        <component
          :is="interactive ? 'button' : 'div'" :type="interactive ? 'button' : undefined"
          class="fpenv__cachet" :class="`fpenv__cachet--${cachet}`" :aria-label="interactive ? 'Ouvrir l’enveloppe' : undefined"
          @click="interactive && emit('ouvrir')"
        >
          <template v-if="cachet === 'brise'">
            <span class="fpenv__moitie fpenv__moitie--g"><FairePartCachet :cire="lE.cachet" :forme="lE.cachetForme" :empreinte="lE.cachetEmpreinte" :lettres="lettres" :texte="lE.cachetTexte" moitie="gauche" /></span>
            <span class="fpenv__moitie fpenv__moitie--d"><FairePartCachet :cire="lE.cachet" :forme="lE.cachetForme" :empreinte="lE.cachetEmpreinte" :lettres="lettres" :texte="lE.cachetTexte" moitie="droite" /></span>
          </template>
          <FairePartCachet v-else :cire="lE.cachet" :forme="lE.cachetForme" :empreinte="lE.cachetEmpreinte" :lettres="lettres" :texte="lE.cachetTexte" :fissure="cachet === 'fissure'" />
        </component>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fpenv { position: relative; width: 100%; aspect-ratio: 162 / 114; container-type: inline-size; perspective: 1400px; }
.fpenv__defs { position: absolute; width: 0; height: 0; }
.fpenv__corps { position: absolute; inset: 0; transform-style: flat; }
.fpenv__ombre { position: absolute; inset: 2% 1.5% 0; box-shadow: 0 1px 0 rgba(51, 37, 27, 0.08), 0 18px 26px -10px rgba(51, 37, 27, 0.32); pointer-events: none; }
.fpenv__recto, .fpenv__dos { position: absolute; inset: 0; }
.fpenv__plein { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.fpenv__interieur { z-index: 0; }
.fpenv__poche { z-index: 3; }

/* ── Recto ── */
.fpenv__expediteur {
  position: absolute; left: 6%; top: 8%; display: flex; flex-direction: column; gap: 0.6cqw;
  font-family: 'Cormorant Garamond', serif; font-size: 2.2cqw; letter-spacing: 0.26em; text-transform: uppercase; color: var(--env-ecriture); opacity: 0.72;
}
.fpenv__timbre { position: absolute; right: 6%; top: 7%; width: 15.5%; transform: rotate(2.5deg); z-index: 2; }
.fpenv__lien { z-index: 1; }

/* ── Nom du destinataire ── */
.fpenv__nom {
  position: absolute; left: 8%; right: 8%; z-index: 4; margin: 0; text-align: center;
  font-family: var(--env-police); font-size: calc(8.4cqw * var(--env-echelle)); line-height: 1.15;
  color: var(--env-ecriture); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0.04em 0.1em;
  transform: translateY(-50%) rotate(-2deg); transition: opacity 300ms;
}
.fpenv__nom--dos { top: var(--env-nom); font-size: calc(7.6cqw * var(--env-echelle)); }
.fpenv__nom--recto { top: var(--env-nom-recto); font-size: calc(9.6cqw * var(--env-echelle)); }
.fpenv--ecriture-capitales .fpenv__nom { text-transform: uppercase; letter-spacing: 0.32em; font-weight: 500; transform: translateY(-50%); }
.fpenv--ecriture-romaine .fpenv__nom { font-style: italic; }
.fpenv--sortie .fpenv__nom, .fpenv--devant .fpenv__nom { opacity: 0; }

/* ── Carte dans la poche ── */
.fpenv__logement { position: absolute; left: 9%; right: 9%; top: 4%; bottom: 5%; z-index: 2; clip-path: inset(-400% 0 0 0); }
.fpenv__carte { position: relative; transition: transform 900ms cubic-bezier(0.3, 0.05, 0.2, 1); box-shadow: 0 -1px 0 rgba(51, 37, 27, 0.05), 0 10px 18px -12px rgba(51, 37, 27, 0.4); }
.fpenv--sortie .fpenv__carte { transform: translateY(-58%); }
.fpenv--devant .fpenv__logement { z-index: 9; clip-path: none; }
.fpenv--devant .fpenv__carte { transform: translateY(-30%) scale(1.04) rotate(-0.8deg); transition-duration: 700ms; box-shadow: 0 30px 40px -22px rgba(51, 37, 27, 0.55); }
.fpenv--devant .fpenv__poche, .fpenv--devant .fpenv__rabat, .fpenv--devant .fpenv__interieur { opacity: 0.0; transition: opacity 500ms 150ms; }
.fpenv--devant .fpenv__ombre { opacity: 0; transition: opacity 400ms; }

/* Calque (vélin) posé sur la carte */
.fpenv__calque {
  position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 14%;
  background: rgba(252, 250, 245, 0.8); border: 1px solid rgba(255, 255, 255, 0.6); box-shadow: inset 0 0 0 1px rgba(51, 37, 27, 0.05);
  transition: transform 700ms cubic-bezier(0.4, 0, 0.2, 1), opacity 600ms; color: var(--env-ecriture);
}
.fpenv__calque-noms { font-family: var(--f-script, 'Pinyon Script'), cursive; font-size: 9cqw; line-height: 1.1; color: #4a3426; }
.fpenv__calque-date { margin-top: 1.4cqw; font-family: 'Cormorant Garamond', serif; font-size: 2.6cqw; letter-spacing: 0.32em; color: #4a3426; }
.fpenv__calque--leve { transform: translateY(-40%) rotate(-3deg); opacity: 0; }

/* ── Rabat ── */
.fpenv__rabat {
  position: absolute; inset: 0; z-index: 5; pointer-events: none;
  transform-origin: 50% 0; transform: perspective(1100px) rotateX(0deg); transform-style: preserve-3d;
  transition: transform 640ms cubic-bezier(0.45, 0.05, 0.25, 1) 220ms, z-index 0s linear 520ms;
}
.fpenv--ouverte .fpenv__rabat { transform: perspective(1100px) rotateX(180deg); z-index: 1; }
.fpenv__face { position: absolute; inset: 0; width: 100%; height: 100%; display: block; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.fpenv__face--int { transform: rotateX(180deg); }

/* ── Brin, lien ── */
.fpenv__brin {
  position: absolute; left: 50%; top: var(--env-y); width: 34%; z-index: 6; pointer-events: none;
  transform: translate(-6%, -78%) rotate(-24deg); transform-origin: 0 50%;
  transition: transform 520ms cubic-bezier(0.5, 0, 0.75, 0), opacity 420ms;
}
.fpenv__lien-couche { position: absolute; inset: 0; z-index: 6; pointer-events: none; transition: transform 520ms cubic-bezier(0.5, 0, 0.75, 0), opacity 420ms; }
.fpenv--lien-parti .fpenv__lien-couche { transform: translateY(14%); opacity: 0; }
.fpenv--lien-parti .fpenv__brin { transform: translate(-6%, -20%) rotate(-50deg); opacity: 0; }

/* ── Cachet ── */
.fpenv__cachet {
  position: absolute; left: 50%; top: var(--env-y); width: var(--env-cachet); z-index: 7; padding: 0; border: 0; background: none;
  transform: translate(-50%, -50%) rotate(-6deg); transition: transform 320ms cubic-bezier(0.3, 0.1, 0.2, 1), opacity 260ms;
  -webkit-tap-highlight-color: transparent; border-radius: 50%; color: inherit;
}
.fpenv--interactive .fpenv__cachet { cursor: pointer; }
.fpenv--interactive .fpenv__cachet:hover { transform: translate(-50%, -52%) rotate(-4deg) scale(1.04); }
.fpenv__cachet:focus-visible { outline: 1.5px solid var(--env-ecriture); outline-offset: 4px; }
.fpenv__cachet--saute { transform: translate(-50%, -80%) rotate(8deg) scale(1.12); opacity: 0; pointer-events: none; }
.fpenv__cachet--brise { pointer-events: none; }
.fpenv__moitie { position: absolute; inset: 0; display: block; }
.fpenv__moitie:first-child { position: relative; }
.fpenv__moitie--g { animation: fpenv-moitie-g 760ms cubic-bezier(0.45, 0, 0.8, 0.4) forwards; transform-origin: 40% 80%; }
.fpenv__moitie--d { animation: fpenv-moitie-d 760ms cubic-bezier(0.45, 0, 0.8, 0.4) forwards; transform-origin: 60% 80%; }
@keyframes fpenv-moitie-g { 0% { transform: none; } 22% { transform: translate(-6%, 2%) rotate(-7deg); opacity: 1; } 100% { transform: translate(-30%, 120%) rotate(-38deg); opacity: 0; } }
@keyframes fpenv-moitie-d { 0% { transform: none; } 22% { transform: translate(6%, 1%) rotate(6deg); opacity: 1; } 100% { transform: translate(26%, 130%) rotate(32deg); opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .fpenv__moitie--g, .fpenv__moitie--d { animation: none; opacity: 0; }
}
</style>
