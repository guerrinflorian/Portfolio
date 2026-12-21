<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Formulaire de réponse au faire-part : présence (deux grands choix), questions, mot aux mariés.
// Sert à la page invité (`/m/<jeton>`) et à la saisie manuelle des mariés (`mode="maries"` :
// libellés à la 3e personne, questions obligatoires non exigées, comme l'API).
// `envoyer` reçoit la réponse et lève une ErreurApi en cas de refus : l'erreur est rattachée à sa question.
import type { QuestionMariage, ReponseFairePart } from '~/composables/mariage/useFairePartQuestions'

const props = withDefaults(defineProps<{
  questions: QuestionMariage[]
  initiale?: ReponseFairePart | null
  prenom?: string
  maries?: string                 // « Florian & Lisa »
  mode?: 'invite' | 'maries'
  envoyer: (pR: { presence: boolean; reponses: Record<string, any>; message: string }) => Promise<void>
  libelleEnvoi?: string
}>(), { initiale: null, prenom: '', maries: 'Florian & Lisa', mode: 'invite', libelleEnvoi: '' })

const lPresence = ref<boolean | null>(props.initiale ? props.initiale.presence : null)
const lValeurs = reactive<Record<string, any>>(structuredClone(toRaw(props.initiale?.reponses ?? {})))
const lMessage = ref(props.initiale?.message ?? '')
const lErreurs = reactive<Record<string, string>>({})
const lErreurGenerale = ref('')
const lEnCours = ref(false)
const lId = useId()

const lVisibles = computed(() => props.questions.filter((pQ) => pQ.active !== false && (!pQ.siPresent || lPresence.value === true)))
const lEstMaries = computed(() => props.mode === 'maries')

function basculerMultiple(pQ: QuestionMariage, pOption: string, pCoche: boolean) {
  const lListe: string[] = Array.isArray(lValeurs[pQ.id]) ? [...lValeurs[pQ.id]] : []
  lValeurs[pQ.id] = pCoche ? [...new Set([...lListe, pOption])] : lListe.filter((pX) => pX !== pOption)
  delete lErreurs[pQ.id]
}
function choisir(pQ: QuestionMariage, pV: any) { lValeurs[pQ.id] = pV; delete lErreurs[pQ.id] }
function pas(pQ: QuestionMariage, pDelta: number) {
  const lN = Number(lValeurs[pQ.id] ?? 0)
  choisir(pQ, Math.max(0, (Number.isFinite(lN) ? lN : 0) + pDelta))
}

function valider(): boolean {
  Object.keys(lErreurs).forEach((pK) => delete lErreurs[pK])
  lErreurGenerale.value = ''
  if (lPresence.value === null) { lErreurGenerale.value = lEstMaries.value ? 'Indiquez si l’invité vient.' : 'Dites-nous d’abord si vous serez des nôtres.'; return false }
  if (!lEstMaries.value) {
    for (const lQ of lVisibles.value) if (lQ.obligatoire && valeurVide(lValeurs[lQ.id])) lErreurs[lQ.id] = 'Merci de répondre à cette question.'
  }
  for (const lQ of lVisibles.value) {
    if (lQ.type === 'nombre' && !valeurVide(lValeurs[lQ.id]) && !Number.isFinite(Number(lValeurs[lQ.id]))) lErreurs[lQ.id] = 'Un nombre est attendu.'
  }
  if (Object.keys(lErreurs).length) { lErreurGenerale.value = 'Il manque une ou deux réponses, signalées ci-dessus.'; return false }
  return true
}

