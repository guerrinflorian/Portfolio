<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Rendu unique de useConfirmation() ; placé une fois dans chaque layout.
const { etat, repondre } = useConfirmation()
</script>

<template>
  <MFenetre :ouvert="etat.ouvert" :titre="etat.titre" @fermer="repondre(false)">
    <p>{{ etat.message }}</p>
    <template #pied>
      <MBouton variante="discret" @click="repondre(false)">{{ etat.annuler }}</MBouton>
      <MBouton :variante="etat.danger ? 'danger' : 'encre'" @click="repondre(true)">{{ etat.valider }}</MBouton>
    </template>
  </MFenetre>
</template>
