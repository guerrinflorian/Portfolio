<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Import d'une liste : coller depuis un tableur (Excel, Numbers, Google Sheets) ou un fichier CSV.
// Colonnes reconnues par leur en-tête (prénom, nom, type, côté, décision, foyer, e-mail, téléphone, adresse, notes),
// sinon dans l'ordre : Prénom, Nom, Type, Côté, Foyer.

const props = defineProps<{ ouvert: boolean; types: string[] }>()
const emit = defineEmits<{ fermer: [] }>()
const { importer } = useInvitesMariage()
const { toast, erreur } = useToast()

const lTexte = ref('')
const lCharge = ref(false)
watch(() => props.ouvert, (pO) => { if (pO) lTexte.value = '' })

const mEntetes: Record<string, string> = {
  prenom: 'prenom', 'prénom': 'prenom', firstname: 'prenom', nom: 'nom', lastname: 'nom', 'nom de famille': 'nom',
  type: 'type', categorie: 'type', 'catégorie': 'type', groupe: 'type', cote: 'cote', 'côté': 'cote',
  decision: 'etat', 'décision': 'etat', etat: 'etat', 'état': 'etat', statut: 'etat', foyer: 'foyer', famille: 'foyer',
  email: 'email', 'e-mail': 'email', mail: 'email', courriel: 'email', telephone: 'telephone', 'téléphone': 'telephone', tel: 'telephone', portable: 'telephone',
  adresse: 'adresse', notes: 'notes', note: 'notes', remarque: 'notes', remarques: 'notes',
  temoin: 'estTemoin', 'témoin': 'estTemoin', temoins: 'estTemoin', 'témoins': 'estTemoin',
}

function decouper(pLigne: string, pSep: string): string[] {
  // CSV simple avec guillemets
  const lR: string[] = []; let lCour = ''; let lGuil = false
  for (let lI = 0; lI < pLigne.length; lI++) {
    const lC = pLigne[lI]
    if (lC === '"') { if (lGuil && pLigne[lI + 1] === '"') { lCour += '"'; lI++ } else lGuil = !lGuil }
    else if (lC === pSep && !lGuil) { lR.push(lCour); lCour = '' }
    else lCour += lC
  }
  lR.push(lCour)
  return lR.map((pV) => pV.trim())
}
function versCote(pV: string): string {
  const lV = normaliser(pV)
  if (!lV) return 'commun'
  if (lV.startsWith('f') || lV.includes('flo')) return 'florian'
  if (lV.startsWith('l') || lV.includes('lisa')) return 'lisa'
  return 'commun'
}
function versEtat(pV: string): string {
  const lV = normaliser(pV)
  if (lV.startsWith('peut') || lV === '?' || lV.includes('sur pas') || lV.includes('pas sur')) return 'peut_etre'
  if (lV === 'non' || lV.startsWith('pas ') || lV === 'no') return 'non'
  return 'sur'
}

const lAnalyse = computed(() => {
  const lLignes = lTexte.value.split(/\r?\n/).filter((pL) => pL.trim())
  if (!lLignes.length) return { colonnes: [] as string[], lignes: [] as Record<string, string>[] }
  const lSep = lLignes[0].includes('\t') ? '\t' : lLignes[0].includes(';') ? ';' : ','
  let lCellules = lLignes.map((pL) => decouper(pL, lSep))
  const lPremiere = lCellules[0].map((pC) => mEntetes[normaliser(pC)] ?? mEntetes[pC.toLowerCase()])
  let lColonnes: string[]
  if (lPremiere.filter(Boolean).length >= 1 && lPremiere.includes('prenom')) { lColonnes = lPremiere.map((pC) => pC ?? ''); lCellules = lCellules.slice(1) }
  else lColonnes = ['prenom', 'nom', 'type', 'cote', 'foyer']
  const lResultat = lCellules.map((pCs) => {
    const lO: Record<string, string> = {}
    lColonnes.forEach((pCol, pI) => { if (pCol && pCs[pI]) lO[pCol] = pCs[pI] })
    // « Marie Dupont » dans une seule colonne
    if (lO.prenom && !lO.nom && lColonnes.indexOf('nom') < 0 && lO.prenom.includes(' ')) {
      const [lP, ...lN] = lO.prenom.split(/\s+/); lO.prenom = lP; lO.nom = lN.join(' ')
    }
    lO.cote = versCote(lO.cote ?? '')
    // « oui », « x », « 1 », « témoin » → témoin ; vide ou « non » → pas témoin
    if (lO.estTemoin !== undefined) (lO as any).estTemoin = /^(oui|o|x|1|vrai|true|t[ée]moin)/i.test(String(lO.estTemoin).trim())
    lO.etat = versEtat(lO.etat ?? '')
    if (!lO.type) lO.type = props.types[0] ?? 'Famille'
    else { const lT = props.types.find((pT) => normaliser(pT) === normaliser(lO.type)); if (lT) lO.type = lT }
    return lO
  }).filter((pO) => pO.prenom)
  return { colonnes: lColonnes.filter(Boolean), lignes: lResultat }
})