async function soumettre() {
  if (!valider()) {
    nextTick(() => document.querySelector(`#${CSS.escape(lId)} .fpf-q--erreur, #${CSS.escape(lId)} .fpf-presence--erreur`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    return
  }
  // N'envoie que les questions visibles et remplies, avec le bon type.
  const lReponses: Record<string, any> = {}
  for (const lQ of lVisibles.value) {
    const lV = lValeurs[lQ.id]
    if (valeurVide(lV)) continue
    lReponses[lQ.id] = lQ.type === 'nombre' ? Number(lV) : typeof lV === 'string' ? lV.trim() : lV
  }
  lEnCours.value = true
  try {
    await props.envoyer({ presence: lPresence.value!, reponses: lReponses, message: lMessage.value.trim() })
  } catch (pErr: any) {
    const lChamp: string | undefined = pErr?.champ
    const lQid = lChamp?.startsWith('reponses.') ? lChamp.slice(9) : null
    if (lQid) lErreurs[lQid] = pErr.message
    lErreurGenerale.value = pErr?.statut === 429
      ? 'Beaucoup d’essais en peu de temps : merci de patienter quelques minutes.'
      : (pErr?.message || 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.')
  } finally { lEnCours.value = false }
}

const lLibelleEnvoi = computed(() => props.libelleEnvoi || (lEstMaries.value ? 'Enregistrer la réponse' : props.initiale ? 'Mettre à jour ma réponse' : 'Envoyer ma réponse'))
</script>

<template>
  <form :id="lId" class="fpf" novalidate @submit.prevent="soumettre">
    <fieldset class="fpf-presence" :class="{ 'fpf-presence--erreur': lErreurGenerale && lPresence === null }">
      <legend class="fpf-legende" :class="{ 'fpf-legende--cachee': !lEstMaries }">{{ lEstMaries ? 'Présence' : 'Serez-vous des nôtres ?' }}</legend>
      <div class="fpf-presence__choix" role="radiogroup">
        <button
          type="button" role="radio" class="fpf-choix" :class="{ 'fpf-choix--oui': lPresence === true, 'fpf-choix--eteint': lPresence === false }"
          :aria-checked="lPresence === true" @click="lPresence = true; lErreurGenerale = ''"
        >
          <svg class="fpf-choix__signe" viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12" />
            <path v-if="lPresence === true" d="M8.5 14.5l3.8 3.8 7.4-8.2" class="fpf-choix__trace" />
          </svg>
          <span class="fpf-choix__texte">
            <span class="fpf-choix__surtitre">{{ lEstMaries ? 'Présent·e' : 'Avec joie' }}</span>
            <span class="fpf-choix__titre">{{ lEstMaries ? 'Viendra' : 'Je serai là' }}</span>
          </span>
        </button>
        <button
          type="button" role="radio" class="fpf-choix" :class="{ 'fpf-choix--non': lPresence === false, 'fpf-choix--eteint': lPresence === true }"
          :aria-checked="lPresence === false" @click="lPresence = false; lErreurGenerale = ''"
        >
          <svg class="fpf-choix__signe" viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="12" />
            <path v-if="lPresence === false" d="M9.5 18.5l9-9" class="fpf-choix__trace" />
          </svg>
          <span class="fpf-choix__texte">
            <span class="fpf-choix__surtitre">{{ lEstMaries ? 'Absent·e' : 'À regret' }}</span>
            <span class="fpf-choix__titre">{{ lEstMaries ? 'Ne viendra pas' : 'Je ne pourrai pas venir' }}</span>
          </span>
        </button>
      </div>
    </fieldset>

    <TransitionGroup name="fpf-q" tag="div" class="fpf-questions">
      <fieldset v-for="lQ in lVisibles" :key="lQ.id" class="fpf-q" :class="{ 'fpf-q--erreur': lErreurs[lQ.id] }">
        <legend class="fpf-q__libelle">
          {{ typo(lQ.libelle) }}<span v-if="lQ.obligatoire && !lEstMaries" class="fpf-q__requis" aria-label="obligatoire">*</span>
        </legend>
        <p v-if="lQ.aide" class="fpf-q__aide">{{ lQ.aide }}</p>

        <MChamp v-if="lQ.type === 'texte_court'" :model-value="lValeurs[lQ.id]" :aria-label="lQ.libelle" @update:model-value="choisir(lQ, $event)" />
        <MChamp v-else-if="lQ.type === 'texte_long'" type="textarea" :lignes="3" :model-value="lValeurs[lQ.id]" @update:model-value="choisir(lQ, $event)" />

        <div v-else-if="lQ.type === 'choix_unique'" class="fpf-options" role="radiogroup">
          <MCase v-for="lO in lQ.options" :key="lO.id" rond :libelle="lO.libelle" :model-value="lValeurs[lQ.id] === lO.id" @update:model-value="choisir(lQ, lO.id)" />
        </div>
        <div v-else-if="lQ.type === 'choix_multiple'" class="fpf-options">
          <MCase
            v-for="lO in lQ.options" :key="lO.id" :libelle="lO.libelle"
            :model-value="Array.isArray(lValeurs[lQ.id]) && lValeurs[lQ.id].includes(lO.id)"
            @update:model-value="basculerMultiple(lQ, lO.id, $event)"
          />
        </div>
        <div v-else-if="lQ.type === 'oui_non'" class="fpf-options fpf-options--ligne" role="radiogroup">
          <MCase rond libelle="Oui" :model-value="lValeurs[lQ.id] === true" @update:model-value="choisir(lQ, true)" />
          <MCase rond libelle="Non" :model-value="lValeurs[lQ.id] === false" @update:model-value="choisir(lQ, false)" />
        </div>
        <div v-else-if="lQ.type === 'nombre'" class="fpf-nombre">
          <button type="button" class="fpf-nombre__pas" aria-label="Un de moins" @click="pas(lQ, -1)"><MIcone nom="moins" :taille="16" /></button>
          <input
            class="fpf-nombre__saisie" type="number" inputmode="numeric" min="0" :aria-label="lQ.libelle"
            :value="lValeurs[lQ.id] ?? ''" placeholder="0"
            @input="choisir(lQ, ($event.target as HTMLInputElement).value === '' ? null : Number(($event.target as HTMLInputElement).value))"
          >
          <button type="button" class="fpf-nombre__pas" aria-label="Un de plus" @click="pas(lQ, 1)"><MIcone nom="plus" :taille="16" /></button>
        </div>
        <p v-if="lErreurs[lQ.id]" class="fpf-q__erreur" role="alert">{{ lErreurs[lQ.id] }}</p>
      </fieldset>
    </TransitionGroup>

    <div v-if="lPresence !== null" class="fpf-q fpf-mot">
      <label class="fpf-q__libelle" :for="`${lId}-mot`">{{ lEstMaries ? 'Message laissé' : `Un mot pour ${maries}` }} <span class="fpf-q__facultatif">facultatif</span></label>
      <textarea :id="`${lId}-mot`" v-model="lMessage" class="fpf-mot__saisie" rows="4" maxlength="2000" :placeholder="lEstMaries ? '' : 'Quelques mots, un souvenir, une chanson…'" />
    </div>

    <p v-if="lErreurGenerale" class="fpf-erreur" role="alert"><MIcone nom="alerte" :taille="16" />{{ lErreurGenerale }}</p>

    <div class="fpf-envoi">
      <MBouton type="submit" variante="encre" :charge="lEnCours" bloc icone-apres="fleche">{{ lLibelleEnvoi }}</MBouton>
      <slot name="apres-envoi" />
    </div>
  </form>
</template>

<style scoped>
.fpf { display: flex; flex-direction: column; gap: 26px; }
.fpf-presence { border: 0; padding: 0; margin: 0; min-width: 0; }
.fpf-legende { font-family: var(--f-titre); font-style: italic; font-size: 22px; line-height: 1.2; margin-bottom: 14px; padding: 0; color: var(--encre); }
.fpf-legende--cachee { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); margin: 0; }
.fpf-presence__choix { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@container (max-width: 520px) { .fpf-legende--cachee { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); margin: 0; }
.fpf-presence__choix { grid-template-columns: 1fr; } }
.fpf-choix {
  display: flex; align-items: center; gap: 14px; min-height: 76px; padding: 14px 18px; text-align: left;
  background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); color: var(--encre);
  transition: border-color var(--transition), background var(--transition), opacity var(--transition), box-shadow var(--transition);
  -webkit-tap-highlight-color: transparent;
}
.fpf-choix:hover { border-color: var(--brun); }
.fpf-choix--oui { border-color: var(--sauge-fonce); box-shadow: inset 0 0 0 1px var(--sauge-fonce); background: #f4f5ec; }
.fpf-choix--non { border-color: var(--brun); box-shadow: inset 0 0 0 1px var(--brun); }
.fpf-choix--eteint { opacity: 0.62; }
.fpf-choix__signe { width: 28px; height: 28px; flex-shrink: 0; fill: none; stroke: var(--brun); stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; }
.fpf-choix--oui .fpf-choix__signe { stroke: var(--sauge-fonce); }
.fpf-choix__trace { stroke-width: 1.8; stroke-dasharray: 24; animation: fpf-trace 280ms ease-out both; }
@keyframes fpf-trace { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
.fpf-choix__texte { display: flex; flex-direction: column; gap: 1px; }
.fpf-choix__surtitre { font-size: 11px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: var(--terre); }
.fpf-choix__titre { font-family: var(--f-titre); font-size: 22px; line-height: 1.15; font-weight: 500; }
.fpf-presence--erreur .fpf-choix { border-color: var(--brique); }

.fpf-questions { display: flex; flex-direction: column; gap: 26px; }
.fpf-q { border: 0; padding: 0; margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.fpf-q__libelle { padding: 0; font-family: var(--f-titre); font-size: 20px; line-height: 1.25; font-weight: 500; color: var(--encre); }
.fpf-q__requis { color: var(--brique); margin-left: 4px; font-family: var(--f-texte); font-size: 15px; }
.fpf-q__facultatif { font-family: var(--f-texte); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--sable); margin-left: 6px; font-weight: 400; }
.fpf-q__aide { margin: -4px 0 0; font-size: 13.5px; color: var(--terre); }
.fpf-q__erreur { margin: 0; font-size: 13px; color: var(--brique); }
.fpf-options { display: flex; flex-direction: column; }
.fpf-options :deep(.m-case) { padding: 11px 0; border-bottom: 1px dashed var(--lin); font-size: 15.5px; min-height: 44px; align-items: center; }
.fpf-options :deep(.m-case__boite) { margin-top: 0; }
.fpf-options--ligne { flex-direction: row; gap: 32px; }
.fpf-options--ligne :deep(.m-case) { border-bottom: 0; }
.fpf-nombre { display: flex; align-items: center; gap: 0; align-self: flex-start; border: 1px solid var(--lin-fonce); border-radius: var(--r); background: var(--papier-clair); }
.fpf-nombre__pas { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; color: var(--brun); }
.fpf-nombre__pas:hover { background: var(--papier-fonce); }
.fpf-nombre__saisie {
  width: 64px; height: 44px; text-align: center; border: 0; border-left: 1px solid var(--lin); border-right: 1px solid var(--lin);
  background: transparent; font-family: var(--f-titre); font-size: 22px; color: var(--encre); -moz-appearance: textfield;
}
.fpf-nombre__saisie::-webkit-outer-spin-button, .fpf-nombre__saisie::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.fpf-mot__saisie {
  width: 100%; resize: vertical; min-height: 110px; padding: 12px 14px; font: inherit; font-family: var(--f-titre); font-size: 18px; line-height: 1.45;
  color: var(--encre); border: 1px solid var(--lin-fonce); border-radius: var(--r); outline: none;
  /* papier ligné : un filet tous les 26 px */
  background: var(--papier-clair) repeating-linear-gradient(transparent 0 25px, var(--lin) 25px 26px);
  background-attachment: local; background-position: 0 11px;
}
.fpf-mot__saisie:focus { border-color: var(--brun); }
.fpf-mot__saisie::placeholder { color: var(--sable); font-style: italic; }
.fpf-erreur { margin: 0; display: flex; gap: 8px; align-items: flex-start; color: var(--brique); font-size: 14px; }
.fpf-erreur .m-icone { margin-top: 2px; flex-shrink: 0; }
.fpf-envoi { display: flex; flex-direction: column; gap: 12px; }
.fpf-envoi :deep(.m-bouton) { min-height: 50px; }

.fpf-q-enter-active, .fpf-q-leave-active { transition: opacity 220ms, transform 220ms; }
.fpf-q-enter-from, .fpf-q-leave-to { opacity: 0; transform: translateY(6px); }
</style>
