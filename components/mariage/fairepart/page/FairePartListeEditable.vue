<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Studio : liste d'éléments éditables (étapes, adresses, questions, témoins…) : monter, descendre, retirer, ajouter.
// Le contenu de chaque fiche vient du slot (élément, index).
const props = withDefaults(defineProps<{
  modelValue: any[]
  nouveau: () => any
  libelleAjout?: string
  titre?: (pE: any, pI: number) => string
  max?: number
}>(), { libelleAjout: 'Ajouter', titre: undefined, max: 30 })

function deplacer(pI: number, pD: number) {
  const lJ = pI + pD
  if (lJ < 0 || lJ >= props.modelValue.length) return
  const [lX] = props.modelValue.splice(pI, 1)
  props.modelValue.splice(lJ, 0, lX)
}
function retirer(pI: number) { props.modelValue.splice(pI, 1) }
function ajouter() { if (props.modelValue.length < props.max) props.modelValue.push(props.nouveau()) }
</script>

<template>
  <div class="fple">
    <TransitionGroup name="fple" tag="ol" class="fple__liste">
      <li v-for="(lE, lI) in modelValue" :key="lE.id ?? lI" class="fple__fiche">
        <div class="fple__tete">
          <span class="fple__numero">{{ lI + 1 }}</span>
          <span class="fple__titre">{{ titre ? titre(lE, lI) : '' }}</span>
          <MBoutonIcone icone="chevronH" titre="Monter" :disabled="lI === 0" @click="deplacer(lI, -1)" />
          <MBoutonIcone icone="chevronB" titre="Descendre" :disabled="lI === modelValue.length - 1" @click="deplacer(lI, 1)" />
          <MBoutonIcone icone="poubelle" titre="Retirer" @click="retirer(lI)" />
        </div>
        <div class="fple__corps"><slot :element="lE" :index="lI" /></div>
      </li>
    </TransitionGroup>
    <MBouton v-if="modelValue.length < max" variante="discret" taille="petit" icone="plus" @click="ajouter">{{ libelleAjout }}</MBouton>
  </div>
</template>

<style scoped>
.fple { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.fple__liste { list-style: none; margin: 0; padding: 0; width: 100%; display: flex; flex-direction: column; gap: 10px; }
.fple__fiche { border: 1px solid var(--lin); border-radius: var(--r); background: var(--papier-clair); }
.fple__tete { display: flex; align-items: center; gap: 2px; padding: 4px 4px 4px 12px; border-bottom: 1px dashed var(--lin); }
.fple__numero { font-family: var(--f-titre); font-size: 17px; color: var(--sauge-fonce); width: 20px; }
.fple__titre { flex: 1; min-width: 0; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--terre); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fple__corps { display: flex; flex-direction: column; gap: 12px; padding: 12px 14px 14px; }
.fple-move, .fple-enter-active, .fple-leave-active { transition: transform 220ms, opacity 220ms; }
.fple-enter-from, .fple-leave-to { opacity: 0; transform: translateY(-4px); }
.fple-leave-active { position: absolute; }
</style>
