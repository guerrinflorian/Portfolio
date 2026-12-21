<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// II. Invités — le registre : ajout rapide, modification sur place, sélection groupée,
// et en bas la « ligne des comptes » qui sert aussi de filtre (clic sur un compte = filtrer).
import type { Invite, Cote, EtatInvite } from '~/composables/mariage/useInvitesMariage'
import { ETATS, COTES, etatReponse, nomComplet } from '~/composables/mariage/useInvitesMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Invités · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { parametres, maries } = useParametresMariage()
const { liste: lInvites, charger, creer, maj, lot, supprimerPlusieurs, chargee } = useInvitesMariage()
const { liste: lTables, charger: chargerTables } = useTablesMariage()
const { toast } = useToast()
const { confirmer } = useConfirmation()
const lLien = useLienInvitation()
const lApi = useApiMariage()

onMounted(() => { charger(); chargerTables() })

// ── Filtres ────────────────────────────────────────────────────────────────
type Reponse = 'oui' | 'non' | 'attente'
const lRecherche = ref('')
const lFiltres = reactive<{ cote: Cote | null; etat: EtatInvite | null; type: string | null; reponse: Reponse | null; place: 'oui' | 'non' | null; temoin: 'oui' | null }>({
  cote: null, etat: null, type: null, reponse: null, place: null, temoin: null,
})
type Dimension = keyof typeof lFiltres
const lFiltreActif = computed(() => Object.values(lFiltres).some((pV) => pV !== null) || !!lRecherche.value)

// Filtre initial depuis l'URL (liens du tableau de bord : ?reponse=attente, ?etat=peut_etre…)
for (const lCle of Object.keys(lFiltres) as Dimension[]) {
  const lV = lRoute.query[lCle]
  if (typeof lV === 'string' && lV) (lFiltres as any)[lCle] = lV
}

function valeurDe(pI: Invite, pD: Dimension): string {
  if (pI.estMarie && (pD === 'reponse' || pD === 'etat')) return 'marie'
  if (pD === 'reponse') return etatReponse(pI)
  if (pD === 'place') return pI.tableId ? 'oui' : 'non'
  if (pD === 'temoin') return pI.estTemoin ? 'oui' : 'non'
  return (pI as any)[pD]
}
function correspond(pI: Invite, pSauf?: Dimension) {
  for (const lD of Object.keys(lFiltres) as Dimension[]) {
    if (lD === pSauf || lFiltres[lD] === null) continue
    if (valeurDe(pI, lD) !== lFiltres[lD]) return false
  }
  if (lRecherche.value) {
    const lQ = normaliser(lRecherche.value)
    const lTexte = normaliser(`${pI.prenom} ${pI.nom} ${pI.foyer} ${pI.notes} ${pI.email} ${pI.type}`)
    if (!lQ.split(/\s+/).every((pMot) => lTexte.includes(pMot))) return false
  }
  return true
}
/** Compte « à facettes » : combien d'invités si on choisissait cette valeur, les autres filtres restant actifs. */
function compte(pD: Dimension, pValeur: string) {
  return lInvites.value.filter((pI) => correspond(pI, pD) && valeurDe(pI, pD) === pValeur).length
}
function basculer(pD: Dimension, pValeur: string) {
  (lFiltres as any)[pD] = lFiltres[pD] === pValeur ? null : pValeur
}
function toutEffacer() {
  for (const lD of Object.keys(lFiltres) as Dimension[]) lFiltres[lD] = null
  lRecherche.value = ''
}

// ── Tri ───────────────────────────────────────────────────────────────────
type Tri = 'nom' | 'type' | 'cote' | 'etat' | 'reponse' | 'ajout' | 'foyer'
const lTri = ref<Tri>('nom')
const lSens = ref<1 | -1>(1)
function trierPar(pT: Tri) { if (lTri.value === pT) lSens.value = (lSens.value * -1) as 1 | -1; else { lTri.value = pT; lSens.value = 1 } }
const mOrdreEtat: Record<string, number> = { sur: 0, peut_etre: 1, non: 2 }
const mOrdreRep: Record<string, number> = { oui: 0, attente: 1, non: 2 }
const mOrdreCote: Record<string, number> = { florian: 0, lisa: 1, commun: 2 }

