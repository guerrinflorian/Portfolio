<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// VI. Budget — le livre de comptes : l'enveloppe face au prévu, au réel et au payé (règle graduée),
// les échéances à venir, puis le détail par catégorie (repliable, sous-totaux), modifiable sur place.
// ?ligne=<id> ouvre la fiche d'une ligne (liens depuis les prestataires).
import type { LigneBudget } from '~/composables/mariage/useBudgetMariage'
import { CATEGORIES_BUDGET, engage, resteAPayer } from '~/composables/mariage/useBudgetMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Budget · Carnet de mariage' })

const lRoute = useRoute()
const lRouter = useRouter()
const { parametres, enregistrer: enregistrerParametres } = useParametresMariage()
const { liste: lLignes, charger, creer, maj, chargee } = useBudgetMariage()
const { liste: lPrestataires, charger: chargerPrestataires } = usePrestatairesMariage()
const { toast, erreur } = useToast()

onMounted(() => { charger(true); chargerPrestataires() })

// ── Totaux ────────────────────────────────────────────────────────────────
const somme = (pL: LigneBudget[], pF: (pX: LigneBudget) => number) => pL.reduce((pS, pX) => pS + pF(pX), 0)
const lEnveloppe = computed(() => parametres.value.budgetTotal ?? null)
const lTotaux = computed(() => {
  const lL = lLignes.value
  return {
    prevu: somme(lL, (pX) => pX.prevu),
    reel: somme(lL, (pX) => pX.reel ?? 0),
    nbReel: lL.filter((pX) => pX.reel != null).length,
    paye: somme(lL, (pX) => pX.paye),
    engage: somme(lL, engage),
    reste: somme(lL, resteAPayer),
  }
})
const lEcart = computed(() => (lEnveloppe.value ? lEnveloppe.value - lTotaux.value.prevu : null))

const lSousTitre = computed(() => {
  const lT = lTotaux.value
  if (!lLignes.value.length) return 'Le livre de comptes du mariage : ce qui est prévu, ce qui est réglé, ce qui reste.'
  if (!lEnveloppe.value) return `${euros(lT.prevu)} prévus. Fixez une enveloppe pour voir la marge qu’il vous reste.`
  if (lEcart.value! < 0) return `${euros(lT.prevu)} prévus pour une enveloppe de ${euros(lEnveloppe.value)} : ${euros(-lEcart.value!)} à arbitrer, ou une enveloppe à revoir.`
  return `${euros(lT.prevu)} prévus sur ${euros(lEnveloppe.value)} : il reste ${euros(lEcart.value!)} de marge.`
})

async function changerEnveloppe(pV: number | null) {
  try { await enregistrerParametres({ budgetTotal: pV }); toast(pV ? `Enveloppe : ${euros(pV)}` : 'Enveloppe effacée') } catch (pErr) { erreur(pErr) }
}

// ── Catégories ────────────────────────────────────────────────────────────
const lCategoriesConnues = computed(() => {
  const lUtilisees = [...new Set(lLignes.value.map((pL) => pL.categorie).filter(Boolean))]
  return [...CATEGORIES_BUDGET.filter((pC) => lUtilisees.includes(pC)), ...lUtilisees.filter((pC) => !CATEGORIES_BUDGET.includes(pC)).sort((pA, pB) => pA.localeCompare(pB, 'fr'))]
})
const lToutesCategories = computed(() => [...new Set([...lCategoriesConnues.value, ...CATEGORIES_BUDGET])])
const lGroupes = computed(() => {
  const lNoms = [...lCategoriesConnues.value]
  if (lLignes.value.some((pL) => !pL.categorie)) lNoms.push('')
  const lMax = Math.max(1, ...lNoms.map((pN) => somme(lLignes.value.filter((pL) => pL.categorie === pN), engage)))
  return lNoms.map((pNom) => {
    const lL = lLignes.value.filter((pX) => pX.categorie === pNom).sort((pA, pB) => pA.ordre - pB.ordre || pA.id - pB.id)
    const lPrevu = somme(lL, (pX) => pX.prevu)
    const lEngage = somme(lL, engage)
    const lAvecReel = lL.filter((pX) => pX.reel != null)
    return {
      nom: pNom, lignes: lL, prevu: lPrevu, reel: somme(lL, (pX) => pX.reel ?? 0), aReel: lL.some((pX) => pX.reel != null),
      paye: somme(lL, (pX) => pX.paye), reste: somme(lL, resteAPayer), engage: lEngage,
      depasse: somme(lAvecReel, (pX) => pX.reel!) > somme(lAvecReel, (pX) => pX.prevu), part: lEngage / lMax,
    }
  })
})
const lReplies = ref<Set<string>>(new Set())
function replier(pNom: string) { const lS = new Set(lReplies.value); lS.has(pNom) ? lS.delete(pNom) : lS.add(pNom); lReplies.value = lS }

