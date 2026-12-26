<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Fiche d'un traiteur (tiroir) : l'essentiel à lire, ses menus, nos notes, les questions à poser, le dossier sourcé, et la modification.
import type { InfoLieu, EtatPoint } from '~/composables/mariage/useLieuxMariage'
import type { BilanTraiteur, CritereTraiteur, ReglagesTraiteurs, Traiteur } from '~/composables/mariage/useTraiteursMariage'
import { APPORTS, BASES_PRIX, FORMATS, FOURNI, MATERIELS, MENU_TYPES, STATUTS_TRAITEUR, coutTraiteur, prixLisible } from '~/composables/mariage/useTraiteursMariage'
import { DISPOS_LIEU, dureeRoute, libelleDe, noteLisible } from '~/composables/mariage/useLieuxMariage'
import { lienSite, siteLisible } from '~/composables/mariage/usePrestatairesMariage'

const props = defineProps<{ ouvert: boolean; bilan: BilanTraiteur | null; criteres: CritereTraiteur[]; reglages: ReglagesTraiteurs; onglet: string; precedent?: string; suivant?: string }>()
const emit = defineEmits<{ fermer: []; onglet: [pO: string]; cree: [pId: number]; voisin: [pSens: number] }>()
const lT = computed(() => props.bilan?.traiteur ?? null)
const { creer, maj, supprimer, noter, constater, ajouterPoint, majPoint, retirerPoint } = useTraiteursMariage()
const { toast } = useToast()
const { confirmer } = useConfirmation()

const lOnglets = computed(() => [
  { valeur: 'fiche', libelle: 'L’essentiel' },
  { valeur: 'menus', libelle: 'Menus', compte: lT.value?.menus.length || undefined },
  { valeur: 'notes', libelle: 'Nos notes' },
  { valeur: 'questions', libelle: 'Questions', compte: lT.value?.points.filter((pP) => pP.etat !== 'oui').length || undefined },
  { valeur: 'dossier', libelle: 'Dossier' },
  { valeur: 'modifier', libelle: 'Modifier' },
])

// ── L'essentiel ───────────────────────────────────────────────────────────
const lDetails = computed(() => {
  const lX = lT.value
  if (!lX) return []
  return [
    { nom: 'Matériel de cuisine', etat: lX.materiel, materiel: true, texte: lX.materielDetail },
    ...APPORTS.map((pA) => ({ nom: pA.libelle, etat: lX[pA.cle], materiel: false, texte: lX[`${pA.cle}Detail`] })),
  ]
})
const lInfos = computed(() => {
  const lX = lT.value
  if (!lX) return []
  const lConvives = [lX.convivesMin != null ? `${lX.convivesMin} au minimum` : '', lX.convivesMax != null ? `${lX.convivesMax} au plus` : ''].filter(Boolean).join(', ')
  return [
    ['Cuisine', lX.cuisine], ['Formats', lX.formats.map((pF) => libelleDe(FORMATS, pF)).join(', ')], ['Souplesse', [libelleDe(MENU_TYPES, lX.menuType), lX.menuDetail].filter(Boolean).join('. ')],
    ['Régimes et enfants', lX.regimes], ['Dégustation', lX.degustation], ['Lendemain', lX.lendemain], ['Convives', lConvives],
    ['Route', [lX.dureeMin != null ? `${dureeRoute(lX.dureeMin)} du château` : '', lX.dureeMaison != null ? `${dureeRoute(lX.dureeMaison)} de chez nous` : ''].filter(Boolean).join(', ')],
    ['Déjà venu au château', lX.dejaVenu ? lX.dejaVenuDetail || 'Oui' : ''], ['Contact', lX.contact], ['Adresse', lX.adresse],
  ].filter(([, pV]) => pV)
})

