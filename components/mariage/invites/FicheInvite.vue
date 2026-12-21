<script setup lang="ts">
// Auteur : GUERRINF - Florian Guerrin
// Fiche d'un invité (tiroir) : création ou modification, faire-part (QR, lien, envoi), réponse, table.
import type { Invite } from '~/composables/mariage/useInvitesMariage'
import { ETATS, etatReponse, nomComplet } from '~/composables/mariage/useInvitesMariage'

const props = defineProps<{ ouvert: boolean; invite: Invite | null; foyers: string[] }>()
const emit = defineEmits<{ fermer: []; enregistre: [pI: Invite] }>()

const { parametres } = useParametresMariage()
const { creer, maj, supprimer, nouveauJeton, restaurer } = useInvitesMariage()
const { liste: lTables } = useTablesMariage()
const { toast } = useToast()
const { confirmer } = useConfirmation()
const lLien = useLienInvitation()
const lApi = useApiMariage()

const mVierge = (): Partial<Invite> => ({ prenom: '', nom: '', type: parametres.value.typesInvite[0] ?? 'Famille', cote: 'commun', etat: 'sur', foyer: '', email: '', telephone: '', adresse: '', notes: '', estTemoin: false })
const lForm = ref<Partial<Invite>>(mVierge())
const lCharge = ref(false)
const lErreurPrenom = ref('')

watch(() => [props.ouvert, props.invite?.id], () => {
  if (!props.ouvert) return
  lForm.value = props.invite ? structuredClone(toRaw(props.invite)) : mVierge()
  lErreurPrenom.value = ''
}, { immediate: true })

const lEstNouveau = computed(() => !props.invite)
const mChamps = ['prenom', 'nom', 'type', 'cote', 'etat', 'foyer', 'email', 'telephone', 'adresse', 'notes', 'estTemoin'] as const
const lModifie = computed(() => !props.invite || mChamps.some((pC) => (pC === 'estTemoin' ? !!lForm.value.estTemoin !== !!props.invite!.estTemoin : (lForm.value as any)[pC] !== (props.invite as any)[pC])))

// Types : ceux des réglages + celui de l'invité s'il n'y est plus
const lTypes = computed(() => {
  const lT = [...parametres.value.typesInvite]
  if (lForm.value.type && !lT.includes(lForm.value.type)) lT.push(lForm.value.type)
  return lT
})

const lTable = computed(() => lTables.value.find((pT) => pT.id === props.invite?.tableId) ?? null)

// Questions (pour afficher la réponse lisiblement)
const lQuestions = ref<{ id: number; libelle: string; type: string; options: { id: string; libelle: string }[] }[]>([])
watch(() => props.ouvert && props.invite?.reponse, async (pV) => {
  if (pV && !lQuestions.value.length) {
    try { lQuestions.value = (await lApi.get('/admin/questions')).questions ?? [] } catch { /* */ }
  }
}, { immediate: true })
function valeurLisible(pQ: (typeof lQuestions.value)[number], pV: any): string {
  if (pV == null || pV === '') return '—'
  if (pQ.type === 'oui_non') return pV ? 'Oui' : 'Non'
  if (pQ.type === 'choix_unique') return pQ.options.find((pO) => pO.id === pV)?.libelle ?? String(pV)
  if (pQ.type === 'choix_multiple') return (pV as string[]).map((pId) => pQ.options.find((pO) => pO.id === pId)?.libelle ?? pId).join(', ') || '—'
  return String(pV)
}

async function enregistrer(pSuivant = false) {
  if (!lForm.value.prenom?.trim()) { lErreurPrenom.value = 'Le prénom suffit, mais il le faut.'; return }
  lCharge.value = true
  const lDonnees = Object.fromEntries(mChamps.map((pC) => [pC, typeof (lForm.value as any)[pC] === 'string' ? (lForm.value as any)[pC].trim() : (lForm.value as any)[pC]]))
  const lR = lEstNouveau.value ? await creer(lDonnees) : await maj(props.invite!.id, lDonnees)
  lCharge.value = false
  if (lR) {
    toast(lEstNouveau.value ? `${nomComplet(lR)} ajouté·e à la liste` : 'Fiche enregistrée')
    emit('enregistre', lR)
    if (!pSuivant) emit('fermer')
  }
}

async function enregistrerEtSuivant() {
  await enregistrer(true)
  lForm.value = { ...mVierge(), type: lForm.value.type, cote: lForm.value.cote, etat: lForm.value.etat, foyer: lForm.value.foyer, nom: lForm.value.nom }
}

async function retirer() {
  if (!props.invite) return
  const lI = props.invite
  if (!(await confirmer({ titre: `Retirer ${nomComplet(lI)} ?`, message: lI.reponse ? 'Sa réponse au faire-part sera effacée aussi.' : 'La fiche sera supprimée de la liste.', valider: 'Retirer', danger: true }))) return
  if (await supprimer(lI.id)) {
    emit('fermer')
    toast(`${nomComplet(lI)} retiré·e`, { action: { libelle: 'Annuler', faire: () => restaurer(lI) } })
  }
}