// ── Échéances à venir (et passées non réglées) ───────────────────────────
const lEcheances = computed(() => lLignes.value
  .filter((pL) => pL.echeance && resteAPayer(pL) > 0)
  .sort((pA, pB) => pA.echeance!.localeCompare(pB.echeance!)))
const lDans60Jours = computed(() => {
  const lLimite = new Date(); lLimite.setDate(lLimite.getDate() + 60)
  const lL = `${lLimite.getFullYear()}-${String(lLimite.getMonth() + 1).padStart(2, '0')}-${String(lLimite.getDate()).padStart(2, '0')}`
  return somme(lEcheances.value.filter((pX) => pX.echeance! <= lL), resteAPayer)
})
const lMoisCourt = (pD: string) => new Date(`${pD}T12:00:00`).toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')
const lJour = (pD: string) => Number(pD.slice(8, 10))
const lAnnee = (pD: string) => (pD.slice(0, 4) !== String(new Date().getFullYear()) ? pD.slice(0, 4) : '')

// ── Prestataires ──────────────────────────────────────────────────────────
const lNomPresta = (pId: number | null) => lPrestataires.value.find((pP) => pP.id === pId)?.nom ?? null
const lOptionsPresta = computed(() => [
  { valeur: null, libelle: 'Aucun prestataire' },
  ...[...lPrestataires.value].sort((pA, pB) => pA.nom.localeCompare(pB.nom, 'fr')).map((pP) => ({ valeur: pP.id, libelle: pP.nom })),
])

// ── Ajout rapide ──────────────────────────────────────────────────────────
const lRapide = reactive<{ libelle: string; categorie: string; prevu: number | null }>({ libelle: '', categorie: 'Lieu', prevu: null })
const lRapideChamp = ref<HTMLInputElement | null>(null)
async function ajoutRapide() {
  if (!lRapide.libelle.trim()) { lRapideChamp.value?.focus(); return }
  const lL = await creer({ libelle: lRapide.libelle.trim(), categorie: lRapide.categorie, prevu: lRapide.prevu ?? 0, paye: 0 })
  if (lL) { toast(`« ${lL.libelle} » ajouté`); lRapide.libelle = ''; lRapide.prevu = null; lRapideChamp.value?.focus() }
}

// ── Fiche (tiroir) : ?ligne=<id> | nouvelle ───────────────────────────────
const lFiche = computed(() => {
  const lV = lRoute.query.ligne
  if (lV === 'nouvelle') return 'nouvelle'
  const lId = Number(lV)
  return lId ? lLignes.value.find((pL) => pL.id === lId) ?? null : null
})
function ouvrirFiche(pId: number | 'nouvelle') { lRouter.replace({ query: { ...lRoute.query, ligne: String(pId) } }) }
function fermerFiche() { const { ligne: _l, ...lQ } = lRoute.query; lRouter.replace({ query: lQ }) }
</script>