const lAffiches = computed(() => {
  const lL = lInvites.value.filter((pI) => correspond(pI))
  const lCmpNom = (pA: Invite, pB: Invite) => (pA.nom || pA.prenom).localeCompare(pB.nom || pB.prenom, 'fr') || pA.prenom.localeCompare(pB.prenom, 'fr')
  const lCmp: Record<Tri, (pA: Invite, pB: Invite) => number> = {
    nom: lCmpNom,
    type: (pA, pB) => pA.type.localeCompare(pB.type, 'fr') || lCmpNom(pA, pB),
    cote: (pA, pB) => mOrdreCote[pA.cote] - mOrdreCote[pB.cote] || lCmpNom(pA, pB),
    etat: (pA, pB) => mOrdreEtat[pA.etat] - mOrdreEtat[pB.etat] || lCmpNom(pA, pB),
    reponse: (pA, pB) => mOrdreRep[etatReponse(pA)] - mOrdreRep[etatReponse(pB)] || lCmpNom(pA, pB),
    ajout: (pA, pB) => pB.id - pA.id,
    foyer: (pA, pB) => (pA.foyer || '~').localeCompare(pB.foyer || '~', 'fr') || lCmpNom(pA, pB),
  }
  return lL.sort((pA, pB) => Number(!!pB.estMarie) - Number(!!pA.estMarie) || lCmp[lTri.value](pA, pB) * lSens.value)
})

const lFoyers = computed(() => [...new Set(lInvites.value.map((pI) => pI.foyer).filter(Boolean))].sort((pA, pB) => pA.localeCompare(pB, 'fr')))
const lTypes = computed(() => {
  const lT = [...parametres.value.typesInvite]
  for (const lI of lInvites.value) if (lI.type && !lT.includes(lI.type)) lT.push(lI.type)
  return lT
})
const lNomTable = (pId: number | null) => lTables.value.find((pT) => pT.id === pId)?.nom ?? ''

// ── Sélection ─────────────────────────────────────────────────────────────
const lChoisis = ref<Set<number>>(new Set())
const lChoisissables = computed(() => lAffiches.value.filter((pI) => !pI.estMarie))
const lToutChoisi = computed(() => lChoisissables.value.length > 0 && lChoisissables.value.every((pI) => lChoisis.value.has(pI.id)))
const lPartiel = computed(() => !lToutChoisi.value && lChoisissables.value.some((pI) => lChoisis.value.has(pI.id)))
function choisir(pId: number, pOui: boolean) { const lS = new Set(lChoisis.value); pOui ? lS.add(pId) : lS.delete(pId); lChoisis.value = lS }
function toutChoisir(pOui: boolean) { lChoisis.value = pOui ? new Set(lChoisissables.value.map((pI) => pI.id)) : new Set() }
const lIdsChoisis = computed(() => [...lChoisis.value].filter((pId) => lInvites.value.some((pI) => pI.id === pId)))

async function lotModif(pModif: Parameters<typeof lot>[1]) {
  const lN = lIdsChoisis.value.length
  if (await lot(lIdsChoisis.value, pModif)) toast(`${pluriel(lN, 'fiche modifiée', 'fiches modifiées')}`)
}
async function lotSupprimer() {
  const lN = lIdsChoisis.value.length
  if (!(await confirmer({ titre: `Retirer ${pluriel(lN, 'invité')} ?`, message: 'Leurs fiches et éventuelles réponses seront supprimées.', valider: 'Retirer', danger: true }))) return
  if (await supprimerPlusieurs(lIdsChoisis.value)) { toast(`${pluriel(lN, 'invité retiré', 'invités retirés')}`); lChoisis.value = new Set() }
}
function lotImprimer() { navigateTo(`/mariage/imprimer?ids=${lIdsChoisis.value.join(',')}`, { open: { target: '_blank' } }) }

// ── Ajout rapide ──────────────────────────────────────────────────────────
const lRapide = reactive({ prenom: '', nom: '', type: '', cote: 'commun' as Cote })
const lRapidePrenom = ref<HTMLInputElement | null>(null)
watch(() => parametres.value.typesInvite, (pT) => { if (!lRapide.type) lRapide.type = pT[0] ?? 'Famille' }, { immediate: true })
async function ajoutRapide() {
  if (!lRapide.prenom.trim()) { lRapidePrenom.value?.focus(); return }
  const lI = await creer({ prenom: lRapide.prenom.trim(), nom: lRapide.nom.trim(), type: lRapide.type, cote: lRapide.cote, etat: 'sur' })
  if (lI) {
    toast(`${nomComplet(lI)} ajouté·e`)
    lRapide.prenom = ''
    lRapidePrenom.value?.focus()
  }
}

