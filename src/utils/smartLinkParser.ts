import {
  CLOTHING_CATEGORIES,
  ProductCategory,
  getCategorySizeMode,
} from '../types';
import {
  CATEGORY_FALLBACK_IMAGES,
  ensureFourProductImages,
} from './storage';

export interface ParsedShareResult {
  title: string;
  category: Exclude<ProductCategory, 'All'>;
  supplier_base_price: number | null;
  product_link: string;
  source_platform: string;
  suggested_image_url: string;
  images: string[];
  sizes: string[];
  colors: string[];
  prose: string;
  aiGeneratedCount?: number;
  syncedFromServer?: boolean;
  needsPaidKeyForAiImages?: boolean;
  usedAiFallback?: boolean;
  scrapedImagesCount?: number;
}

export interface ShoppingAppPreset {
  id: string;
  name: string;
  domain: string;
  categoryHint: Exclude<ProductCategory, 'All'>;
  shareText: string;
}

export const SHOPPING_APP_PRESETS: ShoppingAppPreset[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    domain: 'amazon.in',
    categoryHint: 'Electronics',
    shareText:
      'Portable Wireless Bluetooth Speaker 20W Deep Bass IPX5 Waterproof ₹1,299 https://www.amazon.in/dp/B09SAMPLE01',
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    domain: 'flipkart.com',
    categoryHint: 'Footwear',
    shareText:
      'Men Lightweight Mesh Running Shoes Sneakers Navy & White ₹999 https://www.flipkart.com/running-shoes/p/itm123',
  },
  {
    id: 'meesho',
    name: 'Meesho',
    domain: 'meesho.com',
    categoryHint: 'Kurti',
    shareText:
      'Women Embroidered Cotton Straight Kurti with Dupatta Set ₹549 https://www.meesho.com/embroidered-cotton-kurti/p/4x89ab',
  },
  {
    id: 'myntra',
    name: 'Myntra',
    domain: 'myntra.com',
    categoryHint: 'Jeans',
    shareText:
      'Slim Fit Dark Indigo Stretchable Denim Jeans ₹899 https://www.myntra.com/jeans/roadster/123456/buy',
  },
  {
    id: 'ajio',
    name: 'Ajio',
    domain: 'ajio.com',
    categoryHint: 'Shirt',
    shareText:
      'Men Linen Blend Casual Mandarin Collar Shirt Olive ₹749 https://www.ajio.com/linen-casual-shirt/p/469123',
  },
  {
    id: 'nykaa',
    name: 'Nykaa',
    domain: 'nykaa.com',
    categoryHint: 'Beauty',
    shareText:
      'Vitamin C Brightening Facial Serum 30ml Hyaluronic Acid ₹449 https://www.nykaa.com/vitamin-c-serum/p/781234',
  },
  {
    id: 'firstcry',
    name: 'FirstCry',
    domain: 'firstcry.com',
    categoryHint: 'Kids',
    shareText:
      'Kids Hooded Quilted Winter Puffer Jacket Ochre Navy ₹699 https://www.firstcry.com/kids-winter-jacket/p/998811',
  },
  {
    id: 'nike',
    name: 'Nike',
    domain: 'nike.com',
    categoryHint: 'Footwear',
    shareText:
      'Revolution Road Running Shoes Black & White ₹2,499 https://www.nike.com/in/t/revolution-running-shoes',
  },
  {
    id: 'adidas',
    name: 'Adidas',
    domain: 'adidas.co.in',
    categoryHint: 'Footwear',
    shareText:
      'Lite Racer Cloadfoam Training Sneakers Grey ₹2,199 https://www.adidas.co.in/lite-racer-shoes',
  },
  {
    id: 'boat',
    name: 'boAt',
    domain: 'boat-lifestyle.com',
    categoryHint: 'Electronics',
    shareText:
      'Airdopes 141 ANC Wireless Earbuds 42H Playback ₹1,199 https://www.boat-lifestyle.com/products/airdopes-141',
  },
  {
    id: 'tatacliq',
    name: 'Tata CLiQ',
    domain: 'tatacliq.com',
    categoryHint: 'Home & Kitchen',
    shareText:
      'Borosilicate Glass Airtight Storage Container Set of 4 ₹649 https://www.tatacliq.com/glass-storage-set/p-mp001',
  },
  {
    id: 'snapdeal',
    name: 'Snapdeal',
    domain: 'snapdeal.com',
    categoryHint: 'Home & Kitchen',
    shareText:
      'Stainless Steel Vacuum Insulated Flask Bottle 1000ml ₹399 https://www.snapdeal.com/product/steel-flask/12345',
  },
  {
    id: 'jiomart',
    name: 'JioMart',
    domain: 'jiomart.com',
    categoryHint: 'Daily Essentials',
    shareText:
      'Organic Cold Pressed Coconut Oil 1 Litre Jar ₹329 https://www.jiomart.com/p/groceries/coconut-oil/10021',
  },
  {
    id: 'croma',
    name: 'Croma',
    domain: 'croma.com',
    categoryHint: 'Electronics',
    shareText:
      '65W Dual Port GaN Type-C Fast Wall Charger Adapter ₹899 https://www.croma.com/gan-65w-charger/p/275019',
  },
  {
    id: 'reliancedigital',
    name: 'Reliance Digital',
    domain: 'reliancedigital.in',
    categoryHint: 'Electronics',
    shareText:
      'Wireless Ergonomic Silent Optical Mouse Black ₹499 https://www.reliancedigital.in/wireless-mouse/p/492341',
  },
  {
    id: 'puma',
    name: 'Puma',
    domain: 'in.puma.com',
    categoryHint: 'Footwear',
    shareText:
      'Smashic Unisex Court Sneakers White & Navy ₹1,899 https://in.puma.com/in/en/pd/smashic-sneakers',
  },
  {
    id: 'zara',
    name: 'Zara',
    domain: 'zara.com',
    categoryHint: 'Women',
    shareText:
      'Relaxed Poplin Midi Shirt Dress Sand Beige ₹1,990 https://www.zara.com/in/en/poplin-midi-dress-p0123.html',
  },
  {
    id: 'hm',
    name: 'H&M',
    domain: 'hm.com',
    categoryHint: 'Winter',
    shareText:
      'Heavyweight Relaxed Fit Fleece Hoodie Charcoal ₹1,299 https://www2.hm.com/en_in/productpage.123456.html',
  },
  {
    id: 'bewakoof',
    name: 'Bewakoof',
    domain: 'bewakoof.com',
    categoryHint: 'Shirt',
    shareText:
      'Oversized Graphic Cotton Crewneck T-Shirt Sage Green ₹499 https://www.bewakoof.com/p/oversized-tshirt-sage',
  },
  {
    id: 'snitch',
    name: 'Snitch',
    domain: 'snitch.co.in',
    categoryHint: 'Men',
    shareText:
      'Textured Waffle Knit Polo Shirt Cream ₹899 https://www.snitch.co.in/products/waffle-knit-polo',
  },
  {
    id: 'fabindia',
    name: 'FabIndia',
    domain: 'fabindia.com',
    categoryHint: 'Kurti',
    shareText:
      'Handblock Printed Cotton A-Line Tunic Kurti Indigo ₹1,150 https://www.fabindia.com/handblock-cotton-kurti',
  },
  {
    id: 'biba',
    name: 'Biba',
    domain: 'biba.in',
    categoryHint: 'Kurti',
    shareText:
      'Festive Embroidered Anarkali Kurta Set Mustard ₹1,799 https://www.biba.in/embroidered-anarkali-kurta',
  },
  {
    id: 'wforwoman',
    name: 'W for Woman',
    domain: 'wforwoman.com',
    categoryHint: 'Women',
    shareText:
      'Rayon Printed Straight Kurta & Palazzo Set Teal ₹1,299 https://wforwoman.com/printed-straight-kurta',
  },
  {
    id: 'zivame',
    name: 'Zivame',
    domain: 'zivame.com',
    categoryHint: 'Night Wear',
    shareText:
      'Pure Cotton Floral Print Pyjama Night Suit Set Peach ₹799 https://www.zivame.com/cotton-night-suit',
  },
  {
    id: 'clovia',
    name: 'Clovia',
    domain: 'clovia.com',
    categoryHint: 'Night Wear',
    shareText:
      'Satin Button-Down Sleepwear Shirt & Shorts Set Lavender ₹699 https://www.clovia.com/satin-sleepwear-set',
  },
  {
    id: 'pepperfry',
    name: 'Pepperfry',
    domain: 'pepperfry.com',
    categoryHint: 'Home & Kitchen',
    shareText:
      'Ceramic Matte Table Lamp with Linen Drum Shade ₹1,199 https://www.pepperfry.com/ceramic-table-lamp.html',
  },
  {
    id: 'urbanladder',
    name: 'Urban Ladder',
    domain: 'urbanladder.com',
    categoryHint: 'Home & Kitchen',
    shareText:
      'Solid Sheesham Wood Bedside Organiser Tray ₹799 https://www.urbanladder.com/products/wooden-tray',
  },
  {
    id: 'noise',
    name: 'Noise',
    domain: 'gonoise.com',
    categoryHint: 'Electronics',
    shareText:
      'ColorFit Pulse Smartwatch 1.85 Display Jet Black ₹1,399 https://www.gonoise.com/products/colorfit-pulse',
  },
  {
    id: 'decathlon',
    name: 'Decathlon',
    domain: 'decathlon.in',
    categoryHint: 'Footwear',
    shareText:
      'Kalenji Cushion Jogging & Walking Shoes Navy ₹1,499 https://www.decathlon.in/p/kalenji-jogging-shoes',
  },
  {
    id: 'lenskart',
    name: 'Lenskart',
    domain: 'lenskart.com',
    categoryHint: 'Fashion',
    shareText:
      'Polarized UV400 Matte Tortoise Wayfarer Sunglasses ₹899 https://www.lenskart.com/wayfarer-sunglasses.html',
  },
  {
    id: 'mamaearth',
    name: 'Mamaearth',
    domain: 'mamaearth.in',
    categoryHint: 'Beauty',
    shareText:
      'Ubtan Natural Face Wash with Turmeric & Saffron 150ml ₹249 https://mamaearth.in/product/ubtan-face-wash',
  },
  {
    id: 'purplle',
    name: 'Purplle',
    domain: 'purplle.com',
    categoryHint: 'Beauty',
    shareText:
      'Matte Velvet Longwear Liquid Lipstick Rose Nude ₹349 https://www.purplle.com/product/matte-lipstick',
  },
  {
    id: 'sugar',
    name: 'SUGAR',
    domain: 'sugarcosmetics.com',
    categoryHint: 'Beauty',
    shareText:
      'Smudge Me Not Waterproof Eyeliner Intense Black ₹399 https://www.sugarcosmetics.com/products/waterproof-eyeliner',
  },
  {
    id: 'souledstore',
    name: 'The Souled Store',
    domain: 'thesouledstore.com',
    categoryHint: 'Shirt',
    shareText:
      'Cotton Supima Solids Regular Fit T-Shirt Cobalt Blue ₹599 https://www.thesouledstore.com/product/supima-tshirt',
  },
  {
    id: 'limeroad',
    name: 'LimeRoad',
    domain: 'limeroad.com',
    categoryHint: 'Women',
    shareText:
      'Georgette Pleated Flared Maxi Dress Emerald ₹949 https://www.limeroad.com/georgette-maxi-dress',
  },
  {
    id: 'pantaloons',
    name: 'Pantaloons',
    domain: 'pantaloons.com',
    categoryHint: 'Men',
    shareText:
      'Cotton Twill Tapered Chino Trousers Khaki ₹999 https://www.pantaloons.com/p/cotton-twill-chinos',
  },
  {
    id: 'maxfashion',
    name: 'Max Fashion',
    domain: 'maxfashion.in',
    categoryHint: 'Kids',
    shareText:
      'Boys Printed Pure Cotton Sweatshirt & Jogger Set ₹649 https://www.maxfashion.in/boys-sweatshirt-set',
  },
  {
    id: 'westside',
    name: 'Westside',
    domain: 'westside.com',
    categoryHint: 'Women',
    shareText:
      'LOV Ribbed Knit Cardigan Sweater Ivory ₹1,299 https://www.westside.com/products/ribbed-knit-cardigan',
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle',
    domain: 'lifestylestores.com',
    categoryHint: 'Footwear',
    shareText:
      'Ginger Cushioned Block Heel Casual Sandals Tan ₹1,099 https://www.lifestylestores.com/sandals-tan',
  },
  {
    id: 'shopclues',
    name: 'ShopClues',
    domain: 'shopclues.com',
    categoryHint: 'Daily Essentials',
    shareText:
      'Microfiber Super Absorbent Bath Towel Pack of 2 ₹349 https://www.shopclues.com/microfiber-bath-towel.html',
  },
  {
    id: 'chumbak',
    name: 'Chumbak',
    domain: 'chumbak.com',
    categoryHint: 'Home & Kitchen',
    shareText:
      'Hand-Painted Floral Ceramic Coffee Mug 350ml ₹395 https://www.chumbak.com/products/floral-ceramic-mug',
  },
  {
    id: 'craftsvilla',
    name: 'Craftsvilla',
    domain: 'craftsvilla.com',
    categoryHint: 'Artificial',
    shareText:
      'Oxidised Silver Plated Kundan Jhumka Earrings Pair ₹299 https://www.craftsvilla.com/oxidised-jhumka-earrings',
  },
  {
    id: 'urbanic',
    name: 'Urbanic',
    domain: 'urbanic.com',
    categoryHint: 'Fashion',
    shareText:
      'Cropped Ribbed Tank Top & High-Waist Trousers Charcoal ₹1,190 https://in.urbanic.com/details/ribbed-co-ord',
  },
  {
    id: 'vijaysales',
    name: 'Vijay Sales',
    domain: 'vijaysales.com',
    categoryHint: 'Electronics',
    shareText:
      'Electric Stainless Steel Kettle 1.5L Auto Shut-Off ₹799 https://www.vijaysales.com/electric-kettle-1500w',
  },
  {
    id: 'indiamart',
    name: 'IndiaMART',
    domain: 'indiamart.com',
    categoryHint: 'Artificial',
    shareText:
      '24K Gold-Plated Bridal Choker Necklace & Studs Set ₹520 https://www.indiamart.com/proddetail/bridal-choker.html',
  },
  {
    id: 'udaan',
    name: 'Udaan',
    domain: 'udaan.com',
    categoryHint: 'Daily Essentials',
    shareText:
      'Heavy Duty Stainless Steel Kitchen Knife & Peeler Set ₹280 https://udaan.com/kitchen-knife-set',
  },
  {
    id: 'bigbasket',
    name: 'BigBasket',
    domain: 'bigbasket.com',
    categoryHint: 'Daily Essentials',
    shareText:
      'Pure Himalayan Multiflora Raw Honey 500g Glass Jar ₹340 https://www.bigbasket.com/pd/raw-honey-500g',
  },
  {
    id: 'blinkit',
    name: 'Blinkit',
    domain: 'blinkit.com',
    categoryHint: 'Electronics',
    shareText:
      'Braided Nylon USB-C to USB-C 100W Fast Charging Cable 1.5m ₹299 https://blinkit.com/prn/usb-c-braided-cable',
  },
  {
    id: 'zepto',
    name: 'Zepto',
    domain: 'zeptonow.com',
    categoryHint: 'Home & Kitchen',
    shareText:
      'Non-Stick Granite Tadka & Fry Pan 24cm Induction Base ₹599 https://www.zeptonow.com/pn/granite-fry-pan',
  },
  {
    id: 'instamart',
    name: 'Swiggy Instamart',
    domain: 'swiggy.com',
    categoryHint: 'Beauty',
    shareText:
      'Aloe Vera & Green Tea Hydrating Gel Moisturizer 100g ₹275 https://www.swiggy.com/instamart/aloe-moisturizer',
  },
];

