import { productView } from "./product-views";

// One row per SKU. Optional fourth and fifth fields: a confirmed INR price and a replacement image URL.
type Entry = [sku: string, name: string, description: string, price?: number | null, image?: string];
type Group = {
  id: string;
  name: string;
  items: Entry[];
  children?: { id: string; name: string; skus: string[] }[];
};
type Collection = {
  id: string;
  name: string;
  description: string;
  groups: Group[];
};

// The supplied taxonomy names 16 parent groups. Four narrower, selectable groups
// under Instruments and Toys & Puzzles make 20 without duplicating listings.
const collections: Collection[] = [
  {
    id: "home-decor",
    name: "Home Decor",
    description: "Thoughtful accents and artful details to bring warmth to your home.",
    groups: [
      { id: "wall-table", name: "Wall & Table", items: [
        ["hd01", "Wall Hangings", "A festive touch for your entryway or a favourite wall."],
        ["hd02", "Table Stand Frames", "Keep a cherished photograph close on a desk or bedside table."],
        ["hd03", "Table Clocks", "A decorative timepiece for a mantel, bookshelf or work desk."],
        ["hd04", "Painting & Photos", "Choose a piece of art for your home or prayer space."],
        ["hd05", "Wooden Paintings", "The warmth of wood meets the detail of traditional art."],
      ] },
      { id: "decorative-accents", name: "Decorative Accents", items: [
        ["hd06", "Wind Chimes", "Let a gentle breeze bring a little music to your doorway."],
        ["hd07", "Showpiece Boxes", "A decorative home for small treasures and special keepsakes."],
        ["hd08", "Decorative Drawer", "Organise small essentials with a distinctive tabletop accent."],
        ["hd09", "Artificial Birds", "A playful glimpse of nature for a shelf or table arrangement."],
        ["hd10", "Cow Idol", "A graceful cow motif for a quiet corner of your home."],
      ] },
      { id: "showpieces-figurines", name: "Showpieces & Figurines", items: [
        ["hd11", "Artificial Showpieces", "Add character to a console table or display cabinet."],
        ["hd12", "Metal Showpieces", "Sculptural accents with the distinctive lustre of metal."],
        ["hd13", "Wooden Showpieces", "Warm wooden forms to display on a shelf or side table."],
        ["hd14", "Ceramic Showpieces", "A ceramic accent for a colourful, considered interior."],
        ["hd15", "Other Decor", "Discover more finishing touches for your living space."],
      ] },
    ],
  },
  {
    id: "fashion",
    name: "Fashion",
    description: "Traditional Indian silhouettes for everyday wear and celebration.",
    groups: [
      { id: "men", name: "Men", items: [
        ["fa01", "Long Kurta", "A classic long silhouette for temple visits and occasions."],
        ["fa02", "Short Kurta", "A shorter take on the kurta to pair with trousers."],
        ["fa03", "Bagalbandi", "A traditional overlapping kurta style with a side fastening."],
        ["fa04", "Shirt", "An easy everyday shirt to wear with linen pants or denim."],
        ["fa05", "Jacket", "A finishing layer over a kurta for special occasions."],
        ["fa06", "Dhoti & Chadara", "A traditional draped ensemble for worship and celebrations."],
        ["fa07", "Linen Pants", "Men’s linen trousers to pair with a shirt or kurta."],
      ] },
      { id: "women", name: "Women", items: [
        ["fa08", "ISKCON Gopi Dress", "A flowing Gopi ensemble for temple visits and kirtan."],
        ["fa09", "ISKCON Anarkali Dress", "A graceful flared silhouette for devotional gatherings."],
        ["fa10", "Long Kurti", "An elegant long line to style with pants or a skirt."],
        ["fa11", "Short Kurti", "A versatile shorter cut for everyday dressing."],
        ["fa12", "Kurti Set", "A coordinated kurti ensemble for effortless dressing."],
        ["fa13", "Linen Pants", "Women’s linen trousers for an easy, relaxed look."],
        ["fa14", "Co-Ord Set", "Coordinated separates to wear together or mix and match."],
        ["fa15", "Lounge Set", "A relaxed matching set for quiet days at home."],
        ["fa16", "Blouse", "Complete your favourite saree with a complementary blouse."],
        ["fa17", "Under Skirts", "An essential foundation for traditional draping."],
        ["fa18", "Sarees", "A timeless Indian drape for worship and celebrations."],
        ["fa19", "A-Line One-Piece", "An easy one-piece dress with a gently flared shape."],
      ] },
      { id: "kids", name: "Kids", items: [
        ["fa20", "Gopi Dress", "A traditional Gopi outfit for little ones on festive days."],
        ["fa21", "Anarkali Dress", "A flared Anarkali for children’s special occasions."],
        ["fa22", "Frock", "A playful dress for family visits and celebrations."],
        ["fa23", "Kurta", "A classic children’s kurta for temple and family events."],
        ["fa24", "Pajama", "An easy pairing for a child’s traditional kurta."],
      ] },
    ],
  },
  {
    id: "fashion-accessories",
    name: "Fashion Accessories",
    description: "Wraps, bags and jewellery to complete a personal style.",
    groups: [
      { id: "bags-wraps", name: "Bags & Wraps", items: [
        ["ac01", "Tote Bags", "Carry everyday essentials for a market or temple visit."],
        ["ac02", "Stoles", "Drape a finishing layer over a kurta or dress."],
        ["ac03", "Scarfs", "Bring an accent of colour to an everyday outfit."],
        ["ac04", "Towels", "A practical addition to your home or travel bag."],
        ["ac05", "Harinam Chadar", "A devotional wrap to carry to kirtan and prayer."],
        ["ac06", "Shawl Dupatta", "A graceful drape to layer over traditional clothing."],
      ] },
      { id: "jewellery-adornments", name: "Jewellery & Adornments", items: [
        ["ac07", "Earrings", "A pair of adornments to frame the face."],
        ["ac08", "Pendants", "A personal accent for a favourite chain or cord."],
        ["ac09", "Conch Bangles", "Traditional conch bangles to wear alone or in a stack."],
        ["ac10", "Oxidized Bangles", "A distinctive darkened finish for a layered wrist."],
      ] },
    ],
  },
  {
    id: "puja-worship",
    name: "Puja & Worship",
    description: "Sacred idols, fragrances and essentials for your daily rituals.",
    groups: [
      { id: "god-idols", name: "God Idols", items: [
        ["pw01", "Radha Krishna", "Radha and Krishna together, a reminder of divine love."],
        ["pw02", "Single Krishna", "A single form of Shri Krishna for your home mandir."],
        ["pw03", "Narsingha Bhagawan", "The lion-faced form of Lord Vishnu for devotional worship."],
        ["pw04", "Laxmi Narsingha Bhagawan", "A devotional representation of Narsingha with Laxmi."],
        ["pw05", "Ganesha", "An image of Shri Ganesha to honour new beginnings."],
        ["pw06", "Laxmi", "A sacred form of Goddess Laxmi for your puja space."],
        ["pw07", "Saraswati", "Honour the goddess of music, knowledge and the arts."],
        ["pw08", "Shiva", "A devotional form of Mahadev for a place of stillness."],
        ["pw09", "Narayan Bhagawan", "A representation of Shri Narayan for home worship."],
        ["pw10", "Narayan Laxmi", "Narayan and Laxmi together for a cherished altar."],
        ["pw11", "Brahma", "An image of Lord Brahma, the creator in the Trimurti."],
        ["pw12", "Shiva Family", "The divine family of Lord Shiva for your home mandir."],
        ["pw13", "Cow Krishna", "A pastoral form of Krishna with his beloved cow."],
        ["pw14", "Durga", "A sacred representation of Maa Durga and her strength."],
        ["pw15", "Hanuman", "A reminder of Hanuman’s steadfast devotion to Shri Ram."],
        ["pw16", "Dattatreya", "A devotional image of the revered guru Dattatreya."],
        ["pw17", "Varah Deva", "The Varah incarnation of Lord Vishnu for your shrine."],
        ["pw18", "Varah Devi", "A sacred goddess form for your devotional collection."],
        ["pw19", "Ram Darbar", "A tableau celebrating Shri Ram and his divine family."],
        ["pw20", "Garudaji", "Honour Garuda, the devoted carrier of Lord Vishnu."],
        ["pw21", "Vrindadevi", "A devotional image connected to the groves of Vrindavan."],
        ["pw22", "Anna Purna", "An image of the goddess of food and nourishment."],
        ["pw23", "Kubera", "A devotional form of Kubera for your home altar."],
        ["pw24", "Jagannath Balabhadra Subhadra", "The three beloved deities of Puri, represented together."],
      ] },
      { id: "puja-accessories", name: "Puja Accessories", items: [
        ["pw25", "Conch", "A traditional shankha for rituals and the home altar."],
        ["pw26", "Conch Stand", "A dedicated resting place for your sacred conch."],
        ["pw27", "Incense Stick Stand", "Keep incense in place during your daily prayers."],
        ["pw28", "Hand Bell-Ghanti", "A handheld ghanti to accompany puja and aarti."],
        ["pw29", "Puja Thali", "Arrange flowers, lamps and offerings on a single tray."],
        ["pw30", "Dhoop Burner", "A vessel for burning fragrant dhoop at prayer time."],
        ["pw31", "Oil Lamp", "A traditional diya to light during your daily ritual."],
        ["pw32", "Dhoop Kone Stand", "A holder for a cone of dhoop during worship."],
        ["pw33", "Temples", "A dedicated mandir for your deities and daily offerings."],
        ["pw34", "Jhula", "A devotional swing for the deities on your altar."],
      ] },
      { id: "incense-fragrance", name: "Incense & Fragrance", items: [
        ["pw35", "Dhoopa Kone", "Cone-shaped incense for a fragrant prayer space."],
        ["pw36", "Dhoopa Stick", "Dhoop in stick form for your morning or evening ritual."],
        ["pw37", "Incense Stick", "Light a stick of incense for moments of reflection."],
        ["pw38", "Aroma Oils", "A selection of aromatic oils for your living space."],
        ["pw39", "Itra", "Traditional itra for a personal touch of fragrance."],
        ["pw40", "Perfumes", "Explore scents for everyday wear or a special gift."],
      ] },
    ],
  },
  {
    id: "musical-instruments",
    name: "Musical Instruments",
    description: "Rhythm and resonance for kirtan, meditation and music.",
    groups: [
      { id: "instruments", name: "Instruments", children: [
        { id: "drums", name: "Drums", skus: ["mi01", "mi03", "mi05", "mi06", "mi07"] },
        { id: "cymbals-bowls", name: "Cymbals & Bowls", skus: ["mi02", "mi04", "mi08"] },
      ], items: [
        ["mi01", "Mridangams", "A double-headed drum for the heartbeat of kirtan."],
        ["mi02", "Kartal", "Hand cymbals to keep time with bhajans and chanting."],
        ["mi03", "Happy Drums", "Explore simple melodies with a resonant tongue drum."],
        ["mi04", "Singing Bowls", "Let a sustained tone mark the beginning of meditation."],
        ["mi05", "Hand Pan", "Discover melodic percussion played by hand."],
        ["mi06", "Pantham", "A hand-played instrument for flowing rhythmic phrases."],
        ["mi07", "Darbooka", "A goblet drum for expressive finger and palm rhythms."],
        ["mi08", "Whompers", "A bold cymbal sound for the energy of group kirtan."],
      ] },
    ],
  },
  {
    id: "kid-toy",
    name: "Kid Toy",
    description: "Playful puzzles and soft companions for little devotees.",
    groups: [
      { id: "toys-puzzles", name: "Toys & Puzzles", children: [
        { id: "games-puzzles", name: "Games & Puzzles", skus: ["kt01", "kt02"] },
        { id: "soft-toys", name: "Soft Toys", skus: ["kt03", "kt04"] },
      ], items: [
        ["kt01", "Chase Game", "A game to bring family and friends together at playtime."],
        ["kt02", "Wooden Puzzles", "A hands-on puzzle for curious little minds."],
        ["kt03", "Soft Krishna Dolls", "A soft companion inspired by the stories of little Krishna."],
        ["kt04", "Soft Dolls", "A cuddly friend for quiet time and make-believe play."],
      ] },
    ],
  },
  {
    id: "yantras-crystals",
    name: "Yantras & Crystals",
    description: "Sacred geometry, colourful beads and the natural forms of stone.",
    groups: [
      { id: "yantras", name: "Yantras", items: [
        ["yc01", "Shri Yantra", "The interlocking triangles of a traditional Shri Yantra."],
        ["yc02", "Shani Yantra", "A sacred diagram associated with Shani Dev."],
        ["yc03", "Nava Grah Yantra", "A devotional diagram honouring the nine grahas."],
        ["yc04", "Sarpa Dosh Yantra", "A traditional yantra for a dedicated prayer space."],
        ["yc05", "Laxmi Yantra", "Sacred geometry associated with Goddess Laxmi."],
      ] },
      { id: "bracelets-neck-beads", name: "Bracelets & Neck Beads", items: [
        ["yc06", "7 Chakra Bracelet", "A bracelet bringing the seven chakra colours together."],
        ["yc07", "Amazonite", "Soft aqua tones in a strand of amazonite beads."],
        ["yc08", "Amethyst", "The violet tones of amethyst in a wearable strand."],
        ["yc09", "Black Obsidian", "Deep, glassy black beads for a minimal accent."],
        ["yc10", "Black Onyx", "Classic black onyx beads for a simple everyday look."],
        ["yc11", "Black Sulemani", "Beads with the distinctive bands of Sulemani agate."],
        ["yc12", "Black Tourmaline", "A dark tourmaline strand to wear alone or layered."],
        ["yc13", "Bloodstone", "Deep green beads with characteristic flecks of colour."],
        ["yc14", "Blue Tiger Eye", "Dark blue beads with a shifting, silky sheen."],
        ["yc15", "Carnelian", "A warm strand with the fiery tones of carnelian."],
        ["yc16", "Cat Eye", "A luminous line of light across each bead."],
        ["yc17", "Citrine", "Honey and lemon tones in a strand of citrine beads."],
        ["yc18", "Clear Quartz", "Light-catching quartz beads with a clear finish."],
        ["yc19", "Fluorite", "Delicate bands of colour in a strand of fluorite."],
        ["yc20", "Green Aventurine", "An earthy green accent in wearable bead form."],
        ["yc21", "Green Jade", "Soft green jade beads for a quiet touch of colour."],
        ["yc22", "Hematite", "A strand with the metallic grey lustre of hematite."],
        ["yc23", "Howlite", "Pale beads with a fine tracery of darker veins."],
        ["yc24", "Lapis Lazuli", "Rich blue lapis beads for a striking accent."],
        ["yc25", "Moonstone", "Subtly luminous beads with a pearly sheen."],
        ["yc26", "Multi Fluorite", "A mix of fluorite colours in a single strand."],
        ["yc27", "Pearl", "A classic strand with a soft, luminous surface."],
        ["yc28", "Pyrite", "Metallic golden pyrite in rounded bead form."],
        ["yc29", "Red Jasper", "An earthy brick-red strand of jasper beads."],
        ["yc30", "Rose Quartz", "A soft pink strand of rounded rose quartz beads."],
        ["yc31", "Selenite", "A strand of pale, light-reflecting selenite beads."],
        ["yc32", "Sodalite", "Midnight blue beads with subtle pale markings."],
        ["yc33", "Sunstone", "Warm peach tones with a glimmer in the light."],
        ["yc34", "Tiger Eye", "Golden brown beads with a moving band of light."],
        ["yc35", "Turquoise", "Bright blue-green beads for a vivid accent."],
      ] },
      { id: "raw-rough-stone", name: "Raw Rough Stone", items: [
        ["yc36", "Pyrite", "A rough specimen with pyrite’s metallic golden facets."],
        ["yc37", "Rose Quartz", "The delicate pink of rose quartz in its rough form."],
      ] },
    ],
  },
];