// ── Questions ─────────────────────────────────────────────────────────────
const lNouveauPoint = ref('')
async function ajouter() {
  if (lT.value && lNouveauPoint.value.trim() && await ajouterPoint(lT.value.id, { texte: lNouveauPoint.value.trim() })) lNouveauPoint.value = ''
}
const mEtats: { valeur: EtatPoint; libelle: string }[] = [{ valeur: 'non', libelle: 'À poser' }, { valeur: 'a_suivre', libelle: 'Posée' }, { valeur: 'oui', libelle: 'Répondu' }]
async function copierQuestions() {
  const lQ = lT.value?.points.filter((pP) => pP.etat === 'non').map((pP) => `- ${pP.texte}`).join('\n') ?? ''
  try { await navigator.clipboard.writeText(lQ); toast('Questions copiées') } catch { toast('La copie n’est pas permise par ce navigateur') }
}

// ── Dossier ───────────────────────────────────────────────────────────────
const mFiabilite = { officiel: 'site officiel', annuaire: 'annuaire', avis: 'avis de clients', presse: 'presse', extrait: 'aperçu, à confirmer' }
const mEtatVerif = { contredit: 'Contredit', introuvable: 'À demander', confirme: 'Confirmé' }
const lVerifs = computed(() => (['contredit', 'introuvable', 'confirme'] as const).map((pE) => ({ etat: pE, titre: mEtatVerif[pE], liste: (lT.value?.verifications ?? []).filter((pV) => pV.etat === pE) })).filter((pG) => pG.liste.length))
const lDossier = computed(() => {
  const lG = new Map<string, InfoLieu[]>()
  for (const lI of lT.value?.dossier ?? []) lG.set(lI.rubrique, [...(lG.get(lI.rubrique) ?? []), lI])
  return [...lG].map(([rubrique, liste]) => ({ rubrique, liste }))
})
const domaine = (pU: string) => { try { return new URL(pU).hostname.replace(/^www\./, '') } catch { return 'source' } }

// ── Modifier ──────────────────────────────────────────────────────────────
const mVierge = {
  nom: '', commune: '', adresse: '', statut: 'a_contacter', disponibilite: 'a_verifier', dateRdv: null, heureRdv: null, devis: null,
  prixPersonne: null, prixPersonneMax: null, prixBase: 'inconnu', frais: null, fraisServeurs: null, fraisVaisselle: null, fraisNappes: null, detailPrix: '',
  convivesMin: null, convivesMax: null, materiel: 'a_verifier', materielDetail: '', serveurs: 'a_verifier', serveursDetail: '', nappes: 'a_verifier', nappesDetail: '',
  vaisselle: 'a_verifier', vaisselleDetail: '', decoration: 'a_verifier', decorationDetail: '', boissons: 'a_verifier', boissonsDetail: '',
  menuType: 'a_verifier', menuDetail: '', cuisine: '', regimes: '', degustation: '', lendemain: '', dureeMin: null, dureeMaison: null,
  pointsForts: '', pointsFaibles: '', contact: '', telephone: '', email: '', site: '', notes: '',
}
type Formulaire = Record<keyof typeof mVierge, any>
const mChamps = Object.keys(mVierge) as (keyof typeof mVierge)[]
const lForm = ref<Formulaire>({ ...mVierge } as Formulaire)
const lErreur = ref('')
const lCharge = ref(false)
// Copie de départ : seul ce qu'on change ici part à l'enregistrement, l'autre peut remplir la même fiche en même temps.
const lDepart = ref<Formulaire>({ ...mVierge } as Formulaire)
function reprendre() {
  lDepart.value = Object.fromEntries(mChamps.map((pC) => [pC, lT.value ? lT.value[pC] : mVierge[pC]])) as Formulaire
  lForm.value = { ...lDepart.value }
  lErreur.value = ''
}
watch(() => [props.ouvert, lT.value?.id], () => { if (props.ouvert) reprendre() }, { immediate: true })
watch(() => props.onglet, (pO) => { if (pO === 'modifier' && !lModifie.value) reprendre() })
const lEditer = computed(() => !lT.value || props.onglet === 'modifier')
const lChanges = computed(() => mChamps.filter((pC) => lForm.value[pC] !== lDepart.value[pC]))
const lModifie = computed(() => !lT.value || lChanges.value.length > 0)
const lCoutForm = computed(() => coutTraiteur(lForm.value as Traiteur, props.reglages))

