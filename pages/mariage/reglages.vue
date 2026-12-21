<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Réglages : les mariés, la date, les lieux et le programme, les réponses, le budget, les types d'invités, le compte.
import type { LieuMariage } from '~/composables/mariage/useParametresMariage'

definePageMeta({ layout: 'mariage', middleware: 'mariage-auth' })
useHead({ title: 'Réglages · Carnet de mariage' })

const { parametres, enregistrer, charger } = useParametresMariage()
const { liste: lInvites, charger: chargerInvites, lot } = useInvitesMariage()
const { utilisateur } = useSessionMariage()
const lApi = useApiMariage()
const { toast, erreur } = useToast()
const { confirmer } = useConfirmation()

onMounted(() => { charger(true); chargerInvites() })

// Copie de travail, enregistrée automatiquement (léger différé) à chaque modification
const lForm = ref(structuredClone(toRaw(parametres.value)))
watch(parametres, (pP) => { if (!lEnregistrement.value) lForm.value = structuredClone(toRaw(pP)) }, { deep: true })
const lEnregistrement = ref(false)
const lEtat = ref<'' | 'en-cours' | 'fait'>('')
let lMinuterie: ReturnType<typeof setTimeout> | null = null
function plusTard(pCles: (keyof typeof lForm.value)[]) {
  lEtat.value = 'en-cours'
  if (lMinuterie) clearTimeout(lMinuterie)
  lMinuterie = setTimeout(async () => {
    lEnregistrement.value = true
    try {
      await enregistrer(Object.fromEntries(pCles.map((pC) => [pC, structuredClone(toRaw(lForm.value[pC]))])))
      lEtat.value = 'fait'; setTimeout(() => { if (lEtat.value === 'fait') lEtat.value = '' }, 1800)
    } catch (pErr) { erreur(pErr); lEtat.value = '' } finally { lEnregistrement.value = false }
  }, 700)
}

// Lieux / programme
function ajouterLieu() {
  const lId = `lieu-${Date.now().toString(36)}`
  lForm.value.lieux = [...(lForm.value.lieux ?? []), { id: lId, titre: '', nom: '', adresse: '', heure: '', lienCarte: '' }]
}
function retirerLieu(pId: string) { lForm.value.lieux = lForm.value.lieux.filter((pL: LieuMariage) => pL.id !== pId); plusTard(['lieux']) }
function monterLieu(pI: number) {
  if (pI <= 0) return
  const lL = [...lForm.value.lieux]; [lL[pI - 1], lL[pI]] = [lL[pI], lL[pI - 1]]; lForm.value.lieux = lL; plusTard(['lieux'])
}
const mModelesLieux = ['Cérémonie civile', 'Cérémonie religieuse', 'Cérémonie laïque', "Vin d'honneur", 'Dîner', 'Soirée dansante', 'Brunch du lendemain']
function carteAuto(pL: LieuMariage) {
  if (!pL.lienCarte && pL.adresse) { pL.lienCarte = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${pL.nom} ${pL.adresse}`.trim())}`; plusTard(['lieux']) }
}

// Types d'invités
const lNouveauType = ref('')
const lCompteParType = computed(() => {
  const lM: Record<string, number> = {}
  for (const lI of lInvites.value) lM[lI.type] = (lM[lI.type] ?? 0) + 1
  return lM
})
function ajouterType() {
  const lT = lNouveauType.value.trim()
  if (!lT || lForm.value.typesInvite.some((pX: string) => normaliser(pX) === normaliser(lT))) return
  lForm.value.typesInvite = [...lForm.value.typesInvite, lT]; lNouveauType.value = ''; plusTard(['typesInvite'])
}
async function renommerType(pAncien: string, pNouveau: string) {
  const lN = pNouveau.trim()
  if (!lN || lN === pAncien) return
  lForm.value.typesInvite = lForm.value.typesInvite.map((pT: string) => (pT === pAncien ? lN : pT))
  await enregistrer({ typesInvite: lForm.value.typesInvite })
  const lIds = lInvites.value.filter((pI) => pI.type === pAncien).map((pI) => pI.id)
  if (lIds.length) await lot(lIds, { type: lN })
  toast(`« ${pAncien} » devient « ${lN} »`)
}
async function retirerType(pT: string) {
  const lN = lCompteParType.value[pT] ?? 0
  if (lN && !(await confirmer({ titre: `Retirer le type « ${pT} » ?`, message: `${pluriel(lN, 'invité')} ${lN > 1 ? 'le portent' : 'le porte'} encore : ${lN > 1 ? 'ils le garderont' : 'il le gardera'}, mais il ne sera plus proposé.`, valider: 'Retirer' }))) return
  lForm.value.typesInvite = lForm.value.typesInvite.filter((pX: string) => pX !== pT); plusTard(['typesInvite'])
}

