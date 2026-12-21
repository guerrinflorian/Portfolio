// Auteur : GUERRINF - Florian Guerrin
// Ambiances : des thèmes complets en un clic (mise en page, palette, polices, ornements, finitions),
// avec, pour chacune, des réglages partiels d'enveloppe et de page invité (complétés par useFairePartPage).
// « Surprenez-moi » tire au sort une combinaison harmonieuse (paires palette / polices / ornements choisies).
import { appliquerModele, type FairePart } from './useFairePart'
import { FP_PALETTES, recetteModele, type CoucheOrnement, type ModeleCarte } from './useFairePartStyle'

export interface Ambiance {
  id: string; nom: string; description: string
  modele: ModeleCarte; palette: string; accord: string
  noms?: FairePart['typo']['noms']
  ornements?: Omit<CoucheOrnement, 'id'>[]
  cadre?: FairePart['cadre']; date?: FairePart['date']; separateur?: FairePart['separateur']
  monogramme?: Partial<FairePart['monogramme']>
  finition?: Partial<FairePart['finition']>
  verso?: Partial<FairePart['verso']>
  enveloppe?: Record<string, any>   // partiel : schéma de useFairePartPage (enveloppe)
  page?: Record<string, any>        // partiel : schéma de useFairePartPage (page invité)
}
const o = (motif: string, placement: CoucheOrnement['placement'], taille = 1, densite = 1, couleur = 'accent') => ({ motif, placement, taille, densite, couleur })

