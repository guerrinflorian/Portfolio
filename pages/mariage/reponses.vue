<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// V. Réponses — qui vient, qui manque à l'appel, ce que les invités ont répondu aux questions,
// les mots laissés aux mariés. Saisie manuelle d'une réponse reçue par téléphone (?saisie=<id>), export CSV.
import type { QuestionMariage, ReponseFairePart } from '~/composables/mariage/useFairePartQuestions'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Réponses · Carnet de mariage' })

interface Invite {
  id: number; prenom: string; nom: string; type: string; cote: string; etat: 'sur' | 'peut_etre' | 'non'
  jeton: string; envoyeLe: string | null; vuLe: string | null; reponse: ReponseFairePart | null
}

const lRoute = useRoute()
const lRouteur = useRouter()
const lApi = useApiMariage()
const { toast, erreur } = useToast()
const { confirmer } = useConfirmation()
const { parametres, charger: chargerParametres, maries } = useParametresMariage()
const { liste: lInvites, charger: chargerInvites, remplacer, enCours } = useRessourceMariage<Invite>('invites', '/admin/invites', 'invites')
const { liste: lQuestions, charger: chargerQuestions } = useQuestionsMariage()

onMounted(async () => {
  await Promise.all([chargerInvites(true), chargerQuestions(true), chargerParametres().catch(() => null)])
  const lSaisie = Number(lRoute.query.saisie)
  if (lSaisie) ouvrirSaisie(lSaisie)
})

// ── Filtres ──
const lCote = ref<string>('tous')
const lType = ref<string | null>(null)
const lOptionsCote = computed(() => [
  { valeur: 'tous', libelle: 'Tous' },
  { valeur: 'florian', libelle: `Côté ${maries.value.prenom1}` },
  { valeur: 'lisa', libelle: `Côté ${maries.value.prenom2}` },
  { valeur: 'commun', libelle: 'Communs' },
])
const lTypes = computed(() => [...new Set([...(parametres.value.typesInvite ?? []), ...lInvites.value.map((pI) => pI.type).filter(Boolean)])])

// Population : invités retenus (état ≠ « non », comme l'API) + quiconque a répondu.
// Les mariés (estMarie) ne reçoivent pas de faire-part : ils n'entrent pas dans les réponses.
const lConcernes = computed(() => lInvites.value.filter((pI) =>
  !pI.estMarie
  && (pI.etat !== 'non' || pI.reponse)
  && (lCote.value === 'tous' || pI.cote === lCote.value)
  && (!lType.value || pI.type === lType.value)))
const lPresents = computed(() => lConcernes.value.filter((pI) => pI.reponse?.presence === true))
const lAbsents = computed(() => lConcernes.value.filter((pI) => pI.reponse?.presence === false))
const lAttente = computed(() => lConcernes.value.filter((pI) => !pI.reponse).sort((pA, pB) => (pA.nom + pA.prenom).localeCompare(pB.nom + pB.prenom, 'fr')))
const lRepondus = computed(() => lConcernes.value.filter((pI) => pI.reponse).sort((pA, pB) => (pB.reponse!.modifieeLe ?? pB.reponse!.envoyeeLe ?? '').localeCompare(pA.reponse!.modifieeLe ?? pA.reponse!.envoyeeLe ?? '')))
const pc = (pN: number) => (lConcernes.value.length ? (pN / lConcernes.value.length) * 100 : 0)
const lTaux = computed(() => Math.round(pc(lPresents.value.length + lAbsents.value.length)))