function detectCategory(text: string, matchedPreset?: ShoppingAppPreset): Exclude<ProductCategory, 'All'> {
  const lower = text.toLowerCase();
  if (/(shoe|shoes|sneaker|sneakers|sandal|sandals|slipper|boot|loafer|heel|footwear|chappal)/i.test(lower))
    return 'Footwear';
  if (/(kurti|anarkali|salwar|dupatta|ethnic)/i.test(lower)) return 'Kurti';
  if (/(jean|denim|trouser|chino)/i.test(lower)) return 'Jeans';
  if (/(shirt|t-shirt|tshirt|tee|polo)/i.test(lower)) return 'Shirt';
  if (/(night|pyjama|pajama|sleepwear|nighty)/i.test(lower)) return 'Night Wear';
  if (/(winter|puffer|jacket|hoodie|sweater|cardigan|fleece)/i.test(lower)) return 'Winter';
  if (/(kid|kids|boy|girl|child|baby|toddler)/i.test(lower)) return 'Kids';
  if (/(speaker|bluetooth|earbud|headphone|charger|cable|mouse|smartwatch|kettle|usb|gan)/i.test(lower))
    return 'Electronics';
  if (/(lamp|flask|bottle|mug|container|pan|cooker|tray|kitchen|towel|bedsheet|decor)/i.test(lower))
    return 'Home & Kitchen';
  if (/(serum|lipstick|eyeliner|face wash|moisturizer|cream|skincare|beauty)/i.test(lower))
    return 'Beauty';
  if (/(jhumka|necklace|choker|earring|bangle|bracelet|oxidised|jewellery)/i.test(lower))
    return 'Artificial';
  if (/(men|mens)/i.test(lower)) return 'Men';
  if (/(women|womens|dress|saree)/i.test(lower)) return 'Women';
  if (/(sunglasses|bag|wallet|fashion)/i.test(lower)) return 'Fashion';
  if (matchedPreset) return matchedPreset.categoryHint;
  return 'Daily Essentials';
}