<template>
  <div class="budget">
    <MEntete chapitre="VI" titre="Budget" :sous-titre="lSousTitre">
      <MBouton icone="plus" class="masque-mobile" @click="ouvrirFiche('nouvelle')">Nouvelle dépense</MBouton>
    </MEntete>

    <div class="budget__haut">
      <!-- Le relevé : l'enveloppe, la règle, les comptes -->
      <section class="feuillet releve apparait">
        <div class="releve__enveloppe">
          <p class="t-capitales">L’enveloppe</p>
          <label class="releve__env" title="Modifier l’enveloppe">
            <MontantSurPlace :model-value="lEnveloppe" vide placeholder="à définir" titre="Enveloppe totale" class="releve__saisie" @valider="changerEnveloppe" />
            <MIcone nom="crayon" :taille="15" class="releve__crayon" />
          </label>
        </div>
        <RegleBudget :enveloppe="lEnveloppe" :prevu="lTotaux.prevu" :paye="lTotaux.paye" />
        <dl class="comptes-b">
          <div><dt>Prévu</dt><dd>{{ euros(lTotaux.prevu) }}</dd></div>
          <div><dt>Réel connu <small>{{ lTotaux.nbReel }} ligne{{ lTotaux.nbReel > 1 ? 's' : '' }} sur {{ lLignes.length }}</small></dt><dd>{{ euros(lTotaux.reel) }}</dd></div>
          <div><dt>Déjà payé</dt><dd class="comptes-b__paye">{{ euros(lTotaux.paye) }}</dd></div>
          <div class="comptes-b__fort"><dt>Reste à payer</dt><dd>{{ euros(lTotaux.reste) }}</dd></div>
          <div v-if="lEcart !== null" :class="lEcart < 0 ? 'comptes-b__depasse' : 'comptes-b__marge'">
            <dt>{{ lEcart < 0 ? 'Au-delà de l’enveloppe' : 'Marge dans l’enveloppe' }}</dt><dd>{{ euros(Math.abs(lEcart)) }}</dd>
          </div>
        </dl>
      </section>

      <!-- Échéances -->
      <aside class="feuillet echeances apparait">
        <div class="feuillet-tete">
          <h2 class="t-sous-titre">Échéances</h2>
          <span v-if="lDans60Jours" class="t-discret">{{ euros(lDans60Jours) }} d’ici deux mois</span>
        </div>
        <ol v-if="lEcheances.length" class="echeances__liste">
          <li v-for="lL in lEcheances.slice(0, 6)" :key="lL.id">
            <button type="button" class="echeance" :class="{ 'echeance--passee': lL.echeance! < aujourdhui() }" @click="ouvrirFiche(lL.id)">
              <span class="echeance__date">
                <b>{{ lJour(lL.echeance!) }}</b><span>{{ lMoisCourt(lL.echeance!) }}</span><small v-if="lAnnee(lL.echeance!)">{{ lAnnee(lL.echeance!) }}</small>
              </span>
              <span class="echeance__quoi">
                <span class="echeance__libelle">{{ lL.libelle }}</span>
                <span class="echeance__meta">{{ lL.echeance! < aujourdhui() ? 'à régler, date passée' : (lNomPresta(lL.prestataireId) ?? lL.categorie) }}</span>
              </span>
              <span class="echeance__montant">{{ euros(resteAPayer(lL)) }}</span>
            </button>
          </li>
        </ol>
        <p v-else class="echeances__vide t-italique">Aucune échéance en vue. Ajoutez une date à une dépense pour la voir ici.</p>
        <p v-if="lEcheances.length > 6" class="echeances__plus t-discret">et {{ lEcheances.length - 6 }} autre{{ lEcheances.length > 7 ? 's' : '' }} plus tard</p>
      </aside>
    </div>

    <!-- Le détail -->
    <div class="feuillet detail apparait">
      <form class="rapide" @submit.prevent="ajoutRapide">
        <MIcone nom="plus" :taille="16" class="rapide__plus" />
        <input ref="lRapideChamp" v-model="lRapide.libelle" class="rapide__champ" placeholder="Une dépense…" aria-label="Libellé de la dépense" autocomplete="off">
        <span class="rapide__options">
          <MChoixDiscret v-model="lRapide.categorie" :options="lToutesCategories" titre="Catégorie"><MEtiquette :texte="lRapide.categorie" /></MChoixDiscret>
          <MChamp v-model="lRapide.prevu" type="montant" compact placeholder="Prévu" class="rapide__montant" />
          <MBouton type="submit" taille="petit" variante="trait" :disabled="!lRapide.libelle.trim()">Ajouter</MBouton>
        </span>
      </form>

      <!-- Registre (ordinateur) -->
      <div class="detail__defile masque-mobile">
        <table class="registre livre">
          <thead>
            <tr>
              <th>Dépense</th><th>Prestataire</th><th>Échéance</th>
              <th class="num">Prévu</th><th class="num">Réel</th><th class="num">Payé</th><th class="num">Reste</th><th class="col-actions" />
            </tr>
          </thead>
          <tbody v-for="lG in lGroupes" :key="lG.nom || '—'">
            <tr class="groupe" @click="replier(lG.nom)">
              <td colspan="3">
                <span class="groupe__titre">
                  <MIcone :nom="lReplies.has(lG.nom) ? 'chevronD' : 'chevronB'" :taille="14" class="groupe__chevron" />
                  <span class="groupe__nom">{{ lG.nom || 'Sans catégorie' }}</span>
                  <span class="groupe__nb">{{ lG.lignes.length }}</span>
                  <span class="groupe__barre" :title="`${euros(lG.paye)} payés sur ${euros(lG.engage)}`">
                    <i class="groupe__engage" :style="{ width: `${lG.part * 100}%` }"><i class="groupe__paye" :style="{ width: `${lG.engage ? (lG.paye / lG.engage) * 100 : 0}%` }" /></i>
                  </span>
                </span>
              </td>
              <td class="num">{{ euros(lG.prevu) }}</td>
              <td class="num" :class="{ depasse: lG.depasse }">{{ lG.aReel ? euros(lG.reel) : '—' }}</td>
              <td class="num">{{ euros(lG.paye) }}</td>
              <td class="num groupe__reste">{{ lG.reste ? euros(lG.reste) : '' }}<MIcone v-if="!lG.reste && lG.engage" nom="coche" :taille="14" class="regle-ok" /></td>
              <td />
            </tr>
            <template v-if="!lReplies.has(lG.nom)">
              <tr v-for="lL in lG.lignes" :key="lL.id" class="ligne-b">
                <td class="ligne-b__libelle"><TexteSurPlace :model-value="lL.libelle" requis titre="Libellé" @valider="(pV) => maj(lL.id, { libelle: pV })" /></td>
                <td>
                  <span class="ligne-b__presta">
                    <MChoixDiscret :model-value="lL.prestataireId" :options="lOptionsPresta" titre="Prestataire" @update:model-value="(pV) => maj(lL.id, { prestataireId: pV })">
                      <span v-if="lNomPresta(lL.prestataireId)" class="ligne-b__presta-nom">{{ lNomPresta(lL.prestataireId) }}</span>
                      <span v-else class="ligne-b__vide">—</span>
                    </MChoixDiscret>
                    <NuxtLink v-if="lL.prestataireId" :to="`/mariage/prestataires?fiche=${lL.prestataireId}`" class="ligne-b__aller" title="Voir la fiche du prestataire"><MIcone nom="chevronD" :taille="13" /></NuxtLink>
                  </span>
                </td>
                <td><DateSurPlace :model-value="lL.echeance" :retard="!!lL.echeance && lL.echeance < aujourdhui() && resteAPayer(lL) > 0" vide="—" @valider="(pV) => maj(lL.id, { echeance: pV })" /></td>
                <td class="num"><MontantSurPlace :model-value="lL.prevu" titre="Prévu" @valider="(pV) => maj(lL.id, { prevu: pV ?? 0 })" /></td>
                <td class="num" :class="{ depasse: lL.reel != null && lL.reel > lL.prevu }" :title="lL.reel != null && lL.reel > lL.prevu ? `${euros(lL.reel - lL.prevu)} de plus que prévu` : undefined">
                  <MontantSurPlace :model-value="lL.reel" vide titre="Réel" @valider="(pV) => maj(lL.id, { reel: pV })" />
                </td>
                <td class="num"><MontantSurPlace :model-value="lL.paye" titre="Payé" @valider="(pV) => maj(lL.id, { paye: pV ?? 0 })" /></td>
                <td class="num ligne-b__reste">
                  <template v-if="resteAPayer(lL)">{{ euros(resteAPayer(lL)) }}</template>
                  <span v-else class="ligne-b__regle">réglé</span>
                </td>
                <td class="col-actions"><MBoutonIcone icone="crayon" titre="Ouvrir la fiche" :taille="30" class="ligne-b__crayon" @click="ouvrirFiche(lL.id)" /></td>
              </tr>
            </template>
          </tbody>
          <tfoot v-if="lLignes.length">
            <tr>
              <td colspan="3">Total</td>
              <td class="num">{{ euros(lTotaux.prevu) }}</td>
              <td class="num">{{ euros(lTotaux.reel) }}</td>
              <td class="num">{{ euros(lTotaux.paye) }}</td>
              <td class="num"><b>{{ euros(lTotaux.reste) }}</b></td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Téléphone : une carte par dépense, toucher = fiche -->
      <div class="seulement-mobile">
        <section v-for="lG in lGroupes" :key="lG.nom || '—'" class="m-groupe">
          <button type="button" class="m-groupe__tete" @click="replier(lG.nom)">
            <MIcone :nom="lReplies.has(lG.nom) ? 'chevronD' : 'chevronB'" :taille="14" class="groupe__chevron" />
            <span class="groupe__nom pousse">{{ lG.nom || 'Sans catégorie' }}</span>
            <span class="m-groupe__total" :class="{ depasse: lG.depasse }">{{ euros(lG.engage) }}</span>
          </button>
          <ul v-show="!lReplies.has(lG.nom)" class="m-lignes">
            <li v-for="lL in lG.lignes" :key="lL.id">
              <button type="button" class="m-ligne" @click="ouvrirFiche(lL.id)">
                <span class="m-ligne__haut">
                  <span class="m-ligne__libelle">{{ lL.libelle }}</span>
                  <span class="m-ligne__montant" :class="{ depasse: lL.reel != null && lL.reel > lL.prevu }">{{ euros(engage(lL)) }}</span>
                </span>
                <span class="m-ligne__barre"><i :style="{ width: `${engage(lL) ? Math.min(100, (lL.paye / engage(lL)) * 100) : 0}%` }" /></span>
                <span class="m-ligne__bas">
                  <span v-if="resteAPayer(lL)">payé {{ euros(lL.paye) }} · reste {{ euros(resteAPayer(lL)) }}</span>
                  <span v-else class="ligne-b__regle">réglé</span>
                  <span v-if="lL.echeance && resteAPayer(lL)" :class="{ 'm-ligne__retard': lL.echeance < aujourdhui() }">{{ dateBreve(lL.echeance) }}</span>
                </span>
                <span v-if="lNomPresta(lL.prestataireId)" class="m-ligne__presta"><MIcone nom="prestataires" :taille="13" /> {{ lNomPresta(lL.prestataireId) }}</span>
              </button>
            </li>
          </ul>
        </section>
        <p v-if="lLignes.length" class="m-total"><span>Reste à payer</span><b>{{ euros(lTotaux.reste) }}</b></p>
      </div>

      <MVide v-if="chargee && !lLignes.length" dessin="carnet" titre="Le livre de comptes est vierge" texte="Commencez par les grosses dépenses : le lieu, le traiteur, le photographe." />
    </div>

    <FicheLigneBudget :ouvert="lFiche !== null" :ligne="lFiche === 'nouvelle' ? null : lFiche" :categories="lToutesCategories" @fermer="fermerFiche" />
  </div>