// ── Agrégats par question ──
const lAgregats = computed(() => {
  const lTriees = [...lQuestions.value].sort((pA, pB) => pA.ordre - pB.ordre)
  return lTriees.map((pQ) => {
    const lPop = (pQ.siPresent ? lPresents.value : [...lPresents.value, ...lAbsents.value])
    const lAvec = lPop.filter((pI) => !valeurVide(pI.reponse?.reponses?.[pQ.id]))
    const lV = (pI: Invite) => pI.reponse!.reponses[pQ.id]
    let lLignes: { libelle: string; n: number }[] = []
    let lTextes: { id: number; nom: string; texte: string }[] = []
    let lNombre: { total: number; moyenne: number } | null = null
    if (pQ.type === 'choix_unique' || pQ.type === 'choix_multiple') {
      lLignes = pQ.options.map((pO) => ({ libelle: pO.libelle, n: lAvec.filter((pI) => (Array.isArray(lV(pI)) ? lV(pI).includes(pO.id) : lV(pI) === pO.id)).length }))
    } else if (pQ.type === 'oui_non') {
      lLignes = [{ libelle: 'Oui', n: lAvec.filter((pI) => lV(pI) === true).length }, { libelle: 'Non', n: lAvec.filter((pI) => lV(pI) === false).length }]
    } else if (pQ.type === 'nombre') {
      const lTotal = lAvec.reduce((pS, pI) => pS + Number(lV(pI) || 0), 0)
      lNombre = { total: lTotal, moyenne: lAvec.length ? lTotal / lAvec.length : 0 }
    } else {
      lTextes = lAvec.map((pI) => ({ id: pI.id, nom: `${pI.prenom} ${pI.nom}`.trim(), texte: String(lV(pI)) }))
    }
    const lMax = Math.max(1, ...lLignes.map((pL) => pL.n))
    return { q: pQ, repondu: lAvec.length, population: lPop.length, lignes: lLignes.map((pL) => ({ ...pL, part: pL.n / lMax })), textes: lTextes, nombre: lNombre }
  }).filter((pA) => pA.q.active || pA.repondu > 0)
})
// « jeudi 1 juillet 2027 » → « jeudi 1er juillet 2027 »
const lDateLimite = computed(() => dateLongue(parametres.value.dateLimiteReponse).replace(/(^|\s)1 /, (_pT, pA) => `${pA}1er `))
const lDeplies = ref(new Set<number>())
const lMots = computed(() => lRepondus.value.filter((pI) => pI.reponse?.message?.trim()))

function etatAttente(pI: Invite) {
  if (pI.vuLe) return { sorte: 'vu' as const, texte: `a ouvert son faire-part ${depuis(pI.vuLe)}` }
  if (pI.envoyeLe) return { sorte: 'envoye' as const, texte: `faire-part remis ${depuis(pI.envoyeLe)}` }
  return { sorte: 'attente' as const, texte: 'faire-part pas encore remis' }
}
const nomComplet = (pI: Invite) => `${pI.prenom} ${pI.nom}`.trim()
const nombreFr = (pN: number) => pN.toLocaleString('fr-FR', { maximumFractionDigits: 1 })

// ── Saisie manuelle ──
const lSaisieId = ref<number | null>(null)
const lSaisieOuverte = ref(false)
const lInviteSaisi = computed(() => lInvites.value.find((pI) => pI.id === lSaisieId.value) ?? null)
const lOptionsInvites = computed(() => lInvites.value.filter((pI) => !pI.estMarie).sort((pA, pB) => (pA.nom + pA.prenom).localeCompare(pB.nom + pB.prenom, 'fr'))
  .map((pI) => ({ valeur: pI.id, libelle: `${pI.nom ? `${pI.nom} ` : ''}${pI.prenom}${pI.reponse ? (pI.reponse.presence ? ' — vient' : ' — ne vient pas') : ''}` })))
function ouvrirSaisie(pId: number | null = null) { lSaisieId.value = pId; lSaisieOuverte.value = true }
function fermerSaisie() {
  lSaisieOuverte.value = false
  if (lRoute.query.saisie) lRouteur.replace({ query: { ...lRoute.query, saisie: undefined } })
}
async function enregistrerSaisie(pR: { presence: boolean; reponses: Record<string, any>; message: string }) {
  if (!lInviteSaisi.value) throw new Error('Choisissez d’abord un invité.')
  const lI = await lApi.put<Invite>(`/admin/invites/${lInviteSaisi.value.id}/reponse`, pR)
  remplacer([lI])
  toast(`Réponse de ${lI.prenom} enregistrée`)
  fermerSaisie()
}
async function remettreEnAttente() {
  const lI = lInviteSaisi.value; if (!lI) return
  if (!await confirmer({ titre: 'Remettre en attente ?', message: `La réponse de ${nomComplet(lI)} sera effacée.`, valider: 'Effacer la réponse', danger: true })) return
  try {
    const lR = await lApi.del<Invite>(`/admin/invites/${lI.id}/reponse`)
    remplacer([lR]); toast('Réponse effacée'); fermerSaisie()
  } catch (pErr) { erreur(pErr) }
}

