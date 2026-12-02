import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const PRODUCT_CATEGORIES = [
  'Kids',
  'Men',
  'Women',
  'Jeans',
  'Shirt',
  'Night Wear',
  'Winter',
  'Kurti',
  'Footwear',
  'Artificial',
  'Electronics',
  'Home & Kitchen',
  'Fashion',
  'Daily Essentials',
  'Beauty',
] as const;

type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

const CLOTHING_CATEGORIES = new Set<ProductCategory>([
  'Kids',
  'Men',
  'Women',
  'Jeans',
  'Shirt',
  'Night Wear',
  'Winter',
  'Kurti',
  'Fashion',
]);

const NON_SIZED_CATEGORIES = new Set<ProductCategory>([
  'Electronics',
  'Home & Kitchen',
  'Beauty',
  'Daily Essentials',
  'Artificial',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('sprite') ||
    lower.includes('favicon') ||
    lower.includes('pixel') ||
    lower.includes('1x1') ||
    lower.includes('spacer') ||
    lower.includes('badge') ||
    lower.includes('logo') ||
    lower.endsWith('.svg') ||
    lower.includes('blank.gif')
  ) {
    return false;
  }
  return true;
}

function resolveUrl(candidate: string, baseUrl: string): string {
  try {
    return new URL(candidate, baseUrl).toString();
  } catch {
    return '';
  }
}

interface ScrapedProductData {
  title: string;
  description: string;
  images: string[];
  price: number | null;
  colors: string[];
  sizes: string[];
  blocked: boolean;
}

