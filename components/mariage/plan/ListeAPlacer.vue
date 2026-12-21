<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Liste « À placer » du plan de table : les mariés en tête (sceau, sans faire-part), puis les foyers.
// Souris : on glisse un nom vers une place. Doigt : on touche un nom (il passe « en main »), puis une place.
// Survoler un nom met en évidence, sur le plan, les membres de son foyer déjà assis.
import type { Invite } from '~/composables/mariage/useInvitesMariage'

const props = defineProps<{
  invites: Invite[]                 // à placer (déjà filtrés)
  couleur: (pI: Invite) => string
  enMain: number | null
  survolee: boolean                 // la liste est la cible d'un glisser (retirer de la table)
  tables: { id: number; nom: string; libres: number }[]
  pret: boolean
  totalInvites: number
}>()
const emit = defineEmits<{
  prendre: [pI: Invite]
  glisser: [pE: PointerEvent, pI: Invite]
  survol: [pI: Invite | null]
  placerFoyer: [pFoyer: string, pTableId: number]
}>()
const lRecherche = defineModel<string>('recherche', { default: '' })
const lAvecPeutEtre = defineModel<boolean>('avecPeutEtre', { default: false })
const lParFoyer = ref(true)

const lFiltres = computed(() => props.invites.filter((pI) => !lRecherche.value || normaliser(`${pI.prenom} ${pI.nom} ${pI.foyer}`).includes(normaliser(lRecherche.value))))
const lMaries = computed(() => lFiltres.value.filter((pI) => pI.estMarie))
const lGroupes = computed(() => {
  const lAutres = lFiltres.value.filter((pI) => !pI.estMarie)
    .sort((pA, pB) => (pA.foyer || `~${pA.nom}`).localeCompare(pB.foyer || `~${pB.nom}`, 'fr') || pA.prenom.localeCompare(pB.prenom, 'fr'))
  if (!lParFoyer.value) return [{ foyer: '', invites: lAutres }]
  const lG = new Map<string, Invite[]>()
  for (const lI of lAutres) { const lK = lI.foyer || ''; lG.set(lK, [...(lG.get(lK) ?? []), lI]) }
  return [...lG.entries()].sort(([pA], [pB]) => (pA ? 0 : 1) - (pB ? 0 : 1) || pA.localeCompare(pB, 'fr')).map(([pF, pL]) => ({ foyer: pF, invites: pL }))
})
function debutGlisser(pE: PointerEvent, pI: Invite) {
  if (pE.pointerType === 'touch') return // au doigt : la liste reste défilable, on touche pour prendre en main
  emit('glisser', pE, pI)
}
</script>

<template>
  <div class="lap" :class="{ 'lap--survol': survolee }" data-cible="liste">
    <div class="lap__tete">
      <label class="lap__recherche"><MIcone nom="recherche" :taille="15" /><input v-model="lRecherche" type="search" placeholder="Chercher…" aria-label="Chercher un invité"></label>
      <div class="lap__options">
        <MCase v-model="lParFoyer">Par foyer</MCase>
        <MCase v-model="lAvecPeutEtre">Avec les « peut-être »</MCase>
      </div>
    </div>
    <div class="lap__corps">
      <!-- Les mariés -->
      <template v-if="lMaries.length">
        <p class="lap__foyer lap__foyer--maries"><MIcone nom="anneaux" :taille="15" /><span class="pousse">Les mariés</span></p>
        <button
          v-for="lI in lMaries" :key="lI.id" type="button"
          class="pastille pastille--marie" :class="{ 'pastille--en-main': enMain === lI.id }" :style="{ '--teinte': couleur(lI) }"
          @pointerdown="debutGlisser($event, lI)" @click="emit('prendre', lI)" @mouseenter="emit('survol', lI)" @mouseleave="emit('survol', null)"
        >
          <span class="pastille__ini">{{ lI.prenom.charAt(0) }}</span>
          <span class="pousse pastille__nom">{{ lI.prenom }} <b>{{ lI.nom }}</b></span>
          <span class="pastille__mention">sans faire-part</span>
        </button>
      </template>

      <template v-for="lG in lGroupes" :key="lG.foyer">
        <p v-if="lParFoyer && lG.foyer" class="lap__foyer">
          <span class="pousse">{{ lG.foyer }}</span>
          <MMenu v-if="tables.length && lG.invites.length > 1">
            <template #declencheur="{ basculer: lB }"><button type="button" class="lap__foyer-btn" @click="lB">placer ensemble</button></template>
            <MMenuElement v-for="lT in tables" :key="lT.id" icone="table" @click="emit('placerFoyer', lG.foyer, lT.id)">
              {{ lT.nom }} · {{ lT.libres }} libre{{ lT.libres > 1 ? 's' : '' }}
            </MMenuElement>
          </MMenu>
        </p>
        <p v-else-if="lParFoyer && lG.invites.length && (lGroupes.length > 1 || lMaries.length)" class="lap__foyer"><span class="pousse t-discret">Sans foyer</span></p>
        <button
          v-for="lI in lG.invites" :key="lI.id" type="button"
          class="pastille" :class="{ 'pastille--en-main': enMain === lI.id }" :style="{ '--teinte': couleur(lI) }"
          @pointerdown="debutGlisser($event, lI)" @click="emit('prendre', lI)" @mouseenter="emit('survol', lI)" @mouseleave="emit('survol', null)"
        >
          <span class="pastille__ini">{{ initiales(lI.prenom, lI.nom) }}</span>
          <span class="pousse pastille__nom">{{ lI.prenom }} <b>{{ lI.nom }}</b></span>
          <span v-if="lI.estTemoin" class="pastille__temoin" title="Témoin"><MIcone nom="temoin" :taille="15" /></span>
          <span v-if="lI.etat === 'peut_etre'" class="pastille__pe" title="Peut-être">?</span>
        </button>
      </template>

      <MVide
        v-if="pret && !lFiltres.length" dessin="table"
        :titre="totalInvites ? 'Tout le monde est assis' : 'Pas encore d’invités'"
        :texte="totalInvites ? (lRecherche ? 'Aucun nom ne correspond.' : (lAvecPeutEtre ? 'Bravo, chacun a sa place.' : 'Bravo. Les « peut-être » sont masqués.')) : 'Ajoutez-les dans la page Invités.'"
      >
        <MBouton v-if="!totalInvites" variante="trait" taille="petit" to="/mariage/invites">Aller aux invités</MBouton>
      </MVide>
    </div>
  </div>