// ── Export CSV (cookie de session → fetch + blob) ──
const lExport = ref(false)
async function exporter() {
  lExport.value = true
  try {
    const lR = await fetch(`${lApi.base}/admin/invites/export.csv`, { credentials: 'include' })
    if (!lR.ok) throw new Error(lR.status === 401 ? 'Session expirée : reconnectez-vous.' : `Export impossible (erreur ${lR.status}).`)
    const lBlob = await lR.blob()
    const lUrl = URL.createObjectURL(lBlob)
    const lA = document.createElement('a')
    lA.href = lUrl; lA.download = `reponses-mariage-${aujourdhui()}.csv`
    document.body.appendChild(lA); lA.click(); lA.remove()
    setTimeout(() => URL.revokeObjectURL(lUrl), 2000)
  } catch (pErr: any) { erreur(pErr?.message ? pErr : new Error('Le serveur du carnet ne répond pas.')) } finally { lExport.value = false }
}
</script>

<template>
  <div class="fpr">
    <MEntete chapitre="V" titre="Réponses" sous-titre="Qui sera là, qui manque à l’appel, et tout ce que vos invités vous ont dit.">
      <MBouton variante="trait" icone="telecharger" :charge="lExport" @click="exporter">Export CSV</MBouton>
      <MBouton variante="encre" icone="crayon" @click="ouvrirSaisie()">Saisir une réponse</MBouton>
    </MEntete>

    <div class="fpr-filtres">
      <MSegment v-model="lCote" :options="lOptionsCote" />
      <MListe v-model="lType" :options="lTypes" vide="Tous les types" compact class="fpr-filtres__type" />
    </div>

    <div v-if="enCours && !lInvites.length" class="fpr-attente t-italique">Lecture des réponses…</div>

    <template v-else>
      <!-- Synthèse : une phrase, une règle graduée -->
      <section class="fpr-synthese apparait">
        <div class="fpr-bilan">
          <p class="fpr-phrase">
            <span class="fpr-chiffre fpr-chiffre--oui">{{ lPresents.length }}</span> {{ lPresents.length > 1 ? 'viendront' : 'viendra' }},
            <span class="fpr-chiffre fpr-chiffre--non">{{ lAbsents.length }}</span> ne {{ lAbsents.length > 1 ? 'pourront' : 'pourra' }} pas,
            <span class="fpr-chiffre">{{ lAttente.length }}</span> {{ lAttente.length > 1 ? 'n’ont' : 'n’a' }} pas encore répondu.
          </p>
          <div class="fpr-regle" role="img" :aria-label="`${lTaux} % de réponses reçues`">
            <span class="fpr-regle__oui" :style="{ width: `${pc(lPresents.length)}%` }" />
            <span class="fpr-regle__non" :style="{ width: `${pc(lAbsents.length)}%` }" />
          </div>
          <p class="fpr-legende">
            <MStatut sorte="oui" texte="présents" /><MStatut sorte="non" texte="absents" /><MStatut sorte="attente" texte="en attente" />
            <span class="pousse" /><span class="t-discret">{{ lTaux }} % de réponses sur {{ pluriel(lConcernes.length, 'invité') }}</span>
          </p>
          <p class="fpr-couverts">
            <b>{{ lPresents.length + lInvites.filter((pI) => pI.estMarie).length }}</b> couverts confirmés, vous deux compris<template v-if="lAttente.length"> — jusqu’à {{ lPresents.length + lAttente.length + lInvites.filter((pI) => pI.estMarie).length }} si tous ceux en attente viennent</template>.
          </p>
          <p v-if="parametres.dateLimiteReponse" class="t-discret">
            Réponses attendues jusqu’au <FairePartTexte :texte="lDateLimite" /><template v-if="parametres.reponsesOuvertes === false"> — <b>réponses fermées</b></template>.
          </p>
        </div>

        <aside class="feuillet fpr-manquent">
          <header class="feuillet-tete"><h2 class="t-sous-titre">En attente</h2><span class="t-discret">{{ lAttente.length }}</span></header>
          <ul v-if="lAttente.length" class="fpr-manquent__liste">
            <li v-for="lI in lAttente" :key="lI.id" class="fpr-manquent__ligne">
              <MCote :cote="lI.cote" />
              <NuxtLink :to="`/mariage/invites?fiche=${lI.id}`" class="fpr-manquent__nom pousse">
                <span>{{ nomComplet(lI) }}</span>
                <MStatut :sorte="etatAttente(lI).sorte" :texte="etatAttente(lI).texte" class="fpr-manquent__etat" />
              </NuxtLink>
              <MBoutonIcone icone="crayon" :titre="`Saisir la réponse de ${lI.prenom}`" @click="ouvrirSaisie(lI.id)" />
            </li>
          </ul>
          <p v-else class="fpr-manquent__vide t-italique">Tout le monde a répondu.</p>
        </aside>
      </section>

      <!-- Par question -->
      <section v-if="lAgregats.length" class="fpr-section">
        <h2 class="fpr-titre">Ce qu’ils ont répondu</h2>
        <div class="fpr-questions">
          <article v-for="lA in lAgregats" :key="lA.q.id" class="feuillet fpr-q">
            <header class="feuillet-tete">
              <h3 class="fpr-q__libelle">{{ typo(lA.q.libelle) }}<em v-if="!lA.q.active" class="fpr-q__pause"> · en pause</em></h3>
              <span class="t-discret">{{ lA.repondu }}/{{ lA.population }}</span>
            </header>
            <div class="feuillet-corps">
              <ul v-if="lA.lignes.length" class="fpr-barres">
                <li v-for="lL in lA.lignes" :key="lL.libelle" class="fpr-barre">
                  <span class="fpr-barre__libelle">{{ lL.libelle }}</span>
                  <span class="fpr-barre__n">{{ lL.n }}</span>
                  <span class="fpr-barre__rail"><i :style="{ width: `${lL.part * 100}%` }" /></span>
                </li>
              </ul>
              <p v-else-if="lA.nombre" class="fpr-nombre">
                <span class="fpr-chiffre">{{ nombreFr(lA.nombre.total) }}</span> au total
                <span class="t-discret">· moyenne {{ nombreFr(lA.nombre.moyenne) }} sur {{ pluriel(lA.repondu, 'réponse') }}</span>
              </p>
              <ul v-else-if="lA.textes.length" class="fpr-textes">
                <li v-for="lT in (lDeplies.has(lA.q.id) ? lA.textes : lA.textes.slice(0, 5))" :key="lT.id"><span class="fpr-textes__texte">{{ lT.texte }}</span><span class="fpr-textes__nom">{{ lT.nom }}</span></li>
              </ul>
              <button v-if="lA.textes.length > 5 && !lDeplies.has(lA.q.id)" type="button" class="fpr-plus" @click="lDeplies = new Set([...lDeplies, lA.q.id])">
                Voir les {{ lA.textes.length - 5 }} autres
              </button>
              <p v-if="!lA.lignes.length && !lA.nombre && !lA.textes.length" class="t-discret t-italique">Pas encore de réponse.</p>
            </div>
          </article>
        </div>
      </section>

      <!-- Mots aux mariés -->
      <section v-if="lMots.length" class="fpr-section">
        <h2 class="fpr-titre">Les mots qu’ils vous ont laissés</h2>
        <div class="fpr-mots">
          <figure v-for="(lI, lN) in lMots" :key="lI.id" class="fpr-mot" :style="{ transform: `rotate(${((lN * 37) % 5 - 2) * 0.35}deg)` }">
            <blockquote>{{ lI.reponse!.message }}</blockquote>
            <figcaption><span>{{ nomComplet(lI) }}</span><span class="t-discret">{{ depuis(lI.reponse!.modifieeLe ?? lI.reponse!.envoyeeLe) }}</span></figcaption>
          </figure>
        </div>
      </section>

      <!-- Registre des réponses -->
      <section class="fpr-section">
        <h2 class="fpr-titre">Le registre</h2>
        <div v-if="lRepondus.length" class="feuillet fpr-registre">
          <table class="registre">
            <thead><tr><th>Invité</th><th>Réponse</th><th class="masque-mobile">Reçue</th><th /></tr></thead>
            <tbody>
              <tr v-for="lI in lRepondus" :key="lI.id">
                <td><NuxtLink :to="`/mariage/invites?fiche=${lI.id}`" class="fpr-lien">{{ nomComplet(lI) }}</NuxtLink></td>
                <td><MStatut :sorte="lI.reponse!.presence ? 'oui' : 'non'" :texte="lI.reponse!.presence ? 'vient' : 'ne vient pas'" /></td>
                <td class="masque-mobile t-discret">{{ depuis(lI.reponse!.modifieeLe ?? lI.reponse!.envoyeeLe) }}</td>
                <td class="num"><MBoutonIcone icone="crayon" :titre="`Corriger la réponse de ${lI.prenom}`" @click="ouvrirSaisie(lI.id)" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <MVide v-else titre="Aucune réponse pour l’instant" texte="Elles arriveront ici dès que vos invités auront scanné leur faire-part." dessin="enveloppe" />
      </section>
    </template>

    <MTiroir :ouvert="lSaisieOuverte" :titre="lInviteSaisi ? nomComplet(lInviteSaisi) : 'Saisir une réponse'" surtitre="Réponse reçue de vive voix" :largeur="500" @fermer="fermerSaisie">
      <div class="fpr-saisie">
        <MListe v-model="lSaisieId" :options="lOptionsInvites" vide="Choisir un invité…" libelle="Invité" />
        <p v-if="lInviteSaisi?.reponse" class="t-discret">
          Réponse actuelle : {{ lInviteSaisi.reponse.presence ? 'vient' : 'ne vient pas' }}, {{ depuis(lInviteSaisi.reponse.modifieeLe ?? lInviteSaisi.reponse.envoyeeLe) }}.
        </p>
        <FairePartFormulaire
          v-if="lInviteSaisi" :key="lInviteSaisi.id" mode="maries" :questions="lQuestions.filter((pQ) => pQ.active).sort((pA, pB) => pA.ordre - pB.ordre)"
          :initiale="lInviteSaisi.reponse" :prenom="lInviteSaisi.prenom" :envoyer="enregistrerSaisie"
        >
          <template #apres-envoi>
            <MBouton v-if="lInviteSaisi.reponse" variante="discret" taille="petit" icone="annuler" @click="remettreEnAttente">Remettre en attente</MBouton>
          </template>
        </FairePartFormulaire>
      </div>
    </MTiroir>
  </div>