// ── Fiche (tiroir), synchronisée avec ?fiche=<id> ─────────────────────────
const lFiche = computed(() => {
  const lV = lRoute.query.fiche
  if (lV === 'nouveau') return 'nouveau'
  const lId = Number(lV)
  return lId ? lInvites.value.find((pI) => pI.id === lId) ?? null : null
})
function ouvrirFiche(pId: number | 'nouveau') { lRouter.replace({ query: { ...lRoute.query, fiche: String(pId) } }) }
function fermerFiche() { const { fiche: _f, ...lQ } = lRoute.query; lRouter.replace({ query: lQ }) }

// ── Import / export ───────────────────────────────────────────────────────
const lImportOuvert = ref(false)
async function exporter() {
  try {
    const lR = await fetch(`${lApi.base}/admin/invites/export.csv`, { credentials: 'include' })
    if (!lR.ok) throw new Error(`Export impossible (${lR.status})`)
    const lUrl = URL.createObjectURL(await lR.blob())
    const lA = document.createElement('a')
    lA.href = lUrl; lA.download = `invites-${aujourdhui()}.csv`; lA.click()
    URL.revokeObjectURL(lUrl)
  } catch (pErr) { useToast().erreur(pErr) }
}

// ── Chiffres de l'en-tête ────────────────────────────────────────────────
const lSansMaries = computed(() => lInvites.value.filter((pI) => !pI.estMarie))
const lNbSur = computed(() => lSansMaries.value.filter((pI) => pI.etat === 'sur').length)
const lNbOui = computed(() => lSansMaries.value.filter((pI) => pI.reponse?.presence).length)
const lSousTitre = computed(() => {
  if (!lSansMaries.value.length) return 'La liste commence ici. Ajoutez les noms au fil de l’eau, vous trierez après.'
  return `${pluriel(lSansMaries.value.length, 'nom')} sur la liste, ${lNbSur.value} invité${lNbSur.value > 1 ? 's' : ''} pour de bon${lNbOui.value ? `, ${lNbOui.value} ${lNbOui.value > 1 ? 'ont' : 'a'} déjà dit oui` : ''}. Et vous deux, bien sûr.`
})

const mLibellesReponse: Record<Reponse, string> = { oui: 'Présent·e', non: 'Absent·e', attente: 'En attente' }
function libelleCote(pC: Cote) { return pC === 'florian' ? maries.value.prenom1 : pC === 'lisa' ? maries.value.prenom2 : 'Commun' }
</script>