const KNOWN_COLORS = [
  'Black',
  'Matte Black',
  'White',
  'Cloud White',
  'Arctic White',
  'Navy',
  'Slate Blue',
  'Cobalt Blue',
  'Indigo',
  'Deep Indigo',
  'Sage Green',
  'Olive',
  'Emerald',
  'Charcoal',
  'Grey',
  'Cream',
  'Ivory',
  'Beige',
  'Khaki',
  'Ochre',
  'Mustard',
  'Peach',
  'Lavender',
  'Rose Nude',
  'Tan',
  'Teal',
  'Red',
  'Maroon',
];

export function parseSmartShareInput(rawInput: string): ParsedShareResult {
  const trimmed = rawInput.trim();
  const urlMatch = trimmed.match(/https?:\/\/[^\s]+/i);
  const productLink = urlMatch ? urlMatch[0].replace(/[),.;]+$/, '') : '';

  const matchedPreset = SHOPPING_APP_PRESETS.find((p) => {
    if (productLink.toLowerCase().includes(p.domain)) return true;
    return trimmed.toLowerCase().includes(p.name.toLowerCase());
  });

  const sourcePlatform = matchedPreset
    ? matchedPreset.name
    : productLink
      ? (() => {
          try {
            return new URL(productLink).hostname.replace(/^www\./, '');
          } catch {
            return 'External Store';
          }
        })()
      : 'Quick Paste';

  // Price extraction (₹ or Rs. or INR)
  const priceMatch = trimmed.match(/(?:₹|Rs\.?|INR)\s*([0-9,]+(?:\.[0-9]+)?)/i);
  const parsedPrice = priceMatch
    ? Math.round(Number(priceMatch[1].replace(/,/g, '')))
    : null;

  // Clean title from non-URL, non-price parts
  let title = trimmed
    .replace(/https?:\/\/[^\s]+/gi, '')
    .replace(/(?:₹|Rs\.?|INR)\s*[0-9,]+(?:\.[0-9]+)?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!title && productLink) {
    try {
      const pathname = new URL(productLink).pathname
        .split('/')
        .filter((seg) => seg && seg.length > 2 && !/^(dp|p|pd|prn|pn|buy|product|in|en)$/i.test(seg))[0];
      title = pathname
        ? pathname
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
            .slice(0, 72)
        : `Curated Item from ${sourcePlatform}`;
    } catch {
      title = `Curated Item from ${sourcePlatform}`;
    }
  }

  if (!title) {
    title = 'Curated Everyday Product';
  }

  const category = detectCategory(`${title} ${productLink}`, matchedPreset);
  const sizeMode = getCategorySizeMode(category, title);

  let sizes: string[] = [];
  if (sizeMode === 'footwear') {
    const isKidsShoe = /\b(kid|kids|child|boy|girl|baby)\b/i.test(`${title} ${category}`);
    sizes = isKidsShoe ? ['Child', '6', '7'] : ['6', '7', '8', '9', '10'];
  } else if (sizeMode === 'clothing') {
    const isKidsWear =
      category === 'Kids' || /\b(kid|kids|child|boy|girl|baby)\b/i.test(title);
    sizes = isKidsWear
      ? ['Child', 'Small', 'Medium']
      : ['Small', 'Medium', 'XL', 'XXL', 'XXXL'];
  } else {
    sizes = [];
  }

  const detectedColors: string[] = [];
  for (const color of KNOWN_COLORS) {
    const re = new RegExp(`\\b${color.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (re.test(title) && !detectedColors.some((c) => c.toLowerCase() === color.toLowerCase())) {
      detectedColors.push(color);
    }
  }

  // Only suggest default multi-color options for wearables/footwear if none explicitly detected;
  // leave empty for non-sized gadgets/beauty unless explicitly mentioned in title.
  const finalColors =
    detectedColors.length > 0
      ? detectedColors
      : CLOTHING_CATEGORIES.includes(category) || category === 'Footwear'
        ? ['Classic Black', 'Ivory White']
        : [];

  const fallbackImg = CATEGORY_FALLBACK_IMAGES[category];
  const images = ensureFourProductImages(fallbackImg);

  const prose = `${title} sourced via ${sourcePlatform}. Verified HomeShop catalog listing with transparent supplier pricing and fast dispatch.`;

  return {
    title,
    category,
    supplier_base_price: parsedPrice && parsedPrice > 0 ? parsedPrice : null,
    product_link: productLink,
    source_platform: sourcePlatform,
    suggested_image_url: images[0],
    images,
    sizes,
    colors: finalColors,
    prose,
    syncedFromServer: false,
  };
}
