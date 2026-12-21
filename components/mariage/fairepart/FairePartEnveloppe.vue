<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Enveloppe vue de dos : poche pliée, rabat doublé (motif au choix), cachet de cire au monogramme,
// nom du destinataire à la plume. États : fermée → `ouverte` (le cachet saute, le rabat bascule)
// → `sortie` (la carte, passée en slot, glisse hors de la poche).
// Pas de dégradé : le volume des plis vient de voiles plats plus clairs / plus foncés.
import { FP_ENVELOPPES, type CireCachet, type CouleurEnveloppe, type DoublureEnveloppe } from '~/composables/mariage/useFairePart'

const props = withDefaults(defineProps<{
  couleur?: CouleurEnveloppe
  doublure?: DoublureEnveloppe
  cire?: CireCachet
  lettres?: [string, string]
  destinataire?: string
  ouverte?: boolean
  sortie?: boolean
  interactive?: boolean     // cachet cliquable (page invité)
}>(), { couleur: 'kraft', doublure: 'feuillage', cire: 'brique', lettres: () => ['F', 'L'] as [string, string], destinataire: '', ouverte: false, sortie: false, interactive: false })
const emit = defineEmits<{ ouvrir: [] }>()

const lId = useId()
const lT = computed(() => FP_ENVELOPPES[props.couleur] ?? FP_ENVELOPPES.kraft)
// Doublure : papier clair + motif ; sur l'enveloppe chocolat, motif ocre.
const lDoublure = computed(() => {
  const lSombre = props.couleur === 'brun'
  return { fond: lSombre ? '#efe4d0' : '#f6f0e4', motif: lSombre ? '#a87d36' : '#6f7f62', trait: lSombre ? '#5a3f2e' : '#8b7a63' }
})
const lMotif = computed(() => `url(#${lId}-motif)`)
</script>

<template>
  <div
    class="fpenv" :class="{ 'fpenv--ouverte': ouverte, 'fpenv--sortie': sortie, 'fpenv--interactive': interactive && !ouverte }"
    :style="{ '--env-fond': lT.fond, '--env-pli': lT.pli, '--env-ecriture': lT.ecriture }"
  >
    <svg class="fpenv__defs" width="0" height="0" aria-hidden="true">
      <defs>
        <pattern v-if="doublure === 'rayures'" :id="`${lId}-motif`" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" :fill="lDoublure.fond" /><path d="M1.5 0v6" :stroke="lDoublure.motif" stroke-width="0.9" />
        </pattern>
        <pattern v-else-if="doublure === 'quadrille'" :id="`${lId}-motif`" width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" :fill="lDoublure.fond" /><path d="M0 .25h7M.25 0v7" :stroke="lDoublure.trait" stroke-width="0.3" opacity="0.7" />
        </pattern>
        <pattern v-else-if="doublure === 'semis'" :id="`${lId}-motif`" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" :fill="lDoublure.fond" />
          <circle cx="2.5" cy="2.5" r="0.75" :fill="lDoublure.motif" /><circle cx="7.5" cy="7.5" r="0.75" :fill="lDoublure.motif" />
        </pattern>
        <pattern v-else-if="doublure === 'feuillage'" :id="`${lId}-motif`" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" :fill="lDoublure.fond" />
          <g fill="none" :stroke="lDoublure.motif" stroke-width="0.45" stroke-linecap="round">
            <path d="M3 9c2-2 4-3 7-3" /><path d="M5.2 7.6c-.2-1.6.6-2.6 1.8-3-.1 1.4-.7 2.4-1.8 3z" /><path d="M7.6 6.6c.5-1.4 1.6-2 2.9-1.9-.5 1.2-1.4 1.9-2.9 1.9z" /><path d="M5.6 8.1c1.3.6 1.8 1.6 1.6 2.8-1.2-.4-1.8-1.4-1.6-2.8z" />
            <path d="M13 20c2-2 4-3 7-3" /><path d="M15.2 18.6c-.2-1.6.6-2.6 1.8-3-.1 1.4-.7 2.4-1.8 3z" /><path d="M17.6 17.6c.5-1.4 1.6-2 2.9-1.9-.5 1.2-1.4 1.9-2.9 1.9z" /><path d="M15.6 19.1c1.3.6 1.8 1.6 1.6 2.8-1.2-.4-1.8-1.4-1.6-2.8z" />
          </g>
        </pattern>
        <pattern v-else :id="`${lId}-motif`" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" :fill="lT.pli" />
        </pattern>
      </defs>
    </svg>

    <!-- Intérieur du dos : doublure visible quand le rabat est ouvert -->
    <svg class="fpenv__dos" viewBox="0 0 162 114" preserveAspectRatio="none" aria-hidden="true">
      <rect width="162" height="114" :fill="lT.pli" />
      <path d="M5 0h152v60H5z" :fill="lMotif" />
    </svg>

    <!-- Carte glissée dans la poche (ne dépasse jamais par le bas) -->
    <div class="fpenv__logement"><div class="fpenv__carte"><slot /></div></div>

    <!-- Poche : rabats latéraux et rabat du bas -->
    <svg class="fpenv__poche" viewBox="0 0 162 114" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0 81 60 162 0v114H0Z" :fill="lT.fond" />
      <path d="M0 0 81 60 0 114Z" fill="#000" opacity="0.035" />
      <path d="M162 0 81 60 162 114Z" fill="#000" opacity="0.035" />
      <path d="M0 114 70 55c6-4.6 16-4.6 22 0l70 59Z" fill="#fff" opacity="0.07" />
      <path d="M0 114 70 55c6-4.6 16-4.6 22 0l70 59" fill="none" :stroke="lT.pli" stroke-width="0.5" />
      <path d="M.5 114.4 70.6 55.8" fill="none" stroke="#000" stroke-width="0.4" opacity="0.12" transform="translate(0 0.7)" />
    </svg>

    <p v-if="destinataire" class="fpenv__destinataire">{{ destinataire }}</p>

    <!-- Rabat : face extérieure (couleur) / face intérieure (doublure) -->
    <div class="fpenv__rabat" aria-hidden="true">
      <svg class="fpenv__face fpenv__face--ext" viewBox="0 0 162 66" preserveAspectRatio="none">
        <path d="M0 0h162L90.5 59.3c-5.4 4.5-13.6 4.5-19 0Z" :fill="lT.fond" />
        <path d="M0 0h162L90.5 59.3c-5.4 4.5-13.6 4.5-19 0Z" fill="#fff" opacity="0.05" />
        <path d="M0 .3 71.5 59.3c5.4 4.5 13.6 4.5 19 0L162 .3" fill="none" :stroke="lT.pli" stroke-width="0.6" />
        <path d="M1 1.4 72 60" fill="none" stroke="#000" stroke-width="0.5" opacity="0.1" transform="translate(0 1)" />
      </svg>
      <svg class="fpenv__face fpenv__face--int" viewBox="0 0 162 66" preserveAspectRatio="none">
        <!-- dessinée tête en bas : la double bascule (face + rabat) la remet pointe en haut -->
        <path d="M0 66h162L90.5 6.7c-5.4-4.5-13.6-4.5-19 0Z" :fill="lT.fond" />
        <path d="M7 66h148L88.6 11c-4.4-3.6-10.8-3.6-15.2 0Z" :fill="lMotif" />
      </svg>
    </div>

    <component
      :is="interactive ? 'button' : 'div'" :type="interactive ? 'button' : undefined"
      class="fpenv__cachet" :aria-label="interactive ? 'Ouvrir l’enveloppe' : undefined"
      @click="interactive && emit('ouvrir')"
    >
      <FairePartCachet :cire="cire" :lettres="lettres" />
    </component>
  </div>