export const categories = collections.map(({ id, name, description }) => ({
  id, name, description, image: `/collections/${id}.webp`,
}));
export type Category = typeof categories[number];

// The dropdown also supports four quick filters. Only the 16 real
// subcategories own products and get headings in the catalogue.
export const subcategoryFilters = collections.flatMap(category => category.groups.flatMap(group => [
  { id: group.id, name: group.name, categoryId: category.id, parentId: null as string | null },
  ...(group.children ?? []).map(child => ({
    id: child.id, name: child.name, categoryId: category.id, parentId: group.id,
  })),
]));
export const subcategories = subcategoryFilters.filter(s => s.parentId === null);

export const products = collections.flatMap(category => category.groups.flatMap(group =>
  group.items.map(([id, name, description, price = null, image]) => ({
    id, name, description, price, image: image ?? `/products/${id}.webp`,
    isIllustration: !image,
    categoryId: category.id, categoryName: category.name,
    subcategoryId: group.id, subcategoryName: group.name,
    childId: group.children?.find(child => child.skus.includes(id))?.id ?? null,
    whatsAppLabel: `${name} (${category.name} / ${group.name})`,
  })),
));
export type Product = typeof products[number];
export const byId = new Map(products.map(p => [p.id, p]));
export const categoryPath = (categoryId: string, subcategoryId?: string) =>
  categoryId ? `/category/${categoryId}${subcategoryId ? `?subcategory=${subcategoryId}` : ""}` : "/shop";

const words = (value: string) => value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const index = new Map(products.map(p => [p.id, words([
  p.name, p.categoryName, p.subcategoryName,
  subcategoryFilters.find(s => s.id === p.childId)?.name,
  productView(p.id)?.title,
].join(" "))]));
export function matchesSearch(p: Product, query: string) {
  if (!query.trim()) return true;
  const terms = words(query);
  if (!terms) return false;
  const text = ` ${index.get(p.id)!}`;
  // Match prefixes at word boundaries, e.g. Men does not match Women.
  return terms.split(" ").every(term => text.includes(` ${term}`));
}
export function inSubcategory(p: Product, id: string) {
  return !id || p.subcategoryId === id || p.childId === id;
}