<template>
  <div class="invites">
    <MEntete chapitre="II" titre="Invités" :sous-titre="lSousTitre">
      <MMenu>
        <template #declencheur="{ basculer: lB }">
          <MBouton variante="trait" icone-apres="chevronB" @click="lB">Plus</MBouton>
        </template>
        <MMenuElement icone="televerser" @click="lImportOuvert = true">Importer une liste</MMenuElement>
        <MMenuElement icone="telecharger" @click="exporter">Exporter (tableur)</MMenuElement>
        <MMenuElement icone="imprimer" @click="navigateTo('/mariage/imprimer?tous=1', { open: { target: '_blank' } })">Imprimer tous les faire-part</MMenuElement>
        <MMenuElement icone="reglages" @click="navigateTo('/mariage/reglages#types')">Modifier les types d'invités</MMenuElement>
      </MMenu>
      <MBouton icone="plus" @click="ouvrirFiche('nouveau')">Nouvel invité</MBouton>
    </MEntete>

    <!-- Recherche + tri -->
    <div class="invites__outils apparait">
      <label class="invites__recherche">
        <MIcone nom="recherche" :taille="17" />
        <input v-model="lRecherche" type="search" placeholder="Chercher un nom, un foyer, une note…" aria-label="Rechercher">
        <button v-if="lRecherche" type="button" class="invites__vider" aria-label="Effacer" @click="lRecherche = ''"><MIcone nom="croix" :taille="14" /></button>
      </label>
      <MListe
        v-model="lTri" compact class="invites__tri"
        :options="[{ valeur: 'nom', libelle: 'Trier par nom' }, { valeur: 'foyer', libelle: 'Par foyer' }, { valeur: 'type', libelle: 'Par type' }, { valeur: 'cote', libelle: 'Par côté' }, { valeur: 'reponse', libelle: 'Par réponse' }, { valeur: 'ajout', libelle: 'Derniers ajoutés' }]"
      />
    </div>

    <div class="feuillet invites__feuillet apparait">
      <!-- Ajout rapide : Entrée pour ajouter, le curseur revient sur le prénom -->
      <form class="rapide" @submit.prevent="ajoutRapide">
        <MIcone nom="plus" :taille="16" class="rapide__plus" />
        <input ref="lRapidePrenom" v-model="lRapide.prenom" class="rapide__champ" placeholder="Prénom" aria-label="Prénom" autocomplete="off">
        <input v-model="lRapide.nom" class="rapide__champ" placeholder="Nom" aria-label="Nom" autocomplete="off">
        <MChoixDiscret v-model="lRapide.type" :options="lTypes" titre="Type" class="masque-mobile"><MEtiquette :texte="lRapide.type" /></MChoixDiscret>
        <MChoixDiscret v-model="lRapide.cote" :options="COTES.map((pC) => ({ valeur: pC.valeur, libelle: libelleCote(pC.valeur) }))" titre="Côté"><MCote :cote="lRapide.cote" /></MChoixDiscret>
        <MBouton type="submit" taille="petit" variante="trait" :disabled="!lRapide.prenom.trim()">Ajouter</MBouton>
      </form>

      <!-- Registre (ordinateur) -->
      <div class="invites__defile masque-mobile">
        <table class="registre">
          <thead>
            <tr>
              <th class="col-case"><MCase :model-value="lToutChoisi" :indetermine="lPartiel" @update:model-value="toutChoisir" /></th>
              <th><button class="th-tri" :class="{ actif: lTri === 'nom' }" @click="trierPar('nom')">Nom</button></th>
              <th><button class="th-tri" :class="{ actif: lTri === 'type' }" @click="trierPar('type')">Type</button></th>
              <th><button class="th-tri" :class="{ actif: lTri === 'cote' }" @click="trierPar('cote')">Côté</button></th>
              <th class="col-temoin" title="Témoin de mariage">Témoin</th>
              <th><button class="th-tri" :class="{ actif: lTri === 'etat' }" @click="trierPar('etat')">Décision</button></th>
              <th><button class="th-tri" :class="{ actif: lTri === 'reponse' }" @click="trierPar('reponse')">Réponse</button></th>
              <th>Table</th>
              <th class="col-actions" />
            </tr>
          </thead>
          <tbody>
            <tr v-for="lI in lAffiches" :key="lI.id" :class="{ choisie: lChoisis.has(lI.id), 'ligne-non': lI.etat === 'non' }" @dblclick="ouvrirFiche(lI.id)">
              <td class="col-case"><MCase v-if="!lI.estMarie" :model-value="lChoisis.has(lI.id)" @update:model-value="(pV) => choisir(lI.id, pV)" /><MIcone v-else nom="anneaux" :taille="17" class="icone-maries" /></td>
              <td>
                <button type="button" class="invite-nom" @click="ouvrirFiche(lI.id)">
                  <span class="invite-nom__nom">{{ lI.prenom }} <b>{{ lI.nom }}</b></span>
                  <span v-if="lI.foyer || lI.estTemoin" class="invite-nom__foyer"><span v-if="lI.estTemoin" class="badge-temoin"><MIcone nom="temoin" :taille="13" /> témoin</span><template v-if="lI.foyer && lI.estTemoin"> · </template>{{ lI.foyer }}</span>
                </button>
              </td>
              <td><MChoixDiscret :model-value="lI.type" :options="lTypes" titre="Type" @update:model-value="(pV) => maj(lI.id, { type: pV })"><MEtiquette :texte="lI.type" /></MChoixDiscret></td>
              <td><MChoixDiscret :model-value="lI.cote" :options="COTES.map((pC) => ({ valeur: pC.valeur, libelle: libelleCote(pC.valeur) }))" titre="Côté" @update:model-value="(pV) => maj(lI.id, { cote: pV })"><MCote :cote="lI.cote" /></MChoixDiscret></td>
              <td class="col-temoin">
                <MCase v-if="!lI.estMarie" :model-value="!!lI.estTemoin" :title="lI.estTemoin ? 'Témoin' : 'Marquer comme témoin'" @update:model-value="(pV) => maj(lI.id, { estTemoin: pV })" />
              </td>
              <td v-if="lI.estMarie" colspan="2"><span class="maries-mention">Les mariés · ni faire-part ni réponse</span></td>
              <td v-if="!lI.estMarie">
                <MChoixDiscret :model-value="lI.etat" :options="ETATS" titre="Décision" @update:model-value="(pV) => maj(lI.id, { etat: pV })">
                  <MStatut :sorte="lI.etat === 'non' ? 'neutre' : lI.etat" :texte="ETATS.find((pE) => pE.valeur === lI.etat)?.libelle" />
                </MChoixDiscret>
              </td>
              <td v-if="!lI.estMarie">
                <span class="cellule-reponse">
                  <MStatut :sorte="etatReponse(lI)" :texte="mLibellesReponse[etatReponse(lI)]" />
                  <MIcone v-if="!lI.reponse && lI.vuLe" nom="oeil" :taille="14" class="indice" :title="`Faire-part ouvert ${depuis(lI.vuLe)}`" />
                  <MIcone v-else-if="!lI.reponse && lI.envoyeLe" nom="fairepart" :taille="14" class="indice" :title="`Remis ${depuis(lI.envoyeLe)}`" />
                </span>
              </td>
              <td>
                <NuxtLink v-if="lI.tableId" :to="`/mariage/plan-de-table?table=${lI.tableId}`" class="lien-table">{{ lNomTable(lI.tableId) }}</NuxtLink>
                <span v-else class="t-discret">—</span>
              </td>
              <td class="col-actions">
                <div v-if="lI.estMarie" class="actions-ligne">
                  <MBoutonIcone icone="crayon" titre="Ouvrir la fiche" :taille="30" @click="ouvrirFiche(lI.id)" />
                </div>
                <div v-else class="actions-ligne">
                  <MBoutonIcone icone="lien" titre="Copier le lien du faire-part" :taille="30" @click="lLien.copier(lI.jeton)" />
                  <MBoutonIcone icone="imprimer" titre="Imprimer son faire-part" :taille="30" @click="navigateTo(`/mariage/imprimer?ids=${lI.id}`, { open: { target: '_blank' } })" />
                  <MBoutonIcone icone="crayon" titre="Ouvrir la fiche" :taille="30" @click="ouvrirFiche(lI.id)" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Liste (téléphone) -->
      <ul class="invites__mobile seulement-mobile">
        <li v-for="lI in lAffiches" :key="lI.id" class="invite-carte" :class="{ choisie: lChoisis.has(lI.id) }">
          <MCase v-if="!lI.estMarie" :model-value="lChoisis.has(lI.id)" @update:model-value="(pV) => choisir(lI.id, pV)" />
          <MIcone v-else nom="anneaux" :taille="18" class="icone-maries" />
          <button type="button" class="invite-carte__corps" @click="ouvrirFiche(lI.id)">
            <span class="invite-nom__nom">{{ lI.prenom }} <b>{{ lI.nom }}</b></span>
            <span class="invite-carte__meta">
              <MCote :cote="lI.cote" />
              <MEtiquette :texte="lI.type" />
              <span v-if="lI.estTemoin" class="badge-temoin"><MIcone nom="temoin" :taille="14" /> témoin</span>
              <MStatut v-if="!lI.estMarie" :sorte="etatReponse(lI)" :texte="mLibellesReponse[etatReponse(lI)]" />
              <span v-else class="maries-mention">Les mariés</span>
            </span>
          </button>
        </li>
      </ul>

      <MVide
        v-if="chargee && !lAffiches.length"
        :dessin="lInvites.length ? 'liste' : 'enveloppe'"
        :titre="lInvites.length ? 'Personne ne correspond' : 'Aucun nom pour l’instant'"
        :texte="lInvites.length ? 'Essayez d’enlever un filtre.' : 'Tapez un prénom ci-dessus et validez avec Entrée, ou importez une liste depuis un tableur.'"
      >
        <MBouton v-if="lFiltreActif" variante="trait" taille="petit" @click="toutEffacer">Effacer les filtres</MBouton>
        <MBouton v-else variante="trait" taille="petit" icone="televerser" @click="lImportOuvert = true">Importer une liste</MBouton>
      </MVide>
    </div>

    <!-- Ligne des comptes (filtre) / actions groupées -->
    <div class="comptes" :class="{ 'comptes--lot': lIdsChoisis.length }">
      <template v-if="lIdsChoisis.length">
        <span class="comptes__nb"><b>{{ lIdsChoisis.length }}</b> sélectionné{{ lIdsChoisis.length > 1 ? 's' : '' }}</span>
        <div class="comptes__actions">
          <MMenu alignement="gauche">
            <template #declencheur="{ basculer: lB }"><MBouton variante="discret" taille="petit" icone-apres="chevronH" @click="lB">Type</MBouton></template>
            <MMenuElement v-for="lT in lTypes" :key="lT" @click="lotModif({ type: lT })">{{ lT }}</MMenuElement>
          </MMenu>
          <MMenu alignement="gauche">
            <template #declencheur="{ basculer: lB }"><MBouton variante="discret" taille="petit" icone-apres="chevronH" @click="lB">Côté</MBouton></template>
            <MMenuElement v-for="lC in COTES" :key="lC.valeur" @click="lotModif({ cote: lC.valeur })">{{ libelleCote(lC.valeur) }}</MMenuElement>
          </MMenu>
          <MMenu alignement="gauche">
            <template #declencheur="{ basculer: lB }"><MBouton variante="discret" taille="petit" icone-apres="chevronH" @click="lB">Décision</MBouton></template>
            <MMenuElement v-for="lE in ETATS" :key="lE.valeur" @click="lotModif({ etat: lE.valeur })">{{ lE.libelle }}</MMenuElement>
          </MMenu>
          <MMenu alignement="gauche">
            <template #declencheur="{ basculer: lB }"><MBouton variante="discret" taille="petit" icone-apres="chevronH" @click="lB">Témoin</MBouton></template>
            <MMenuElement icone="temoin" @click="lotModif({ estTemoin: true })">Marquer comme témoins</MMenuElement>
            <MMenuElement icone="croix" @click="lotModif({ estTemoin: false })">Ne sont pas témoins</MMenuElement>
          </MMenu>
          <MBouton variante="discret" taille="petit" icone="fairepart" @click="lotModif({ envoyeLe: new Date().toISOString() })">Marquer remis</MBouton>
          <MBouton variante="discret" taille="petit" icone="imprimer" @click="lotImprimer">Imprimer</MBouton>
          <MBouton variante="danger" taille="petit" icone="poubelle" @click="lotSupprimer">Retirer</MBouton>
        </div>
        <MBoutonIcone icone="croix" titre="Annuler la sélection" @click="lChoisis = new Set()" />
      </template>

      <template v-else>
        <span class="comptes__nb" :title="lFiltreActif ? 'Invités affichés / total' : 'Total'">
          <b>{{ lAffiches.length }}</b><template v-if="lFiltreActif"> / {{ lInvites.length }}</template>
          <span class="comptes__unite">{{ lAffiches.length > 1 ? 'personnes' : 'personne' }}</span>
        </span>
        <div class="comptes__groupes">
          <div class="comptes__groupe">
            <button v-for="lE in ETATS" :key="lE.valeur" type="button" class="compte" :class="{ actif: lFiltres.etat === lE.valeur }" @click="basculer('etat', lE.valeur)">
              {{ lE.libelle }} <b>{{ compte('etat', lE.valeur) }}</b>
            </button>
          </div>
          <div class="comptes__groupe">
            <button v-for="lC in COTES" :key="lC.valeur" type="button" class="compte" :class="{ actif: lFiltres.cote === lC.valeur }" @click="basculer('cote', lC.valeur)">
              <MCote :cote="lC.valeur" /> <b>{{ compte('cote', lC.valeur) }}</b>
            </button>
          </div>
          <div class="comptes__groupe">
            <button v-for="lR in (['oui', 'attente', 'non'] as const)" :key="lR" type="button" class="compte" :class="{ actif: lFiltres.reponse === lR }" @click="basculer('reponse', lR)">
              <MStatut :sorte="lR" seul /> {{ mLibellesReponse[lR] }} <b>{{ compte('reponse', lR) }}</b>
            </button>
          </div>
          <div class="comptes__groupe">
            <button v-for="lT in lTypes" :key="lT" type="button" class="compte" :class="{ actif: lFiltres.type === lT }" @click="basculer('type', lT)">
              {{ lT }} <b>{{ compte('type', lT) }}</b>
            </button>
          </div>
          <div class="comptes__groupe">
            <button type="button" class="compte" :class="{ actif: lFiltres.temoin === 'oui' }" @click="basculer('temoin', 'oui')">
              <MIcone nom="temoin" :taille="15" /> Témoins <b>{{ compte('temoin', 'oui') }}</b>
            </button>
          </div>
          <div class="comptes__groupe">
            <button type="button" class="compte" :class="{ actif: lFiltres.place === 'non' }" @click="basculer('place', 'non')">
              Sans table <b>{{ compte('place', 'non') }}</b>
            </button>
          </div>
        </div>
        <MBouton v-if="lFiltreActif" variante="discret" taille="petit" @click="toutEffacer">Tout afficher</MBouton>
      </template>
    </div>

    <FicheInvite :ouvert="lFiche !== null" :invite="lFiche === 'nouveau' ? null : lFiche" :foyers="lFoyers" @fermer="fermerFiche" />
    <ImportInvites :ouvert="lImportOuvert" :types="lTypes" @fermer="lImportOuvert = false" />
  </div>
