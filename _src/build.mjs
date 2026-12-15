// Génère le site statique dans ../site
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
/* empreinte des fichiers CSS et JS : chaque version a sa propre adresse, le cache du navigateur ne sert jamais l'ancienne */
const VER = Object.fromEntries(['css/site.css', 'js/site.js'].map((f) => [f.split('.').pop(), createHash('sha1').update(readFileSync(new URL('../site/' + f, import.meta.url))).digest('hex').slice(0, 10)]));

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const IM = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'imgs.json'), 'utf8'));
// Adresse d'envoi du formulaire de devis (Formspree, Web3Forms, Getform...).
// Laissée vide, le bouton « Envoyer ma demande » ouvre WhatsApp avec la demande déjà rédigée.
const FORM_ENDPOINT = process.env.FORM_ENDPOINT || '';
const SITE = 'https://www.el-renovation-toiture-guadeloupe.fr';
const TODAY = '2026-12-15';
const BIZ = {
  name: 'EL Rénovation Toiture Guadeloupe',
  short: 'EL Rénovation Toiture',
  tel: '0690 06 99 53', telIntl: '+590690069953', wa: 'https://wa.me/590690069953',
  email: 'loubetelie13@gmail.com',
  street: "Rue de l'Océanie", city: 'Le Gosier', zip: '97190',
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- icons (fine line) ---------- */
const I = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.6 2.5L16 9.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
  van: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7h11v9H2zM13 10h4l3 3v3h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg>',
};

/* ---------- images ---------- */
function img(name, alt, { sizes = '(max-width: 820px) 100vw, 50vw', eager = false, cls = '' } = {}) {
  const v = IM[name]; if (!v) throw new Error('image manquante ' + name);
  const last = v[v.length - 1];
  const srcset = v.map(([, w]) => `/img/${name}-${w}.webp ${w}w`).join(', ');
  const mid = v.find(([, w]) => w >= 900) || last;
  return `<img src="/img/${name}-${mid[1]}.webp" srcset="${srcset}" sizes="${sizes}" width="${last[1]}" height="${last[2]}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${cls ? ` class="${cls}"` : ''}>`;
}
const full = (name) => { const v = IM[name]; return `/img/${name}-${v[v.length - 1][1]}.webp`; };
// Avant / après : la couche de peinture recouvre la tôle quand on glisse ou quand on fait défiler.
const ba = (k, altAv, altAp, { start = 50, sizes = '(max-width: 820px) 92vw, 40vw', scrub = false, eager = false } = {}) => `<div class="ba" data-ba${scrub ? ' data-scrub' : ''} style="--p:${start}%">
  ${img('av-' + k, altAv, { sizes, eager })}
  <div class="ba-after">${img('ap-' + k, altAp, { sizes, eager })}</div>
  <span class="ba-tag ba-av" aria-hidden="true">Avant</span><span class="ba-tag ba-ap" aria-hidden="true">Après</span>
  <span class="ba-edge" aria-hidden="true"><span class="ba-grip"></span></span>
  <input type="range" min="0" max="100" value="${start}" aria-label="Comparer avant et après : ${esc(altAp)}">
</div>`;

/* ---------- data ---------- */
const TOWNS_GT = ['Le Gosier', 'Les Abymes', 'Pointe-à-Pitre', 'Baie-Mahault', 'Sainte-Anne', 'Saint-François', 'Le Moule', 'Morne-à-l\'Eau', 'Petit-Canal', 'Port-Louis', 'Anse-Bertrand'];
const TOWNS_BT = ['Petit-Bourg', 'Lamentin', 'Sainte-Rose', 'Goyave', 'Capesterre-Belle-Eau', 'Trois-Rivières', 'Gourbeyre', 'Basse-Terre', 'Saint-Claude', 'Baillif', 'Vieux-Habitants', 'Bouillante', 'Pointe-Noire', 'Deshaies', 'Vieux-Fort'];
const TOWNS = [...TOWNS_GT, ...TOWNS_BT];