</template>

<style scoped>
.lap { display: flex; flex-direction: column; min-height: 0; flex: 1; transition: background var(--transition); }
.lap--survol { background: var(--sauge-pale); }
.lap__tete { padding: 4px 16px 12px; border-bottom: 1px dashed var(--lin); display: flex; flex-direction: column; gap: 12px; }
.lap__recherche { display: flex; align-items: center; gap: 8px; border-bottom: 1px solid var(--lin-fonce); color: var(--terre); }
.lap__recherche input { flex: 1; border: 0; outline: 0; background: transparent; font: inherit; font-size: 14px; padding: 5px 0; min-width: 0; }
.lap__recherche input::-webkit-search-cancel-button { display: none; }
.lap__options { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 14px; }
.lap__corps { overflow-y: auto; padding: 8px 8px 14px; display: flex; flex-direction: column; gap: 2px; overscroll-behavior: contain; }
.lap__foyer { display: flex; align-items: center; gap: 6px; padding: 12px 8px 4px; font-family: var(--f-titre); font-style: italic; font-size: 15.5px; color: var(--terre); }
.lap__foyer--maries { color: var(--sauge-fonce); padding-top: 6px; }
.lap__foyer-btn { background: none; border: 0; padding: 0; font: inherit; font-family: var(--f-texte); font-style: normal; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--sauge-fonce); }
.lap__foyer-btn:hover { text-decoration: underline; }

.pastille {
  display: flex; align-items: center; gap: 10px; width: 100%; min-height: 42px; padding: 6px 8px; text-align: left;
  background: transparent; border: 1px solid transparent; border-radius: var(--r);
  font: inherit; font-size: 14px; color: var(--encre); cursor: grab; user-select: none; touch-action: pan-y;
  transition: background var(--transition), border-color var(--transition);
}
.pastille:hover { background: var(--papier); border-color: var(--lin); }
.pastille--en-main { background: var(--sauge-pale); border-color: var(--sauge-fonce); }
.pastille__ini { width: 28px; height: 28px; flex-shrink: 0; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--teinte); color: var(--teinte); font-size: 10.5px; font-weight: 500; letter-spacing: 0.04em; background: var(--papier-clair); }
.pastille__nom { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pastille__nom b { font-weight: 500; }
.pastille__temoin { color: #8a6420; display: inline-grid; }
.pastille__pe { font-family: var(--f-titre); font-style: italic; color: var(--ocre); font-size: 16px; }
.pastille--marie .pastille__ini { border: 3px double var(--teinte); font-family: var(--f-titre); font-style: italic; font-size: 15px; }
.pastille__mention { font-family: var(--f-titre); font-style: italic; font-size: 13px; color: var(--sable); white-space: nowrap; }
</style>