</template>

<style scoped>
.fpr-filtres { display: flex; align-items: flex-end; gap: 24px; margin-top: 22px; flex-wrap: wrap; }
.fpr-filtres .m-segment { flex: 1; min-width: 0; }
.fpr-filtres__type { width: 200px; }
.fpr-attente { min-height: 30vh; display: grid; place-items: center; color: var(--terre); font-size: 20px; }

.fpr-synthese { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr); gap: 40px; margin-top: 34px; align-items: start; }
.fpr-bilan { display: flex; flex-direction: column; gap: 14px; padding-top: 6px; }
.fpr-phrase { margin: 0; font-family: var(--f-titre); font-size: 28px; line-height: 1.3; text-wrap: balance; }
.fpr-chiffre { font-family: var(--f-titre); font-weight: 500; font-size: 1.45em; line-height: 1; font-variant-numeric: lining-nums; }
.fpr-chiffre--oui { color: var(--sauge-fonce); }
.fpr-chiffre--non { color: var(--brique); }
/* Règle : un filet, deux segments pleins, le reste en attente */
.fpr-regle { display: flex; height: 10px; border: 1px solid var(--lin-fonce); border-radius: 1px; background: var(--papier-clair); overflow: hidden; }
.fpr-regle__oui { background: var(--sauge); transition: width 400ms; }
.fpr-regle__non { background: repeating-linear-gradient(135deg, var(--brique) 0 1.5px, transparent 1.5px 4px); border-left: 1px solid var(--papier-clair); transition: width 400ms; }
.fpr-legende { margin: 0; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 13px; }
.fpr-bilan > .t-discret { margin: 0; }