async function basculerEnvoye() {
  if (!props.invite) return
  await maj(props.invite.id, { envoyeLe: props.invite.envoyeLe ? null : new Date().toISOString() })
}

async function regenerer() {
  if (!props.invite) return
  if (!(await confirmer({ titre: 'Créer un nouveau lien ?', message: "L'ancien QR code ne fonctionnera plus : à faire seulement si le faire-part a été perdu ou transmis par erreur. Il faudra réimprimer.", valider: 'Nouveau lien' }))) return
  if (await nouveauJeton(props.invite.id)) toast('Nouveau lien créé')
}
</script>

<template>
  <MTiroir
    :ouvert="ouvert" :largeur="500"
    :surtitre="lEstNouveau ? 'Nouvelle fiche' : invite!.estMarie ? 'Les mariés' : `${invite!.type} · ${invite!.cote === 'commun' ? 'commun' : `côté ${invite!.cote === 'florian' ? parametres.maries.prenom1 : parametres.maries.prenom2}`}`"
    :titre="lEstNouveau ? 'Ajouter un invité' : nomComplet(invite!)"
    @fermer="emit('fermer')"
  >
    <form class="fiche" @submit.prevent="enregistrer()">
      <section class="fiche__bloc">
        <div class="grille-2">
          <MChamp v-model="lForm.prenom" libelle="Prénom" requis :erreur="lErreurPrenom" autofocus autocomplete="off" />
          <MChamp v-model="lForm.nom" libelle="Nom" autocomplete="off" />
        </div>
        <MChamp v-model="lForm.foyer" libelle="Foyer" placeholder="ex. Famille Dupont, les voisins…" aide="Pour regrouper un couple ou une famille (envois, plan de table)." autocomplete="off" liste="fiche-foyers" />
        <datalist id="fiche-foyers"><option v-for="lF in foyers" :key="lF" :value="lF" /></datalist>
      </section>

      <section class="fiche__bloc">
        <p class="t-capitales">Classement</p>
        <div class="fiche__cotes">
          <button v-for="lC in (['florian', 'lisa', 'commun'] as const)" :key="lC" type="button" class="fiche__cote" :class="{ 'fiche__cote--actif': lForm.cote === lC }" @click="lForm.cote = lC">
            <MCote :cote="lC" avec-texte />
          </button>
        </div>
        <MCase v-if="!invite?.estMarie" :model-value="!!lForm.estTemoin" class="fiche__temoin" @update:model-value="(pV) => (lForm.estTemoin = pV)">
          <MIcone nom="temoin" :taille="16" /> Témoin de mariage
        </MCase>
        <div class="grille-2">
          <MListe v-model="lForm.type" :options="lTypes" libelle="Type" />
          <div v-if="invite?.estMarie" class="pile">
            <span class="t-capitales">Présence</span>
            <p class="fiche__maries">Vous comptez parmi les convives : une place au plan de table, un marque-place, pas de faire-part.</p>
          </div>
          <div v-else class="pile">
            <span class="t-capitales">Décision</span>
            <div class="fiche__etats">
              <MCase v-for="lE in ETATS" :key="lE.valeur" rond :model-value="lForm.etat === lE.valeur" @update:model-value="lForm.etat = lE.valeur">{{ lE.libelle }}</MCase>
            </div>
          </div>
        </div>
      </section>

      <section class="fiche__bloc">
        <p class="t-capitales">Coordonnées</p>
        <div class="grille-2">
          <MChamp v-model="lForm.telephone" type="tel" libelle="Téléphone" compact />
          <MChamp v-model="lForm.email" type="email" libelle="E-mail" compact />
        </div>
        <MChamp v-model="lForm.adresse" type="textarea" :lignes="2" libelle="Adresse postale" placeholder="Pour l'envoi du faire-part" compact />
        <MChamp v-model="lForm.notes" type="textarea" :lignes="2" libelle="Notes" placeholder="Une allergie, un détail à ne pas oublier…" compact />
      </section>

      <template v-if="invite">
        <div class="filet-orne"><i /></div>

        <section v-if="!invite.estMarie" class="fiche__bloc">
          <p class="t-capitales">Faire-part</p>
          <div class="fiche__fp">
            <div class="fiche__qr"><QrInvite :jeton="invite.jeton" :taille="96" /></div>
            <div class="pile pousse">
              <span class="fiche__lien">{{ lLien.lien(invite.jeton).replace(/^https?:\/\//, '') }}</span>
              <div class="ligne" style="flex-wrap: wrap; gap: 6px">
                <MBouton variante="trait" taille="petit" icone="copier" @click="lLien.copier(invite.jeton)">Copier</MBouton>
                <MBouton variante="trait" taille="petit" icone="imprimer" @click="navigateTo(`/mariage/imprimer?ids=${invite.id}`, { open: { target: '_blank' } })">Imprimer</MBouton>
              </div>
              <div class="fiche__suivi">
                <MCase :model-value="!!invite.envoyeLe" @update:model-value="basculerEnvoye">
                  {{ invite.envoyeLe ? `Remis / envoyé ${depuis(invite.envoyeLe)}` : 'Marquer comme remis / envoyé' }}
                </MCase>
                <MStatut v-if="invite.vuLe" sorte="vu" :texte="`Ouvert ${depuis(invite.vuLe)}`" />
              </div>
            </div>
          </div>
          <button type="button" class="fiche__petit-lien" @click="regenerer">Faire-part perdu ? Créer un nouveau lien</button>
        </section>

        <section v-if="!invite.estMarie" class="fiche__bloc">
          <div class="ligne">
            <p class="t-capitales pousse">Réponse</p>
            <NuxtLink :to="`/mariage/reponses?saisie=${invite.id}`" class="fiche__petit-lien">{{ invite.reponse ? 'Corriger' : 'Saisir une réponse reçue' }}</NuxtLink>
          </div>
          <MStatut
            :sorte="etatReponse(invite)"
            :texte="invite.reponse ? `${invite.reponse.presence ? 'Sera présent·e' : 'Ne pourra pas venir'} — ${depuis(invite.reponse.modifieeLe || invite.reponse.envoyeeLe)}` : 'Pas encore de réponse'"
          />
          <dl v-if="invite.reponse && lQuestions.length" class="fiche__reponses">
            <template v-for="lQ in lQuestions" :key="lQ.id">
              <template v-if="invite.reponse.reponses?.[lQ.id] != null && invite.reponse.reponses[lQ.id] !== ''">
                <dt>{{ lQ.libelle }}</dt><dd>{{ valeurLisible(lQ, invite.reponse.reponses[lQ.id]) }}</dd>
              </template>
            </template>
          </dl>
          <blockquote v-if="invite.reponse?.message" class="fiche__mot">« {{ invite.reponse.message }} »</blockquote>
        </section>

        <section class="fiche__bloc">
          <div class="ligne">
            <p class="t-capitales pousse">Table</p>
            <NuxtLink :to="lTable ? `/mariage/plan-de-table?table=${lTable.id}` : '/mariage/plan-de-table'" class="fiche__petit-lien">{{ lTable ? 'Voir le plan' : 'Placer' }}</NuxtLink>
          </div>
          <p v-if="lTable" class="fiche__table"><MIcone nom="table" :taille="16" /> {{ lTable.nom }}<span v-if="invite.place != null" class="t-discret"> · place {{ invite.place + 1 }}</span></p>
          <p v-else class="t-discret">Pas encore placé·e.</p>
        </section>
      </template>
      <button type="submit" hidden />
    </form>

    <template #pied>
      <MBouton v-if="invite && !invite.estMarie" variante="danger" taille="petit" icone="poubelle" @click="retirer">Retirer</MBouton>
      <span class="pousse" />
      <MBouton v-if="lEstNouveau" variante="trait" :disabled="lCharge" @click="enregistrerEtSuivant">Ajouter et suivant</MBouton>
      <MBouton :charge="lCharge" :disabled="!lModifie" @click="enregistrer()">{{ lEstNouveau ? 'Ajouter' : 'Enregistrer' }}</MBouton>
    </template>
  </MTiroir>
</template>

<style scoped>
.fiche { display: flex; flex-direction: column; gap: 26px; }
.fiche__bloc { display: flex; flex-direction: column; gap: 14px; }
.fiche__cotes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.fiche__cote { display: flex; justify-content: center; padding: 9px 6px; background: transparent; border: 1px solid var(--lin); border-radius: var(--r); transition: all var(--transition); }
.fiche__cote:hover { border-color: var(--lin-fonce); }
.fiche__cote--actif { border-color: var(--encre); background: var(--papier-clair); box-shadow: inset 0 0 0 1px var(--encre); }
.fiche__etats { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
.fiche__fp { display: flex; gap: 16px; align-items: flex-start; }
.fiche__qr { padding: 8px; background: var(--papier-clair); border: 1px solid var(--lin); flex-shrink: 0; }
.fiche__lien { font-size: 13px; color: var(--terre); word-break: break-all; }
.fiche__suivi { display: flex; flex-direction: column; gap: 8px; margin-top: 6px; font-size: 14px; }
.fiche__petit-lien { align-self: flex-start; background: none; border: 0; padding: 0; font-family: var(--f-titre); font-style: italic; font-size: 15px; color: var(--brun); text-decoration: underline; text-decoration-color: var(--lin-fonce); text-underline-offset: 3px; }
.fiche__petit-lien:hover { text-decoration-color: var(--brun); }
.fiche__reponses { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; font-size: 14px; margin: 4px 0 0; }
.fiche__reponses dt { color: var(--terre); }
.fiche__reponses dd { margin: 0; }
.fiche__mot { margin: 0; font-family: var(--f-titre); font-style: italic; font-size: 18px; color: var(--encre); padding: 10px 0 0; }
.fiche__temoin { font-size: 15px; }
.fiche__temoin .m-icone { color: var(--sauge-fonce); margin-right: 2px; }
.fiche__maries { font-family: var(--f-titre); font-style: italic; font-size: 16px; color: var(--sauge-fonce); line-height: 1.4; padding-top: 2px; }
.fiche__table { display: flex; align-items: center; gap: 8px; font-size: 15px; }
</style>