async function enregistrer() {
  if (!lForm.value.nom.trim()) { lErreur.value = 'Un nom, pour s’y retrouver.'; return }
  const lD: Record<string, any> = Object.fromEntries((lT.value ? lChanges.value : mChamps).map((pC) => [pC, typeof lForm.value[pC] === 'string' ? lForm.value[pC].trim() : lForm.value[pC]]))
  for (const lC of ['dateRdv', 'heureRdv']) if (lD[lC] === '') lD[lC] = null
  lCharge.value = true
  const lR = lT.value ? await maj(lT.value.id, lD as Partial<Traiteur>) : await creer(lD as Partial<Traiteur>)
  lCharge.value = false
  if (!lR) return
  if (lT.value) { reprendre(); toast('Fiche enregistrée'); emit('onglet', 'fiche') } else { toast(`${lR.nom} ajouté`); emit('cree', lR.id) }
}
const abandonner = async () => !lT.value || !lModifie.value || await confirmer({ titre: 'Partir sans enregistrer ?', message: 'Les changements de la fiche seront perdus.', valider: 'Partir', danger: true })
async function fermer() { if (await abandonner()) emit('fermer') }
async function passer(pSens: number) { if (await abandonner()) emit('voisin', pSens) }
async function retirer() {
  const lX = lT.value
  if (!lX || !(await confirmer({ titre: `Supprimer ${lX.nom} ?`, message: 'Ses notes et ses questions seront supprimées aussi. Pour le garder en mémoire, passez-le plutôt en « Écarté ».', valider: 'Supprimer', danger: true }))) return
  if (await supprimer(lX.id)) { emit('fermer'); toast(`${lX.nom} supprimé`) }
}
</script>

