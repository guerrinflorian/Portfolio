<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// I. Tableau de bord — la page d'ouverture du carnet : où en est-on, que faire ensuite.
import type { Invite } from '~/composables/mariage/useInvitesMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Carnet de mariage' })

interface Resume {
  invites: { total: number; parEtat: Record<string, number>; parCote: Record<string, number>; parType: Record<string, number>; reponses: { oui: number; non: number; attente: number }; envoyes: number; vus: number; maries?: number; couverts?: number }
  budget: { total: number | null; prevu: number; reel: number; paye: number }
  taches: { total: number; faites: number; enRetard: number; prochaines: { id: number; titre: string; echeance: string | null; pour: string; faite: boolean; categorie: string }[] }
  placement: { places: number; assis: number; tables: number }
  prestataires: { parStatut: Record<string, number> }
}

const { utilisateur } = useSessionMariage()
const { parametres, maries, joursRestants } = useParametresMariage()
const { liste: lInvites, charger: chargerInvites } = useInvitesMariage()
const { elements: lActivite, charger: chargerActivite } = useActiviteMariage()
const lApi = useApiMariage()
const { erreur } = useToast()
const lResume = ref<Resume | null>(null)

async function charger() {
  try { lResume.value = await lApi.get<Resume>('/admin/resume') } catch (pErr) { erreur(pErr) }
}
onMounted(() => { charger(); chargerInvites(true); chargerActivite() })

// Salutation selon l'heure
const lSalut = computed(() => {
  const lH = new Date().getHours()
  return lH < 5 ? 'Bonne nuit' : lH < 18 ? 'Bonjour' : 'Bonsoir'
})
const lPhraseDate = computed(() => {
  const lJ = joursRestants.value
  if (lJ === null) return null
  if (lJ > 1) return { avant: 'Plus que', chiffre: lJ, apres: `jours avant le ${dateLongue(parametres.value.date)}.` }
  if (lJ === 1) return { avant: "C'est", chiffre: null, apres: 'demain. Respirez.' }
  if (lJ === 0) return { avant: "C'est", chiffre: null, apres: "aujourd'hui. Profitez de chaque minute." }
  return { avant: 'Mariés depuis', chiffre: -lJ, apres: 'jours.' }
})

// Réponses : barre de proportions
const lRep = computed(() => {
  const lR = lResume.value?.invites.reponses ?? { oui: 0, non: 0, attente: 0 }
  const lT = lR.oui + lR.non + lR.attente || 1
  return { ...lR, total: lR.oui + lR.non + lR.attente, pOui: (lR.oui / lT) * 100, pNon: (lR.non / lT) * 100 }
})

// Registre croisé type × côté (invités « sûrs »)
const lCroise = computed(() => {
  const lSurs = lInvites.value.filter((pI: Invite) => pI.etat === 'sur' && !pI.estMarie)
  const lTypes = [...new Set([...parametres.value.typesInvite, ...lSurs.map((pI) => pI.type)])].filter((pT) => lSurs.some((pI) => pI.type === pT))
  const lLignes = lTypes.map((pT) => {
    const lDe = lSurs.filter((pI) => pI.type === pT)
    return { type: pT, florian: lDe.filter((pI) => pI.cote === 'florian').length, lisa: lDe.filter((pI) => pI.cote === 'lisa').length, commun: lDe.filter((pI) => pI.cote === 'commun').length, total: lDe.length }
  })
  const lTotal = { florian: lSurs.filter((pI) => pI.cote === 'florian').length, lisa: lSurs.filter((pI) => pI.cote === 'lisa').length, commun: lSurs.filter((pI) => pI.cote === 'commun').length, total: lSurs.length }
  return { lignes: lLignes, total: lTotal, peutEtre: lInvites.value.filter((pI) => pI.etat === 'peut_etre').length, maries: lInvites.value.filter((pI) => pI.estMarie).length }
})

// Tâches : cocher directement depuis l'accueil
async function cocher(pId: number) {
  const lT = lResume.value?.taches.prochaines.find((pX) => pX.id === pId)
  if (!lT) return
  lT.faite = true
  try { await lApi.patch(`/admin/taches/${pId}`, { faite: true }); setTimeout(charger, 600) } catch (pErr) { lT.faite = false; erreur(pErr) }
}