export const FP_AMBIANCES: Ambiance[] = [
  { id: 'heritage', nom: 'Héritage', description: 'Ivoire, encre sépia, couronne d’olivier : l’élégance qui ne se démode pas.', modele: 'classique', palette: 'ivoire', accord: 'classique', finition: { texture: 'coton', relief: 'letterpress' }, enveloppe: { timbre: 'aucun', brin: 'olivier', calque: false, lienCouleur: '', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'pointe', texture: 'coton', cachetEmpreinte: 'couronne', cachetForme: 'rond', lien: 'ficelle', ecriture: 'anglaise', animation: 'classique', effet: 'aucun', couleur: 'kraft', doublure: 'olivier', cachet: 'brique' }, page: { fond: 'papier', fondCouleur: '' } },
  { id: 'jardin-anglais', nom: 'Jardin anglais', description: 'Guirlande d’eucalyptus et lavis d’aquarelle sur papier coton.', modele: 'aquarelle', palette: 'ivoire', accord: 'ceremonie', finition: { texture: 'aquarelle' }, enveloppe: { timbre: 'aucun', brin: 'eucalyptus', calque: true, lienCouleur: '#9aa68a', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'arrondi', texture: 'coton', cachetEmpreinte: 'feuille', cachetForme: 'rond', lien: 'satin', ecriture: 'parisienne', animation: 'classique', effet: 'petales', couleur: 'sauge', doublure: 'feuillage', cachet: 'ivoire' }, page: { fond: 'aquarelle', fondCouleur: '' } },
  { id: 'dolce-vita', nom: 'Dolce vita', description: 'Citronnier, bleu de Méditerranée et feston : un clin d’œil à la Toscane de Lisa.', modele: 'mediterranee', palette: 'mediterranee', accord: 'parisien', finition: { texture: 'verge' }, enveloppe: { timbre: 'citrons', brin: 'olivier', calque: false, lienCouleur: '', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'feston', texture: 'verge', cachetEmpreinte: 'monogramme', cachetForme: 'rond', lien: 'ficelle', ecriture: 'calligraphie', animation: 'pivote', effet: 'petales', couleur: 'ivoire', doublure: 'citrons', cachet: 'ocre' }, page: { fond: 'aquarelle', fondCouleur: '' } },
  { id: 'mirabelle', nom: 'Été lorrain', description: 'Mirabelliers dorés, monogramme en cercle, comme un verger de Moselle en septembre.', modele: 'lorraine', palette: 'mirabelle', accord: 'antique', finition: { texture: 'grain', dorure: 'or', dorureSur: 'ornements' }, enveloppe: { timbre: 'mirabelles', brin: 'ble', calque: false, lienCouleur: '', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'pointe', texture: 'velin', cachetEmpreinte: 'couronne', cachetForme: 'rond', lien: 'ficelle', ecriture: 'anglaise', animation: 'classique', effet: 'confettis', couleur: 'mirabelle', doublure: 'mirabelles', cachet: 'or' }, page: { fond: 'couleur', fondCouleur: '#f3ead0' } },
  { id: 'nuit-gatsby', nom: 'Nuit de Gatsby', description: 'Bleu nuit, éventails art déco et dorure à chaud.', modele: 'artdeco', palette: 'nuit', accord: 'deco', finition: { dorure: 'or', dorureSur: 'tout', texture: 'lisse' }, enveloppe: { timbre: 'aucun', brin: 'aucun', calque: false, lienCouleur: '#c2a061', doublureEncre: '#c7a15a', doublureFond: '#2f3a4b', ecritureEncre: 'or', cachetTexte: '', cachetTaille: 'moyen', forme: 'droit', texture: 'lisse', cachetEmpreinte: 'etoile', cachetForme: 'rond', lien: 'satin', ecriture: 'ornee', animation: 'glisse', effet: 'confettis', couleur: 'nuit', doublure: 'deco', cachet: 'or' }, page: { fond: 'couleur', fondCouleur: '#26303d' } },
  { id: 'lavandes', nom: 'Champs de lavande', description: 'Deux brassées de lavande, papier lavande pâle, écriture déliée.', modele: 'provence', palette: 'lavande', accord: 'bal', finition: { texture: 'coton' }, enveloppe: { timbre: 'aucun', brin: 'lavande', calque: false, lienCouleur: '#6f6290', doublureEncre: '#8a78a6', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'arrondi', texture: 'coton', cachetEmpreinte: 'fleur', cachetForme: 'fleur', lien: 'velours', ecriture: 'parisienne', animation: 'classique', effet: 'petales', couleur: 'ivoire', doublure: 'semis', cachet: 'rose' }, page: { fond: 'aquarelle', fondCouleur: '' } },
  { id: 'boheme', nom: 'Bohème', description: 'Pampas, terre cuite et écriture à main levée.', modele: 'boheme', palette: 'terracotta', accord: 'boheme', finition: { texture: 'aquarelle' }, enveloppe: { timbre: 'aucun', brin: 'ble', calque: false, lienCouleur: '', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'pointe', texture: 'kraft', cachetEmpreinte: 'feuille', cachetForme: 'rond', lien: 'ficelle', ecriture: 'plume', animation: 'glisse', effet: 'petales', couleur: 'terracotta', doublure: 'chevrons', cachet: 'ivoire' }, page: { fond: 'lin', fondCouleur: '' } },
  { id: 'prairie', nom: 'Prairie', description: 'Fleurs des champs, bord frangé à la main, papier coton.', modele: 'champetre', palette: 'coton', accord: 'plume', finition: { texture: 'coton' }, enveloppe: { timbre: 'aucun', brin: 'gypsophile', calque: false, lienCouleur: '', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'feston', texture: 'coton', cachetEmpreinte: 'fleur', cachetForme: 'fleur', lien: 'ficelle', ecriture: 'plume', animation: 'classique', effet: 'petales', couleur: 'lin', doublure: 'liberty', cachet: 'sauge' }, page: { fond: 'papier', fondCouleur: '' } },
  { id: 'galerie', nom: 'Galerie', description: 'Capitales massives, encre noire, papier craie : le moderne sans froideur.', modele: 'minimal', palette: 'craie', accord: 'galerie', finition: { texture: 'lisse', relief: 'letterpress' }, enveloppe: { timbre: 'aucun', brin: 'aucun', calque: false, lienCouleur: '#f5f3ef', doublureEncre: '', doublureFond: '', ecritureEncre: 'noir', cachetTexte: '', cachetTaille: 'moyen', forme: 'droit', texture: 'lisse', cachetEmpreinte: 'initiales', cachetForme: 'rond', lien: 'bande', ecriture: 'capitales', animation: 'glisse', effet: 'aucun', couleur: 'coton', doublure: 'aucune', cachet: 'noir' }, page: { fond: 'couleur', fondCouleur: '#f7f4ee' } },
  { id: 'chateau', nom: 'Château', description: 'Écusson, laurier, vert anglais et filets d’or.', modele: 'blason', palette: 'anglais', accord: 'lapidaire', finition: { dorure: 'or', dorureSur: 'tout', texture: 'lisse' }, monogramme: { motif: 'laurier' }, enveloppe: { timbre: 'aucun', brin: 'fougere', calque: false, lienCouleur: '#2f4a3a', doublureEncre: '', doublureFond: '', ecritureEncre: 'or', cachetTexte: '', cachetTaille: 'moyen', forme: 'pointe', texture: 'verge', cachetEmpreinte: 'couronne', cachetForme: 'ovale', lien: 'velours', ecriture: 'ornee', animation: 'cachet', effet: 'aucun', couleur: 'sapin', doublure: 'ecailles', cachet: 'or' }, page: { fond: 'lin', fondCouleur: '' } },
  { id: 'carte-postale', nom: 'Carte postale', description: 'Timbre, oblitération et papier vergé : un mot d’autrefois.', modele: 'retro', palette: 'kraft', accord: 'plume', ornements: [], finition: { texture: 'verge' }, enveloppe: { timbre: 'moselle', brin: 'aucun', calque: false, lienCouleur: '', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'pointe', texture: 'kraft', cachetEmpreinte: 'monogramme', cachetForme: 'rond', lien: 'ficelle', ecriture: 'plume', animation: 'pivote', effet: 'aucun', couleur: 'kraft', doublure: 'quadrille', cachet: 'brique', timbreOblitere: true }, page: { fond: 'lin', fondCouleur: '' } },
  { id: 'souvenir', nom: 'Instantané', description: 'Un polaroid scotché, légende à la main, rose poudré.', modele: 'polaroid', palette: 'poudre', accord: 'boheme', finition: { texture: 'grain' }, enveloppe: { timbre: 'aucun', brin: 'aucun', calque: false, lienCouleur: '#d8b8ad', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'arrondi', texture: 'velin', cachetEmpreinte: 'coeur', cachetForme: 'rond', lien: 'satin', ecriture: 'calligraphie', animation: 'glisse', effet: 'confettis', couleur: 'cipria', doublure: 'pois', cachet: 'rose' }, page: { fond: 'couleur', fondCouleur: '#f2e5de' } },
  { id: 'esperluette', nom: 'Esperluette', description: 'Une immense esperluette bordeaux, capitales romaines.', modele: 'typographique', palette: 'bordeaux', accord: 'ceremonie', finition: { texture: 'coton', relief: 'letterpress' }, enveloppe: { timbre: 'aucun', brin: 'aucun', calque: false, lienCouleur: '#f6efe7', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'droit', texture: 'coton', cachetEmpreinte: 'monogramme', cachetForme: 'rond', lien: 'bande', ecriture: 'romaine', animation: 'cachet', effet: 'aucun', couleur: 'bordeaux', doublure: 'rayures', cachet: 'or' }, page: { fond: 'papier', fondCouleur: '' } },
  { id: 'chapelle', nom: 'Chapelle', description: 'Fenêtre en arche, pierre bleue, argent.', modele: 'arche', palette: 'pierre', accord: 'couture', finition: { dorure: 'argent', dorureSur: 'ornements', texture: 'coton' }, enveloppe: { timbre: 'aucun', brin: 'aucun', calque: true, lienCouleur: '#f2ebdd', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'arrondi', texture: 'coton', cachetEmpreinte: 'anneaux', cachetForme: 'ovale', lien: 'satin', ecriture: 'anglaise', animation: 'classique', effet: 'petales', couleur: 'brume', doublure: 'marbre', cachet: 'argent' }, page: { fond: 'couleur', fondCouleur: '#e6ebec' } },
  { id: 'gravure', nom: 'Ex-libris', description: 'Capitales gravées, filets anglais, chiffres romains.', modele: 'gravure', palette: 'champagne', accord: 'bibliotheque', finition: { texture: 'verge', relief: 'letterpress' }, enveloppe: { timbre: 'aucun', brin: 'aucun', calque: false, lienCouleur: '', doublureEncre: '#2f4a6b', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'pointe', texture: 'verge', cachetEmpreinte: 'initiales', cachetForme: 'rond', lien: 'aucun', ecriture: 'romaine', animation: 'cachet', effet: 'aucun', couleur: 'ivoire', doublure: 'jouy', cachet: 'brun' }, page: { fond: 'papier', fondCouleur: '' } },
  { id: 'olivaie', nom: 'Olivaie', description: 'Guirlande d’olivier, olive et or rose, date en registre.', modele: 'botanique', palette: 'olive', accord: 'ceremonie', finition: { dorure: 'orRose', dorureSur: 'noms', texture: 'coton' }, enveloppe: { timbre: 'olivier', brin: 'olivier', calque: false, lienCouleur: '', doublureEncre: '', doublureFond: '', ecritureEncre: 'auto', cachetTexte: '', cachetTaille: 'moyen', forme: 'feston', texture: 'coton', cachetEmpreinte: 'couronne', cachetForme: 'rond', lien: 'ficelle', ecriture: 'anglaise', animation: 'pivote', effet: 'petales', couleur: 'olive', doublure: 'olivier', cachet: 'ivoire' }, page: { fond: 'aquarelle', fondCouleur: '' } },
]