</template>

<style scoped>
.budget { display: flex; flex-direction: column; gap: 22px; }
.budget__haut { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr); gap: 22px; align-items: start; }

/* Relevé */
.releve { padding: 20px 24px 22px; display: flex; flex-direction: column; gap: 6px; }
.releve__enveloppe { display: flex; flex-direction: column; gap: 2px; }
.releve__env { display: inline-flex; align-items: baseline; gap: 10px; align-self: flex-start; cursor: text; }
@supports (field-sizing: content) { .releve__saisie { width: auto !important; } }
.releve__saisie { width: 5.6em; field-sizing: content; min-width: 3.2em; font-family: var(--f-titre); font-weight: 500; font-size: 44px; line-height: 1.05; text-align: left; font-variant-numeric: lining-nums; color: var(--encre); }
.releve__saisie::placeholder { font-style: italic; font-size: 30px; }
.releve__crayon { color: var(--sable); transition: color var(--transition); }
.releve__env:hover .releve__crayon { color: var(--brun); }

/* Les comptes, avec points de conduite */
.comptes-b { margin: 16px 0 0; display: flex; flex-direction: column; }
.comptes-b > div { display: flex; align-items: baseline; gap: 8px; padding: 5px 0; font-size: 14.5px; }
.comptes-b > div::after { content: ''; order: 1; flex: 1; border-bottom: 1px dotted var(--lin-fonce); transform: translateY(-4px); }
.comptes-b dt { order: 0; color: var(--terre); }
.comptes-b dt small { font-size: 12px; color: var(--sable); margin-left: 6px; }
.comptes-b dd { order: 2; margin: 0; font-variant-numeric: tabular-nums; }
.comptes-b__paye { color: var(--sauge-fonce); }
.comptes-b__fort { border-top: 3px double var(--lin-fonce); margin-top: 6px; padding-top: 9px !important; }
.comptes-b__fort dt { color: var(--encre); }
.comptes-b__fort dd { font-family: var(--f-titre); font-size: 24px; font-weight: 500; line-height: 1; font-variant-numeric: lining-nums tabular-nums; }
.comptes-b__depasse dt, .comptes-b__depasse dd { color: var(--brique); }
.comptes-b__marge dt, .comptes-b__marge dd { color: var(--sauge-fonce); }

