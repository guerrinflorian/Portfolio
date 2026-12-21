<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Éditeur des questions du formulaire de réponse (API /admin/questions).
// Réordonner : glisser la poignée (souris ou doigt, pointer events), ou flèches haut/bas au clavier.
import { avecOptions, FP_TYPES_QUESTION, type OptionQuestion, type QuestionMariage, type TypeQuestion } from '~/composables/mariage/useFairePartQuestions'

const { liste, charger, creer, maj, supprimer, ordonner, enCours } = useQuestionsMariage()
const { confirmer } = useConfirmation()
const { toast } = useToast()
onMounted(() => charger())

const lTries = computed(() => [...liste.value].sort((pA, pB) => pA.ordre - pB.ordre || pA.id - pB.id))
const libelleType = (pT: TypeQuestion) => FP_TYPES_QUESTION.find((pX) => pX.valeur === pT)?.libelle ?? pT

// ── Édition (tiroir) ──
interface Brouillon { id: number | null; libelle: string; aide: string; type: TypeQuestion; options: OptionQuestion[]; obligatoire: boolean; siPresent: boolean; active: boolean }
const lBrouillon = ref<Brouillon | null>(null)
const lErreurLibelle = ref('')
const lEnregistrement = ref(false)

function nouvelle() {
  lErreurLibelle.value = ''
  lBrouillon.value = { id: null, libelle: '', aide: '', type: 'texte_court', options: [], obligatoire: false, siPresent: true, active: true }
}
function editer(pQ: QuestionMariage) {
  lErreurLibelle.value = ''
  lBrouillon.value = { id: pQ.id, libelle: pQ.libelle, aide: pQ.aide, type: pQ.type, options: pQ.options.map((pO) => ({ ...pO })), obligatoire: pQ.obligatoire, siPresent: pQ.siPresent, active: pQ.active }
}
watch(() => lBrouillon.value?.type, (pT) => {
  if (lBrouillon.value && pT && avecOptions(pT) && lBrouillon.value.options.length === 0) lBrouillon.value.options = [{ id: '', libelle: '' }, { id: '', libelle: '' }]
})
function ajouterOption() { lBrouillon.value?.options.push({ id: '', libelle: '' }); nextTick(() => { const lC = document.querySelectorAll<HTMLInputElement>('.fpq-option input'); lC[lC.length - 1]?.focus() }) }
function deplacerOption(pI: number, pD: number) {
  const lO = lBrouillon.value!.options; const lJ = pI + pD
  if (lJ < 0 || lJ >= lO.length) return
  ;[lO[pI], lO[lJ]] = [lO[lJ], lO[pI]]
}

async function enregistrer() {
  const lB = lBrouillon.value; if (!lB) return
  if (!lB.libelle.trim()) { lErreurLibelle.value = 'La question a besoin d’un intitulé.'; return }
  const lOptions = avecOptions(lB.type) ? lB.options.filter((pO) => pO.libelle.trim()).map((pO) => (pO.id ? { id: pO.id, libelle: pO.libelle.trim() } : { libelle: pO.libelle.trim() })) : []
  if (avecOptions(lB.type) && lOptions.length < 1) { toast('Ajoutez au moins un choix.', { sorte: 'erreur' }); return }
  const lCorps: any = { libelle: lB.libelle.trim(), aide: lB.aide.trim(), type: lB.type, options: lOptions, obligatoire: lB.obligatoire, siPresent: lB.siPresent, active: lB.active }
  lEnregistrement.value = true
  const lR = lB.id ? await maj(lB.id, lCorps) : await creer(lCorps)
  lEnregistrement.value = false
  if (lR) { lBrouillon.value = null; toast(lB.id ? 'Question enregistrée' : 'Question ajoutée') }
}
async function retirer(pQ: QuestionMariage) {
  const lOk = await confirmer({ titre: 'Supprimer cette question ?', message: `« ${pQ.libelle} » ne sera plus posée. Les réponses déjà données sont conservées dans l’export.`, valider: 'Supprimer', danger: true })
  if (!lOk) return
  if (await supprimer(pQ.id)) { lBrouillon.value = null; toast('Question supprimée') }
}
function retirerBrouillon() {
  const lQ = liste.value.find((pX) => pX.id === lBrouillon.value?.id)
  if (lQ) retirer(lQ)
}
async function basculerActive(pQ: QuestionMariage) { await maj(pQ.id, { active: !pQ.active }) }