/** Applique une ambiance au faire-part : style complet, textes, programme, images et éléments conservés. */
export function appliquerAmbiance(pFp: FairePart, pA: Ambiance): FairePart {
  let lFp = appliquerModele(pFp, pA.modele)
  const lP = FP_PALETTES.find((pX) => pX.id === pA.palette) ?? FP_PALETTES[0]
  const lR = recetteModele(pA.modele)
  lFp = {
    ...lFp,
    couleurs: { palette: lP.id, papier: lP.papier, encre: lP.encre, accent: lP.accent },
    typo: { ...lFp.typo, accord: pA.accord, noms: pA.noms ?? lR.noms ?? (lFp.typo.noms === 'capitales' ? 'script' : lFp.typo.noms), echelleNoms: 1, echelleTexte: 1, interlignage: 1, approche: 1, alignement: 'centre' },
    ornements: (pA.ornements ?? lR.ornements).map((pO, pI) => ({ ...pO, id: `a${Date.now().toString(36)}${pI}` })),
    cadre: pA.cadre ?? lFp.cadre, date: pA.date ?? lFp.date, separateur: pA.separateur ?? lFp.separateur,
    monogramme: { ...lFp.monogramme, ...(pA.monogramme ?? {}) },
    finition: { dorure: 'aucune', dorureSur: 'noms', relief: 'aucun', texture: 'grain', imprimerTexture: lFp.finition.imprimerTexture, dorureAplat: lFp.finition.dorureAplat, ...(pA.finition ?? {}) },
    verso: { ...lFp.verso, ...(pA.verso ?? {}) },
    enveloppe: { ...lFp.enveloppe, ...(pA.enveloppe ?? {}) } as FairePart['enveloppe'],
    page: { ...lFp.page, ...(pA.page ?? {}) } as FairePart['page'],
  }
  return lFp
}