const lBudget = computed(() => {
  const lB = lResume.value?.budget
  if (!lB) return null
  const lRef = lB.total || lB.prevu || 1
  return { ...lB, pPrevu: Math.min(100, (lB.prevu / lRef) * 100), pPaye: Math.min(100, (lB.paye / lRef) * 100), depasse: !!lB.total && lB.prevu > lB.total }
})
const lPresta = computed(() => {
  const lP = lResume.value?.prestataires.parStatut ?? {}
  return { reserves: (lP.reserve ?? 0) + (lP.paye ?? 0), enCours: (lP.contacte ?? 0) + (lP.devis_recu ?? 0), aContacter: lP.a_contacter ?? 0 }
})
const lLieux = computed(() => (parametres.value.lieux ?? []).filter((pL) => pL.titre))
const mPour: Record<string, string> = { florian: 'F', lisa: 'L', nous: '&' }
</script>

<template>
  <div class="accueil">
    <!-- Ouverture -->
    <header class="ouverture apparait">
      <p class="ouverture__salut t-italique">{{ lSalut }} {{ utilisateur?.prenom }},</p>
      <h1 v-if="lPhraseDate" class="ouverture__phrase">
        {{ lPhraseDate.avant }} <span v-if="lPhraseDate.chiffre !== null" class="ouverture__chiffre">{{ lPhraseDate.chiffre }}</span> {{ lPhraseDate.apres }}
      </h1>
      <h1 v-else class="ouverture__phrase">La date n'est pas encore fixée. <NuxtLink to="/mariage/reglages" class="lien-encre">La fixer</NuxtLink></h1>
      <div class="filet-orne ouverture__filet"><i /></div>
    </header>

    <div class="accueil__grille">
      <!-- Colonne principale -->
      <div class="pile accueil__principale">
        <section class="feuillet apparait">
          <div class="feuillet-tete">
            <h2 class="t-sous-titre">Les réponses</h2>
            <NuxtLink to="/mariage/reponses" class="lien-capitales">Tout voir</NuxtLink>
          </div>
          <div class="feuillet-corps">
            <p class="rep__phrase">
              <b class="rep__n rep__n--oui">{{ lRep.oui }}</b> oui,
              <b class="rep__n rep__n--non">{{ lRep.non }}</b> non,
              <NuxtLink to="/mariage/invites?reponse=attente&etat=sur" class="rep__attente"><b class="rep__n">{{ lRep.attente }}</b> en attente</NuxtLink>
              <span class="t-discret"> sur {{ lRep.total }} faire-part.</span>
            </p>
            <p v-if="lResume?.invites.couverts !== undefined" class="rep__couverts">
              <b>{{ lResume.invites.couverts }}</b> couverts à prévoir pour l’instant <span class="t-discret">(vous deux compris)</span>
            </p>
            <div class="rep__barre" :title="`${lRep.oui} oui · ${lRep.non} non · ${lRep.attente} en attente`">
              <i class="rep__oui" :style="{ width: `${lRep.pOui}%` }" /><i class="rep__non" :style="{ width: `${lRep.pNon}%` }" />
            </div>
            <div class="rep__suivi">
              <span><MStatut sorte="envoye" :texte="`${lResume?.invites.envoyes ?? 0} remis ou envoyés`" /></span>
              <span><MStatut sorte="vu" :texte="`${lResume?.invites.vus ?? 0} ouverts par les invités`" /></span>
              <NuxtLink to="/mariage/faire-part" class="lien-encre">Le faire-part</NuxtLink>
            </div>
          </div>
        </section>

        <section class="feuillet apparait">
          <div class="feuillet-tete">
            <h2 class="t-sous-titre">La liste</h2>
            <NuxtLink to="/mariage/invites" class="lien-capitales">Les invités</NuxtLink>
          </div>
          <div class="feuillet-corps feuillet-corps--serre">
            <table v-if="lCroise.lignes.length" class="registre croise">
              <thead>
                <tr><th /><th class="num"><MCote cote="florian" /></th><th class="num"><MCote cote="lisa" /></th><th class="num"><MCote cote="commun" /></th><th class="num">Total</th></tr>
              </thead>
              <tbody>
                <tr v-for="lL in lCroise.lignes" :key="lL.type">
                  <td><NuxtLink :to="`/mariage/invites?type=${encodeURIComponent(lL.type)}&etat=sur`" class="croise__type"><MEtiquette :texte="lL.type" /></NuxtLink></td>
                  <td class="num">{{ lL.florian || '·' }}</td><td class="num">{{ lL.lisa || '·' }}</td><td class="num">{{ lL.commun || '·' }}</td><td class="num"><b>{{ lL.total }}</b></td>
                </tr>
              </tbody>
              <tfoot>
                <tr><td>Invités pour de bon</td><td class="num">{{ lCroise.total.florian }}</td><td class="num">{{ lCroise.total.lisa }}</td><td class="num">{{ lCroise.total.commun }}</td><td class="num"><b>{{ lCroise.total.total }}</b></td></tr>
                <tr v-if="lCroise.maries" class="croise__nous"><td>Avec vous deux</td><td /><td /><td /><td class="num"><b>{{ lCroise.total.total + lCroise.maries }}</b></td></tr>
              </tfoot>
            </table>
            <MVide v-else dessin="liste" titre="La liste est vierge" texte="Commencez par les incontournables : parents, témoins, frères et sœurs.">
              <MBouton variante="trait" taille="petit" to="/mariage/invites?fiche=nouveau">Ajouter un invité</MBouton>
            </MVide>
            <p v-if="lCroise.peutEtre" class="croise__pe">
              <NuxtLink :to="'/mariage/invites?etat=peut_etre'" class="lien-encre">{{ lCroise.peutEtre }} « peut-être »</NuxtLink> en suspens.
            </p>
          </div>
        </section>

        <section class="feuillet apparait">
          <div class="feuillet-tete"><h2 class="t-sous-titre">Dernières nouvelles</h2></div>
          <ol class="nouvelles">
            <li v-for="lE in lActivite.slice(0, 6)" :key="lE.id" class="nouvelles__el">
              <span class="nouvelles__quand">{{ depuis(lE.creeLe) }}</span>
              <NuxtLink v-if="lE.inviteId" :to="`/mariage/invites?fiche=${lE.inviteId}`" class="nouvelles__texte">{{ lE.message }}</NuxtLink>
              <span v-else class="nouvelles__texte">{{ lE.message }}</span>
            </li>
            <li v-if="!lActivite.length" class="nouvelles__el"><span class="t-italique t-discret">Rien encore. Les réponses des invités s'afficheront ici.</span></li>
          </ol>
        </section>
      </div>

      <!-- Colonne latérale -->
      <aside class="pile accueil__laterale">
        <section class="feuillet apparait">
          <div class="feuillet-tete">
            <h2 class="t-sous-titre">À faire bientôt</h2>
            <NuxtLink to="/mariage/taches" class="lien-capitales">Tâches</NuxtLink>
          </div>
          <div class="feuillet-corps">
            <ul class="aFaire">
              <li v-for="lT in lResume?.taches.prochaines ?? []" :key="lT.id" class="aFaire__el" :class="{ 'aFaire__el--faite': lT.faite }">
                <MCase :model-value="lT.faite" @update:model-value="cocher(lT.id)" />
                <span class="pousse">
                  <span class="aFaire__titre">{{ lT.titre }}</span>
                  <span class="aFaire__meta">
                    <span v-if="lT.echeance" :class="{ 'aFaire__retard': lT.echeance < aujourdhui() }">{{ dateBreve(lT.echeance) }}</span>
                    <span v-else>{{ lT.categorie }}</span>
                  </span>
                </span>
                <span class="aFaire__pour" :title="lT.pour === 'nous' ? 'Tous les deux' : `Pour ${lT.pour === 'florian' ? maries.prenom1 : maries.prenom2}`">{{ mPour[lT.pour] ?? '&' }}</span>
              </li>
            </ul>
            <p v-if="lResume" class="aFaire__bilan t-discret">
              {{ lResume.taches.faites }} sur {{ lResume.taches.total }} faites<template v-if="lResume.taches.enRetard"> · <NuxtLink to="/mariage/taches?filtre=retard" class="aFaire__retard">{{ lResume.taches.enRetard }} en retard</NuxtLink></template>
            </p>
          </div>
        </section>

        <section class="feuillet apparait">
          <div class="feuillet-tete">
            <h2 class="t-sous-titre">Budget</h2>
            <NuxtLink to="/mariage/budget" class="lien-capitales">Détail</NuxtLink>
          </div>
          <div v-if="lBudget" class="feuillet-corps budget">
            <p class="budget__total"><span class="t-chiffre">{{ euros(lBudget.prevu) }}</span><span class="t-discret"> prévus{{ lBudget.total ? ` sur ${euros(lBudget.total)}` : '' }}</span></p>
            <div class="budget__regle"><i class="budget__prevu" :class="{ 'budget__prevu--depasse': lBudget.depasse }" :style="{ width: `${lBudget.pPrevu}%` }" /><i class="budget__paye" :style="{ width: `${lBudget.pPaye}%` }" /></div>
            <p class="budget__detail"><span><i class="pastille-paye" /> {{ euros(lBudget.paye) }} déjà payés</span><span v-if="lBudget.depasse" class="budget__alerte">dépassement de {{ euros(lBudget.prevu - (lBudget.total ?? 0)) }}</span></p>
          </div>
        </section>

        <section class="feuillet apparait">
          <div class="feuillet-corps resume-ligne">
            <NuxtLink to="/mariage/plan-de-table" class="resume-ligne__el">
              <MIcone nom="table" :taille="20" />
              <span class="pousse"><b>{{ lResume?.placement.assis ?? 0 }}</b> assis sur {{ lResume?.placement.places ?? 0 }} places</span>
              <MIcone nom="chevronD" :taille="15" />
            </NuxtLink>
            <NuxtLink to="/mariage/prestataires" class="resume-ligne__el">
              <MIcone nom="prestataires" :taille="20" />
              <span class="pousse"><b>{{ lPresta.reserves }}</b> prestataire{{ lPresta.reserves > 1 ? 's' : '' }} réservé{{ lPresta.reserves > 1 ? 's' : '' }}<span v-if="lPresta.enCours" class="t-discret">, {{ lPresta.enCours }} en discussion</span></span>
              <MIcone nom="chevronD" :taille="15" />
            </NuxtLink>
          </div>
        </section>

        <section class="lieux apparait">
          <p class="t-capitales">Le jour J</p>
          <p class="lieux__date">{{ parametres.date ? dateLongue(parametres.date) : 'Date à fixer' }}<template v-if="parametres.heure"> · {{ parametres.heure.replace(':', ' h ') }}</template></p>
          <ul class="lieux__liste">
            <li v-for="lL in lLieux" :key="lL.id">
              <span class="lieux__titre">{{ lL.titre }}</span>
              <span v-if="lL.nom">{{ lL.nom }}<template v-if="lL.heure">, {{ lL.heure }}</template></span>
              <span v-else class="t-italique t-discret">lieu à trouver</span>
            </li>
          </ul>
          <NuxtLink to="/mariage/reglages" class="lien-encre">Modifier</NuxtLink>
        </section>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.ouverture { margin-bottom: 30px; }