const SERVICES = [
  {
    slug: 'peinture-toiture-tole', key: 'peinture', name: 'Peinture de toiture en tôle', short: 'Peinture de toiture',
    price: 29, unit: '€/m²',
    title: 'Peinture de toiture tôle en Guadeloupe, dès 29 €/m²',
    desc: 'Peinture de toiture en tôle en Guadeloupe dès 29 €/m² : nettoyage, traitement antirouille, tire-fonds vérifiés, couches croisées au pistolet Airless. Devis gratuit.',
    h1: 'Peinture de toiture en tôle en Guadeloupe',
    lede: "Une tôle rouillée ou décolorée n'est pas forcément à changer. Nettoyée, traitée et repeinte en plusieurs couches, elle repart pour des années sous le soleil et les averses.",
    photo: 'peinture-airless', photoAlt: 'Couvreur appliquant la peinture au pistolet Airless sur une toiture en tôle',
    card: 'peinture-verte', cardAlt: 'Toiture en tôle repeinte en vert sur une maison de Guadeloupe',
    blurb: 'Nettoyage, traitement antirouille et peinture anti-UV en couches croisées au pistolet Airless.',
    steps: [
      ['Nettoyage complet', 'Haute pression sur toute la couverture pour retirer mousses, poussières et peinture qui ne tient plus.', 'nettoyage-haute-pression', 'Nettoyage haute pression d\'une toiture en tôle avant peinture'],
      ['Traitement de la rouille', 'Les zones rouillées sont traitées avant toute couche de finition, pour que la corrosion ne reparte pas sous la peinture.', 'rouille-vers-blanc', 'Toiture en tôle à moitié traitée, rouille d\'un côté et sous-couche blanche de l\'autre'],
      ['Tire-fonds vérifiés', 'Chaque fixation est contrôlée, et les tire-fonds usés sont remplacés avant de peindre.', 'faitage-bleu', 'Faîtage de toiture en tôle bleue avec fixations neuves'],
      ['Couches croisées', 'Peinture ou résine colorée professionnelle, anti-corrosion et anti-UV, appliquée en plusieurs couches croisées au pistolet Airless.', 'peinture-bleue', 'Tôle en cours de peinture en bleu, bande peinte à côté de la tôle d\'origine'],
    ],
    body: [
      ['Pourquoi repeindre une toiture en tôle ?', "Sous les tropiques, une tôle prend le soleil toute l'année, la pluie à chaque averse et l'air salin près des côtes. La peinture d'origine farine, puis la rouille s'installe autour des fixations et sur les recouvrements. Repeindre à temps protège le métal et évite de devoir remplacer des tôles percées."],
      ['Peinture ou résine ?', "Les deux se posent au pistolet Airless, en plusieurs couches. La résine forme un film plus épais, utile sur une tôle fatiguée ou sur un toit à faible pente. Nous vous conseillons l'un ou l'autre après avoir vu l'état de la couverture."],
      ['Le choix de la couleur', "Rouge, vert, bleu, gris, blanc ou sable : la couleur change l'allure de la maison. Une teinte claire renvoie davantage la chaleur du soleil. Nous vous montrons le nuancier lors de la visite."],
    ],
    faq: [
      ['Combien coûte la peinture d\'une toiture en tôle ?', 'La peinture de toiture en tôle démarre à 29 € le m². Le prix final dépend de l\'état des tôles, de la quantité de rouille à traiter et de l\'accès au toit. Il est fixé après la visite, qui est gratuite.'],
      ['Peut-on peindre une tôle rouillée ?', 'Oui, à condition de traiter la rouille d\'abord. Une tôle percée de part en part se remplace en revanche avant la peinture : nous le signalons lors de la visite.'],
      ['Faut-il nettoyer la toiture avant de la peindre ?', 'Oui. Le nettoyage complet fait partie de la prestation : la peinture n\'accroche pas sur une surface sale ou couverte de mousse.'],
    ],
    gallery: ['peinture-verte', 'peinture-rose', 'toit-rouge-collines', 'toit-rouge-couvreur'],
    pair: 'rouge',
  },
  {
    slug: 'etancheite-toiture', key: 'etancheite', name: 'Étanchéité de toiture', short: 'Étanchéité',
    price: null,
    title: 'Étanchéité de toiture et toiture-terrasse en Guadeloupe',
    desc: 'Étanchéité de toitures-terrasses, tôle et chéneaux en Guadeloupe : Véral à chaud, membrane bitumineuse ou résine. Devis et déplacement gratuits.',
    h1: 'Étanchéité de toiture et de toiture-terrasse en Guadeloupe',
    lede: "Une terrasse qui garde l'eau, un chéneau qui déborde, une tache au plafond après chaque grosse pluie : l'étanchéité se refait avant que l'eau n'abîme la dalle et la charpente.",
    photo: 'membrane-toit-vert', photoAlt: 'Membrane d\'étanchéité noire posée en rive d\'une toiture en tôle verte',
    card: 'etancheite-terrasse', cardAlt: 'Couvreur appliquant une résine d\'étanchéité sur une toiture-terrasse',
    blurb: 'Toitures-terrasses, tôle et chéneaux : Véral à chaud, membrane bitumineuse ou résine.',
    steps: [
      ['Diagnostic', 'Repérage des points d\'entrée d\'eau, des relevés décollés et des zones où l\'eau stagne.', 'inspection-toiture', 'Couvreur inspectant une toiture en tôle'],
      ['Préparation du support', 'Nettoyage et reprise du support pour que le nouveau revêtement adhère partout.', 'cheneau-resine', 'Chéneau préparé et recouvert de résine beige'],
      ['Pose du complexe', 'Véral à chaud, membrane bitumineuse ou résine d\'étanchéité selon le support et l\'usage de la terrasse.', 'membrane-bitume', 'Membrane bitumineuse posée sur une toiture'],
      ['Relevés et chéneaux', 'Traitement soigné des rives, relevés et chéneaux, là où la plupart des fuites commencent.', 'cheneau-etancheite', 'Chéneau étanché le long d\'une toiture en tôle'],
    ],
    body: [
      ['Les techniques que nous posons', "Le Véral à chaud est une membrane soudée au chalumeau, adaptée aux toitures-terrasses. La membrane bitumineuse couvre de grandes surfaces planes. La résine d'étanchéité s'applique en couche liquide et épouse les formes compliquées, comme les chéneaux et les relevés."],
      ['Toitures-terrasses', "Une dalle béton sans pente suffisante garde l'eau. Avec les pluies tropicales, la moindre fissure finit par passer. Une étanchéité refaite protège la dalle et l'étage en dessous."],
      ['Chéneaux et gouttières', "Le chéneau recueille toute l'eau du toit. S'il est fissuré ou mal raccordé, l'eau coule le long des murs ou dans la charpente. Nous le reprenons à la résine ou à la membrane selon son état."],
    ],
    faq: [
      ['Combien coûte une étanchéité de toiture-terrasse ?', 'L\'étanchéité se chiffre sur devis, après la visite : le prix dépend de la surface, du support et de la technique retenue. Le déplacement et le devis sont gratuits.'],
      ['Quelle technique choisir pour ma terrasse ?', 'Cela dépend du support, de la surface et de l\'usage de la terrasse (accessible ou non). Nous vous proposons la technique adaptée après la visite.'],
      ['Intervenez-vous aussi sur les chéneaux ?', 'Oui, les chéneaux font partie de nos travaux d\'étanchéité courants.'],
    ],
    gallery: ['etancheite-terrasse', 'cheneau-etancheite', 'membrane-bitume', 'verriere-toiture'],
    pair: null,
  },
  {
    slug: 'recherche-reparation-fuite-toiture', key: 'fuite', name: 'Recherche et réparation de fuite', short: 'Réparation de fuite',
    price: null,
    title: 'Recherche et réparation de fuite de toiture en Guadeloupe',
    desc: 'Fuite de toit en Guadeloupe : recherche de l\'origine, reprise des faîtages, tire-fonds et chéneaux. Couvreur au Gosier, devis et déplacement gratuits.',
    h1: 'Recherche et réparation de fuite de toiture en Guadeloupe',
    lede: "L'eau entre rarement là où elle tombe. Nous cherchons d'abord l'origine de la fuite, puis nous réparons le point qui lâche, sans refaire tout le toit si ce n'est pas nécessaire.",
    photo: 'lucarne-reparation', photoAlt: 'Réparation d\'étanchéité autour d\'une lucarne sur une toiture en tôle',
    card: 'faitage-avant-apres', cardAlt: 'Faîtage de toiture en tôle avant réparation avec rustines, et après réfection',
    blurb: 'Recherche de l\'origine de la fuite et réparation ciblée : faîtage, fixations, recouvrements.',
    steps: [
      ['Trouver l\'entrée d\'eau', 'Contrôle des faîtages, arêtiers, recouvrements, fixations et abords des chapeaux et lucarnes.', 'inspection-toiture', 'Couvreur inspectant une toiture'],
      ['Reprendre le point faible', 'Remplacement des tire-fonds usés, reprise du faîtage ou des recouvrements.', 'faitage-vue-mer', 'Faîtage de toiture refait avec vue sur la mer'],
      ['Étancher les abords', 'Traitement autour des lucarnes, sorties et panneaux, à la résine ou à la membrane.', 'panneaux-solaires', 'Reprise d\'étanchéité autour de panneaux solaires sur une toiture'],
      ['Vérifier', 'Contrôle de l\'ensemble de la couverture pour signaler les autres faiblesses avant la prochaine saison des pluies.', 'toit-rouge-couvreur', 'Couvreur sur une toiture en tôle rouge refaite'],
    ],
    body: [
      ['D\'où viennent les fuites ?', "Sur une toiture en tôle, les fuites viennent le plus souvent des fixations (tire-fonds rouillés ou desserrés), des faîtages et arêtiers, des recouvrements entre tôles et des abords des lucarnes, chauffe-eau et panneaux solaires. Sur une terrasse, ce sont les relevés et les fissures."],
      ['Réparer ou refaire ?', "Quand la couverture est saine, une réparation ciblée suffit. Quand les tôles sont percées en plusieurs endroits, nous vous le disons et nous chiffrons le remplacement des tôles concernées."],
    ],
    faq: [
      ['Combien coûte une réparation de fuite de toit ?', 'La réparation de fuite se chiffre sur devis, car tout dépend de l\'origine trouvée. Le déplacement et le devis sont gratuits.'],
      ['Ma fuite apparaît seulement aux grosses pluies, est-ce grave ?', 'L\'eau qui passe régulièrement finit par abîmer l\'isolant, le plafond et la charpente. Mieux vaut faire contrôler la toiture avant la saison des pluies.'],
    ],
    gallery: ['faitage-avant-apres', 'maison-toit-avant-apres', 'lucarne-reparation', 'faitage-vue-mer'],
    pair: 'faitage',
  },
  {
    slug: 'remplacement-toles-toiture', key: 'remplacement', name: 'Remplacement de tôles et réfection', short: 'Remplacement de tôles',
    price: 40, unit: '€/m²', priceLabel: 'Rénovation de toiture tôle',
    title: 'Remplacement de tôles et réfection de toiture en Guadeloupe',
    desc: 'Remplacement de tôles rouillées en Guadeloupe, tire-fonds neufs, faîtages et arêtiers refaits, charpente contrôlée. Rénovation dès 40 €/m², pose neuve dès 99 €/m².',
    h1: 'Remplacement de tôles et réfection de toiture en Guadeloupe',
    lede: "Tôles percées, rouillées ou arrachées : nous remplaçons les tôles abîmées ou toute la couverture, avec des fixations neuves et des faîtages refaits, pour une toiture qui tient face aux intempéries tropicales.",
    photo: 'remplacement-toles', photoAlt: 'Remplacement de tôles sur une toiture, tôles neuves blanches posées sur l\'ancienne couverture',
    card: 'pose-toles-rouges', cardAlt: 'Pose de tôles rouges neuves sur une charpente bois',
    blurb: 'Tôles neuves en partie ou en totalité, tire-fonds, faîtages et arêtiers refaits, charpente vérifiée.',
    steps: [
      ['État des lieux', 'Repérage des tôles percées, des fixations rouillées et contrôle de la charpente.', 'inspection-toiture', 'Couvreur contrôlant l\'état d\'une toiture en tôle'],
      ['Dépose', 'Retrait des tôles abîmées et des anciennes fixations.', 'pose-chantier', 'Chantier de toiture en cours sur une maison'],
      ['Charpente', 'Vérification de la charpente et réparation si nécessaire avant la pose.', 'pose-toles-rouges', 'Charpente bois visible pendant la pose de tôles rouges'],
      ['Pose et finitions', 'Tôles neuves, tire-fonds neufs, faîtages, arêtiers et éléments d\'étanchéité refaits.', 'toit-rouge-collines', 'Toiture en tôle rouge neuve dans les collines'],
    ],
    body: [
      ['Remplacement partiel ou complet', "Quand seules quelques tôles sont percées, nous les remplaçons et nous reprenons les fixations autour. Quand la couverture entière est fatiguée, une réfection complète revient souvent moins cher à terme que des réparations répétées."],
      ['Une toiture qui tient au vent', "Le nombre et l'état des fixations comptent autant que les tôles elles-mêmes face aux vents forts. Chaque réfection comprend des tire-fonds neufs et des faîtages et arêtiers refaits."],
    ],
    faq: [
      ['Combien coûte une rénovation de toiture en tôle ?', 'La rénovation de toiture en tôle démarre à 40 € le m², et la pose d\'une toiture en tôle neuve à 99 € le m². Le prix final est fixé après la visite gratuite.'],
      ['Vérifiez-vous la charpente ?', 'Oui. La charpente est contrôlée pendant la dépose et réparée si nécessaire avant la pose des tôles neuves.'],
    ],
    gallery: ['pose-toles-rouges', 'remplacement-toles', 'toit-rouge-collines', 'pose-chantier'],
    pair: 'gris',
  },
  {
    slug: 'nettoyage-demoussage-toiture-facade', key: 'nettoyage', name: 'Nettoyage et démoussage de toiture et façade', short: 'Nettoyage et démoussage',
    price: null,
    title: 'Nettoyage et démoussage de toiture et façade en Guadeloupe',
    desc: 'Nettoyage et démoussage de toitures en tôle, en tuiles et de façades en Guadeloupe : mousses, algues et salissures retirés sans abîmer. Devis gratuit.',
    h1: 'Nettoyage et démoussage de toiture et de façade en Guadeloupe',
    lede: "Mousses, algues, champignons et traces noires : nous nettoyons toitures en tôle, toitures en tuiles et façades avec un traitement adapté à chaque support.",
    photo: 'nettoyage-facade', photoAlt: 'Nettoyage haute pression de la façade d\'une maison avec jardin fleuri',
    card: 'tuiles-nettoyees', cardAlt: 'Toiture en tuiles blanches après nettoyage',
    blurb: 'Toitures en tôle, en tuiles et façades : mousses, algues et salissures retirées.',
    steps: [
      ['Protection des abords', 'Protection du jardin, des menuiseries et des équipements avant le nettoyage.', 'nettoyage-facade', 'Façade en cours de nettoyage avec jardin protégé'],
      ['Nettoyage', 'Nettoyage adapté au support pour retirer les dépôts sans abîmer les matériaux.', 'nettoyage-toit', 'Nettoyage haute pression d\'une toiture en tôle'],
      ['Traitement', 'Traitement contre les mousses, algues et champignons pour ralentir leur retour.', 'nettoyage-haute-pression', 'Traitement d\'une toiture en tôle verte'],
      ['Contrôle', 'Une toiture propre montre ses défauts : nous signalons la rouille ou les fixations à reprendre.', 'tuiles-nettoyees', 'Toiture en tuiles propre après nettoyage'],
    ],
    body: [
      ['Toiture et façade', "Le climat chaud et humide fait pousser mousses, algues et champignons sur les toits et les murs. Un nettoyage régulier garde la maison propre et prolonge la vie des matériaux. Sur une tôle, il prépare aussi une éventuelle remise en peinture."],
      ['Tôle, tuiles et façades', "Chaque support se nettoie différemment : la tôle supporte la haute pression, les tuiles et certains enduits demandent plus de précaution. Nous adaptons la méthode et la pression."],
    ],
    faq: [
      ['Combien coûte le nettoyage d\'une toiture ?', 'Le nettoyage se chiffre selon la surface, le support et l\'accès. Demandez votre devis : le déplacement est gratuit.'],
      ['Nettoyez-vous aussi les façades ?', 'Oui, nous nettoyons et démoussons les façades en plus des toitures.'],
    ],
    gallery: ['tuiles-nettoyees', 'nettoyage-toit', 'facade-avant', 'maison-facade-avant-apres'],
    pair: 'mur',
  },
];