</template>

<style scoped>
.fpenv {
  position: relative; width: 100%; aspect-ratio: 162 / 114; container-type: inline-size;
  filter: drop-shadow(0 1px 0 rgba(51, 37, 27, 0.08)) drop-shadow(0 18px 22px rgba(51, 37, 27, 0.16));
}
.fpenv__defs { position: absolute; }
.fpenv__dos, .fpenv__poche { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.fpenv__dos { z-index: 0; }
.fpenv__poche { z-index: 3; }
/* Grain de papier sur la poche et le rabat */
.fpenv::after {
  content: ''; position: absolute; inset: 0; z-index: 6; pointer-events: none; mix-blend-mode: multiply; opacity: 0.6;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .22 0 0 0 0 .14 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
}

/* Logement : coupe le bas de la carte (elle reste dans la poche) mais la laisse monter au-dessus. */
.fpenv__logement { position: absolute; left: 9%; right: 9%; top: 4%; bottom: 5%; z-index: 2; clip-path: inset(-400% 0 0 0); }
.fpenv__carte { transition: transform 900ms cubic-bezier(0.3, 0.05, 0.2, 1); box-shadow: 0 -1px 0 rgba(51, 37, 27, 0.05), 0 10px 18px -12px rgba(51, 37, 27, 0.4); }
.fpenv--sortie .fpenv__carte { transform: translateY(-58%); }

.fpenv__destinataire {
  position: absolute; left: 10%; right: 10%; top: 71%; z-index: 4; margin: 0; text-align: center;
  font-family: 'Pinyon Script', 'Cormorant Garamond', cursive; font-size: 7.6cqw; line-height: 1.1;
  color: var(--env-ecriture); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  transform: rotate(-2deg); transition: opacity 300ms;
}
.fpenv--sortie .fpenv__destinataire { opacity: 0.0; }

.fpenv__rabat {
  position: absolute; left: 0; right: 0; top: 0; height: 57.9%; z-index: 5;
  transform-origin: 50% 0; transform: perspective(1100px) rotateX(0deg); transform-style: preserve-3d;
  transition: transform 640ms cubic-bezier(0.45, 0.05, 0.25, 1) 220ms, z-index 0s linear 520ms;
}
.fpenv--ouverte .fpenv__rabat { transform: perspective(1100px) rotateX(180deg); z-index: 1; }
.fpenv__face { position: absolute; inset: 0; width: 100%; height: 100%; display: block; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.fpenv__face--int { transform: rotateX(180deg); }

.fpenv__cachet {
  position: absolute; left: 50%; top: 57.9%; width: 21%; z-index: 7; padding: 0; border: 0; background: none;
  transform: translate(-50%, -50%) rotate(-6deg); transition: transform 320ms cubic-bezier(0.3, 0.1, 0.2, 1), opacity 260ms;
  -webkit-tap-highlight-color: transparent; border-radius: 50%;
}
.fpenv--interactive .fpenv__cachet { cursor: pointer; }
.fpenv--interactive .fpenv__cachet:hover { transform: translate(-50%, -52%) rotate(-4deg) scale(1.04); }
.fpenv__cachet:focus-visible { outline: 1.5px solid var(--env-ecriture); outline-offset: 4px; }
.fpenv--ouverte .fpenv__cachet { transform: translate(-50%, -80%) rotate(8deg) scale(1.12); opacity: 0; pointer-events: none; }
</style>