// ── Glisser pour réordonner ──
const lOrdreGlisse = ref<number[] | null>(null)
const lGlisse = ref<number | null>(null)
const lListeEl = ref<HTMLElement | null>(null)
const lAffichees = computed(() => {
  if (!lOrdreGlisse.value) return lTries.value
  const lParId = new Map(lTries.value.map((pQ) => [pQ.id, pQ]))
  return lOrdreGlisse.value.map((pId) => lParId.get(pId)!).filter(Boolean)
})
function debutGlisse(pE: PointerEvent, pQ: QuestionMariage) {
  if (pE.button !== 0) return
  pE.preventDefault()
  lGlisse.value = pQ.id
  lOrdreGlisse.value = lTries.value.map((pX) => pX.id)
  window.addEventListener('pointermove', surGlisse)
  window.addEventListener('pointerup', finGlisse, { once: true })
  window.addEventListener('pointercancel', finGlisse, { once: true })
}
function surGlisse(pE: PointerEvent) {
  if (!lOrdreGlisse.value || lGlisse.value === null || !lListeEl.value) return
  // Position d'insertion : nombre de lignes (hors ligne glissée) dont le milieu est au-dessus du pointeur.
  const lAutres = [...lListeEl.value.querySelectorAll<HTMLElement>('[data-qid]')].filter((pL) => Number(pL.dataset.qid) !== lGlisse.value)
  let lCible = 0
  for (const lL of lAutres) { const lB = lL.getBoundingClientRect(); if (pE.clientY > lB.top + lB.height / 2) lCible++ }
  const lOrdre = lAutres.map((pL) => Number(pL.dataset.qid))
  lOrdre.splice(lCible, 0, lGlisse.value)
  if (lOrdre.join() !== lOrdreGlisse.value.join()) lOrdreGlisse.value = lOrdre
}
async function finGlisse() {
  window.removeEventListener('pointermove', surGlisse)
  window.removeEventListener('pointercancel', finGlisse)
  const lNouvel = lOrdreGlisse.value
  lGlisse.value = null; lOrdreGlisse.value = null
  if (lNouvel && lNouvel.join() !== lTries.value.map((pQ) => pQ.id).join()) await ordonner(lNouvel)
}
async function clavier(pE: KeyboardEvent, pQ: QuestionMariage) {
  const lD = pE.key === 'ArrowUp' ? -1 : pE.key === 'ArrowDown' ? 1 : 0
  if (!lD) return
  pE.preventDefault()
  const lIds = lTries.value.map((pX) => pX.id); const lI = lIds.indexOf(pQ.id); const lJ = lI + lD
  if (lJ < 0 || lJ >= lIds.length) return
  ;[lIds[lI], lIds[lJ]] = [lIds[lJ], lIds[lI]]
  await ordonner(lIds)
  nextTick(() => lListeEl.value?.querySelector<HTMLElement>(`[data-qid="${pQ.id}"] .fpq-poignee`)?.focus())
}
onBeforeUnmount(() => { window.removeEventListener('pointermove', surGlisse) })
</script>

<template>
  <div class="fpq">
    <p class="fpq__intro">Posées sous la question de présence, dans cet ordre. Celles marquées « si présent » ne s’affichent qu’aux invités qui viennent.</p>

    <ol v-if="lAffichees.length" ref="lListeEl" class="fpq__liste">
      <li
        v-for="(lQ, lI) in lAffichees" :key="lQ.id" :data-qid="lQ.id" class="fpq__ligne"
        :class="{ 'fpq__ligne--glisse': lGlisse === lQ.id, 'fpq__ligne--inactive': !lQ.active }"
      >
        <button
          type="button" class="fpq-poignee" :aria-label="`Déplacer « ${lQ.libelle} » (flèches haut et bas)`" title="Glisser pour déplacer"
          @pointerdown="debutGlisse($event, lQ)" @keydown="clavier($event, lQ)"
        ><MIcone nom="glisser" :taille="18" /></button>
        <button type="button" class="fpq__corps" @click="editer(lQ)">
          <span class="fpq__num">{{ lI + 1 }}.</span>
          <span class="fpq__texte">
            <span class="fpq__libelle">{{ lQ.libelle }}</span>
            <span class="fpq__meta">
              {{ libelleType(lQ.type) }}<template v-if="lQ.options.length"> · {{ pluriel(lQ.options.length, 'choix', 'choix') }}</template>
              <template v-if="lQ.obligatoire"> · obligatoire</template>
              <template v-if="lQ.siPresent"> · si présent</template>
              <template v-if="!lQ.active"> · <em>en pause</em></template>
            </span>
          </span>
        </button>
        <MBoutonIcone :icone="lQ.active ? 'oeil' : 'annuler'" :titre="lQ.active ? 'Mettre en pause (ne plus poser)' : 'Poser à nouveau'" @click="basculerActive(lQ)" />
        <MBoutonIcone icone="crayon" titre="Modifier" @click="editer(lQ)" />
      </li>
    </ol>
    <MVide v-else-if="!enCours" titre="Aucune question pour l’instant" texte="La présence est toujours demandée. Ajoutez ce que vous voulez savoir : régime, menu, hébergement…" dessin="liste" />

    <MBouton variante="trait" icone="plus" @click="nouvelle">Nouvelle question</MBouton>

    <MTiroir :ouvert="!!lBrouillon" :titre="lBrouillon?.id ? 'Modifier la question' : 'Nouvelle question'" surtitre="Formulaire de réponse" @fermer="lBrouillon = null">
      <div v-if="lBrouillon" class="fpq-edition">
        <MChamp v-model="lBrouillon.libelle" libelle="Question" requis :erreur="lErreurLibelle" placeholder="Votre plat pour le dîner" autofocus @update:model-value="lErreurLibelle = ''" />
        <MChamp v-model="lBrouillon.aide" libelle="Précision (facultatif)" placeholder="Une indication sous la question" />
        <MListe v-model="lBrouillon.type" libelle="Type de réponse" :options="FP_TYPES_QUESTION.map((pT) => ({ valeur: pT.valeur, libelle: `${pT.libelle} — ${pT.exemple}` }))" />
        <p v-if="lBrouillon.id" class="fpq-note">Changer le type d’une question déjà répondue peut rendre les anciennes réponses illisibles.</p>

        <div v-if="avecOptions(lBrouillon.type)" class="fpq-options">
          <p class="t-capitales">Choix proposés</p>
          <div v-for="(lO, lI) in lBrouillon.options" :key="lI" class="fpq-option">
            <span class="fpq-option__signe" :class="{ 'fpq-option__signe--rond': lBrouillon.type === 'choix_unique' }" aria-hidden="true" />
            <MChamp v-model="lO.libelle" compact :placeholder="`Choix ${lI + 1}`" class="pousse" @valider="ajouterOption" />
            <MBoutonIcone icone="chevronH" titre="Monter" :taille="30" :disabled="lI === 0" @click="deplacerOption(lI, -1)" />
            <MBoutonIcone icone="chevronB" titre="Descendre" :taille="30" :disabled="lI === lBrouillon.options.length - 1" @click="deplacerOption(lI, 1)" />
            <MBoutonIcone icone="croix" titre="Retirer ce choix" :taille="30" danger @click="lBrouillon.options.splice(lI, 1)" />
          </div>
          <MBouton variante="discret" taille="petit" icone="plus" @click="ajouterOption">Ajouter un choix</MBouton>
        </div>

        <div class="fpq-interrupteurs">
          <MInterrupteur v-model="lBrouillon.obligatoire" libelle="Réponse obligatoire" />
          <MInterrupteur v-model="lBrouillon.siPresent" libelle="Seulement si l’invité vient" />
          <MInterrupteur v-model="lBrouillon.active" libelle="Question posée (sinon en pause)" />
        </div>
      </div>
      <template #pied>
        <MBouton v-if="lBrouillon?.id" variante="danger" icone="poubelle" @click="retirerBrouillon">Supprimer</MBouton>
        <span class="pousse" />
        <MBouton variante="discret" @click="lBrouillon = null">Annuler</MBouton>
        <MBouton variante="encre" :charge="lEnregistrement" @click="enregistrer">Enregistrer</MBouton>
      </template>
    </MTiroir>
  </div>
