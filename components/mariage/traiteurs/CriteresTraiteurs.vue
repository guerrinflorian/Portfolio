<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Nos critères pour les traiteurs : importance, ordre, note à la main ou calculée ; et les montants qui servent à comparer à égalité.
import type { CritereTraiteur } from '~/composables/mariage/useTraiteursMariage'
import { CALCULS_TRAITEUR } from '~/composables/mariage/useTraiteursMariage'
import { IMPORTANCES } from '~/composables/mariage/useLieuxMariage'
const { liste: lCriteres, creer, maj, supprimer, ordonner } = useCriteresTraiteurs()
const { liste: lTraiteurs } = useTraiteursMariage()
const { reglages, regler } = useReglagesTraiteurs()
const { toast } = useToast()
const { confirmer } = useConfirmation()

const lTotal = computed(() => lCriteres.value.reduce((pS, pC) => pS + pC.poids, 0) || 1)

const lNouveau = ref('')
async function ajouter() {
  const lNom = lNouveau.value.trim()
  if (!lNom) return
  if (await creer({ nom: lNom })) { lNouveau.value = ''; toast('Critère ajouté') }
}
async function retirer(pC: CritereTraiteur) {
  const lNotes = lTraiteurs.value.filter((pT) => pT.notesCriteres[pC.id] || pT.constats[pC.id]).length
  if (!(await confirmer({ titre: `Supprimer « ${pC.nom} » ?`, message: lNotes ? `Les notes et remarques de ${pluriel(lNotes, 'traiteur')} sur ce critère seront perdues.` : 'Aucun traiteur n’est encore noté dessus.', valider: 'Supprimer', danger: true }))) return
  if (await supprimer(pC.id)) toast('Critère supprimé')
}
function deplacer(pI: number, pSens: number) {
  const lIds = lCriteres.value.map((pC) => pC.id)
  const [lId] = lIds.splice(pI, 1)
  lIds.splice(pI + pSens, 0, lId)
  ordonner(lIds)
}
</script>

<template>
  <div class="crit">
    <section class="feuillet">
      <ol class="crit__liste">
        <li v-for="(lC, lI) in lCriteres" :key="lC.id" class="crit__ligne">
          <div class="crit__textes">
            <TexteSurPlace :model-value="lC.nom" requis titre="Nom du critère" class="crit__nom" @valider="(pT) => maj(lC.id, { nom: pT })" />
            <TexteSurPlace :model-value="lC.description" placeholder="Ce qu’on entend par là…" titre="Précision" class="crit__desc" @valider="(pT) => maj(lC.id, { description: pT })" />
          </div>
          <div class="crit__poids">
            <span class="t-capitales">Poids {{ lC.poids }} sur 5</span>
            <span class="crit__points" role="radiogroup" :aria-label="`Importance de ${lC.nom}`">
              <button v-for="lP in 5" :key="lP" type="button" role="radio" :aria-checked="lC.poids === lP" :title="IMPORTANCES[lP - 1]" :class="{ plein: lP <= lC.poids }" @click="maj(lC.id, { poids: lP })"><i /></button>
            </span>
            <span class="crit__importance">{{ IMPORTANCES[lC.poids - 1] }}, {{ Math.round((lC.poids / lTotal) * 100) }} % du score</span>
          </div>
          <MListe :model-value="lC.calcul" :options="CALCULS_TRAITEUR" libelle="Note" compact @update:model-value="(pV) => maj(lC.id, { calcul: pV })" />
          <MCase :model-value="lC.surCarte" class="crit__carte" @update:model-value="(pV) => maj(lC.id, { surCarte: pV })">Noter depuis la liste</MCase>
          <span class="crit__gestes">
            <MBoutonIcone icone="chevronH" titre="Monter" :disabled="lI === 0" @click="deplacer(lI, -1)" />
            <MBoutonIcone icone="chevronB" titre="Descendre" :disabled="lI === lCriteres.length - 1" @click="deplacer(lI, 1)" />
            <MBoutonIcone icone="poubelle" titre="Supprimer" danger @click="retirer(lC)" />
          </span>
        </li>
      </ol>
      <form class="crit__ajout" @submit.prevent="ajouter">
        <MIcone nom="plus" :taille="16" />
        <input v-model="lNouveau" placeholder="Pièce montée, bar à fromages, menu enfants…" aria-label="Nouveau critère" autocomplete="off">
        <MBouton type="submit" taille="petit" variante="trait" :disabled="!lNouveau.trim()">Ajouter</MBouton>
      </form>
    </section>

    <aside class="feuillet crit__reglages">
      <h2 class="t-sous-titre">Pour calculer</h2>
      <MChamp :key="`c${reglages.convives}`" :model-value="reglages.convives" type="number" min="1" libelle="Nombre de convives" @change="(pE: any) => Number(pE.target.value) > 0 && regler({ convives: Math.round(Number(pE.target.value)) })" />
      <div class="crit__repas"><span class="t-capitales">Vaut 5 sur 5 jusqu’à, par personne</span><MontantSurPlace :model-value="reglages.prixIdeal" titre="Vaut 5 sur 5 jusqu’à, par personne" @valider="(pV) => regler({ prixIdeal: pV ?? 0 })" /></div>
      <div class="crit__repas"><span class="t-capitales">Vaut 1 sur 5 à partir de</span><MontantSurPlace :model-value="reglages.prixMax" titre="Vaut 1 sur 5 à partir de" @valider="(pV) => regler({ prixMax: pV ?? 0 })" /></div>
      <div class="crit__estims">
        <h3 class="t-sous-titre">Quand il ne le dit pas</h3>
        <p>Ce qu’on ajoute, par personne, si ce n’est pas compris et que le prix est inconnu.</p>
        <div class="crit__repas"><span class="t-capitales">Serveurs</span><MontantSurPlace :model-value="reglages.estimServeurs" titre="Serveurs" @valider="(pV) => regler({ estimServeurs: pV ?? 0 })" /></div>
        <div class="crit__repas"><span class="t-capitales">Vaisselle</span><MontantSurPlace :model-value="reglages.estimVaisselle" titre="Vaisselle" @valider="(pV) => regler({ estimVaisselle: pV ?? 0 })" /></div>
        <div class="crit__repas"><span class="t-capitales">Nappes et serviettes</span><MontantSurPlace :model-value="reglages.estimNappes" titre="Nappes et serviettes" @valider="(pV) => regler({ estimNappes: pV ?? 0 })" /></div>
      </div>
      <MChamp :key="`d${reglages.dureeMax}`" :model-value="reglages.dureeMax" type="number" min="31" libelle="Trop loin du château, en minutes" @change="(pE: any) => Number(pE.target.value) > 30 && regler({ dureeMax: Math.round(Number(pE.target.value)) })" />
      <p class="crit__explication">Score sur 100 : chaque critère vaut la moyenne de vos deux notes, ou la note calculée tant que personne n’a noté, multipliée par son poids. Une information inconnue compte 2 sur 5. Un prix lu dans un annuaire ou un avis, donc à confirmer, compte 3,5 au plus.</p>
    </aside>
  </div>