// Mot de passe
const lMdp = reactive({ actuel: '', nouveau: '', confirmation: '' })
const lMdpErreur = ref('')
const lMdpCharge = ref(false)
async function changerMdp() {
  lMdpErreur.value = ''
  if (lMdp.nouveau.length < 10) { lMdpErreur.value = 'Au moins 10 caractères.'; return }
  if (lMdp.nouveau !== lMdp.confirmation) { lMdpErreur.value = 'Les deux saisies diffèrent.'; return }
  lMdpCharge.value = true
  try {
    await lApi.post('/auth/mot-de-passe', { actuel: lMdp.actuel, nouveau: lMdp.nouveau })
    lMdp.actuel = lMdp.nouveau = lMdp.confirmation = ''
    toast('Mot de passe changé')
  } catch (pErr: any) { lMdpErreur.value = pErr?.message ?? 'Échec' } finally { lMdpCharge.value = false }
}
</script>

<template>
  <div class="reglages">
    <MEntete titre="Réglages" sous-titre="Tout ce qui s'enregistre ici se répercute sur le faire-part et la page des invités.">
      <span class="etat-enreg" :class="`etat-enreg--${lEtat || 'repos'}`">
        <template v-if="lEtat === 'en-cours'">Enregistrement…</template>
        <template v-else-if="lEtat === 'fait'"><MIcone nom="coche" :taille="15" /> Enregistré</template>
      </span>
    </MEntete>

    <div class="reglages__corps">
      <nav class="reglages__sommaire masque-mobile">
        <a href="#maries">Les mariés</a><a href="#date">Date &amp; programme</a><a href="#reponses">Réponses</a><a href="#types">Types d'invités</a><a href="#budget">Budget</a><a href="#compte">Mon compte</a>
      </nav>

      <div class="pile reglages__sections">
        <section id="maries" class="feuillet">
          <div class="feuillet-tete"><h2 class="t-sous-titre">Les mariés</h2></div>
          <div class="feuillet-corps grille-2">
            <MChamp v-model="lForm.maries.prenom1" libelle="Prénom" @update:model-value="plusTard(['maries'])" />
            <MChamp v-model="lForm.maries.nom1" libelle="Nom" @update:model-value="plusTard(['maries'])" />
            <MChamp v-model="lForm.maries.prenom2" libelle="Prénom" @update:model-value="plusTard(['maries'])" />
            <MChamp v-model="lForm.maries.nom2" libelle="Nom" @update:model-value="plusTard(['maries'])" />
          </div>
        </section>

        <section id="date" class="feuillet">
          <div class="feuillet-tete"><h2 class="t-sous-titre">Date &amp; programme</h2></div>
          <div class="feuillet-corps pile" style="gap: 22px">
            <div class="grille-2">
              <MChamp v-model="lForm.date" type="date" libelle="Le jour J" :aide="lForm.date ? dateLongue(lForm.date) : 'Laissez vide tant que ce n’est pas décidé.'" @update:model-value="plusTard(['date'])" />
              <MChamp v-model="lForm.heure" type="time" libelle="Heure du début" @update:model-value="plusTard(['heure'])" />
            </div>

            <div class="pile" style="gap: 0">
              <p class="t-capitales" style="margin-bottom: 6px">Le programme de la journée</p>
              <p class="t-discret" style="margin-bottom: 12px">Chaque moment apparaît sur le faire-part et la page invité. Un lieu pas encore trouvé s'affiche « dévoilé prochainement ».</p>
              <div v-for="(lL, lI) in lForm.lieux" :key="lL.id" class="lieu">
                <span class="lieu__num">{{ lI + 1 }}</span>
                <div class="pousse pile" style="gap: 12px">
                  <div class="grille-3 lieu__haut">
                    <MChamp v-model="lL.titre" libelle="Moment" placeholder="Cérémonie, Dîner…" :liste="'modeles-lieux'" compact @update:model-value="plusTard(['lieux'])" />
                    <MChamp v-model="lL.heure" type="time" libelle="Heure" compact @update:model-value="plusTard(['lieux'])" />
                    <MChamp v-model="lL.nom" libelle="Lieu" placeholder="à trouver" compact @update:model-value="plusTard(['lieux'])" />
                  </div>
                  <div class="grille-2">
                    <MChamp v-model="lL.adresse" libelle="Adresse" compact @update:model-value="plusTard(['lieux'])" @blur="carteAuto(lL)" />
                    <MChamp v-model="lL.lienCarte" libelle="Lien vers la carte" placeholder="rempli tout seul avec l'adresse" compact @update:model-value="plusTard(['lieux'])" />
                  </div>
                </div>
                <div class="lieu__actions">
                  <MBoutonIcone icone="chevronH" titre="Monter" :taille="30" :disabled="lI === 0" @click="monterLieu(lI)" />
                  <MBoutonIcone icone="poubelle" titre="Retirer ce moment" :taille="30" danger @click="retirerLieu(lL.id)" />
                </div>
              </div>
              <datalist id="modeles-lieux"><option v-for="lM in mModelesLieux" :key="lM" :value="lM" /></datalist>
              <MBouton variante="trait" taille="petit" icone="plus" style="align-self: flex-start; margin-top: 12px" @click="ajouterLieu">Ajouter un moment</MBouton>
            </div>
          </div>
        </section>

        <section id="reponses" class="feuillet">
          <div class="feuillet-tete"><h2 class="t-sous-titre">Réponses des invités</h2><NuxtLink to="/mariage/faire-part" class="lien-capitales">Les questions</NuxtLink></div>
          <div class="feuillet-corps grille-2">
            <MChamp v-model="lForm.dateLimiteReponse" type="date" libelle="Répondre avant le" :aide="lForm.dateLimiteReponse ? `Les invités pourront modifier leur réponse jusqu'au ${dateLongue(lForm.dateLimiteReponse)} inclus.` : 'Sans date limite, les réponses restent modifiables.'" @update:model-value="plusTard(['dateLimiteReponse'])" />
            <div class="pile">
              <span class="t-capitales">Réponses</span>
              <MInterrupteur v-model="lForm.reponsesOuvertes" :libelle="lForm.reponsesOuvertes ? 'Ouvertes' : 'Fermées : les invités voient le faire-part sans pouvoir répondre'" @update:model-value="plusTard(['reponsesOuvertes'])" />
            </div>
          </div>
        </section>

        <section id="types" class="feuillet">
          <div class="feuillet-tete"><h2 class="t-sous-titre">Types d'invités</h2></div>
          <div class="feuillet-corps">
            <ul class="types">
              <li v-for="lT in lForm.typesInvite" :key="lT" class="types__el">
                <MEtiquette :texte="lT" />
                <input class="types__nom" :value="lT" aria-label="Renommer" @change="renommerType(lT, ($event.target as HTMLInputElement).value)">
                <span class="t-discret pousse">{{ lCompteParType[lT] ? pluriel(lCompteParType[lT], 'invité') : 'aucun invité' }}</span>
                <MBoutonIcone icone="croix" titre="Retirer ce type" :taille="28" @click="retirerType(lT)" />
              </li>
            </ul>
            <form class="types__ajout" @submit.prevent="ajouterType">
              <MChamp v-model="lNouveauType" placeholder="Nouveau type : Voisins, Club de foot…" compact class="pousse" />
              <MBouton type="submit" variante="trait" taille="petit" :disabled="!lNouveauType.trim()">Ajouter</MBouton>
            </form>
          </div>
        </section>

        <section id="budget" class="feuillet">
          <div class="feuillet-tete"><h2 class="t-sous-titre">Budget</h2><NuxtLink to="/mariage/budget" class="lien-capitales">Le détail</NuxtLink></div>
          <div class="feuillet-corps grille-2">
            <MChamp v-model="lForm.budgetTotal" type="montant" libelle="Enveloppe totale" aide="Le montant que vous vous autorisez, tout compris." @update:model-value="plusTard(['budgetTotal'])" />
          </div>
        </section>

        <section id="compte" class="feuillet">
          <div class="feuillet-tete"><h2 class="t-sous-titre">Mon compte</h2><span class="t-italique t-discret">{{ utilisateur?.prenom }} {{ utilisateur?.nom }}</span></div>
          <form class="feuillet-corps pile" style="gap: 16px; max-width: 460px" @submit.prevent="changerMdp">
            <MChamp v-model="lMdp.actuel" type="password" libelle="Mot de passe actuel" autocomplete="current-password" />
            <div class="grille-2">
              <MChamp v-model="lMdp.nouveau" type="password" libelle="Nouveau" autocomplete="new-password" aide="10 caractères au moins" />
              <MChamp v-model="lMdp.confirmation" type="password" libelle="Encore une fois" autocomplete="new-password" :erreur="lMdpErreur" />
            </div>
            <MBouton type="submit" variante="trait" :charge="lMdpCharge" :disabled="!lMdp.actuel || !lMdp.nouveau" style="align-self: flex-start">Changer le mot de passe</MBouton>
          </form>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.etat-enreg { font-size: 13px; color: var(--terre); display: inline-flex; align-items: center; gap: 6px; min-height: 20px; }
