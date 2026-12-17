// كتالوج المحل — يُضاف تلقائياً أول مرة فقط (عندما تكون قاعدة البيانات فارغة).
// الأكواد مأخوذة من صور المنتجات. الأسعار مؤقتة — عدّلها من لوحة الأدمين.
// [code, name (العطر الأصلي), brand, category, size, price, cost, description_ar, description_fr, family]
const M = (code, name, brand, family, ar, fr) => [code, name, brand, 'men', '50ml', 1000, 350, ar, fr, family];
const F = (code, name, brand, family, ar, fr) => [code, name, brand, 'women', '50ml', 1000, 350, ar, fr, family];

export const SEED_PRODUCTS = [
  // ---------- رجالي ----------
  M('M01', 'Sauvage', 'Dior', 'fresh', 'منعش وحار، برغموت وفلفل وعنبر.', 'Frais et épicé : bergamote, poivre, ambroxan.'),
  M('M07', 'Givenchy Pour Homme', 'Givenchy', 'woody', 'خشبي حار أنيق، حمضيات وتوابل وخشب.', 'Boisé épicé : agrumes, épices, bois.'),
  M('M10', 'Dior Homme', 'Dior', 'woody', 'سوسن وكاكاو وخشب، فخامة هادئة.', 'Iris, cacao et bois, élégance poudrée.'),
  M('M12', 'The One', 'Dolce & Gabbana', 'spicy', 'تبغ وعنبر وتوابل، دافئ ومثير.', 'Tabac, ambre et épices, chaud et séduisant.'),
  M('M15', 'CK One', 'Calvin Klein', 'citrus', 'حمضيات منعشة وشاي أخضر، خفيف ونظيف.', 'Agrumes frais et thé vert, léger et propre.'),
  M('M16', 'Acqua di Giò', 'Giorgio Armani', 'fresh', 'بحري منعش، ليمون ونوتات مائية.', 'Aquatique : citron, notes marines, romarin.'),
  M('M18', 'Dylan Blue', 'Versace', 'fresh', 'حمضيات وتين وبخور، منعش وقوي.', 'Agrumes, figue et encens, frais et intense.'),
  M('M21', '1 Million', 'Paco Rabanne', 'spicy', 'قرفة وجلد وعنبر، حلو وجريء.', 'Cannelle, cuir et ambre, audacieux.'),
  M('M23', 'Bleu de Chanel', 'Chanel', 'woody', 'خشبي عطري أنيق، حمضيات وبخور وأرز.', 'Boisé aromatique : agrumes, encens, cèdre.'),
  M('M24', 'Invictus', 'Paco Rabanne', 'fresh', 'بحري منعش، جريب فروت وأخشاب.', 'Frais marin : pamplemousse, bois.'),
  M('M25', '212 Men', 'Carolina Herrera', 'fresh', 'منعش وحيوي، حمضيات وتوابل خفيفة.', 'Frais et vif : agrumes, épices légères.'),
  M('M26', 'Armani Code Profumo', 'Giorgio Armani', 'sweet', 'عنبر وتونكا وجلد، دافئ وجذاب.', 'Ambre, tonka et cuir, chaud et magnétique.'),
  M('M27', 'Black XS L’Excès', 'Paco Rabanne', 'sweet', 'حلو حار، فانيليا وتوابل.', 'Gourmand épicé : vanille, épices.'),
  M('M28', 'Déclaration', 'Cartier', 'spicy', 'هيل وتوابل وخشب، رجولي راقٍ.', 'Cardamome, épices et bois, raffiné.'),
  M('M29', 'Le Male', 'Jean Paul Gaultier', 'sweet', 'لافندر ونعناع وفانيليا.', 'Lavande, menthe, vanille.'),
  M('M33', 'Dolce & Gabbana Pour Homme', 'Dolce & Gabbana', 'fresh', 'حمضيات وأعشاب، كلاسيكي منعش.', 'Agrumes et herbes, classique et frais.'),
  M('M34', 'Armani Code', 'Giorgio Armani', 'sweet', 'تونكا وزهر الزيتون، أنيق للمساء.', 'Tonka et fleur d’olivier, élégant le soir.'),
  M('M35', 'Light Blue Pour Homme', 'Dolce & Gabbana', 'fresh', 'حمضيات وعرعر وفلفل، منعش صيفي.', 'Agrumes, genièvre et poivre, frais estival.'),
  M('M37', 'Sauvage', 'Dior', 'fresh', 'منعش وحار، برغموت وفلفل وعنبر.', 'Frais et épicé : bergamote, poivre, ambroxan.'),
  M('M38', 'Cool Water', 'Davidoff', 'fresh', 'نعناع ولافندر ونوتات بحرية.', 'Menthe, lavande, notes marines.'),
  M('M39', 'Only The Brave High', 'Diesel', 'fresh', 'جريب فروت وزنجبيل ونعناع، منعش وحيوي.', 'Pamplemousse, gingembre et menthe, frais et vif.'),
  M('M40', 'Pure XS', 'Paco Rabanne', 'sweet', 'زنجبيل وفانيليا وسكر، مثير.', 'Gingembre, vanille, sucre, sensuel.'),
  M('M43', 'Obsessed for Men', 'Calvin Klein', 'woody', 'خشبي عطري عصري.', 'Boisé aromatique moderne.'),
  M('M46', 'Y', 'Yves Saint Laurent', 'fresh', 'تفاح وزنجبيل ومريمية.', 'Pomme, gingembre, sauge.'),
  M('M48', 'Boss Bottled Marine', 'Hugo Boss', 'fresh', 'بحري منعش وخفيف.', 'Marin, frais et léger.'),
  M('M49', 'CR7', 'Cristiano Ronaldo', 'fresh', 'منعش وحيوي، فواكه وأخشاب.', 'Frais et dynamique : fruits, bois.'),
  M('M51', 'L’Homme Lacoste', 'Lacoste', 'fresh', 'حمضيات وزنجبيل، أنيق ومنعش.', 'Agrumes et gingembre, frais et chic.'),
  M('M52', 'Nuit d’Issey', 'Issey Miyake', 'woody', 'جلد وخشب وتوابل، غامض.', 'Cuir, bois et épices, mystérieux.'),
  M('M53', 'Allure Homme Sport', 'Chanel', 'fresh', 'برتقال ونوتات بحرية ومسك.', 'Orange, notes marines, musc.'),
  M('M54', 'L’Homme', 'Yves Saint Laurent', 'woody', 'زنجبيل وخشب، أنيق ونظيف.', 'Gingembre et bois, élégant.'),
  M('M56', 'Hugo Man', 'Hugo Boss', 'fresh', 'تفاح أخضر ونعناع، منعش.', 'Pomme verte et menthe, frais.'),
  M('M59', 'L’Homme Idéal Sport', 'Guerlain', 'citrus', 'حمضيات ولوز، منعش رياضي.', 'Agrumes et amande, frais sportif.'),
  M('M60', 'Polo Blue', 'Ralph Lauren', 'fresh', 'بطيخ ونوتات بحرية، منعش.', 'Melon et notes marines, frais.'),
  M('M63', 'Ultra Male', 'Jean Paul Gaultier', 'sweet', 'إجاص ولافندر وفانيليا.', 'Poire, lavande, vanille.'),
  M('M69', 'π (Pi)', 'Givenchy', 'sweet', 'فانيليا ولوز وأخشاب، دافئ.', 'Vanille, amande et bois, chaleureux.'),
  M('M71', 'Gucci Guilty', 'Gucci', 'woody', 'ليمون ولافندر وزهر البرتقال، أنيق وجذاب.', 'Citron, lavande et fleur d’oranger, élégant.'),
  M('M72', 'Acqua di Giò Parfum', 'Giorgio Armani', 'fresh', 'بحري مع بخور وباتشولي.', 'Marin, encens et patchouli.'),
  ['M42', 'Golden Tower', '', 'men', '50ml', 900, 400, 'عطر حصري من دار العطور أندلسي.', 'Création exclusive Andalousie.', 'oud'],

  // ---------- نسائي ----------
  F('F16', 'Cinéma', 'Yves Saint Laurent', 'sweet', 'لوز وفانيليا وزهور، أنثوي دافئ.', 'Amande, vanille et fleurs, chaleureux.'),
  F('F19', 'Coco Mademoiselle', 'Chanel', 'floral', 'برتقال وورد وباتشولي.', 'Orange, rose, patchouli.'),
  F('F33', 'Coach', 'Coach', 'fruity', 'إجاص وورد ومسك، ناعم.', 'Poire, rose et musc, doux.'),
  F('F34', 'Bamboo', 'Gucci', 'floral', 'زنبق وياسمين وخشب الصندل.', 'Lys, jasmin et santal.'),
  F('F35', 'Nectar Love', 'DKNY', 'fruity', 'تفاح وفواكه حلوة وزهور.', 'Pomme, fruits sucrés, fleurs.'),
  F('F37', 'Flora', 'Gucci', 'floral', 'زهري منعش، ورد وحمضيات.', 'Floral frais : rose, agrumes.'),
  F('F38', 'Love Relentlessly', 'Tory Burch', 'floral', 'زهري دافئ مع لمسة خشبية.', 'Floral chaud, touche boisée.'),
  F('F39', 'Bombshell', 'Victoria’s Secret', 'fruity', 'فواكه وزهور، مشرق وأنثوي.', 'Fruité floral, lumineux.'),
  F('F40', 'Viva La Juicy', 'Juicy Couture', 'sweet', 'توت وكراميل وفانيليا.', 'Baies, caramel, vanille.'),
  F('F41', '212 VIP Rosé', 'Carolina Herrera', 'fruity', 'شمبانيا وفواكه وورد.', 'Champagne, fruits, rose.'),
  F('F44', 'Kiss', '', 'sweet', 'حلو وناعم.', 'Doux et gourmand.'),
  F('F45', 'Obsessed for Women', 'Calvin Klein', 'floral', 'زهري عصري ناعم.', 'Floral moderne et doux.'),
  F('F46', 'Heat', 'Beyoncé', 'fruity', 'خوخ ومسك وفانيليا.', 'Pêche, musc, vanille.'),
  F('F47', 'Girl of Now', 'Elie Saab', 'sweet', 'لوز وإجاص وزهر البرتقال.', 'Amande, poire, fleur d’oranger.'),
  F('F49', 'Mon Paris', 'Yves Saint Laurent', 'fruity', 'فراولة وباتشولي وزهور.', 'Fraise, patchouli, fleurs.'),
  F('F50', 'Aventus for Her', 'Creed', 'fruity', 'تفاح أخضر وورد ومسك.', 'Pomme verte, rose, musc.'),
  F('F51', 'La Petite Robe Noire', 'Guerlain', 'sweet', 'كرز ولوز وشاي أسود.', 'Cerise, amande, thé noir.'),
  F('F52', 'Armani Code Femme', 'Giorgio Armani', 'floral', 'زهر البرتقال والياسمين والفانيليا.', 'Fleur d’oranger, jasmin, vanille.'),
  F('F54', 'La Vie Est Belle', 'Lancôme', 'sweet', 'سوسن وبرالين وفانيليا.', 'Iris, praliné, vanille.'),
  ['F42', 'Andalousie Femme', '', 'women', '50ml', 1000, 350, 'عطر نسائي حصري من دار العطور أندلسي.', 'Parfum féminin exclusif Andalousie.', 'floral'],

  // ---------- المنزل ----------
  ['H01', 'Powder Baby', '', 'home', 'Diffuseur', 400, 150, 'معطر جو بالأعواد، رائحة البودرة الناعمة.', 'Diffuseur à bâtonnets, senteur poudrée douce.', 'musk'],
  ['H02', 'Spray d’intérieur', '', 'home', 'Spray', 300, 100, 'معطر جو بخاخ للبيت والمفروشات.', 'Spray parfumé pour maison et tissus.', 'musk'],
];