</template>

<style scoped>
.invites { display: flex; flex-direction: column; }
.invites__outils { display: flex; gap: 18px; align-items: flex-end; margin-bottom: 14px; }
.invites__recherche { flex: 1; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--lin-fonce); padding: 4px 0; color: var(--terre); max-width: 460px; }
.invites__recherche:focus-within { border-color: var(--brun); color: var(--encre); }
.invites__recherche input { flex: 1; border: 0; outline: 0; background: transparent; font: inherit; font-size: 15px; padding: 6px 0; color: var(--encre); min-width: 0; }
.invites__recherche input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.invites__recherche input::-webkit-search-cancel-button { display: none; }
.invites__vider { background: none; border: 0; color: var(--terre); display: grid; place-items: center; }
.invites__tri { width: 180px; margin-left: auto; }

.invites__feuillet { overflow: hidden; }
.invites__defile { overflow-x: auto; }

/* Ajout rapide : une ligne de registre vierge */
.rapide { display: flex; align-items: center; gap: 14px; padding: 10px 14px 10px 16px; border-bottom: 1px dashed var(--lin-fonce); background: var(--papier); }
.rapide__plus { color: var(--sauge-fonce); }
.rapide__champ { width: 150px; min-width: 0; border: 0; border-bottom: 1px solid transparent; background: transparent; font: inherit; font-size: 15px; padding: 5px 0; outline: 0; color: var(--encre); }
.rapide__champ::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.rapide__champ:focus { border-bottom-color: var(--brun); }
.rapide .m-bouton { margin-left: auto; }