async function scrapeProductPage(targetUrl: string): Promise<ScrapedProductData> {
  const empty: ScrapedProductData = {
    title: '',
    description: '',
    images: [],
    price: null,
    colors: [],
    sizes: [],
    blocked: true,
  };

  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return empty;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

  try {
    const resp = await fetch(targetUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-IN,en-US;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
      },
    });

    if (!resp.ok) {
      return { ...empty, blocked: true };
    }

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return { ...empty, blocked: true };
    }

    const html = (await resp.text()).slice(0, 450_000);
    const lowerHtml = html.toLowerCase();

    const isBotChallenge =
      lowerHtml.includes('captcha') ||
      lowerHtml.includes('robot check') ||
      lowerHtml.includes('access denied') ||
      lowerHtml.includes('cf-browser-verification') ||
      lowerHtml.includes('just a moment...') ||
      lowerHtml.includes('enable javascript and cookies');

    let title = '';
    let description = '';
    let price: number | null = null;
    const imageSet = new Set<string>();
    const colorsSet = new Set<string>();
    const sizesSet = new Set<string>();

    // 1. JSON-LD extraction
    const jsonLdMatches = html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    );
    for (const m of jsonLdMatches) {
      try {
        const parsed = JSON.parse(m[1].trim());
        const items = Array.isArray(parsed)
          ? parsed
          : parsed['@graph'] && Array.isArray(parsed['@graph'])
            ? parsed['@graph']
            : [parsed];

        for (const item of items) {
          if (!item || typeof item !== 'object') continue;
          const itemType = String(item['@type'] || '').toLowerCase();
          if (itemType.includes('product')) {
            if (!title && typeof item.name === 'string') {
              title = decodeHtmlEntities(item.name);
            }
            if (!description && typeof item.description === 'string') {
              description = decodeHtmlEntities(item.description);
            }
            if (typeof item.color === 'string') {
              colorsSet.add(decodeHtmlEntities(item.color));
            }
            if (typeof item.size === 'string') {
              sizesSet.add(decodeHtmlEntities(item.size));
            }
            const rawImgs = Array.isArray(item.image)
              ? item.image
              : item.image
                ? [item.image]
                : [];
            for (const img of rawImgs) {
              const imgUrl =
                typeof img === 'string'
                  ? img
                  : img && typeof img.url === 'string'
                    ? img.url
                    : '';
              const resolved = resolveUrl(imgUrl, targetUrl);
              if (isValidImageUrl(resolved)) imageSet.add(resolved);
            }
            const offers = Array.isArray(item.offers) ? item.offers[0] : item.offers;
            if (offers && offers.price && !price) {
              const p = Number(String(offers.price).replace(/[^0-9.]/g, ''));
              if (Number.isFinite(p) && p > 0) price = Math.round(p);
            }
          }
        }
      } catch {
        // Ignore malformed JSON-LD blocks
      }
    }

    // 2. OpenGraph & Meta tags
    const extractMeta = (attr: string, value: string): string => {
      const re1 = new RegExp(
        `<meta[^>]+${attr}=["']${value}["'][^>]+content=["']([^"']+)["']`,
        'i'
      );
      const re2 = new RegExp(
        `<meta[^>]+content=["']([^"']+)["'][^>]+${attr}=["']${value}["']`,
        'i'
      );
      const match = html.match(re1) || html.match(re2);
      return match ? decodeHtmlEntities(match[1]) : '';
    };

    if (!title) {
      title =
        extractMeta('property', 'og:title') ||
        extractMeta('name', 'twitter:title') ||
        decodeHtmlEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
    }

    // Strip store boilerplate suffixes from title
    title = title
      .replace(
        /\s*[-|:]\s*(Buy Online|Amazon\.in|Flipkart\.com|Meesho|Myntra|Ajio|Nykaa|Online Shopping).*$/i,
        ''
      )
      .trim();

    if (!description) {
      description =
        extractMeta('property', 'og:description') ||
        extractMeta('name', 'description') ||
        extractMeta('name', 'twitter:description');
    }

    const ogImg = extractMeta('property', 'og:image') || extractMeta('name', 'twitter:image');
    if (ogImg) {
      const resolved = resolveUrl(ogImg, targetUrl);
      if (isValidImageUrl(resolved)) imageSet.add(resolved);
    }

    if (!price) {
      const metaPrice =
        extractMeta('property', 'product:price:amount') ||
        extractMeta('property', 'og:price:amount');
      if (metaPrice) {
        const p = Number(metaPrice.replace(/[^0-9.]/g, ''));
        if (Number.isFinite(p) && p > 0) price = Math.round(p);
      }
    }

    // 3. Collect additional high-res product img tags
    const imgMatches = html.matchAll(
      /<img[^>]+(?:src|data-src|data-old-hires)=["']([^"']+)["'][^>]*>/gi
    );
    for (const m of imgMatches) {
      if (imageSet.size >= 6) break;
      const resolved = resolveUrl(m[1], targetUrl);
      if (isValidImageUrl(resolved)) {
        imageSet.add(resolved);
      }
    }

    const meaningfulTitle =
      title.length >= 4 &&
      !/^(amazon|flipkart|meesho|myntra|ajio|nykaa|access denied|just a moment|robot check|403|404)/i.test(
        title
      );

    return {
      title: meaningfulTitle ? title : '',
      description: description.length >= 12 ? description : '',
      images: Array.from(imageSet).slice(0, 6),
      price,
      colors: Array.from(colorsSet).slice(0, 5),
      sizes: Array.from(sizesSet).slice(0, 8),
      blocked: isBotChallenge || (!meaningfulTitle && imageSet.size === 0),
    };
  } catch {
    return empty;
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeSizesForCategory(
  category: ProductCategory,
  title: string,
  candidateSizes: string[]
): string[] {
  const combined = `${category} ${title}`.toLowerCase();
  const isFootwear =
    category === 'Footwear' ||
    /\b(shoe|shoes|sneaker|sneakers|sandal|sandals|slipper|slippers|boot|boots|loafer|loafers|heel|heels|footwear|chappal|clog|flip-flop)\b/i.test(
      combined
    );

  if (isFootwear) {
    const validShoe = candidateSizes.filter((s) =>
      /^(UK\s*)?[4-9]|10|11|Child$/i.test(s.trim())
    );
    return validShoe.length > 0 ? validShoe : ['6', '7', '8', '9', '10'];
  }

  const isNonSizedKeyword =
    /\b(speaker|bluetooth|earbuds|headphone|charger|cable|powerbank|watch|smartwatch|lamp|bottle|flask|mug|blender|mixer|kettle|cooker|pan|decor|vase|frame|serum|cream|lotion|lipstick|perfume|shampoo|necklace|earring|bangle|ring|bag|backpack|wallet|belt|gadget|tripod|keyboard|mouse|camera|adapter)\b/i.test(
      combined
    );

  if (NON_SIZED_CATEGORIES.has(category) || isNonSizedKeyword) {
    return [];
  }

  if (CLOTHING_CATEGORIES.has(category)) {
    const isKids = category === 'Kids' || /\b(kid|kids|child|children|baby|toddler|boy|girl)\b/i.test(combined);
    const allowedMap: Record<string, string> = {
      child: 'Child',
      kids: 'Child',
      xs: 'Small',
      s: 'Small',
      small: 'Small',
      m: 'Medium',
      medium: 'Medium',
      l: 'XL',
      xl: 'XL',
      xxl: 'XXL',
      '2xl': 'XXL',
      xxxl: 'XXXL',
      '3xl': 'XXXL',
    };
    const normalized = Array.from(
      new Set(
        candidateSizes
          .map((s) => allowedMap[s.trim().toLowerCase()] || '')
          .filter(Boolean)
      )
    );
    if (normalized.length > 0) return normalized;
    return isKids
      ? ['Child', 'Small', 'Medium']
      : ['Small', 'Medium', 'XL', 'XXL', 'XXXL'];
  }

  return [];
}

function normalizeCategory(rawCategory: string, contextText: string): ProductCategory {
  const exact = PRODUCT_CATEGORIES.find(
    (c) => c.toLowerCase() === rawCategory.trim().toLowerCase()
  );
  if (exact) return exact;

  const t = `${rawCategory} ${contextText}`.toLowerCase();
  if (/(shoe|sneaker|sandal|slipper|boot|loafer|heel|footwear)/i.test(t)) return 'Footwear';
  if (/(kurti|anarkali|ethnic|salwar|dupatta)/i.test(t)) return 'Kurti';
  if (/(jean|denim|trouser|chinos)/i.test(t)) return 'Jeans';
  if (/(shirt|t-shirt|tee|polo)/i.test(t)) return 'Shirt';
  if (/(night|pyjama|pajama|sleepwear|nighty)/i.test(t)) return 'Night Wear';
  if (/(winter|jacket|hoodie|sweater|thermal|shawl)/i.test(t)) return 'Winter';
  if (/(kid|baby|boy|girl|toddler|child)/i.test(t)) return 'Kids';
  if (/(speaker|bluetooth|earbud|headphone|charger|cable|gadget|smartwatch|electronic|powerbank)/i.test(t))
    return 'Electronics';
  if (/(kitchen|cooker|pan|flask|bottle|bedsheet|curtain|decor|lamp|organizer|home)/i.test(t))
    return 'Home & Kitchen';
  if (/(serum|cream|lipstick|beauty|facewash|perfume|makeup|skincare)/i.test(t))
    return 'Beauty';
  if (/(jhumka|bangle|necklace|earring|artificial|jewellery|jewelry|bracelet)/i.test(t))
    return 'Artificial';
  if (/(men|mens)/i.test(t)) return 'Men';
  if (/(women|womens|saree|dress|top)/i.test(t)) return 'Women';
  return 'Daily Essentials';
}

const CATEGORY_LOCAL_IMAGES: Record<ProductCategory, string> = {
  Kurti: '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  Women: '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  Fashion: '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  Footwear: '/src/assets/images/product_sneakers_footwear_1796194896830.jpg',
  Electronics: '/src/assets/images/product_bluetooth_speaker_1796194895611.jpg',
  Jeans: '/src/assets/images/product_denim_jeans_1796194895283.jpg',
  Men: '/src/assets/images/product_denim_jeans_1796194895283.jpg',
  Shirt: '/src/assets/images/product_denim_jeans_1796194895283.jpg',
  Kids: '/src/assets/images/product_kids_jacket_1796194897812.jpg',
  Winter: '/src/assets/images/product_kids_jacket_1796194897812.jpg',
  'Night Wear': '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  Artificial: '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
  'Home & Kitchen': '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
  'Daily Essentials': '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
  Beauty: '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/sync-product', async (req: Request, res: Response) => {
    try {
      const { url = '', rawText = '' } = (req.body ?? {}) as {
        url?: string;
        rawText?: string;
      };

      const cleanUrl = typeof url === 'string' ? url.trim() : '';
      const cleanRaw = typeof rawText === 'string' ? rawText.trim() : '';

      if (!cleanUrl && !cleanRaw) {
        res.status(400).json({ error: 'Provide a product URL or share text.' });
        return;
      }

      // 1. Attempt real page scraping first
      const scraped = cleanUrl
        ? await scrapeProductPage(cleanUrl)
        : {
            title: '',
            description: '',
            images: [],
            price: null,
            colors: [],
            sizes: [],
            blocked: true,
          };

      let finalTitle = scraped.title;
      let finalProse = scraped.description;
      let finalPrice = scraped.price;
      let finalCategory = normalizeCategory('', `${cleanUrl} ${cleanRaw} ${finalTitle}`);
      let finalSizes: string[] = scraped.sizes;
      let finalColors: string[] = scraped.colors;
      let usedAiFallback = false;

      // 2. Use Gemini AI (gemini-4-hydrogen) to enrich or generate fallback details
      const ai = getGeminiClient();
      if (ai) {
        try {
          const prompt = `Analyze this shopping product link and share text for an Indian e-commerce storefront (HomeShop).
URL: ${cleanUrl || 'N/A'}
Share Text: ${cleanRaw || 'N/A'}
Scraped Title (may be empty if blocked): ${scraped.title || 'BLOCKED/MISSING'}
Scraped Description: ${scraped.description || 'BLOCKED/MISSING'}
Scraped Price (INR): ${scraped.price ?? 'UNKNOWN'}

Rules:
1. Return a clean, accurate, concise Product Title (5-12 words) without marketplace boilerplate like "Amazon.in" or "Buy Online".
2. Return a compelling 2-sentence Product Description (prose) highlighting fabric/build, usability, and key specs.
3. Choose the single best category from: ${PRODUCT_CATEGORIES.join(', ')}.
4. Context-aware sizes (CRITICAL):
   - If the product is Footwear/Shoes/Sneakers/Sandals -> return footwear sizes from ["6", "7", "8", "9", "10"] (or include "Child" if kids shoes).
   - If the product is Clothing/Apparel (Kids, Men, Women, Jeans, Shirt, Night Wear, Winter, Kurti, Fashion) -> return ONLY applicable clothing sizes from ["Child", "Small", "Medium", "XL", "XXL", "XXXL"] (e.g. Kids gets ["Child", "Small", "Medium"]; adult apparel gets ["Small", "Medium", "XL", "XXL", "XXXL"]).
   - If the product is Electronics/Gadgets (speakers, chargers, earbuds, cables, smartwatches), Home & Kitchen, Beauty, Artificial Jewellery, Bags, or Daily Essentials -> return an EMPTY array [] for sizes! Never invent clothing sizes for non-wearables.
5. Context-aware colors:
   - Return color options ONLY if the product actually has distinct color variants (e.g. apparel, footwear, multi-color gadgets/bags). If it is a single-finish/colorless item (e.g. standard adapter, skincare serum, steel utensil), return an EMPTY array [].
6. Estimate realistic Indian supplier wholesale price in INR (integer between 120 and 9999) if Scraped Price is UNKNOWN.`;

          const aiResponse = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  prose: { type: Type.STRING },
                  category: { type: Type.STRING },
                  supplier_base_price: { type: Type.INTEGER },
                  sizes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  colors: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'title',
                  'prose',
                  'category',
                  'supplier_base_price',
                  'sizes',
                  'colors',
                ],
              },
            },
          });

          const parsed = JSON.parse((aiResponse.text ?? '{}').trim()) as {
            title?: string;
            prose?: string;
            category?: string;
            supplier_base_price?: number;
            sizes?: string[];
            colors?: string[];
          };

          if (!finalTitle && parsed.title) {
            finalTitle = parsed.title.trim();
            usedAiFallback = true;
          } else if (parsed.title && scraped.blocked) {
            finalTitle = parsed.title.trim();
            usedAiFallback = true;
          }

          if (!finalProse && parsed.prose) {
            finalProse = parsed.prose.trim();
            usedAiFallback = true;
          }

          finalCategory = normalizeCategory(
            parsed.category || '',
            `${finalTitle} ${cleanUrl} ${cleanRaw}`
          );

          if (!finalPrice && parsed.supplier_base_price && parsed.supplier_base_price > 0) {
            finalPrice = Math.round(parsed.supplier_base_price);
          }

          if (Array.isArray(parsed.sizes)) {
            finalSizes = normalizeSizesForCategory(finalCategory, finalTitle, parsed.sizes);
          }

          if (Array.isArray(parsed.colors) && finalColors.length === 0) {
            finalColors = parsed.colors
              .map((c) => c.trim())
              .filter((c) => c.length > 0 && c.length <= 24)
              .slice(0, 5);
          }
        } catch (aiErr) {
          console.warn('Gemini metadata sync fallback error:', aiErr);
        }
      }

      // Deterministic context-aware safety net if AI wasn't invoked or returned empty
      if (!finalTitle) {
        finalTitle = cleanRaw
          .replace(/https?:\/\/\S+/gi, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 72) || 'Curated Everyday Essential';
      }

      finalCategory = normalizeCategory(finalCategory, `${finalTitle} ${cleanUrl} ${cleanRaw}`);
      finalSizes = normalizeSizesForCategory(finalCategory, finalTitle, finalSizes);

      if (!finalProse) {
        finalProse = `${finalTitle} crafted for dependable everyday use with verified supplier quality and fast doorstep dispatch across India.`;
      }

      // Combine real scraped images with local high-res studio match if portal blocked images
      const localMatchImage = CATEGORY_LOCAL_IMAGES[finalCategory];
      const finalImages =
        scraped.images.length > 0
          ? scraped.images
          : [localMatchImage];

      res.json({
        title: finalTitle,
        category: finalCategory,
        supplier_base_price: finalPrice,
        sizes: finalSizes,
        colors: finalColors,
        prose: finalProse,
        images: finalImages,
        scrapedImagesCount: scraped.images.length,
        usedAiFallback: usedAiFallback || scraped.blocked,
        needsPaidKeyForAiImages: scraped.images.length === 0,
      });
    } catch (err) {
      console.error('Error in /api/sync-product:', err);
      res.status(500).json({ error: 'Unable to sync product link right now.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HomeShop server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