// صور إضافية (المعرض): تظهر عند المرور على البطاقة وفي صفحة المنتج.
// تُضاف تلقائياً للمنتج إذا كان معرضه فارغاً.
// ---------- عطور جديدة (نوفمبر 2026) ----------
// تُضاف مرة واحدة لقاعدة البيانات الحالية (حتى لو لم تكن فارغة). السعر مثل باقي العطور: 1000 MRU.
// بدون صور حالياً — تظهر قنينة مرسومة حتى تُضاف الصورة من لوحة الأدمين أو في public/products/<code>.webp
const N = (code, name, brand, family, ar, fr) => [code, name, brand, 'men', '50ml', 1000, 350, ar, fr, family];
export const NEW_PRODUCTS_2026_11 = [
  N('M75', 'Ultra Male (Black)', 'Jean Paul Gaultier', 'sweet', 'النسخة السوداء من ألترا مال: إجاص وفانيليا بحضور أقوى.', 'Version noire d’Ultra Male : poire et vanille, plus intense.'),
  N('M76', 'Ultra Male', 'Jean Paul Gaultier', 'sweet', 'إجاص ونعناع وفانيليا، حلو وجذاب.', 'Poire, menthe et vanille, gourmand et magnétique.'),
  N('M77', 'Code Absolu', 'Giorgio Armani', 'sweet', 'تفاح وجوزة الطيب وتونكا، دافئ وأنيق.', 'Pomme, muscade et tonka, chaud et élégant.'),
  N('M78', 'Bad Boy', 'Carolina Herrera', 'spicy', 'فلفل ومريمية وكاكاو، جريء وعصري.', 'Poivre, sauge et cacao, audacieux et moderne.'),
  N('M79', 'Man Wood Neroli', 'Bvlgari', 'woody', 'نيرولي وخشب الأرز، منعش وخشبي.', 'Néroli et cèdre, frais et boisé.'),
  N('M101', 'Sauvage', 'Dior', 'fresh', 'منعش وحار، برغموت وفلفل وعنبر.', 'Frais et épicé : bergamote, poivre, ambroxan.'),
  N('M102', 'Stronger With You', 'Emporio Armani', 'sweet', 'هيل وفلفل وردي وفانيليا، دافئ وناعم.', 'Cardamome, baies roses et vanille, chaud et doux.'),
  N('M103', 'Aventus', 'Creed', 'fruity', 'أناناس وبرغموت وخشب مدخن، عطر القوة والنجاح.', 'Ananas, bergamote et bois fumé, le parfum du succès.'),
  N('M104', 'Y Eau de Parfum', 'Yves Saint Laurent', 'fresh', 'تفاح وزنجبيل ومريمية وخشب، منعش وقوي.', 'Pomme, gingembre, sauge et bois, frais et intense.'),
  N('M105', 'Blue Talisman', 'Ex Nihilo', 'fruity', 'إجاص وزنجبيل وزهر البرتقال، منعش ومشرق.', 'Poire, gingembre et fleur d’oranger, frais et lumineux.'),
  N('M106', 'Tygar', 'Bvlgari', 'citrus', 'جريب فروت وعنبر خشبي، حمضي قوي ونظيف.', 'Pamplemousse et ambre boisé, hespéridé et net.'),
  N('M107', 'Imagination', 'Louis Vuitton', 'citrus', 'حمضيات وزنجبيل وشاي أسود، منعش وراقٍ.', 'Agrumes, gingembre et thé noir, frais et raffiné.'),
];

// صور العطور الجديدة (في public/products/)
// سعر العطور الجديدة M101–M107: 1200 MRU (12,000 أوقية قديمة)
export const NEW_PRICE_CODES = ['M101', 'M102', 'M103', 'M104', 'M105', 'M106', 'M107'];
export const NEW_PRICE = 1200;

export const NEW_IMAGES_2026_11 = ['M75', 'M76', 'M77', 'M78', 'M79', 'M101', 'M102', 'M103', 'M104', 'M105', 'M106', 'M107'];

export const SEED_GALLERY = {
  M01: '/products/m01-notes.webp',
  M07: '/products/m07-notes.webp',
  M10: '/products/m10-notes.webp',
  M12: '/products/m12-notes.webp',
};