.col-case { width: 44px; padding-right: 0 !important; }
.col-actions { width: 112px; }
.th-tri { background: none; border: 0; padding: 0; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; }
.th-tri:hover, .th-tri.actif { color: var(--encre); }
.th-tri.actif::after { content: ' ·'; color: var(--sauge-fonce); }

.invite-nom { display: flex; flex-direction: column; align-items: flex-start; background: none; border: 0; padding: 0; text-align: left; font: inherit; color: inherit; }
.invite-nom__nom { font-size: 15px; }
.invite-nom__nom b { font-weight: 500; letter-spacing: 0.02em; }
.invite-nom:hover .invite-nom__nom { text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.invite-nom__foyer { font-family: var(--f-titre); font-style: italic; font-size: 14.5px; color: var(--terre); line-height: 1.2; }
.ligne-non td:not(.col-case):not(.col-actions) { opacity: 0.55; }
.cellule-reponse { display: inline-flex; align-items: center; gap: 8px; }
.indice { color: var(--sable); }
.lien-table { color: var(--encre); text-decoration: none; border-bottom: 1px dotted var(--sable); font-size: 14px; }
.lien-table:hover { border-bottom-color: var(--brun); }
.actions-ligne { display: flex; gap: 2px; justify-content: flex-end; opacity: 0.35; transition: opacity var(--transition); }
tr:hover .actions-ligne, .actions-ligne:focus-within { opacity: 1; }
.col-temoin { width: 74px; text-align: center; }
td.col-temoin .m-case { justify-content: center; }
.badge-temoin { display: inline-flex; align-items: center; gap: 3px; color: var(--sauge-fonce); font-family: var(--f-titre); font-style: italic; }
.icone-maries { color: var(--sauge-fonce); margin-left: 1px; }
.maries-mention { font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--sauge-fonce); }