.ouverture__salut { font-size: 22px; color: var(--sauge-fonce); }
.ouverture__phrase { font-family: var(--f-titre); font-weight: 500; font-size: clamp(30px, 4.2vw, 46px); line-height: 1.12; max-width: 860px; margin-top: 4px; }
.ouverture__chiffre { font-style: italic; color: var(--brun); font-size: 1.18em; padding: 0 2px; }
.ouverture__filet { width: 180px; margin-top: 20px; }
.lien-encre { font-family: var(--f-titre); font-style: italic; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; font-size: 1.02em; }
.lien-encre:hover { text-decoration-color: var(--brun); }
.lien-capitales { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 500; color: var(--terre); text-decoration: none; }
.lien-capitales:hover { color: var(--encre); }

.accueil__grille { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(280px, 1fr); gap: 22px; align-items: start; }
.accueil__principale, .accueil__laterale { gap: 22px; }
.feuillet-corps--serre { padding-top: 6px; }

/* Réponses */
.rep__phrase { font-size: 16px; line-height: 1.6; }
.rep__n { font-family: var(--f-titre); font-weight: 500; font-size: 30px; vertical-align: -2px; }
.rep__n--oui { color: var(--sauge-fonce); }
.rep__n--non { color: var(--brique); }
.rep__attente { color: inherit; text-decoration: none; border-bottom: 1px dotted var(--sable); }
.rep__attente:hover { border-bottom-color: var(--brun); }
.rep__couverts { font-size: 14.5px; margin-top: 4px; }
.rep__couverts b { font-family: var(--f-titre); font-weight: 500; font-size: 22px; color: var(--brun); }
.croise tfoot .croise__nous td { border-top: 0; padding-top: 2px; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--sauge-fonce); }
.rep__barre { height: 6px; margin: 14px 0 16px; background: repeating-linear-gradient(90deg, var(--lin) 0 2px, transparent 2px 5px); border-radius: 1px; display: flex; overflow: hidden; }
.rep__oui { background: var(--sauge); }
.rep__non { background: var(--brique); opacity: 0.75; }
.rep__suivi { display: flex; gap: 20px; flex-wrap: wrap; align-items: center; font-size: 14px; }
.rep__suivi .lien-encre { margin-left: auto; }