const FAQ_HOME = [
  ['Le devis est-il vraiment gratuit ?', 'Oui. Le déplacement et le devis sont gratuits, partout en Guadeloupe.'],
  ['Dans quelles communes intervenez-vous ?', 'Nous sommes installés au Gosier et nous intervenons dans toute la Guadeloupe, en Grande-Terre comme en Basse-Terre.'],
  ['Combien coûte la peinture d\'un toit en tôle ?', 'La peinture de toiture en tôle démarre à 29 € le m². La rénovation de toiture en tôle démarre à 40 € le m², la pose d\'une toiture neuve à 99 € le m². L\'étanchéité, la réparation de fuite et le nettoyage se chiffrent sur devis.'],
  ['Quelle différence entre peinture et résine ?', 'Les deux se posent au pistolet Airless en plusieurs couches croisées et protègent de la rouille et des UV. La résine forme un film plus épais, utile sur une tôle fatiguée. Nous vous conseillons l\'une ou l\'autre après la visite.'],
  ['Faut-il remplacer une tôle rouillée ?', 'Pas toujours. Une tôle rouillée mais saine se traite et se repeint. Une tôle percée se remplace. Nous faisons le tri pendant la visite.'],
];

/* ---------- layout ---------- */
const NAV = [['/services/', 'Services'], ['/nos-travaux/', 'Réalisations'], ['/tarifs/', 'Tarifs'], ['/a-propos/', 'L\'entreprise'], ['/zones-intervention/', 'Zones']];