/* Échéances : petits feuillets d'éphéméride */
.echeances__liste { list-style: none; margin: 0; padding: 6px 16px 10px; }
.echeance { width: 100%; display: flex; align-items: center; gap: 14px; padding: 9px 6px; background: none; border: 0; border-bottom: 1px solid var(--lin); text-align: left; font: inherit; color: inherit; border-radius: var(--r); }
.echeances__liste li:last-child .echeance { border-bottom: 0; }
.echeance:hover { background: var(--papier); }
.echeance__date { width: 46px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; padding: 3px 0 4px; border: 1px solid var(--lin-fonce); border-top-width: 3px; border-radius: var(--r); background: var(--papier-clair); line-height: 1; }
.echeance__date b { font-family: var(--f-titre); font-weight: 500; font-size: 21px; font-variant-numeric: lining-nums; }
.echeance__date span { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--terre); margin-top: 2px; }
.echeance__date small { font-size: 9.5px; color: var(--sable); margin-top: 1px; }
.echeance__quoi { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.echeance__libelle { font-size: 14.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.echeance__meta { font-size: 12px; color: var(--terre); }
.echeance__montant { font-variant-numeric: tabular-nums; font-size: 14.5px; white-space: nowrap; }
.echeance--passee .echeance__date { border-color: var(--brique); }
.echeance--passee .echeance__date b, .echeance--passee .echeance__meta { color: var(--brique); }
.echeances__vide { padding: 16px 22px 22px; color: var(--terre); font-size: 16px; }
.echeances__plus { padding: 0 22px 16px; }

/* Ajout rapide */
.detail { overflow: hidden; }
.rapide { display: flex; align-items: center; gap: 14px; padding: 10px 16px; border-bottom: 1px dashed var(--lin-fonce); background: var(--papier); }
.rapide__plus { color: var(--sauge-fonce); flex-shrink: 0; }
.rapide__champ { flex: 1; min-width: 0; border: 0; border-bottom: 1px solid transparent; background: transparent; font: inherit; font-size: 15px; padding: 6px 0; outline: 0; color: var(--encre); }
.rapide__champ::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.rapide__champ:focus { border-bottom-color: var(--brun); }
.rapide__options { display: flex; align-items: center; gap: 14px; }
.rapide__montant { width: 110px; }

/* Livre (registre) */
.detail__defile { overflow-x: auto; }
.livre th { position: static; }
.livre .num { width: 104px; }
.livre th:nth-child(2) { width: 190px; }
.livre th:nth-child(3) { width: 104px; }
.col-actions { width: 42px; }
.livre td { padding-top: 6px; padding-bottom: 6px; }
.groupe { cursor: pointer; background: var(--papier); }
.livre tbody tr.groupe:hover { background: var(--papier-fonce); }
.groupe td { padding-top: 12px !important; padding-bottom: 10px !important; border-bottom: 1px solid var(--lin-fonce); font-variant-numeric: tabular-nums; }
.groupe__titre { display: flex; align-items: center; gap: 10px; }
.groupe__chevron { color: var(--sable); }
.groupe__nom { font-family: var(--f-titre); font-style: italic; font-size: 20px; line-height: 1; }
.groupe__nb { font-size: 11px; color: var(--sable); }
.groupe__barre { flex: 1; max-width: 220px; margin-left: 10px; height: 8px; position: relative; }
.groupe__engage { position: absolute; left: 0; top: 0; bottom: 0; border: 1px solid var(--terre); border-radius: 1px; }
.groupe__paye { position: absolute; left: 0; top: 1px; bottom: 1px; background: var(--sauge); }
.groupe__reste { color: var(--encre); }
.regle-ok { color: var(--sauge-fonce); }
.depasse { color: var(--brique); }
.ligne-b td:first-child { padding-left: 42px; }
.ligne-b__libelle { font-size: 14.5px; }
.ligne-b__presta { display: inline-flex; align-items: center; gap: 2px; max-width: 190px; }
.ligne-b__presta-nom { font-size: 13.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 150px; display: inline-block; }
.ligne-b__vide { color: var(--sable); }
.ligne-b__aller { display: grid; place-items: center; width: 22px; height: 22px; color: var(--sable); border-radius: var(--r); }
.ligne-b__aller:hover { color: var(--brun); background: var(--papier); }
.ligne-b__reste { color: var(--terre); }
.ligne-b__regle { font-family: var(--f-titre); font-style: italic; font-size: 14.5px; color: var(--sauge-fonce); }
.ligne-b :deep(.dsp--vide) { opacity: 0; transition: opacity var(--transition); }
.ligne-b:hover :deep(.dsp--vide), .ligne-b :deep(.dsp--vide:focus-within) { opacity: 1; }
.ligne-b__crayon { opacity: 0; transition: opacity var(--transition); }
.ligne-b:hover .ligne-b__crayon, .ligne-b__crayon:focus-visible { opacity: 1; }
.livre tfoot td { border-top: 3px double var(--lin-fonce); border-bottom: 0; padding-top: 12px; padding-bottom: 14px; font-size: 13.5px; color: var(--terre); font-variant-numeric: tabular-nums; }
.livre tfoot td:first-child { padding-left: 42px; text-transform: uppercase; letter-spacing: 0.14em; font-size: 11px; font-weight: 500; }
.livre tfoot b { font-family: var(--f-titre); font-weight: 500; font-size: 22px; color: var(--encre); font-variant-numeric: lining-nums tabular-nums; }

/* Téléphone */
.m-groupe { border-bottom: 1px solid var(--lin); }
.m-groupe__tete { width: 100%; display: flex; align-items: center; gap: 10px; padding: 14px 14px 8px; background: none; border: 0; font: inherit; color: inherit; text-align: left; }
.m-groupe__total { font-variant-numeric: tabular-nums; font-size: 14px; color: var(--terre); }
.m-lignes { list-style: none; margin: 0; padding: 0 14px 6px 38px; }
.m-ligne { width: 100%; display: flex; flex-direction: column; gap: 5px; padding: 11px 0; background: none; border: 0; border-bottom: 1px dotted var(--lin); text-align: left; font: inherit; color: inherit; }
.m-lignes li:last-child .m-ligne { border-bottom: 0; }
.m-ligne__haut { display: flex; align-items: baseline; gap: 10px; }
.m-ligne__libelle { flex: 1; font-size: 15px; }
.m-ligne__montant { font-variant-numeric: tabular-nums; }
.m-ligne__barre { height: 5px; border: 1px solid var(--lin-fonce); border-radius: 1px; position: relative; }
.m-ligne__barre i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--sauge); }
.m-ligne__bas { display: flex; justify-content: space-between; gap: 10px; font-size: 12.5px; color: var(--terre); }
.m-ligne__retard { color: var(--brique); }
.m-ligne__presta { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; color: var(--terre); }
.m-total { display: flex; justify-content: space-between; align-items: baseline; padding: 12px 14px 16px; border-top: 3px double var(--lin-fonce); font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--terre); }
.m-total b { font-family: var(--f-titre); font-weight: 500; font-size: 24px; letter-spacing: 0; color: var(--encre); font-variant-numeric: lining-nums; text-transform: none; }

@media (max-width: 1100px) { .budget__haut { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .budget { gap: 16px; }
  .releve { padding: 16px 16px 18px; }
  .releve__saisie { font-size: 38px; }
  .rapide { flex-wrap: wrap; gap: 8px 12px; padding: 10px 14px; }
  .rapide__champ { flex-basis: calc(100% - 30px); }
  .rapide__options { width: 100%; padding-left: 30px; }
  .rapide__options .m-bouton { margin-left: auto; }
  .rapide__montant { width: 90px; }
  .echeances__liste { padding: 4px 8px 8px; }
}
</style>