/* Registre croisé */
.croise td, .croise th { padding: 8px 10px; }
.croise th :deep(.m-cote) { justify-content: flex-end; }
.croise .num { width: 70px; }
.croise tbody td.num { color: var(--terre); }
.croise b { font-weight: 500; color: var(--encre); }
.croise tfoot td { border-top: 3px double var(--lin-fonce); border-bottom: 0; font-size: 13.5px; color: var(--terre); padding-top: 10px; }
.croise tfoot td.num { color: var(--encre); }
.croise__type { text-decoration: none; }
.croise__pe { margin-top: 12px; font-size: 14px; color: var(--terre); }

/* Nouvelles */
.nouvelles { list-style: none; margin: 0; padding: 6px 22px 16px; }
.nouvelles__el { display: grid; grid-template-columns: 110px 1fr; gap: 14px; padding: 9px 0; border-bottom: 1px solid var(--lin); font-size: 14px; }
.nouvelles__el:last-child { border-bottom: 0; }
.nouvelles__quand { color: var(--sable); font-size: 12.5px; padding-top: 1px; }
.nouvelles__texte { color: var(--encre); text-decoration: none; }
a.nouvelles__texte:hover { text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }

/* À faire */
.aFaire { list-style: none; margin: 0; padding: 0; }
.aFaire__el { display: flex; gap: 12px; align-items: flex-start; padding: 9px 0; border-bottom: 1px solid var(--lin); transition: opacity 400ms; }
.aFaire__el--faite { opacity: 0.4; }
.aFaire__el--faite .aFaire__titre { text-decoration: line-through; text-decoration-color: var(--sable); }
.aFaire__titre { display: block; font-size: 14.5px; line-height: 1.35; }
.aFaire__meta { display: block; font-size: 12px; color: var(--terre); margin-top: 2px; }
.aFaire__retard { color: var(--brique); }
.aFaire__pour { font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--sauge-fonce); width: 18px; text-align: center; }
.aFaire__bilan { margin-top: 12px; }