.etat-enreg--fait { color: var(--sauge-fonce); }
.reglages__corps { display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 30px; align-items: start; }
.reglages__sommaire { position: sticky; top: 30px; display: flex; flex-direction: column; gap: 2px; }
.reglages__sommaire a { padding: 6px 0; font-family: var(--f-titre); font-style: italic; font-size: 17px; color: var(--terre); text-decoration: none; }
.reglages__sommaire a:hover { color: var(--encre); }
.reglages__sections { gap: 22px; max-width: 820px; }
.reglages__sections section { scroll-margin-top: 24px; }
.lien-capitales { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 500; color: var(--terre); text-decoration: none; }
.lien-capitales:hover { color: var(--encre); }

.lieu { display: flex; gap: 14px; align-items: flex-start; padding: 16px 0; border-top: 1px solid var(--lin); }
.lieu:last-of-type { border-bottom: 1px solid var(--lin); }
.lieu__num { font-family: var(--f-titre); font-style: italic; font-size: 24px; color: var(--sauge-fonce); width: 22px; padding-top: 14px; }
.lieu__actions { display: flex; flex-direction: column; gap: 2px; padding-top: 12px; }
.lieu__haut { grid-template-columns: 1.3fr 0.7fr 1.3fr; }

.types { list-style: none; margin: 0 0 14px; padding: 0; }
.types__el { display: flex; align-items: center; gap: 14px; padding: 7px 0; border-bottom: 1px solid var(--lin); }
.types__nom { width: 180px; border: 0; border-bottom: 1px solid transparent; background: transparent; font: inherit; font-size: 15px; padding: 4px 0; outline: 0; color: var(--encre); }
.types__nom:hover { border-bottom-color: var(--lin-fonce); }
.types__nom:focus { border-bottom-color: var(--brun); }
.types__ajout { display: flex; gap: 12px; align-items: flex-end; max-width: 520px; }

@media (max-width: 860px) { .reglages__corps { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .lieu__haut { grid-template-columns: 1fr; }
  .types__el .m-etiquette { display: none; }
  .types__nom { width: auto; flex: 1; }
}
</style>
