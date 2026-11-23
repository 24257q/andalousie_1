// نصوص جاهزة (prompts) لتوليد صور حقيقية بالذكاء الاصطناعي (ChatGPT / Gemini …)
// كل الصور بنفس الأسلوب: خلفية بيج فاتحة، إضاءة طبيعية ناعمة، صورة واقعية بسيطة.
import { INGREDIENTS } from './ingredients';
import { notesOf } from './product';

// الاسم الإنجليزي لكل مكون (يفهمه مولد الصور أفضل)
export const EN = {
  lemon: 'fresh lemons, one cut in half', mandarin: 'fresh mandarins with leaves, one peeled', orange: 'fresh oranges, one sliced',
  bergamot: 'fresh green bergamot fruits, one cut in half', grapefruit: 'pink grapefruit, one cut in half', mint: 'fresh mint sprigs',
  lavender: 'a bundle of fresh lavender flowers', sage: 'fresh sage leaves', rosemary: 'fresh rosemary sprigs', basil: 'fresh basil leaves',
  bayleaf: 'dried bay leaves', juniper: 'juniper berries with a small branch', cardamom: 'green cardamom pods', pepper: 'black peppercorns',
  pinkpepper: 'pink peppercorns', ginger: 'fresh ginger root, one piece sliced', nutmeg: 'whole nutmegs, one cracked', cinnamon: 'cinnamon sticks',
  staranise: 'star anise pods', coriander: 'coriander seeds', saffron: 'saffron threads in a small heap', spices: 'a mix of whole spices',
  rose: 'fresh red and pink roses', jasmine: 'fresh white jasmine flowers', orangeblossom: 'white orange blossom flowers with leaves',
  neroli: 'neroli blossoms', iris: 'purple iris flowers', violet: 'fresh violet flowers', lily: 'white lily flowers', ylangylang: 'yellow ylang-ylang flowers',
  peony: 'pink peonies', gardenia: 'white gardenia flowers with glossy leaves', osmanthus: 'tiny orange osmanthus flowers', geranium: 'pink geranium flowers and leaves',
  apple: 'fresh green apples, one sliced', pear: 'fresh pears, one sliced', pineapple: 'pineapple pieces and a pineapple crown', passionfruit: 'passion fruits, one cut open',
  peach: 'ripe peaches, one cut in half', melon: 'cantaloupe melon slices', cucumber: 'cucumber slices', strawberry: 'fresh strawberries',
  raspberry: 'fresh raspberries', blackcurrant: 'blackcurrant berries on a stem', cherry: 'fresh red cherries', figleaf: 'green fig leaves',
  champagne: 'a glass of sparkling champagne', almond: 'almonds, some cracked', cacao: 'cacao beans and a piece of dark chocolate', caramel: 'golden caramel drizzle and caramel pieces',
  honey: 'a honey dipper with dripping honey', vanilla: 'vanilla pods and a vanilla flower', tonka: 'dark tonka beans', amber: 'golden amber resin stones',
  musk: 'soft white cotton flowers and a white feather (to suggest musk)', cedar: 'cedar wood pieces with small cedar branch', sandalwood: 'sandalwood sticks and chips',
  vetiver: 'dried vetiver roots', patchouli: 'dried patchouli leaves', oakmoss: 'green oakmoss on a small branch', guaiac: 'guaiac wood pieces',
  pine: 'pine branch with a pine cone', wood: 'natural wood pieces', leather: 'a piece of soft brown leather', tobacco: 'dried golden tobacco leaves',
  incense: 'frankincense resin tears with a thin smoke', oud: 'dark agarwood (oud) chips', benzoin: 'benzoin resin pieces', blacktea: 'loose black tea leaves',
  greentea: 'loose green tea leaves', marine: 'a splash of clear sea water with a seashell',
};

const STYLE = 'soft natural daylight from the side, gentle realistic shadow, plain warm beige background (#efe7dc), minimalist, high-end editorial photography, photorealistic, high detail, no text, no logo, no hands, no people';

export function ingredientPrompt(id) {
  const what = EN[id] || INGREDIENTS[id]?.fr || id;
  return `Professional studio photograph of ${what}, centered composition with space around it, ${STYLE}. Square 1:1 image.`;
}

export function familyPrompt(f, ingredients) {
  return `Professional still-life photograph representing a "${f.fr}" perfume family: ${ingredients}, arranged naturally together, ${STYLE}. Square 1:1 image.`;
}

const FAMILY_INGREDIENTS = {
  citrus: 'lemons, bergamot and orange slices', fresh: 'mint leaves, a splash of sea water and a seashell', fruity: 'strawberries, peaches and red berries',
  sweet: 'vanilla pods, caramel and tonka beans', floral: 'roses, jasmine and peonies', musk: 'white cotton flowers and soft white feathers',
  oud: 'dark agarwood chips and amber resin', woody: 'cedar and sandalwood pieces', spicy: 'cinnamon sticks, pink peppercorns and star anise', tobacco: 'dried golden tobacco leaves and vanilla pods',
};
export const familyIngredients = (id) => FAMILY_INGREDIENTS[id] || id;

// صورة المنتج: ارفع صورة قنينتك مع هذا النص
export function productPrompt(p) {
  const n = notesOf(p);
  const ing = [...n.top, ...n.heart].slice(0, 4).map((x) => EN[x.id] || x.fr).join(', ');
  return [
    `Use the attached photo of my perfume bottle as the exact reference (Andalousie bottle, code ${p.code}). Keep the bottle shape, label, logo and the code "${p.code}" exactly as they are.`,
    `Create a minimalist luxury product photo: the bottle standing alone on a soft beige linen backdrop, ${ing ? `with a few real ${ing} placed naturally beside it, ` : ''}soft window light with a gentle shadow, calm and elegant, high-end perfume editorial photography, photorealistic.`,
    'Do not add any other bottle, brand name or text. Vertical 4:5 image.',
  ].join(' ');
}