/* Budget */
.budget { display: flex; flex-direction: column; gap: 12px; }
.budget__total .t-chiffre { font-size: 34px; }
.budget__regle { position: relative; height: 10px; border: 1px solid var(--lin-fonce); background: repeating-linear-gradient(90deg, transparent 0 9.5%, var(--lin) 9.5% 10%); }
.budget__regle i { position: absolute; left: 0; top: 0; bottom: 0; }
.budget__prevu { background: var(--kraft); }
.budget__prevu--depasse { background: var(--brique-pale); }
.budget__paye { background: var(--sauge); }
.budget__detail { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-size: 13px; color: var(--terre); }
.pastille-paye { display: inline-block; width: 9px; height: 9px; background: var(--sauge); margin-right: 4px; }
.budget__alerte { color: var(--brique); }

.resume-ligne { padding: 6px 18px; }
.resume-ligne__el { display: flex; align-items: center; gap: 12px; padding: 12px 0; text-decoration: none; color: var(--encre); font-size: 14.5px; border-bottom: 1px solid var(--lin); }
.resume-ligne__el:last-child { border-bottom: 0; }
.resume-ligne__el .m-icone { color: var(--terre); }
.resume-ligne__el b { font-family: var(--f-titre); font-size: 22px; font-weight: 500; }
.resume-ligne__el:hover .m-icone:last-child { color: var(--encre); transform: translateX(2px); }

/* Le jour J : petit carton posé */
.lieux { padding: 22px 22px 18px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px; border: 1px solid var(--lin-fonce); outline: 1px solid var(--lin); outline-offset: -6px; background: var(--papier-clair); }
.lieux__date { font-family: var(--f-titre); font-size: 21px; text-transform: capitalize; }
.lieux__liste { list-style: none; margin: 4px 0 8px; padding: 0; display: flex; flex-direction: column; gap: 4px; font-size: 14px; }
.lieux__titre { font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--sauge-fonce); margin-right: 8px; }

@media (max-width: 1100px) { .accueil__grille { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .nouvelles { padding: 4px 16px 12px; }
  .nouvelles__el { grid-template-columns: 1fr; gap: 0; }
  .rep__suivi .lien-encre { margin-left: 0; }
}
</style>
