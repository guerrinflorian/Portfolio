<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Règle graduée du budget : le prévu tracé au trait, le payé en sauge, l'enveloppe marquée d'un repère vertical.
// Ce qui dépasse l'enveloppe est hachuré (brique pâle), sans alarme.
const props = defineProps<{ enveloppe: number | null; prevu: number; paye: number }>()

const lEchelle = computed(() => Math.max(1, props.enveloppe ?? 0, props.prevu, props.paye) * 1.06)
const pc = (pV: number) => `${Math.min(100, (pV / lEchelle.value) * 100)}%`

// Graduations « rondes » : un pas parmi 1, 2, 2,5, 5 × 10^n, pour 5 à 10 intervalles.
const lPas = computed(() => {
  const lBrut = lEchelle.value / 8
  const lMag = 10 ** Math.floor(Math.log10(lBrut))
  return [1, 2, 2.5, 5, 10].map((pF) => pF * lMag).find((pP) => lEchelle.value / pP <= 10) ?? lMag * 10
})
const lGraduations = computed(() => {
  const lG: { valeur: number; libelle: string }[] = []
  for (let lV = 0; lV <= lEchelle.value; lV += lPas.value) {
    const lE = lV / 100
    lG.push({ valeur: lV, libelle: lE >= 1000 ? `${(lE / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} k` : lE.toLocaleString('fr-FR') })
  }
  return lG
})
const lPasMineur = computed(() => `${((lPas.value / 5) / lEchelle.value) * 100}%`)
const lDepasse = computed(() => props.enveloppe != null && props.enveloppe > 0 && props.prevu > props.enveloppe)
</script>

<template>
  <div class="regle-b" role="img" :aria-label="`Prévu ${euros(prevu)}, payé ${euros(paye)}${enveloppe ? `, enveloppe ${euros(enveloppe)}` : ''}`">
    <div class="regle-b__piste">
      <!-- Prévu (au trait) et dépassement hachuré -->
      <i class="regle-b__prevu" :style="{ width: pc(prevu) }" />
      <i v-if="lDepasse" class="regle-b__depasse" :style="{ left: pc(enveloppe!), width: `calc(${pc(prevu)} - ${pc(enveloppe!)})` }" />
      <!-- Payé -->
      <i class="regle-b__paye" :style="{ width: pc(paye) }" />
      <!-- Enveloppe -->
      <span v-if="enveloppe" class="regle-b__enveloppe" :class="{ 'regle-b__enveloppe--droite': (enveloppe / lEchelle) > 0.8 }" :style="{ left: pc(enveloppe) }"><em>enveloppe</em></span>
    </div>
    <div class="regle-b__graduee" :style="{ '--mineur': lPasMineur }">
      <span v-for="lG in lGraduations" :key="lG.valeur" class="regle-b__trait" :style="{ left: pc(lG.valeur) }"><b>{{ lG.libelle }}</b></span>
    </div>
    <p class="regle-b__legende">
      <span><i class="l-prevu" /> prévu</span>
      <span><i class="l-paye" /> déjà payé</span>
      <span v-if="enveloppe"><i class="l-env" /> enveloppe</span>
      <span v-if="lDepasse"><i class="l-depasse" /> au-delà</span>
      <span class="regle-b__unite">en euros</span>
    </p>
  </div>
</template>

<style scoped>
.regle-b { display: flex; flex-direction: column; gap: 0; padding-top: 18px; }
.regle-b__piste { position: relative; height: 34px; }
.regle-b__piste i { position: absolute; left: 0; display: block; }
.regle-b__prevu { top: 4px; height: 18px; border: 1px solid var(--brun); border-radius: 1px; background: var(--papier-clair); }
.regle-b__depasse { top: 4px; height: 18px; border: 1px solid var(--brique); border-left: 0; background: repeating-linear-gradient(-45deg, var(--brique-pale) 0 3px, transparent 3px 6px); }
.regle-b__paye { top: 9px; height: 8px; background: var(--sauge); }
.regle-b__enveloppe { position: absolute; top: -16px; bottom: -14px; width: 0; border-left: 1.5px solid var(--encre); }
.regle-b__enveloppe--droite em { left: auto !important; right: 6px; } /* près du bord droit : l'étiquette passe à gauche du repère */
.regle-b__enveloppe em { position: absolute; top: -4px; left: 6px; font-family: var(--f-titre); font-size: 14px; color: var(--encre); white-space: nowrap; }
.regle-b__graduee {
  position: relative; height: 26px; border-top: 1px solid var(--lin-fonce);
  background: repeating-linear-gradient(90deg, var(--lin-fonce) 0 1px, transparent 1px var(--mineur)) top left / 100% 5px no-repeat;
}
.regle-b__trait { position: absolute; top: -1px; width: 0; height: 9px; border-left: 1px solid var(--terre); }
.regle-b__trait b { position: absolute; top: 10px; left: 0; transform: translateX(-50%); font-weight: 400; font-size: 11px; color: var(--terre); white-space: nowrap; font-variant-numeric: tabular-nums; }
.regle-b__trait:first-child b { transform: none; }
.regle-b__legende { display: flex; flex-wrap: wrap; gap: 4px 18px; margin-top: 8px; font-size: 12px; color: var(--terre); }
.regle-b__legende span { display: inline-flex; align-items: center; gap: 6px; }
.regle-b__legende i { display: inline-block; width: 16px; height: 9px; }
.l-prevu { border: 1px solid var(--brun); }
.l-paye { background: var(--sauge); }
.l-env { width: 0 !important; height: 13px !important; border-left: 1.5px solid var(--encre); margin: 0 7px; }
.l-depasse { border: 1px solid var(--brique); background: repeating-linear-gradient(-45deg, var(--brique-pale) 0 3px, transparent 3px 6px); }
.regle-b__unite { margin-left: auto; font-family: var(--f-titre); font-style: italic; font-size: 13px; color: var(--sable); }
</style>