<template>
  <MTiroir :ouvert="ouvert" :largeur="720" :surtitre="lT ? (lT.commune || 'Traiteur') : 'Nouveau traiteur'" :titre="lT ? lT.nom : 'Ajouter un traiteur'" @fermer="fermer">
    <div :key="lT?.id ?? 0" class="ft">
      <MSegment v-if="lT" :model-value="onglet" :options="lOnglets" @update:model-value="(pV) => emit('onglet', pV)" />

      <!-- L'essentiel -->
      <template v-if="lT && bilan && onglet === 'fiche'">
        <div class="ft__gestes">
          <a v-if="lT.telephone" :href="`tel:${lT.telephone.split(/[/,]| ou /)[0].replace(/[^\d+]/g, '')}`" class="ft__geste"><MIcone nom="telephone" :taille="16" />{{ lT.telephone }}</a>
          <a v-if="lT.email" :href="`mailto:${lT.email}`" class="ft__geste"><MIcone nom="mail" :taille="16" /><span>{{ lT.email }}</span></a>
          <a v-if="lT.site" :href="lienSite(lT.site)" target="_blank" rel="noopener" class="ft__geste"><MIcone nom="lien" :taille="16" /><span>{{ siteLisible(lT.site) }}</span></a>
        </div>

        <section class="ft__prix">
          <div class="ligne-haut">
            <p class="pousse"><span class="t-capitales">Prix par personne</span><b>{{ prixLisible(lT) }}</b><small v-if="lT.prixPersonne != null">{{ libelleDe(BASES_PRIX, lT.prixBase) }}{{ lT.prixAnnee ? `, ${lT.prixAnnee}` : '' }}</small></p>
            <p><span class="t-capitales">Pour {{ reglages.convives }} personnes</span><b>{{ bilan.cout.total == null ? 'à demander' : euros(bilan.cout.total) }}</b><small v-if="bilan.cout.total != null">{{ lT.boissons === 'compris' ? 'boissons comprises' : 'hors boissons' }}</small></p>
          </div>
          <ul v-if="bilan.cout.postes.length > 1"><li v-for="lP in bilan.cout.postes" :key="lP.nom"><span class="pousse">{{ lP.nom }}<i v-if="lP.estime">, estimé</i></span>{{ euros(lP.montant) }}</li></ul>
          <p v-if="lT.detailPrix" class="ft__texte">{{ lT.detailPrix }}</p>
        </section>

        <section class="ft__bloc">
          <h3 class="ft__titre">Ce qu’il apporte</h3>
          <dl class="ft__apports"><div v-for="lD in lDetails" :key="lD.nom"><dt><SigneFourni :nom="lD.nom" :etat="lD.etat" :materiel="lD.materiel" /></dt><dd>{{ lD.texte || 'Rien trouvé là-dessus.' }}</dd></div></dl>
        </section>

        <section v-if="lT.pointsForts || lT.pointsFaibles" class="ft__bloc grille-2 ft__avis2">
          <div v-if="lT.pointsForts"><h3 class="ft__titre ft__titre--confirme">Pour nous, ses atouts</h3><p class="ft__texte">{{ lT.pointsForts }}</p></div>
          <div v-if="lT.pointsFaibles"><h3 class="ft__titre ft__titre--contredit">Ses faiblesses</h3><p class="ft__texte">{{ lT.pointsFaibles }}</p></div>
        </section>

        <section v-if="lT.avisNote != null || lT.avisDetail" class="ft__bloc">
          <h3 class="ft__titre">Les avis</h3>
          <p v-if="lT.avisNote != null" class="ft__bilan"><b>{{ noteLisible(lT.avisNote) }}</b> sur 5{{ lT.avisNombre ? `, ${pluriel(lT.avisNombre, 'avis', 'avis')}` : '' }}{{ lT.avisSource ? `, ${lT.avisSource}` : '' }}</p>
          <p v-if="lT.avisDetail" class="ft__texte">{{ lT.avisDetail }}</p>
        </section>

        <section v-if="lInfos.length" class="ft__bloc">
          <h3 class="ft__titre">En pratique</h3>
          <dl class="ft__lignes"><div v-for="[lN, lV] in lInfos" :key="lN"><dt>{{ lN }}</dt><dd>{{ lV }}</dd></div></dl>
        </section>
        <section v-if="lT.notes" class="ft__bloc"><h3 class="ft__titre">Nos remarques</h3><p class="ft__texte">{{ lT.notes }}</p></section>
        <PhotosTraiteur :photos="lT.photos" @changer="(pP) => maj(lT!.id, { photos: pP })" />
      </template>

      <!-- Menus -->
      <section v-else-if="lT && onglet === 'menus'" class="ft__bloc">
        <article v-for="(lM, lI) in lT.menus" :key="lI" class="ft__menu">
          <header><h3>{{ lM.nom }}</h3><b>{{ lM.prix == null ? 'prix à demander' : `${euros(lM.prix, lM.prix % 100 > 0)} par personne` }}</b></header>
          <p v-if="lM.contenu" class="ft__texte">{{ lM.contenu }}</p>
          <p v-if="lM.compris" class="ft__compris">Compris : {{ lM.compris }}</p>
          <a v-if="lM.source" :href="lM.source" target="_blank" rel="noopener">{{ domaine(lM.source) }}</a>
        </article>
        <MVide v-if="!lT.menus.length" dessin="liste" titre="Pas de menu publié" :texte="lT.menuDetail || 'Demandez-lui une proposition pour 45 personnes.'" />
      </section>

      <!-- Nos notes -->
      <section v-else-if="lT && bilan && onglet === 'notes'">
        <p class="ft__bilan"><b>{{ bilan.score ?? '…' }}</b> sur 100{{ bilan.rang ? `, ${bilan.rang === 1 ? 'premier' : `${bilan.rang}e`} du classement` : '' }}{{ bilan.notee ? '' : '. Calculé d’après la fiche, en attendant vos notes.' }}</p>
        <ul class="ft__notes">
          <li v-for="lC in criteres" :key="lC.id">
            <div class="pousse">
              <h3 class="ft__critere">{{ lC.nom }} <small>poids {{ lC.poids }}</small></h3>
              <p v-if="lC.description" class="t-discret">{{ lC.description }}</p>
              <TexteSurPlace :model-value="lT.constats[lC.id] ?? ''" placeholder="Ce qu’on nous a dit, ce qu’on en pense…" :titre="`Remarque : ${lC.nom}`" @valider="(pT) => constater(lT!.id, lC.id, pT)" />
            </div>
            <NotesDuo :notes="lT.notesCriteres[lC.id]" :bilan="bilan.notes[lC.id]" @noter="(pN) => noter(lT!.id, lC.id, pN)" />
          </li>
        </ul>
      </section>

      <!-- Questions -->
      <section v-else-if="lT && onglet === 'questions'" class="ft__bloc">
        <div v-if="lT.points.some((pP) => pP.etat === 'non')" class="ligne"><p class="pousse t-discret">À poser au téléphone, ou à coller dans un message.</p><MBouton variante="trait" taille="petit" icone="copier" @click="copierQuestions">Copier</MBouton></div>
        <ul v-if="lT.points.length" class="ft__points">
          <li v-for="lP in lT.points" :key="lP.id" :class="{ vu: lP.etat === 'oui' }">
            <div class="ligne">
              <span class="pousse ft__categorie">{{ lP.categorie }}</span>
              <span class="ft__etats" role="radiogroup" :aria-label="lP.texte"><button v-for="lE in mEtats" :key="lE.valeur" type="button" role="radio" :aria-checked="lP.etat === lE.valeur" @click="majPoint(lT!.id, lP.id, { etat: lE.valeur })">{{ lE.libelle }}</button></span>
              <MBoutonIcone icone="croix" titre="Retirer cette question" :taille="30" @click="retirerPoint(lT!.id, lP.id)" />
            </div>
            <p class="ft__question">{{ lP.texte }}</p>
            <TexteSurPlace :model-value="lP.reponse" placeholder="Réponse…" :titre="`Réponse : ${lP.texte}`" @valider="(pT) => majPoint(lT!.id, lP.id, { reponse: pT })" />
          </li>
        </ul>
        <MVide v-else dessin="liste" titre="Aucune question notée" texte="Écrivez ici ce que vous voulez lui demander." />
        <form class="ft__ajout" @submit.prevent="ajouter"><input v-model="lNouveauPoint" placeholder="Une question à lui poser…" aria-label="Nouvelle question" autocomplete="off"><MBouton type="submit" taille="petit" variante="trait" icone="plus" :disabled="!lNouveauPoint.trim()">Ajouter</MBouton></form>
      </section>

      <!-- Dossier -->
      <section v-else-if="lT && onglet === 'dossier'" class="ft__bloc">
        <p v-if="lT.verifieLe" class="t-discret">Recherche en ligne du {{ dateCourte(lT.verifieLe) }}. Personne n’a été contacté : tout prix reste à confirmer par un devis.</p>
        <template v-for="lG in lVerifs" :key="lG.etat">
          <h3 class="ft__titre" :class="`ft__titre--${lG.etat}`">{{ lG.titre }}</h3>
          <dl class="ft__lignes"><div v-for="(lV, lI) in lG.liste" :key="lI"><dt>{{ lV.sujet }}</dt><dd>{{ lV.texte }} <small v-if="lV.source"><a :href="lV.source" target="_blank" rel="noopener">{{ domaine(lV.source) }}</a></small></dd></div></dl>
        </template>
        <template v-for="lG in lDossier" :key="lG.rubrique">
          <h3 class="ft__titre">{{ lG.rubrique }}</h3>
          <dl class="ft__lignes"><div v-for="(lI, lN) in lG.liste" :key="lN"><dt>{{ lI.sujet }}</dt><dd>{{ lI.texte }} <small><a v-if="lI.source" :href="lI.source" target="_blank" rel="noopener">{{ domaine(lI.source) }}</a>{{ lI.source ? ', ' : '' }}{{ mFiabilite[lI.fiabilite] }}</small></dd></div></dl>
        </template>
        <MVide v-if="!lDossier.length && !lVerifs.length" dessin="liste" titre="Pas encore de dossier" texte="Ce que l’on trouve en ligne sur ce traiteur se range ici, avec ses sources." />
      </section>

      <!-- Modifier -->
      <form v-else class="ft" @submit.prevent="enregistrer">
        <section class="ft__bloc">
          <div class="grille-2">
            <MChamp v-model="lForm.nom" libelle="Nom" requis :erreur="lErreur" :autofocus="!lT" autocomplete="off" />
            <MChamp v-model="lForm.commune" libelle="Commune" autocomplete="off" />
            <MListe v-model="lForm.statut" libelle="Où en est-on" :options="STATUTS_TRAITEUR" />
            <MListe v-model="lForm.disponibilite" libelle="Libre à notre date" :options="DISPOS_LIEU" />
            <MChamp v-model="lForm.dateRdv" type="date" libelle="Rendez-vous le" />
            <MChamp v-model="lForm.heureRdv" type="time" libelle="À" />
          </div>
        </section>
        <section class="ft__bloc">
          <h3 class="ft__titre">Le prix</h3>
          <div class="grille-3">
            <MChamp v-model="lForm.prixPersonne" type="montant" libelle="Repas, par personne" />
            <MChamp v-model="lForm.prixPersonneMax" type="montant" libelle="Jusqu’à" />
            <MListe v-model="lForm.prixBase" libelle="D’où vient ce prix" :options="BASES_PRIX" />
            <MChamp v-model="lForm.fraisServeurs" type="montant" libelle="Serveurs, au total" />
            <MChamp v-model="lForm.fraisVaisselle" type="montant" libelle="Vaisselle, au total" />
            <MChamp v-model="lForm.fraisNappes" type="montant" libelle="Nappes, au total" />
            <MChamp v-model="lForm.frais" type="montant" libelle="Autres frais" />
            <MChamp v-model="lForm.devis" type="montant" libelle="Total du devis reçu" />
          </div>
          <p class="ft__total"><span class="pousse">Pour {{ reglages.convives }} personnes{{ lCoutForm.estime ? `, dont ${euros(lCoutForm.estime)} estimés` : '' }}</span><b>{{ euros(lCoutForm.total) }}</b></p>
          <MChamp v-model="lForm.detailPrix" type="textarea" :lignes="3" libelle="Ce qui est compris" compact />
        </section>
        <section class="ft__bloc">
          <h3 class="ft__titre">Ce qu’il apporte</h3>
          <div v-for="lA in [{ cle: 'materiel', libelle: 'Matériel de cuisine' }, ...APPORTS]" :key="lA.cle" class="ft__apport">
            <MListe v-model="lForm[lA.cle as keyof Formulaire]" :libelle="lA.libelle" :options="lA.cle === 'materiel' ? MATERIELS : FOURNI" compact />
            <MChamp v-model="lForm[`${lA.cle}Detail` as keyof Formulaire]" type="textarea" :lignes="1" libelle="Détail" compact />
          </div>
        </section>
        <section class="ft__bloc">
          <h3 class="ft__titre">La cuisine</h3>
          <div class="grille-2"><MListe v-model="lForm.menuType" libelle="Menus" :options="MENU_TYPES" /><MChamp v-model="lForm.cuisine" libelle="Style de cuisine" autocomplete="off" /></div>
          <MChamp v-model="lForm.menuDetail" type="textarea" :lignes="3" libelle="Menus en détail" compact />
          <MChamp v-model="lForm.regimes" type="textarea" :lignes="2" libelle="Régimes et enfants" compact />
          <MChamp v-model="lForm.degustation" type="textarea" :lignes="2" libelle="Dégustation" compact />
          <MChamp v-model="lForm.lendemain" type="textarea" :lignes="2" libelle="Brunch du lendemain" compact />
          <div class="grille-2">
            <MChamp v-model="lForm.convivesMin" type="number" min="0" libelle="Convives, minimum" /><MChamp v-model="lForm.convivesMax" type="number" min="0" libelle="Convives, maximum" />
            <MChamp v-model="lForm.dureeMin" type="number" min="0" libelle="Du château, en minutes" /><MChamp v-model="lForm.dureeMaison" type="number" min="0" libelle="De chez nous, en minutes" />
          </div>
        </section>
        <section class="ft__bloc">
          <h3 class="ft__titre">Notre avis</h3>
          <MChamp v-model="lForm.pointsForts" type="textarea" :lignes="3" libelle="Atouts" compact />
          <MChamp v-model="lForm.pointsFaibles" type="textarea" :lignes="3" libelle="Faiblesses" compact />
          <MChamp v-model="lForm.notes" type="textarea" :lignes="3" libelle="Nos remarques" compact />
        </section>
        <section class="ft__bloc">
          <h3 class="ft__titre">Contact</h3>
          <div class="grille-2">
            <MChamp v-model="lForm.contact" libelle="Interlocuteur" compact autocomplete="off" /><MChamp v-model="lForm.telephone" type="tel" libelle="Téléphone" compact autocomplete="off" />
            <MChamp v-model="lForm.email" type="email" libelle="E-mail" compact autocomplete="off" /><MChamp v-model="lForm.site" libelle="Site" placeholder="www.…" compact autocomplete="off" />
          </div>
          <MChamp v-model="lForm.adresse" libelle="Adresse" compact autocomplete="off" />
        </section>
        <button type="submit" hidden />
      </form>
    </div>

    <template #pied>
      <template v-if="lEditer">
        <MBouton v-if="lT" variante="danger" taille="petit" icone="poubelle" @click="retirer">Supprimer</MBouton>
        <span class="pousse" />
        <MBouton :charge="lCharge" :disabled="!lModifie" @click="enregistrer">{{ lT ? 'Enregistrer la fiche' : 'Ajouter' }}</MBouton>
      </template>
      <template v-else>
        <MBoutonIcone icone="chevronG" :titre="precedent ? `Précédent : ${precedent}` : 'Premier de la liste'" :disabled="!precedent" @click="passer(-1)" />
        <span class="pousse ft__suivant">{{ suivant ? `Ensuite : ${suivant}` : '' }}</span>
        <MBoutonIcone icone="chevronD" :titre="suivant ? `Suivant : ${suivant}` : 'Dernier de la liste'" :disabled="!suivant" @click="passer(1)" />
        <MBouton variante="trait" @click="fermer">Fermer</MBouton>
      </template>
    </template>
  </MTiroir>