</template>

<style scoped>
.crit { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 22px; align-items: start; }
.crit__liste { list-style: none; margin: 0; padding: 0 20px; }
.crit__ligne { display: grid; grid-template-columns: 190px 200px minmax(0, 1fr) auto; gap: 6px 22px; align-items: center; padding: 14px 0; border-bottom: 1px dotted var(--lin-fonce); }
.crit__textes { display: contents; }
.crit__nom, .crit__desc { grid-column: 1 / -1; }
.crit__nom { font-family: var(--f-titre) !important; font-size: 20px !important; font-weight: 500 !important; }
.crit__desc { font-size: 13.5px !important; color: var(--terre) !important; }
.crit__points { display: flex; margin-left: -6px; }
.crit__points button { width: 28px; height: 32px; display: grid; place-items: center; background: none; border: 0; padding: 0; }
.crit__points i { width: 13px; height: 13px; border-radius: 50%; border: 1.2px solid var(--lin-fonce); transition: background var(--transition); }
.crit__points button:hover i { border-color: var(--brun); }
.crit__points .plein i { background: var(--sauge); border-color: var(--sauge-fonce); }
.crit__importance { display: block; font-size: 12.5px; color: var(--terre); }
.crit__gestes { display: flex; align-items: center; }
.crit__carte { align-self: end; padding-bottom: 5px; font-size: 13.5px; }
.crit__estims { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; border-top: 1px dashed var(--lin); }
.crit__estims p { font-size: 12.5px; color: var(--terre); }
.crit__estims h3 { font-size: 18px; }
.crit__ajout { display: flex; align-items: center; gap: 12px; padding: 12px 20px; color: var(--sauge-fonce); }
.crit__ajout input { flex: 1; min-width: 0; border: 0; border-bottom: 1px solid var(--lin); background: transparent; font: inherit; padding: 7px 0; outline: 0; color: var(--encre); }
.crit__ajout input:focus { border-color: var(--brun); }
.crit__ajout input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.crit__reglages { padding: 20px 22px 22px; display: flex; flex-direction: column; gap: 20px; }
.crit__repas :deep(input) { text-align: left; font-size: 18px; border-bottom: 1px solid var(--lin-fonce); }
.crit__repas p, .crit__explication { font-size: 12.5px; color: var(--terre); margin-top: 6px; }
.crit__explication { padding-top: 14px; border-top: 1px dashed var(--lin); margin: 0; }
@media (max-width: 1240px) { .crit { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .crit__liste, .crit__ajout { padding-left: 14px; padding-right: 14px; }
  .crit__ligne { grid-template-columns: 1fr auto; gap: 10px 12px; }
  .crit__nom { grid-column: 1 / -1; }
  .crit__poids { grid-column: 1 / -1; }
}
</style>