const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const BUSINESS = {
  '@type': ['RoofingContractor', 'LocalBusiness'], '@id': SITE + '/#entreprise',
  name: BIZ.name, alternateName: BIZ.short, url: SITE + '/', telephone: BIZ.telIntl, email: BIZ.email,
  image: [SITE + full('hero-toit-rouge'), SITE + full('camion-el-renovation')], logo: SITE + '/img/logo-512.webp',
  priceRange: '€€', currenciesAccepted: 'EUR',
  address: { '@type': 'PostalAddress', streetAddress: BIZ.street, addressLocality: BIZ.city, postalCode: BIZ.zip, addressRegion: 'Guadeloupe', addressCountry: 'FR' },
  areaServed: [{ '@type': 'AdministrativeArea', name: 'Guadeloupe' }, ...TOWNS.map((t) => ({ '@type': 'City', name: t }))],
  makesOffer: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@id': `${SITE}/services/${s.slug}/#service` }, ...(s.price ? { priceSpecification: { '@type': 'UnitPriceSpecification', minPrice: s.price, priceCurrency: 'EUR', unitText: 'm²' } } : {}) })),
  description: 'Couvreur au Gosier, en Guadeloupe : peinture de toiture en tôle, étanchéité, réparation de fuites, remplacement de tôles et nettoyage. Devis gratuit.',
};
const WEBSITE = { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: BIZ.name, inLanguage: 'fr-FR', publisher: { '@id': SITE + '/#entreprise' } };
const crumbsLd = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
const faqLd = (qs, url) => ({ '@type': 'FAQPage', '@id': SITE + url + '#faq', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// Le pictogramme du logo, redessiné en traits : le toit à nervures.
const MARK = `<svg class="mark" viewBox="0 0 64 40" aria-hidden="true"><path d="M2 38 32 4l30 34" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M38 11l14 16M43 7l14 16M48 3l13 15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const BRAND = `<span class="brand-t">EL Rénovation<span>Toiture · Guadeloupe</span></span>`;

function page({ path, title, desc, body, graph = [], ogImage = '/img/share.jpg', current = '', heroDark = false }) {
  const url = SITE + path;
  const navLinks = NAV.map(([h, t]) => `<a href="${h}"${current === h ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#e9eaea">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${esc(BIZ.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/apfel-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css?v=${VER.css}">
<script>document.documentElement.classList.add('js')</script>
${ld({ '@context': 'https://schema.org', '@graph': [WEBSITE, BUSINESS, { '@type': 'WebPage', '@id': url + '#page', url, name: title, description: desc, isPartOf: { '@id': SITE + '/#site' }, about: { '@id': SITE + '/#entreprise' }, inLanguage: 'fr-FR', dateModified: TODAY }, ...graph] })}
</head>
<body${heroDark ? ' class="on-dark"' : ''}>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="nav" data-nav>
  <div class="nav-in">
    <a class="brand" href="/" aria-label="${esc(BIZ.short)}, accueil">${MARK}${BRAND}</a>
    <nav class="nav-links" aria-label="Navigation principale">${navLinks}</nav>
    <div class="nav-act">
      <a class="nav-tel" href="tel:${BIZ.telIntl}">${BIZ.tel}</a>
      <a class="btn btn-s" href="/contact/">Devis gratuit</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span class="burger-t">Menu</span><span class="burger-i" aria-hidden="true"><i></i><i></i></span></button>
    </div>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" inert>
  <nav class="menu-links" aria-label="Menu">
    <a href="/">Accueil</a>${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a href="/contact/">Devis gratuit</a>
  </nav>
  <div class="menu-foot"><a href="tel:${BIZ.telIntl}">${BIZ.tel}</a><a href="${BIZ.wa}" rel="noopener">WhatsApp</a><span>${BIZ.street}, ${BIZ.city}</span></div>
</div>
<main id="contenu">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-grid">
    <div class="foot-id">
      <p class="foot-lede">Peinture, étanchéité et réparation de toitures en tôle, partout en Guadeloupe.</p>
      <address>${BIZ.street}<br>${BIZ.zip} ${BIZ.city}, Guadeloupe<br><a href="tel:${BIZ.telIntl}">${BIZ.tel}</a><br><a href="mailto:${BIZ.email}">${BIZ.email}</a></address>
    </div>
    <div><h2>Services</h2><ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${s.short}</a></li>`).join('')}</ul></div>
    <div><h2>Entreprise</h2><ul><li><a href="/nos-travaux/">Réalisations</a></li><li><a href="/tarifs/">Tarifs</a></li><li><a href="/a-propos/">L'entreprise</a></li><li><a href="/zones-intervention/">Zones d'intervention</a></li></ul></div>
    <div><h2>Contact</h2><ul><li><a href="/contact/">Demander un devis</a></li><li><a href="tel:${BIZ.telIntl}">Appeler</a></li><li><a href="${BIZ.wa}" rel="noopener">WhatsApp</a></li></ul></div>
  </div>
  <div class="wrap foot-legal"><span>© 2026 ${esc(BIZ.name)}</span><a href="/mentions-legales/">Mentions légales et confidentialité</a></div>
  <p class="foot-word" aria-hidden="true" data-w="EL Rénovation"></p>
</footer>
<nav class="bar" aria-label="Contact rapide">
  <a class="bar-tel" href="tel:${BIZ.telIntl}" aria-label="Appeler le ${BIZ.tel}">${I.phone}</a>
  <a class="bar-wa" href="${BIZ.wa}" rel="noopener" aria-label="Écrire sur WhatsApp">${I.wa}</a>
  <a class="bar-q" href="/contact/">Devis gratuit</a>
</nav>
<script src="/js/site.js?v=${VER.js}" defer></script>
</body>
</html>
`;
  const out = join(ROOT, path, path.endsWith('.html') ? '' : 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, maskWords(frType(html)));
  return path;
}


/* typographie française : espace fine insécable avant ? ! : ; dans le texte visible */
const frType = (html) => html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/).map((part, i) =>
  i % 2 ? part : part.replace(/>([^<]+)</g, (m, t) => '>' + t.replace(/ ([?!:;])/g, '\u00A0$1') + '<')).join('');


/* titres : chaque mot dans un masque, pour une montée mot à mot (le texte reste lisible tel quel sans CSS ni JS) */
const wrapWords = (inner) => { let n = 0; return inner.split(/(<[^>]+>)/).map((part) => part.startsWith('<') ? part
  : part.split(/([ \n\t]+)/).map((w) => (!w.trim() ? w : `<span class="w"><span style="--w:${n++}">${w}</span></span>`)).join('')).join(''); };
const maskWords = (html) => html.replace(/<(h1|h2)([^>]*\bdata-(?:in|rv)\b[^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => `<${tag}${attrs}>${wrapWords(inner)}</${tag}>`);

/* ---------- blocks ---------- */
const btn = (href, text, cls = '') => `<a class="btn ${cls}" href="${href}">${text}<span class="btn-i" aria-hidden="true">${I.right}</span></a>`;
const crumbs = (items) => `<ol class="crumbs">${items.map(([n, u], i) => i < items.length - 1 ? `<li><a href="${u}">${n}</a></li>` : `<li aria-current="page">${n}</li>`).join('')}</ol>`;
const faqBlock = (qs) => `<div class="faq">${qs.map(([q, a]) => `<details><summary>${esc(q)}<span class="faq-i" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const sh = (id, title, sub = '') => `<div class="sh"><h2 id="${id}" data-rv>${title}</h2>${sub ? `<p class="sh-sub">${sub}</p>` : ''}</div>`;

const closeBand = (h = 'Un toit à refaire, une fuite à trouver ?') => `<section class="close" aria-labelledby="close-h">
  <div class="wrap close-grid">
    <h2 id="close-h" data-rv>${h}</h2>
    <div class="close-side">
      <p>Le déplacement et le devis sont gratuits, partout en Guadeloupe. Envoyez quelques photos du toit, nous vous rappelons.</p>
      <a class="close-tel" href="tel:${BIZ.telIntl}">${BIZ.tel}</a>
      <div class="acts">${btn('/contact/', 'Demander un devis', 'btn-w')}<a class="btn btn-line-w" href="${BIZ.wa}" rel="noopener">WhatsApp</a></div>
    </div>
  </div>
</section>`;

// Index des services : une ligne par métier, la photo apparaît dans la ligne au survol.
const svcIndex = (list, { compact = false } = {}) => `<ol class="index${compact ? ' index-c' : ''}">${list.map((s) => `<li><a class="row" href="/services/${s.slug}/">
  <span class="row-n">${String(SERVICES.indexOf(s) + 1).padStart(2, '0')}</span>
  <span class="row-t">${s.name}</span>
  <span class="row-d">${s.blurb}</span>
  <span class="row-p">${s.price ? `Dès ${s.price} €/m²` : 'Sur devis'}</span>
  <span class="row-ph">${img(s.card, s.cardAlt, { sizes: '(max-width: 820px) 96px, 220px' })}</span>
</a></li>`).join('')}</ol>`;

const steps = (list) => `<ol class="steps">${list.map(([t, d, im, alt], i) => `<li class="step">
  <div class="step-ph">${img(im, alt, { sizes: '(max-width: 820px) 92vw, 30vw' })}</div>
  <div class="step-tx"><span class="step-n">${String(i + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></div>
</li>`).join('')}</ol>`;

const phero = ({ crumb, h1, lede, photo, alt, actions = '', facts = '' }) => `<section class="phero" aria-labelledby="h1">
  <div class="wrap phero-grid">
    <div class="phero-tx">
      ${crumbs(crumb)}
      <h1 id="h1" data-in>${h1}</h1>
      <p class="lede" data-in="2">${lede}</p>
      ${actions ? `<div class="acts" data-in="3">${actions}</div>` : ''}
      ${facts ? `<ul class="facts" data-in="3">${facts}</ul>` : ''}
    </div>
    ${photo ? `<div class="phero-ph" data-coat>${img(photo, alt, { eager: true, sizes: '(max-width: 640px) 88vw, (max-width: 1060px) 92vw, 36vw' })}</div>` : ''}
  </div>
</section>`;

/* ================= PAGES ================= */
const pages = [];
const PAIRS = [['rouge', 'Peinture', 'Toiture en tôle rouillée avant peinture', 'La même toiture repeinte en rouge'], ['gris', 'Rénovation', 'Toiture en tôle grise rouillée avant travaux', 'La même toiture rénovée'], ['maison-verte', 'Toit et façade', 'Maison avant travaux, toiture et murs ternes', 'La même maison avec une toiture repeinte en vert']];

/* HOME */
pages.push(page({
  path: '/', current: '/', heroDark: true,
  title: 'Couvreur en Guadeloupe : peinture et étanchéité de toiture',
  desc: 'Couvreur au Gosier, EL Rénovation Toiture repeint, étanche et répare les toits en tôle dans toute la Guadeloupe. Peinture dès 29 €/m². Devis gratuit.',
  graph: [faqLd(FAQ_HOME, '/'), crumbsLd([['Accueil', '/']])],
  body: `
<section class="hero" aria-labelledby="h1">
  <div class="hero-ph" data-coat>${img('hero-toit-rouge', 'Toiture en tôle repeinte en rouge sur une maison du Gosier, au milieu de la végétation', { sizes: '100vw' })}</div>
  <div class="wrap hero-in">
    <h1 id="h1" data-in>Couvreur en Guadeloupe, spécialiste de la toiture en tôle</h1>
    <div class="hero-side" data-in="2">
      <p>Peinture, étanchéité, réparation de fuites, remplacement de tôles et nettoyage, chez les particuliers de Grande-Terre et de Basse-Terre.</p>
      <div class="acts">${btn('/contact/', 'Devis gratuit', 'btn-w')}<a class="btn btn-line-w" href="tel:${BIZ.telIntl}">${BIZ.tel}</a></div>
    </div>
    <ul class="hero-meta" data-in="3"><li>Le Gosier, Guadeloupe</li><li>Peinture de toiture dès 29 €/m²</li><li>Devis et déplacement gratuits</li></ul>
  </div>
</section>

<section class="sec intro" aria-label="L'entreprise en bref">
  <div class="wrap">
    <p class="statement" data-rv>Une tôle rouillée n'est pas forcément à changer. Nous la nettoyons, traitons la rouille, vérifions chaque fixation et la repeignons en couches croisées. Le même soin vaut pour les terrasses, les chéneaux et les façades.</p>
    <dl class="figures">
      <div><dt>Peinture de toiture tôle</dt><dd>29 €<small>/m²</small></dd></div>
      <div><dt>Rénovation de toiture tôle</dt><dd>40 €<small>/m²</small></dd></div>
      <div><dt>Déplacement et devis</dt><dd>0 €</dd></div>
      <div><dt>Communes desservies</dt><dd>${TOWNS.length}</dd></div>
    </dl>
  </div>
</section>

<section class="sec" aria-labelledby="svc-h">
  <div class="wrap">
    ${sh('svc-h', 'Nos services', 'Cinq métiers de la toiture, une seule équipe du devis à la dernière couche.')}
    ${svcIndex(SERVICES)}
  </div>
</section>

<section class="sec ink coat-sec" aria-labelledby="ba-h">
  <div class="wrap coat-grid">
    <div class="coat-tx">
      <h2 id="ba-h" data-rv>La couche qui change tout</h2>
      <p>Faites glisser la ligne sur la photo : à gauche la toiture à notre arrivée, à droite la même toiture le jour où nous repartons. Photos prises sur nos chantiers.</p>
      <div class="pairs" role="group" aria-label="Choisir un chantier">${PAIRS.map(([k, n], i) => `<button type="button" data-pair="${k}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
      ${btn('/nos-travaux/', 'Toutes les réalisations', 'btn-line-w')}
    </div>
    <div class="coat-stage">${PAIRS.map(([k, , a, b], i) => `<div class="coat-pair" data-pair-panel="${k}"${i ? ' hidden' : ''}>${ba(k, a, b, { scrub: i === 0, start: i === 0 ? 50 : 50 })}</div>`).join('')}</div>
  </div>
</section>

<section class="sec method" aria-labelledby="m-h">
  <div class="wrap">
    ${sh('m-h', 'Repeindre une tôle, en quatre passes', 'Toujours dans cet ordre : la peinture ne tient que si ce qui est dessous est propre, sain et bien fixé.')}
    ${steps(SERVICES[0].steps)}
  </div>
</section>

<figure class="band" aria-label="Chantier face à la mer">${img('bandeau-vue-mer', 'Faîtage de toiture en tôle blanche refait, face à la mer', { sizes: '100vw' })}</figure>

<section class="sec" aria-labelledby="z-h">
  <div class="wrap zones">
    <div class="zones-h">
      <h2 id="z-h" data-rv>De Deshaies à Saint-François</h2>
      <p>Installés rue de l'Océanie, au Gosier, nous intervenons dans toute la Guadeloupe continentale. Le déplacement est gratuit.</p>
      ${btn('/zones-intervention/', 'Zones d\'intervention', 'btn-line')}
    </div>
    <div class="zones-l"><h3>Grande-Terre</h3><ul>${TOWNS_GT.map((t) => `<li${t === 'Le Gosier' ? ' class="base"' : ''}>${t}</li>`).join('')}</ul></div>
    <div class="zones-l"><h3>Basse-Terre</h3><ul>${TOWNS_BT.map((t) => `<li>${t}</li>`).join('')}</ul></div>
  </div>
</section>

<section class="sec tone" aria-labelledby="f-h">
  <div class="wrap faq-grid">
    <div><h2 id="f-h" data-rv>Questions fréquentes</h2><p class="sh-sub">Une autre question ? Appelez le <a href="tel:${BIZ.telIntl}">${BIZ.tel}</a>.</p></div>
    ${faqBlock(FAQ_HOME)}
  </div>
</section>
${closeBand()}`,
}));

/* SERVICES HUB */
pages.push(page({
  path: '/services/', current: '/services/',
  title: 'Services de couverture en Guadeloupe | EL Rénovation Toiture',
  desc: 'Peinture de toiture tôle, étanchéité, réparation de fuites, remplacement de tôles, nettoyage de toiture et façade : tous nos services de couvreur en Guadeloupe.',
  graph: [crumbsLd([['Accueil', '/'], ['Services', '/services/']]), { '@type': 'ItemList', itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/services/${s.slug}/`, name: s.name })) }],
  body: `
${phero({ crumb: [['Accueil', '/'], ['Services', '/services/']], h1: 'Nos services de couvreur en Guadeloupe', lede: 'Toitures en tôle, toitures-terrasses, chéneaux, tuiles et façades. Chaque service a sa page, avec la méthode, les photos de chantiers et le prix de départ.', photo: 'camion-el-renovation', alt: 'Camion floqué EL Rénovation Toiture devant un chantier' })}
<section class="sec" aria-labelledby="liste-h"><div class="wrap">
  ${sh('liste-h', 'Cinq métiers, un seul couvreur')}
  ${svcIndex(SERVICES)}
</div></section>
${closeBand()}`,
}));

/* SERVICE PAGES */
for (const s of SERVICES) {
  const url = `/services/${s.slug}/`;
  const others = SERVICES.filter((x) => x !== s);
  pages.push(page({
    path: url, current: '/services/',
    title: s.title, desc: s.desc,
    graph: [
      crumbsLd([['Accueil', '/'], ['Services', '/services/'], [s.short, url]]),
      { '@type': 'Service', '@id': SITE + url + '#service', name: s.name, serviceType: s.name, provider: { '@id': SITE + '/#entreprise' }, areaServed: { '@type': 'AdministrativeArea', name: 'Guadeloupe' }, description: s.desc, image: SITE + full(s.photo), ...(s.price ? { offers: { '@type': 'Offer', priceCurrency: 'EUR', priceSpecification: { '@type': 'UnitPriceSpecification', minPrice: s.price, priceCurrency: 'EUR', unitText: 'm²' } } } : {}) },
      faqLd(s.faq, url),
    ],
    body: `
${phero({ crumb: [['Accueil', '/'], ['Services', '/services/'], [s.short, url]], h1: s.h1, lede: s.lede, photo: s.photo, alt: s.photoAlt,
  actions: `${btn(`/contact/?service=${s.key}`, 'Demander un devis')}<a class="btn btn-line" href="tel:${BIZ.telIntl}">${BIZ.tel}</a>`,
  facts: `<li>${s.price ? `Dès ${s.price} €/m²` : 'Prix sur devis'}</li><li>Devis et déplacement gratuits</li>` })}

<section class="sec" aria-labelledby="st-h"><div class="wrap">
  ${sh('st-h', 'Le déroulé du chantier')}
  ${steps(s.steps)}
</div></section>

<section class="sec tone" aria-labelledby="b-h"><div class="wrap prose-grid">
  <div class="prose">
    <h2 id="b-h" data-rv>${s.body[0][0]}</h2><p>${s.body[0][1]}</p>
    ${s.body.slice(1).map(([h, t]) => `<h3>${h}</h3><p>${t}</p>`).join('')}
  </div>
  <div class="prose-media">${s.pair ? ba(s.pair, 'Avant travaux', 'Après travaux : ' + s.short.toLowerCase(), { scrub: true }) : `<div class="frame">${img(s.gallery[0], s.cardAlt, { sizes: '(max-width: 820px) 92vw, 40vw' })}</div>`}</div>
</div></section>

<section class="sec" aria-labelledby="g-h"><div class="wrap">
  ${sh('g-h', 'Chantiers réalisés')}
  <ul class="strip" aria-label="Photos de chantiers">
    ${s.gallery.map((g) => `<li>${img(g, galleryAlt(g), { sizes: '(max-width: 820px) 72vw, 22vw' })}</li>`).join('')}
  </ul>
</div></section>

<section class="sec tone" aria-labelledby="fq-h"><div class="wrap faq-grid">
  <div><h2 id="fq-h" data-rv>Vos questions sur ${s.short.toLowerCase()}</h2></div>
  ${faqBlock(s.faq)}
</div></section>

<section class="sec" aria-labelledby="o-h"><div class="wrap">
  ${sh('o-h', 'Nos autres services')}
  ${svcIndex(others, { compact: true })}
</div></section>
${closeBand()}`,
  }));
}

function galleryAlt(g) {
  const A = { 'peinture-verte': 'Toiture en tôle repeinte en vert', 'peinture-rose': 'Toiture en tôle peinte en rose avec faîtage', 'toit-rouge-collines': 'Toiture en tôle rouge neuve dans les collines', 'toit-rouge-couvreur': 'Couvreur sur une toiture en tôle rouge', 'etancheite-terrasse': 'Étanchéité à la résine d\'une toiture-terrasse', 'cheneau-etancheite': 'Chéneau étanché le long d\'une toiture', 'membrane-bitume': 'Membrane bitumineuse posée sur une toiture', 'verriere-toiture': 'Toiture avec verrière et faîtage refait', 'faitage-avant-apres': 'Faîtage de toiture avant et après réparation', 'maison-toit-avant-apres': 'Maison avant et après réfection de la toiture', 'lucarne-reparation': 'Reprise d\'étanchéité autour d\'une lucarne', 'faitage-vue-mer': 'Faîtage refait face à la mer', 'pose-toles-rouges': 'Pose de tôles rouges neuves', 'remplacement-toles': 'Remplacement de tôles sur une toiture', 'pose-chantier': 'Chantier de toiture en cours', 'tuiles-nettoyees': 'Toiture en tuiles après nettoyage', 'nettoyage-toit': 'Nettoyage haute pression d\'une toiture', 'facade-avant': 'Façade de maison avant nettoyage', 'maison-facade-avant-apres': 'Maison avant et après nettoyage de façade', 'peinture-airless': 'Peinture au pistolet Airless sur une toiture en tôle', 'peinture-bleue': 'Toiture en cours de peinture en bleu', 'faitage-bleu': 'Toiture bleue avec faîtage neuf', 'rouille-vers-blanc': 'Tôle rouillée en cours de traitement', 'nettoyage-haute-pression': 'Nettoyage d\'une toiture en tôle verte', 'nettoyage-facade': 'Nettoyage de façade', 'inspection-toiture': 'Inspection d\'une toiture en tôle', 'membrane-toit-vert': 'Membrane d\'étanchéité en rive de toiture verte', 'cheneau-resine': 'Chéneau recouvert de résine', 'panneaux-solaires': 'Étanchéité autour de panneaux solaires', 'toit-rouge-maison': 'Maison avec toiture en tôle rouge repeinte', 'rouille-blanc-avant-apres': 'Toiture rouillée avant et blanche après', 'camion-el-renovation': 'Camion EL Rénovation Toiture' };
  return A[g] || 'Chantier de toiture en Guadeloupe';
}

/* REALISATIONS (garde l'ancienne URL /nos-travaux/) */
const GAL = [
  ['toit-rouge-maison', 'peinture'], ['peinture-verte', 'peinture'], ['rouille-blanc-avant-apres', 'peinture'], ['peinture-rose', 'peinture'], ['peinture-airless', 'peinture'], ['faitage-bleu', 'peinture'], ['peinture-bleue', 'peinture'], ['rouille-vers-blanc', 'peinture'],
  ['etancheite-terrasse', 'etancheite'], ['membrane-bitume', 'etancheite'], ['cheneau-etancheite', 'etancheite'], ['membrane-toit-vert', 'etancheite'], ['cheneau-resine', 'etancheite'], ['verriere-toiture', 'etancheite'],
  ['faitage-avant-apres', 'reparation'], ['maison-toit-avant-apres', 'reparation'], ['lucarne-reparation', 'reparation'], ['faitage-vue-mer', 'reparation'], ['panneaux-solaires', 'reparation'],
  ['pose-toles-rouges', 'toles'], ['remplacement-toles', 'toles'], ['toit-rouge-collines', 'toles'], ['toit-rouge-couvreur', 'toles'], ['pose-chantier', 'toles'], ['inspection-toiture', 'toles'],
  ['tuiles-nettoyees', 'nettoyage'], ['nettoyage-toit', 'nettoyage'], ['nettoyage-haute-pression', 'nettoyage'], ['nettoyage-facade', 'nettoyage'], ['maison-facade-avant-apres', 'nettoyage'], ['facade-avant', 'nettoyage'],
];
const CATS = [['tout', 'Tout'], ['peinture', 'Peinture'], ['etancheite', 'Étanchéité'], ['reparation', 'Fuites'], ['toles', 'Tôles'], ['nettoyage', 'Nettoyage']];
pages.push(page({
  path: '/nos-travaux/', current: '/nos-travaux/',
  title: 'Réalisations : toitures refaites en Guadeloupe | EL Rénovation',
  desc: 'Photos avant et après de nos chantiers en Guadeloupe : toitures en tôle repeintes, étanchéité de terrasses, fuites réparées, tôles remplacées, façades nettoyées.',
  graph: [crumbsLd([['Accueil', '/'], ['Réalisations', '/nos-travaux/']]), { '@type': 'ImageGallery', name: 'Réalisations EL Rénovation Toiture', image: GAL.map(([g]) => ({ '@type': 'ImageObject', contentUrl: SITE + full(g), caption: galleryAlt(g) })) }],
  body: `
<section class="phero phero-solo" aria-labelledby="h1"><div class="wrap">
  ${crumbs([['Accueil', '/'], ['Réalisations', '/nos-travaux/']])}
  <h1 id="h1" data-in>Nos chantiers de toiture en Guadeloupe</h1>
  <p class="lede" data-in="2">${GAL.length} photos, toutes prises sur nos chantiers. Filtrez par métier, touchez une photo pour l'agrandir.</p>
</div></section>
<section class="sec sec-top0"><div class="wrap">
  <div class="filters" role="group" aria-label="Filtrer les réalisations">
    ${CATS.map(([k, n], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${n}<span>${k === 'tout' ? GAL.length : GAL.filter(([, c]) => c === k).length}</span></button>`).join('')}
  </div>
  <ul class="gallery" id="galerie">
    ${GAL.map(([g, c]) => `<li data-cat="${c}"><button type="button" data-full="${full(g)}" aria-label="Agrandir : ${esc(galleryAlt(g))}">${img(g, galleryAlt(g), { sizes: '(max-width: 640px) 50vw, (max-width: 1060px) 33vw, 25vw' })}</button></li>`).join('')}
  </ul>
  <dialog class="lb" id="lightbox" aria-label="Photo agrandie"><form method="dialog"><button class="lb-x">Fermer</button></form><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></dialog>
</div></section>
<section class="sec ink" aria-labelledby="p2-h"><div class="wrap coat-grid">
  <div class="coat-tx"><h2 id="p2-h" data-rv>Avant, après</h2><p>Faites glisser la ligne sur chaque photo.</p></div>
  <div class="duo">${ba('faitage', 'Faîtage abîmé avant réparation', 'Faîtage refait', { scrub: true })}${ba('mur', 'Mur de façade sale avant nettoyage', 'Le même mur après nettoyage')}</div>
</div></section>
${closeBand('Votre toiture peut être la prochaine')}`,
}));

/* TARIFS */
const FAQ_PRIX = [
  ['Pourquoi des prix « à partir de » ?', 'Le prix au m² dépend de l\'état des tôles, de la quantité de rouille à traiter, de la pente et de l\'accès au toit. Nous fixons le prix exact après la visite, qui est gratuite.'],
  ['Le déplacement est-il facturé ?', 'Non, le déplacement et le devis sont gratuits partout en Guadeloupe.'],
  ['Comment obtenir un prix pour ma toiture ?', 'Remplissez le formulaire de devis avec la surface approximative et quelques photos, ou appelez le 0690 06 99 53. Nous convenons ensuite d\'une visite.'],
];
const PRICES = [['Peinture de toiture tôle', '29', 'Nettoyage, traitement antirouille, tire-fonds vérifiés, couches croisées au pistolet Airless.', '/services/peinture-toiture-tole/'], ['Rénovation de toiture tôle', '40', 'Remise en état de la couverture existante.', '/services/remplacement-toles-toiture/'], ['Pose de toiture tôle neuve', '99', 'Tôles neuves, fixations, faîtages et arêtiers.', '/services/remplacement-toles-toiture/'], ['Étanchéité de toiture', '', 'Toitures-terrasses, tôle, chéneaux : Véral, membrane ou résine.', '/services/etancheite-toiture/'], ['Recherche et réparation de fuite', '', 'Le prix dépend de l\'origine de la fuite.', '/services/recherche-reparation-fuite-toiture/'], ['Nettoyage de toiture et façade', '', 'Selon la surface, le support et l\'accès.', '/services/nettoyage-demoussage-toiture-facade/']];
pages.push(page({
  path: '/tarifs/', current: '/tarifs/',
  title: 'Prix toiture en Guadeloupe : peinture dès 29 €/m² | Tarifs',
  desc: 'Tarifs couvreur en Guadeloupe : peinture de toiture tôle dès 29 €/m², rénovation dès 40 €/m², pose neuve dès 99 €/m². Étanchéité et fuites sur devis.',
  graph: [crumbsLd([['Accueil', '/'], ['Tarifs', '/tarifs/']]), faqLd(FAQ_PRIX, '/tarifs/')],
  body: `
${phero({ crumb: [['Accueil', '/'], ['Tarifs', '/tarifs/']], h1: 'Tarifs de nos travaux de toiture', lede: 'Des prix de départ clairs. Le prix exact est fixé après une visite gratuite, selon l\'état de la toiture et l\'accès.', photo: 'toit-rouge-collines', alt: 'Toiture en tôle rouge refaite dans les collines de Guadeloupe', actions: btn('/contact/', 'Estimer mon chantier') })}
<section class="sec" aria-labelledby="t-h"><div class="wrap">
  ${sh('t-h', 'Prix de départ par prestation')}
  <ul class="price-list">
    ${PRICES.map(([n, p, d, l]) => `<li><a class="price-row" href="${l}"><span class="price-n">${n}</span><span class="price-d">${d}</span><span class="price-v">${p ? `<small>dès</small>${p} €<small>/m²</small>` : '<small>sur devis</small>'}</span></a></li>`).join('')}
  </ul>
</div></section>
<section class="sec tone" aria-labelledby="fq-h"><div class="wrap faq-grid"><div><h2 id="fq-h" data-rv>Questions sur les prix</h2></div>${faqBlock(FAQ_PRIX)}</div></section>
${closeBand()}`,
}));

/* A PROPOS */
pages.push(page({
  path: '/a-propos/', current: '/a-propos/',
  title: 'EL Rénovation Toiture, couvreur au Gosier en Guadeloupe',
  desc: 'EL Rénovation Toiture, entreprise de couverture installée au Gosier : peinture et étanchéité de toitures en tôle, réparations, nettoyage, dans toute la Guadeloupe.',
  graph: [crumbsLd([['Accueil', '/'], ["L'entreprise", '/a-propos/']])],
  body: `
${phero({ crumb: [['Accueil', '/'], ["L'entreprise", '/a-propos/']], h1: 'Une entreprise de couverture installée au Gosier', lede: 'EL Rénovation Toiture s\'occupe des toits en tôle de Guadeloupe : peinture, étanchéité, réparation de fuites, remplacement de tôles, nettoyage des toitures et des façades.', photo: 'camion-el-renovation', alt: 'Camion floqué EL Rénovation Toiture garé devant un bâtiment' })}
<section class="sec" aria-labelledby="a-h"><div class="wrap prose-grid">
  <div class="prose">
    <h2 id="a-h" data-rv>Ce que nous faisons</h2>
    <p>Notre spécialité, ce sont les toitures en tôle : les traiter, les repeindre, les rendre étanches et remplacer les tôles qui ne peuvent plus l'être. Nous refaisons aussi l'étanchéité des toitures-terrasses et des chéneaux, et nous nettoyons toitures et façades.</p>
    <h3>Notre façon de travailler</h3>
    <ol class="rules"><li>Visite et devis gratuits, partout en Guadeloupe.</li><li>Un diagnostic de la toiture avant tout chiffrage.</li><li>Des photos avant et après pour chaque chantier.</li><li>Peintures et résines professionnelles anti-corrosion et anti-UV.</li></ol>
  </div>
  <div class="prose-media"><div class="frame">${img('peinture-airless', 'Couvreur EL Rénovation appliquant la peinture au pistolet Airless', { sizes: '(max-width: 820px) 92vw, 40vw' })}</div></div>
</div></section>
<figure class="band" aria-label="Toiture refaite dans les collines">${img('bandeau-collines', 'Toiture en tôle rouge neuve dans les collines verdoyantes', { sizes: '100vw' })}</figure>
${closeBand()}`,
}));

/* ZONES */
pages.push(page({
  path: '/zones-intervention/', current: '/zones-intervention/',
  title: "Couvreur en Grande-Terre et Basse-Terre | Zones d'intervention",
  desc: "Couvreur basé au Gosier, nous intervenons dans toute la Guadeloupe : Les Abymes, Baie-Mahault, Sainte-Anne, Saint-François, Petit-Bourg, Basse-Terre.",
  graph: [crumbsLd([['Accueil', '/'], ["Zones d'intervention", '/zones-intervention/']])],
  body: `
${phero({ crumb: [['Accueil', '/'], ["Zones d'intervention", '/zones-intervention/']], h1: 'Couvreur dans toute la Guadeloupe', lede: 'Nous sommes installés rue de l\'Océanie, au Gosier, et nous intervenons en Grande-Terre comme en Basse-Terre. Le déplacement est gratuit.', photo: 'faitage-vue-mer', alt: 'Toiture refaite face à la mer en Guadeloupe' })}
<section class="sec" aria-labelledby="gt-h"><div class="wrap zones">
  <div class="zones-h"><h2 id="gt-h" data-rv>Grande-Terre</h2><p>Au départ du Gosier, nous sommes vite sur place en Grande-Terre, du littoral sud aux communes du nord.</p></div>
  <div class="zones-l zones-wide"><ul>${TOWNS_GT.map((t) => `<li${t === 'Le Gosier' ? ' class="base"' : ''}>${t}</li>`).join('')}</ul></div>
</div></section>
<section class="sec tone" aria-labelledby="bt-h"><div class="wrap zones">
  <div class="zones-h"><h2 id="bt-h" data-rv>Basse-Terre</h2><p>Côte au vent et côte sous le vent : le climat change, les toits souffrent différemment. Plus de pluie et d'humidité d'un côté, plus de soleil et de sel de l'autre.</p></div>
  <div class="zones-l zones-wide"><ul>${TOWNS_BT.map((t) => `<li>${t}</li>`).join('')}</ul></div>
</div></section>
<section class="sec" aria-labelledby="il-h"><div class="wrap prose-grid">
  <div class="prose"><h2 id="il-h" data-rv>Les îles du sud</h2><p>Pour un chantier à Marie-Galante, aux Saintes ou à La Désirade, appelez-nous pour en parler : la logistique se prévoit avec vous.</p></div>
</div></section>
${closeBand()}`,
}));

/* CONTACT / DEVIS (garde l'ancienne URL /contact/) */
const svcOpts = [['peinture', 'Peinture de toiture'], ['renovation', 'Rénovation de toiture'], ['installation', 'Toiture neuve'], ['remplacement', 'Remplacement de tôles'], ['etancheite', 'Étanchéité'], ['fuite', 'Fuite à réparer'], ['nettoyage', 'Nettoyage, démoussage']];
pages.push(page({
  path: '/contact/', current: '/contact/',
  title: 'Devis toiture gratuit en Guadeloupe | EL Rénovation Toiture',
  desc: 'Devis gratuit de toiture en Guadeloupe : première estimation en ligne pour la peinture de toiture tôle, déplacement gratuit. Tél. 0690 06 99 53.',
  graph: [crumbsLd([['Accueil', '/'], ['Devis', '/contact/']]), { '@type': 'ContactPage', url: SITE + '/contact/', about: { '@id': SITE + '/#entreprise' } }],
  body: `
<section class="phero phero-solo" aria-labelledby="h1"><div class="wrap">
  ${crumbs([['Accueil', '/'], ['Devis', '/contact/']])}
  <h1 id="h1" data-in>Demander un devis gratuit</h1>
  <p class="lede" data-in="2">Décrivez votre toiture en une minute. Vous voyez tout de suite une première estimation, et nous vous rappelons pour fixer la visite gratuite.</p>
</div></section>
<section class="sec sec-top0"><div class="wrap quote">
  <form class="form" id="devis" name="devis" method="POST" data-endpoint="${FORM_ENDPOINT}" enctype="multipart/form-data" novalidate>
    <p hidden><label>Ne pas remplir <input name="site-web" tabindex="-1" autocomplete="off"></label></p>
    <fieldset><legend><span>01</span>Quels travaux ?</legend>
      <div class="opts">${svcOpts.map(([v, n]) => `<label class="opt"><input type="radio" name="service" value="${v}"><span>${n}</span></label>`).join('')}</div>
      <p class="err" id="service-err" role="alert"></p>
    </fieldset>
    <fieldset><legend><span>02</span>Surface approximative</legend>
      <div class="range"><input type="range" id="surface" name="surface" min="10" max="400" step="5" value="100" aria-label="Surface de la toiture en mètres carrés"><output id="surface-out" for="surface">100 m²</output></div>
      <p class="hint">Pour une maison de plain-pied, la toiture fait souvent un peu plus que la surface habitable.</p>
    </fieldset>
    <fieldset><legend><span>03</span>Vos coordonnées</legend>
      <div class="row2">
        <div class="field"><label for="nom">Nom</label><input id="nom" name="nom" autocomplete="name" required><span class="err" id="nom-err" role="alert"></span></div>
        <div class="field"><label for="tel">Téléphone</label><input id="tel" name="telephone" type="tel" autocomplete="tel" inputmode="tel" required><span class="err" id="tel-err" role="alert"></span></div>
      </div>
      <div class="row2">
        <div class="field"><label for="commune">Commune du chantier</label><select id="commune" name="commune" required><option value="">Choisir</option>${TOWNS.map((t) => `<option>${t}</option>`).join('')}<option>Marie-Galante</option><option>Les Saintes</option><option>La Désirade</option></select><span class="err" id="commune-err" role="alert"></span></div>
        <div class="field"><label for="email">E-mail (facultatif)</label><input id="email" name="email" type="email" autocomplete="email"></div>
      </div>
      <div class="field" id="photos-field"><label for="photos">Photos du toit (facultatif)</label><input id="photos" name="photos" type="file" accept="image/*" multiple></div>
      <div class="field"><label for="message">Précisions (facultatif)</label><textarea id="message" name="message" rows="4"></textarea></div>
    </fieldset>
    <label class="consent"><input type="checkbox" id="consent" name="consentement" value="oui"><span>J'accepte que mes informations servent uniquement à me recontacter pour ce devis. <a href="/mentions-legales/#confidentialite">Confidentialité</a></span></label>
    <p class="err" id="consent-err" role="alert"></p>
    <div class="acts"><button class="btn" type="submit"><span class="t">Envoyer ma demande</span><span class="btn-i" aria-hidden="true">${I.right}</span></button><a class="btn btn-line" id="wa" href="${BIZ.wa}" rel="noopener">Envoyer par WhatsApp</a></div>
    <p class="note" id="send-err" role="status"></p>
  </form>
  <aside class="quote-side">
    <div class="estimate"><p class="estimate-k">Première estimation</p><p class="estimate-v" id="estimation" aria-live="polite">—</p><p class="estimate-n" id="estimation-note">Choisissez un type de travaux pour voir une première estimation.</p></div>
    <div class="callcard"><h2>Plutôt au téléphone ?</h2><p>Appelez-nous, nous prenons les détails de votre toiture directement.</p><a class="callcard-tel" href="tel:${BIZ.telIntl}">${BIZ.tel}</a><p class="callcard-a">${BIZ.street}, ${BIZ.city}</p></div>
  </aside>
</div></section>`,
}));

/* MENTIONS LEGALES */
pages.push(page({
  path: '/mentions-legales/', current: '',
  title: 'Mentions légales et confidentialité | EL Rénovation Toiture',
  desc: 'Mentions légales, hébergement et politique de confidentialité du site EL Rénovation Toiture Guadeloupe.',
  graph: [crumbsLd([['Accueil', '/'], ['Mentions légales', '/mentions-legales/']])],
  body: `
<section class="phero phero-solo" aria-labelledby="h1"><div class="wrap">${crumbs([['Accueil', '/'], ['Mentions légales', '/mentions-legales/']])}<h1 id="h1">Mentions légales</h1></div></section>
<section class="sec sec-top0"><div class="wrap prose-grid"><div class="prose">
  <!-- À COMPLÉTER PAR L'ENTREPRISE avant la mise en ligne : forme juridique, SIRET, responsable, assureur décennale. -->
  <h2>Éditeur du site</h2>
  <p>${esc(BIZ.name)}<br>${BIZ.street}, ${BIZ.zip} ${BIZ.city}, Guadeloupe<br>Téléphone : ${BIZ.tel}<br>E-mail : ${BIZ.email}</p>
  <p>Forme juridique et SIRET : <span class="todo">à compléter</span><br>Responsable de la publication : <span class="todo">à compléter</span></p>
  <h2>Assurance professionnelle</h2>
  <p>Assurance décennale : <span class="todo">assureur et zone couverte à compléter</span></p>
  <h2>Hébergement</h2>
  <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
  <h2>Typographie</h2>
  <p>Apfel Grotezk, par Collletttivo, sous licence SIL Open Font License.</p>
  <h2>Photos</h2>
  <p>Les photos de chantiers publiées sur ce site sont celles de l'entreprise.</p>
  <h2 id="confidentialite">Confidentialité</h2>
  <p>Les informations envoyées par le formulaire de devis (nom, téléphone, commune, e-mail, photos, message) servent uniquement à vous recontacter au sujet de votre demande. Elles ne sont ni vendues ni transmises à des tiers, et elles sont conservées le temps nécessaire au suivi de votre demande.</p>
  <p>Vous pouvez demander à consulter, corriger ou supprimer vos informations en écrivant à ${BIZ.email}.</p>
  <p>Ce site ne dépose pas de cookie publicitaire.</p>
</div></div></section>`,
}));

/* 404 */
page({
  path: '/404.html', title: 'Page introuvable | EL Rénovation Toiture', desc: 'Cette page n\'existe pas ou a été déplacée.',
  body: `<section class="nf" aria-labelledby="h1"><div class="wrap">
  <p class="nf-code" aria-hidden="true" data-w="404"></p>
  <h1 id="h1">Ce toit-là n'existe pas</h1>
  <p class="lede">La page a peut-être été déplacée avec la nouvelle version du site.</p>
  <div class="acts">${btn('/', "Retour à l'accueil")}<a class="btn btn-line" href="/contact/">Demander un devis</a></div>
</div></section>`,
});

/* sitemap + robots + manifest */
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(ROOT, 'site.webmanifest'), JSON.stringify({ name: BIZ.name, short_name: 'EL Toiture', start_url: '/', display: 'standalone', background_color: '#e9eaea', theme_color: '#0e1a24', icons: [{ src: '/img/logo-256.webp', sizes: '256x256', type: 'image/webp' }, { src: '/img/logo-512.webp', sizes: '512x512', type: 'image/webp' }] }));
console.log(pages.length, 'pages');