// ─── Surprenez-moi ──────────────────────────────────────────────────────────
// Combinaisons qui vont bien ensemble : pour chaque palette, des accords et des ornements compatibles.
const mHarmonies: { palettes: string[]; accords: string[]; motifs: string[]; modeles: ModeleCarte[]; dorure?: FairePart['finition']['dorure'] }[] = [
  { palettes: ['ivoire', 'coton', 'champagne'], accords: ['classique', 'ceremonie', 'plume', 'bibliotheque'], motifs: ['olivier', 'laurier', 'eucalyptus', 'fougere'], modeles: ['classique', 'botanique', 'gravure', 'blason', 'arche'] },
  { palettes: ['sauge', 'olive', 'kraft'], accords: ['ceremonie', 'antique', 'boheme', 'classique'], motifs: ['eucalyptus', 'olivier', 'fougere', 'gypsophile', 'ble'], modeles: ['botanique', 'aquarelle', 'champetre', 'boheme'] },
  { palettes: ['mediterranee', 'mirabelle'], accords: ['parisien', 'antique', 'bal'], motifs: ['citronnier', 'mirabellier', 'olivier'], modeles: ['mediterranee', 'lorraine', 'botanique'] },
  { palettes: ['poudre', 'lavande', 'terracotta'], accords: ['bal', 'boheme', 'couture', 'parisien'], motifs: ['lavande', 'pampas', 'gypsophile', 'eucalyptus'], modeles: ['provence', 'boheme', 'aquarelle', 'polaroid', 'arche'] },
  { palettes: ['nuit', 'anglais', 'bordeaux'], accords: ['deco', 'lapidaire', 'couture'], motifs: ['eventail', 'laurier', 'rayons'], modeles: ['artdeco', 'blason', 'typographique', 'classique'], dorure: 'or' },
  { palettes: ['craie', 'pierre'], accords: ['galerie', 'couture', 'lapidaire'], motifs: ['brin', 'etoiles'], modeles: ['minimal', 'typographique', 'editorial', 'arche'] },
]
const choisir = <T>(pL: T[]): T => pL[Math.floor(Math.random() * pL.length)]

export function surprendre(pFp: FairePart): FairePart {
  const h = choisir(mHarmonies)
  const lModele = choisir(h.modeles)
  const lR = recetteModele(lModele)
  const lMotif = choisir(h.motifs)
  const lAvecOrnements = lR.squelette === 'centre'
  const lPlacements: CoucheOrnement['placement'][] = ['haut', 'coins', 'cotes', 'coinsBas', 'haut']
  const lP = FP_PALETTES.find((pX) => pX.id === choisir(h.palettes))!
  return appliquerAmbiance(pFp, {
    id: 'surprise', nom: 'Surprise', description: '', modele: lModele, palette: lP.id, accord: choisir(h.accords),
    ornements: lAvecOrnements ? (lR.ornements.length ? lR.ornements.map((pO) => ({ ...pO, motif: ['eventail', 'rayons', 'lavis', 'prairie', 'brin'].includes(pO.motif) ? pO.motif : lMotif })) : [o(lMotif, choisir(lPlacements), 0.9)]) : undefined,
    finition: { texture: choisir(['grain', 'coton', 'verge', 'aquarelle'] as const), dorure: h.dorure ?? (Math.random() < 0.25 ? choisir(['or', 'orRose', 'cuivre'] as const) : 'aucune'), dorureSur: 'noms-ornements', relief: Math.random() < 0.3 ? 'letterpress' : 'aucun' },
  })
}