</template>

<style scoped>
.fpq { display: flex; flex-direction: column; gap: 16px; align-items: flex-start; }
.fpq__intro { margin: 0; font-size: 13.5px; color: var(--terre); }
.fpq__liste { list-style: none; margin: 0; padding: 0; width: 100%; border-top: 1px solid var(--lin); }
.fpq__ligne { display: flex; align-items: center; gap: 4px; padding: 6px 0; border-bottom: 1px solid var(--lin); background: transparent; transition: background var(--transition); }
.fpq__ligne--glisse { background: var(--papier-clair); box-shadow: var(--ombre-feuillet); position: relative; z-index: 2; }
.fpq__ligne--inactive .fpq__libelle { color: var(--sable); text-decoration: line-through; text-decoration-color: var(--lin-fonce); }
.fpq-poignee { width: 36px; height: 44px; display: grid; place-items: center; flex-shrink: 0; background: none; border: 0; color: var(--sable); cursor: grab; touch-action: none; border-radius: var(--r); }
.fpq-poignee:hover { color: var(--brun); }
.fpq__ligne--glisse .fpq-poignee { cursor: grabbing; color: var(--brun); }
.fpq__corps { flex: 1; min-width: 0; display: flex; gap: 8px; align-items: baseline; text-align: left; background: none; border: 0; padding: 6px 4px; color: inherit; }
.fpq__num { font-family: var(--f-titre); font-style: italic; color: var(--sable); font-size: 16px; }
.fpq__texte { display: flex; flex-direction: column; min-width: 0; }
.fpq__libelle { font-family: var(--f-titre); font-size: 18px; line-height: 1.2; font-weight: 500; }
.fpq__meta { font-size: 12.5px; color: var(--terre); }
.fpq-edition { display: flex; flex-direction: column; gap: 20px; }
.fpq-note { margin: -10px 0 0; font-size: 12.5px; color: var(--ocre); }
.fpq-options { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.fpq-options .t-capitales { margin: 0 0 4px; }
.fpq-option { display: flex; align-items: center; gap: 6px; width: 100%; }
.fpq-option__signe { width: 13px; height: 13px; flex-shrink: 0; border: 1.25px solid var(--brun); border-radius: 1px; }
.fpq-option__signe--rond { border-radius: 50%; }
.fpq-interrupteurs { display: flex; flex-direction: column; gap: 14px; padding-top: 6px; border-top: 1px dashed var(--lin); }
</style>
