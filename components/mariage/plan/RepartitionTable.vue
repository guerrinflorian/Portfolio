<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Répartition d'une table d'un coup d'œil : sceaux F / L / & avec leur nombre, témoins (ruban), mariés (alliances).
// `detail` ajoute la répartition par type (Famille 3 · Amis 4…), pour la fiche et la barre d'outils.
import type { Invite } from '~/composables/mariage/useInvitesMariage'

const props = defineProps<{ invites: Invite[]; detail?: boolean; sombre?: boolean }>()
const { maries } = useParametresMariage()

const lCompte = computed(() => {
  const lAutres = props.invites.filter((pI) => !pI.estMarie)
  return {
    florian: lAutres.filter((pI) => pI.cote === 'florian').length,
    lisa: lAutres.filter((pI) => pI.cote === 'lisa').length,
    commun: lAutres.filter((pI) => pI.cote === 'commun').length,
    temoins: props.invites.filter((pI) => pI.estTemoin).length,
    maries: props.invites.filter((pI) => pI.estMarie).length,
  }
})
const lTypes = computed(() => {
  const lM = new Map<string, number>()
  for (const lI of props.invites) if (!lI.estMarie && lI.type) lM.set(lI.type, (lM.get(lI.type) ?? 0) + 1)
  return [...lM.entries()].sort((pA, pB) => pB[1] - pA[1] || pA[0].localeCompare(pB[0], 'fr'))
})
const lResume = computed(() => {
  const lC = lCompte.value
  const lP: string[] = []
  if (lC.maries) lP.push('les mariés')
  if (lC.florian) lP.push(`${lC.florian} côté ${maries.value.prenom1}`)
  if (lC.lisa) lP.push(`${lC.lisa} côté ${maries.value.prenom2}`)
  if (lC.commun) lP.push(`${lC.commun} en commun`)
  if (lC.temoins) lP.push(`${pluriel(lC.temoins, 'témoin')}`)
  return lP.join(', ')
})
</script>

<template>
  <span v-if="invites.length" class="rt" :class="{ 'rt--detail': detail, 'rt--sombre': sombre }" :title="lResume" :aria-label="lResume">
    <span class="rt__ligne">
      <span v-if="lCompte.maries" class="rt__el rt__el--maries"><MIcone nom="anneaux" :taille="detail ? 15 : 12" /></span>
      <span v-if="lCompte.florian" class="rt__el"><i class="rt__sceau rt__sceau--florian">{{ maries.prenom1.charAt(0) }}</i>{{ lCompte.florian }}</span>
      <span v-if="lCompte.lisa" class="rt__el"><i class="rt__sceau rt__sceau--lisa">{{ maries.prenom2.charAt(0) }}</i>{{ lCompte.lisa }}</span>
      <span v-if="lCompte.commun" class="rt__el"><i class="rt__sceau rt__sceau--commun">&amp;</i>{{ lCompte.commun }}</span>
      <span v-if="lCompte.temoins" class="rt__el rt__el--temoin"><MIcone nom="temoin" :taille="detail ? 15 : 12" />{{ lCompte.temoins }}</span>
    </span>
    <span v-if="detail && lTypes.length" class="rt__types">{{ lTypes.map(([pT, pN]) => `${pT} ${pN}`).join(' · ') }}</span>
  </span>
</template>

<style scoped>
.rt { display: inline-flex; flex-direction: column; align-items: center; gap: 3px; font-size: 11px; color: var(--terre); font-variant-numeric: tabular-nums; white-space: nowrap; line-height: 1; }
.rt__ligne { display: inline-flex; align-items: center; gap: 7px; }
.rt__el { display: inline-flex; align-items: center; gap: 2px; }
.rt__sceau {
  width: 13px; height: 13px; display: inline-grid; place-items: center; border-radius: 50%; border: 1px solid currentColor;
  font-family: var(--f-titre); font-style: italic; font-weight: 600; font-size: 9px; line-height: 1; padding-bottom: 1px;
}
.rt__sceau--florian { color: var(--brun); }
.rt__sceau--lisa { color: var(--sauge-fonce); }
.rt__sceau--commun { color: var(--ocre); font-style: normal; font-size: 8.5px; }
.rt__el--temoin { color: #8a6420; }
.rt__el--maries { color: var(--sauge-fonce); }
.rt--detail { font-size: 13px; align-items: flex-start; gap: 5px; }
.rt--detail .rt__ligne { gap: 12px; }
.rt--detail .rt__el { gap: 4px; }
.rt--detail .rt__sceau { width: 18px; height: 18px; font-size: 12px; }
.rt--detail .rt__sceau--commun { font-size: 11px; }
.rt__types { font-size: 12.5px; color: var(--terre); white-space: normal; }
</style>