/* Téléphone */
.invites__mobile { list-style: none; margin: 0; padding: 0; }
.invite-carte { display: flex; gap: 12px; align-items: flex-start; padding: 13px 14px; border-bottom: 1px solid var(--lin); }
.invite-carte.choisie { background: var(--sauge-pale); }
.invite-carte__corps { flex: 1; display: flex; flex-direction: column; gap: 7px; background: none; border: 0; padding: 0; text-align: left; font: inherit; color: inherit; }
.invite-carte__meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

/* Ligne des comptes : collée en bas, façon total de registre (double filet) */
.comptes {
  position: sticky; bottom: 0; z-index: 30; margin-top: 18px;
  display: flex; align-items: center; gap: 18px;
  padding: 12px 18px; background: var(--papier-clair);
  border: 1px solid var(--lin-fonce); border-top: 3px double var(--lin-fonce);
  box-shadow: 0 -12px 24px -20px rgba(51, 37, 27, 0.35);
}
.comptes--lot { background: var(--encre); border-color: var(--encre); color: var(--papier-clair); }
.comptes--lot :deep(.m-bouton--discret) { --texte: #efe5d3; }
.comptes--lot :deep(.m-bi) { color: #efe5d3; }
.comptes--lot :deep(.m-bi:hover) { background: transparent; border-color: rgba(255,255,255,.3); color: #fff; }
.comptes--lot :deep(.m-bouton--danger) { --texte: #f1b9a8; --bord: rgba(241, 185, 168, 0.4); }
.comptes__nb { font-size: 13px; color: var(--terre); white-space: nowrap; display: flex; align-items: baseline; gap: 4px; }
.comptes--lot .comptes__nb { color: #efe5d3; }
.comptes__nb b { font-family: var(--f-titre); font-size: 26px; font-weight: 500; color: inherit; line-height: 1; }
.comptes:not(.comptes--lot) .comptes__nb b { color: var(--encre); }
.comptes__unite { margin-left: 3px; }
.comptes__groupes { flex: 1; display: flex; align-items: center; gap: 0; overflow-x: auto; scrollbar-width: none; min-width: 0; }
.comptes__groupes::-webkit-scrollbar { display: none; }
.comptes__groupe { display: flex; gap: 2px; padding: 0 12px; border-left: 1px solid var(--lin); flex-shrink: 0; }
.comptes__groupe:first-child { border-left: 0; padding-left: 0; }
.comptes__actions { flex: 1; display: flex; gap: 4px; align-items: center; flex-wrap: wrap; }
.compte {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 8px; white-space: nowrap;
  background: none; border: 1px solid transparent; border-radius: var(--r);
  font: inherit; font-size: 13px; color: var(--terre);
}
.compte b { font-weight: 500; color: var(--encre); font-variant-numeric: tabular-nums; }
.compte:hover { color: var(--encre); background: var(--papier); }
.compte.actif { color: var(--encre); border-color: var(--sauge-fonce); background: var(--sauge-pale); }
.compte.actif b { color: var(--sauge-fonce); }

@media (max-width: 720px) {
  .invites__outils { flex-direction: column; align-items: stretch; gap: 8px; }
  .invites__recherche { max-width: none; }
  .invites__tri { width: 100%; }
  .rapide { gap: 10px; padding: 10px 12px; flex-wrap: wrap; }
  .rapide__champ { flex: 1; width: auto; }
  .comptes { bottom: calc(64px + env(safe-area-inset-bottom)); margin: 14px -16px 0; padding: 10px 14px; gap: 12px; border-left: 0; border-right: 0; }
  .comptes__actions { flex-wrap: nowrap; overflow-x: auto; }
}
</style>