</template>

<style scoped>
.ft { display: flex; flex-direction: column; gap: 26px; }
.ft__bloc { display: flex; flex-direction: column; gap: 14px; }
.ft__bloc.grille-2 { display: grid; align-items: start; }
.ft__avis2 .ft__titre { margin-bottom: 10px; }
.ft__titre { font-family: var(--f-titre); font-weight: 500; font-size: 20px; padding-bottom: 4px; border-bottom: 1px dashed var(--lin); }
.ft__titre--contredit { color: var(--brique); }
.ft__titre--confirme { color: var(--sauge-fonce); }
.ft__texte { white-space: pre-line; font-size: 14.5px; }
.ft__gestes { display: flex; flex-wrap: wrap; gap: 8px; }
.ft__geste { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; max-width: 100%; padding: 0 14px; border: 1px solid var(--lin-fonce); border-radius: var(--r); text-decoration: none; font-size: 14px; color: var(--brun); }
.ft__geste span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ft__geste:hover { border-color: var(--brun); background: var(--papier-clair); }
.ft__prix { display: flex; flex-direction: column; gap: 12px; padding: 16px 18px; background: var(--papier-clair); border: 1px solid var(--lin); }
.ft__prix .ligne-haut { display: flex; gap: 24px; }
.ft__prix b { display: block; font-family: var(--f-titre); font-weight: 500; font-size: 30px; line-height: 1.15; font-variant-numeric: lining-nums; }
.ft__prix small { font-size: 12.5px; color: var(--terre); }
.ft__prix ul { list-style: none; margin: 0; padding: 8px 0 0; border-top: 1px dashed var(--lin); font-size: 14px; font-variant-numeric: tabular-nums; }
.ft__prix li { display: flex; padding: 2px 0; }
.ft__prix li i { color: var(--terre); }
.ft__apports { margin: 0; }
.ft__apports > div { display: grid; grid-template-columns: 176px 1fr; gap: 14px; padding: 9px 0; border-bottom: 1px dotted var(--lin-fonce); font-size: 14px; }
.ft__apports dd { margin: 0; white-space: pre-line; }
.ft__bilan { font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--terre); }
.ft__bilan b { font-style: normal; font-weight: 500; font-size: 32px; color: var(--encre); font-variant-numeric: lining-nums; }
.ft__lignes { margin: 0; }
.ft__lignes > div { display: grid; grid-template-columns: 140px 1fr; gap: 14px; padding: 8px 0; border-bottom: 1px dotted var(--lin); font-size: 14px; }
.ft__lignes dt { color: var(--terre); }
.ft__lignes dd { margin: 0; white-space: pre-line; overflow-wrap: anywhere; }
.ft__lignes small { display: block; font-size: 12px; color: var(--terre); }
.ft__lignes a, .ft__menu a { color: var(--brun); }
.ft__menu { display: flex; flex-direction: column; gap: 6px; padding: 14px 0; border-bottom: 1px dotted var(--lin-fonce); }
.ft__menu header { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.ft__menu h3 { font-family: var(--f-titre); font-weight: 500; font-size: 21px; line-height: 1.2; }
.ft__menu b { font-weight: 500; white-space: nowrap; }
.ft__compris, .ft__menu a { font-size: 13px; color: var(--terre); }
.ft__notes, .ft__points { list-style: none; margin: 0; padding: 0; }
.ft__notes li { display: flex; gap: 22px; align-items: flex-start; padding: 16px 0; border-bottom: 1px dotted var(--lin-fonce); }
.ft__notes :deep(.nd) { width: 176px; flex-shrink: 0; }
.ft__critere { font-family: var(--f-titre); font-weight: 500; font-size: 19px; line-height: 1.2; }
.ft__critere small { font-family: var(--f-texte); font-weight: 400; font-size: 12.5px; color: var(--sauge-fonce); }
.ft__points li { padding: 12px 0; border-bottom: 1px dotted var(--lin-fonce); }
.ft__categorie { font-size: 13px; color: var(--sauge-fonce); font-weight: 500; }
.ft__question { margin: 4px 0; }
.ft__points .vu .ft__question { color: var(--terre); }
.ft__etats { display: inline-flex; border: 1px solid var(--lin-fonce); border-radius: var(--r); }
.ft__etats button { min-height: 32px; padding: 0 10px; background: none; border: 0; border-right: 1px solid var(--lin); font: inherit; font-size: 12.5px; color: var(--terre); }
.ft__etats button:last-child { border-right: 0; }
.ft__etats button[aria-checked='true'] { background: var(--kraft); color: var(--encre); font-weight: 500; }
.ft__etats button:last-child[aria-checked='true'] { background: var(--sauge-pale); color: var(--sauge-fonce); }
.ft__ajout { display: flex; gap: 12px; align-items: center; }
.ft__ajout input { flex: 1; min-width: 0; border: 0; border-bottom: 1px solid var(--lin-fonce); background: transparent; font: inherit; padding: 8px 0; outline: 0; color: var(--encre); }
.ft__ajout input:focus { border-color: var(--brun); }
.ft__ajout input::placeholder { color: var(--sable); font-family: var(--f-titre); font-style: italic; font-size: 17px; }
.ft__total { display: flex; align-items: baseline; gap: 14px; font-size: 13.5px; color: var(--terre); }
.ft__total b { font-family: var(--f-titre); font-weight: 500; font-size: 27px; color: var(--encre); font-variant-numeric: lining-nums; }
.ft__apport { display: grid; grid-template-columns: 170px 1fr; gap: 18px; align-items: start; }
.ft__suivant { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--terre); text-align: right; }
@media (max-width: 720px) {
  .ft__notes li { flex-direction: column; gap: 8px; }
  .ft__notes li > * { width: 100%; }
  .ft__etats button { min-height: 40px; }
  .ft__apports > div, .ft__lignes > div, .ft__apport { grid-template-columns: 1fr; gap: 4px; }
  .ft__bloc.grille-2 { grid-template-columns: 1fr; }
  .ft__prix b { font-size: 25px; }
  .ft__menu header { flex-direction: column; gap: 2px; }
}
</style>