.fpr-manquent__liste { list-style: none; margin: 0; padding: 4px 12px 10px; max-height: 420px; overflow-y: auto; }
.fpr-manquent__ligne { display: flex; align-items: center; gap: 10px; padding: 6px 0; border-bottom: 1px dashed var(--lin); }
.fpr-manquent__ligne:last-child { border-bottom: 0; }
.fpr-manquent__nom { display: flex; flex-direction: column; text-decoration: none; min-width: 0; padding: 2px 0; }
.fpr-manquent__nom > span:first-child { font-size: 15px; }
.fpr-manquent__nom:hover > span:first-child { text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--lin-fonce); }
.fpr-manquent__etat { font-size: 12px; color: var(--terre); }
.fpr-manquent__vide { padding: 18px 22px; margin: 0; color: var(--terre); font-size: 18px; }

.fpr-section { margin-top: 54px; }
.fpr-titre { margin: 0 0 18px; font-family: var(--f-titre); font-weight: 500; font-size: 26px; display: flex; align-items: center; gap: 14px; }
.fpr-titre::after { content: ''; flex: 1; height: 1px; background: var(--lin); }
.fpr-questions { columns: 2 340px; column-gap: 20px; }
.fpr-q { break-inside: avoid; margin-bottom: 20px; display: block; }
.fpr-q__libelle { margin: 0; font-family: var(--f-titre); font-size: 19px; font-weight: 500; line-height: 1.25; }
.fpr-q__pause { font-weight: 400; color: var(--sable); font-size: 15px; }
.fpr-barres { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.fpr-barre { display: grid; grid-template-columns: 1fr auto; gap: 3px 12px; align-items: baseline; }
.fpr-barre__libelle { font-size: 14.5px; }
.fpr-barre__n { font-family: var(--f-titre); font-size: 20px; font-weight: 500; font-variant-numeric: lining-nums; }
.fpr-barre__rail { grid-column: 1 / -1; height: 1px; background: var(--lin); position: relative; }
.fpr-barre__rail i { position: absolute; left: 0; top: -1px; height: 3px; background: var(--brun); transition: width 400ms; }
.fpr-nombre { margin: 0; }
.fpr-textes { list-style: none; margin: 0; padding: 0; }
.fpr-plus { margin-top: 8px; background: none; border: 0; padding: 4px 0; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 4px; }
.fpr-textes li { display: flex; flex-direction: column; padding: 7px 0; border-bottom: 1px dashed var(--lin); }
.fpr-textes li:last-child { border-bottom: 0; }
.fpr-textes__texte { font-family: var(--f-titre); font-style: italic; font-size: 17px; line-height: 1.3; }
.fpr-textes__nom { font-size: 12px; color: var(--terre); }

.fpr-mots { columns: 3 240px; column-gap: 18px; }
.fpr-mot { break-inside: avoid; margin: 0 0 18px; padding: 18px 20px 14px; background: var(--papier-clair); border: 1px solid var(--lin); border-radius: var(--r); box-shadow: var(--ombre-feuillet); }
.fpr-mot blockquote { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 19px; line-height: 1.4; white-space: pre-line; }
.fpr-mot figcaption { margin-top: 12px; display: flex; justify-content: space-between; gap: 10px; font-size: 13px; border-top: 1px dashed var(--lin); padding-top: 8px; }
.fpr-registre { overflow-x: auto; }
.fpr-lien { text-decoration: none; }
.fpr-lien:hover { text-decoration: underline; text-underline-offset: 3px; }
.fpr-saisie { display: flex; flex-direction: column; gap: 18px; container-type: inline-size; }

@media (max-width: 900px) { .fpr-synthese { grid-template-columns: 1fr; gap: 26px; } }
@media (max-width: 720px) {
  .fpr-phrase { font-size: 23px; }
  .fpr-filtres { gap: 12px; }
  .fpr-filtres__type { width: 100%; }
}
.fpr-couverts { font-size: 14.5px; color: var(--terre); }
.fpr-couverts b { font-family: var(--f-titre); font-weight: 500; font-size: 22px; color: var(--brun); }
</style>