async function lireFichier(pE: Event) {
  const lF = (pE.target as HTMLInputElement).files?.[0]
  if (lF) lTexte.value = await lF.text()
}

async function valider() {
  if (!lAnalyse.value.lignes.length) return
  lCharge.value = true
  try {
    const lN = await importer(lAnalyse.value.lignes as any)
    toast(`${pluriel(lN, 'invité importé', 'invités importés')}`)
    emit('fermer')
  } catch (pErr) { erreur(pErr) } finally { lCharge.value = false }
}
const mLibelles: Record<string, string> = { prenom: 'Prénom', nom: 'Nom', type: 'Type', cote: 'Côté', etat: 'Décision', foyer: 'Foyer', email: 'E-mail', telephone: 'Téléphone', adresse: 'Adresse', notes: 'Notes' }
</script>

<template>
  <MFenetre :ouvert="ouvert" titre="Importer une liste" :largeur="640" @fermer="emit('fermer')">
    <p>Copiez les lignes depuis votre tableur et collez-les ici. Une ligne par personne&nbsp;; avec une ligne d'en-tête (Prénom, Nom, Type, Côté, Foyer, E-mail…) ou dans l'ordre <i>Prénom, Nom, Type, Côté, Foyer</i>.</p>
    <textarea v-model="lTexte" class="import__zone" rows="7" placeholder="Prénom	Nom	Type	Côté&#10;Marie	Dupont	Famille	Lisa&#10;Paul	Martin	Amis	Florian" />
    <label class="import__fichier">ou choisir un fichier .csv <input type="file" accept=".csv,.txt,text/csv" @change="lireFichier"></label>

    <div v-if="lAnalyse.lignes.length" class="import__apercu">
      <p class="t-capitales">Aperçu · {{ pluriel(lAnalyse.lignes.length, 'personne') }}</p>
      <div class="import__table">
        <table class="registre">
          <thead><tr><th v-for="lC in ['prenom', 'nom', 'type', 'cote', 'etat', 'foyer']" :key="lC">{{ mLibelles[lC] }}</th></tr></thead>
          <tbody>
            <tr v-for="(lL, lI) in lAnalyse.lignes.slice(0, 6)" :key="lI">
              <td>{{ lL.prenom }}</td><td>{{ lL.nom }}</td><td><MEtiquette :texte="lL.type" /></td><td><MCote :cote="lL.cote" /></td><td class="t-discret">{{ lL.etat === 'sur' ? 'Invité·e' : lL.etat === 'non' ? 'Pas cette fois' : 'Peut-être' }}</td><td class="t-discret">{{ lL.foyer }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="lAnalyse.lignes.length > 6" class="t-discret">… et {{ lAnalyse.lignes.length - 6 }} de plus.</p>
    </div>

    <template #pied>
      <MBouton variante="discret" @click="emit('fermer')">Annuler</MBouton>
      <MBouton :disabled="!lAnalyse.lignes.length" :charge="lCharge" @click="valider">Importer {{ lAnalyse.lignes.length || '' }}</MBouton>
    </template>
  </MFenetre>
</template>

<style scoped>
.import__zone { width: 100%; margin-top: 14px; padding: 10px 12px; font: 13px/1.5 var(--f-texte); color: var(--encre); background: var(--papier-clair); border: 1px solid var(--lin-fonce); border-radius: var(--r); resize: vertical; outline: 0; tab-size: 14; }
.import__zone:focus { border-color: var(--brun); }
.import__fichier { display: inline-block; margin-top: 8px; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--brun); cursor: pointer; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--lin-fonce); }
.import__fichier input { display: none; }
.import__apercu { margin-top: 18px; display: flex; flex-direction: column; gap: 8px; }
.import__table { max-height: 220px; overflow: auto; border: 1px solid var(--lin); }
</style>
