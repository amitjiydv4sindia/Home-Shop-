import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Loader2,
  Search,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { ProductCategory, getCategorySizeMode } from '../types';
import {
  ParsedShareResult,
  SHOPPING_APP_PRESETS,
  ShoppingAppPreset,
  parseSmartShareInput,
} from '../utils/smartLinkParser';
import { CATEGORY_FALLBACK_IMAGES, ensureFourProductImages } from '../utils/storage';

interface SmartPasteBoxProps {
  onAutoFill: (result: ParsedShareResult) => void;
}

export const SmartPasteBox: React.FC<SmartPasteBoxProps> = ({ onAutoFill }) => {
  const [rawText, setRawText] = useState('');
  const [appSearch, setAppSearch] = useState('');
  const [showAllApps, setShowAllApps] = useState(false);
  const [isSyncingLink, setIsSyncingLink] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [detectedApp, setDetectedApp] = useState('');

  const filteredApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    if (!q) {
      return showAllApps
        ? SHOPPING_APP_PRESETS
        : SHOPPING_APP_PRESETS.slice(0, 10);
    }
    return SHOPPING_APP_PRESETS.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.domain.toLowerCase().includes(q) ||
        app.categoryHint.toLowerCase().includes(q)
    );
  }, [appSearch, showAllApps]);

  const triggerAutoFill = async (input: string) => {
    if (!input.trim()) return;
    const localParsed = parseSmartShareInput(input);
    onAutoFill(localParsed);
    setDetectedApp(localParsed.source_platform);
    setIsSyncingLink(true);
    setToastMessage(
      'Fetching product title, description, images & context-aware options...'
    );

    try {
      const resp = await fetch('/api/sync-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: localParsed.product_link,
          rawText: input,
        }),
      });

      if (resp.ok) {
        const data = (await resp.json()) as {
          title?: string;
          category?: Exclude<ProductCategory, 'All'>;
          supplier_base_price?: number | null;
          sizes?: string[];
          colors?: string[];
          prose?: string;
          images?: string[];
          scrapedImagesCount?: number;
          usedAiFallback?: boolean;
          needsPaidKeyForAiImages?: boolean;
        };

        const resolvedCategory = data.category || localParsed.category;
        const resolvedTitle =
          data.title && data.title.length >= 3 ? data.title : localParsed.title;
        const sizeMode = getCategorySizeMode(resolvedCategory, resolvedTitle);

        // Enforce context-aware sizes strictly:
        // If non-sized (electronics, home, beauty, gadgets), keep sizes empty []
        const resolvedSizes =
          sizeMode === 'none'
            ? []
            : Array.isArray(data.sizes)
              ? data.sizes
              : localParsed.sizes;

        const resolvedColors = Array.isArray(data.colors)
          ? data.colors
          : localParsed.colors;

        const fallbackImg =
          CATEGORY_FALLBACK_IMAGES[resolvedCategory] ||
          localParsed.suggested_image_url;

        const mergedImages = ensureFourProductImages(
          data.images?.[0] || fallbackImg,
          data.images && data.images.length > 0
            ? data.images
            : localParsed.images,
          fallbackImg
        );

        const mergedResult: ParsedShareResult = {
          ...localParsed,
          title: resolvedTitle,
          category: resolvedCategory,
          supplier_base_price:
            data.supplier_base_price ?? localParsed.supplier_base_price,
          suggested_image_url: mergedImages[0],
          images: mergedImages,
          sizes: resolvedSizes,
          colors: resolvedColors,
          prose: data.prose || localParsed.prose,
          scrapedImagesCount: data.scrapedImagesCount || 0,
          usedAiFallback: Boolean(data.usedAiFallback),
          syncedFromServer: true,
          needsPaidKeyForAiImages: data.needsPaidKeyForAiImages,
        };

        onAutoFill(mergedResult);

        if ((data.scrapedImagesCount || 0) > 0 && !data.usedAiFallback) {
          setToastMessage(
            `Fetched live portal title, description & ${data.scrapedImagesCount} product image(s) from ${localParsed.source_platform}!`
          );
        } else {
          setToastMessage(
            `Portal limited direct scraping — Gemini AI generated accurate title, description, ${
              sizeMode === 'none'
                ? 'no-size spec'
                : `${resolvedSizes.length} ${sizeMode} sizes`
            } & studio visuals.`
          );
        }
      } else {
        setToastMessage(
          'Details auto-filled from link! Verify options below before publishing.'
        );
      }
    } catch {
      setToastMessage(
        'Details auto-filled locally! Context-aware sizes, colors & prose ready.'
      );
    } finally {
      setIsSyncingLink(false);
      window.setTimeout(() => setToastMessage(''), 6000);
    }
  };

  const handlePasteAndFill = async () => {
    if (rawText.trim()) {
      void triggerAutoFill(rawText);
      return;
    }
    try {
      const clipText = await navigator.clipboard.readText();
      if (clipText && clipText.trim()) {
        setRawText(clipText.trim());
        void triggerAutoFill(clipText.trim());
        return;
      }
    } catch {
      // Fallback to first preset if clipboard permission denied
    }
    const fallback = SHOPPING_APP_PRESETS[0].shareText;
    setRawText(fallback);
    void triggerAutoFill(fallback);
  };

  const handleSelectSampleApp = (preset: ShoppingAppPreset) => {
    setRawText(preset.shareText);
    void triggerAutoFill(preset.shareText);
  };

  return (
    <div className="p-4 sm:p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="smart-paste-textarea"
          className="text-xs font-bold text-slate-900 flex items-center gap-1.5"
        >
          <Sparkles className="w-4 h-4 text-orange-600" />
          <span>Smart Shopping Link Sync (Auto-Fetch + AI Fallback)</span>
          {detectedApp && (
            <span className="text-xs font-semibold text-orange-700">
              · {detectedApp}
            </span>
          )}
        </label>

        <button
          type="button"
          onClick={handlePasteAndFill}
          disabled={isSyncingLink}
          className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {isSyncingLink ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ClipboardPaste className="w-3.5 h-3.5" />
          )}
          <span>{isSyncingLink ? 'Syncing...' : 'Paste & Sync All Details'}</span>
        </button>
      </div>

      <textarea
        id="smart-paste-textarea"
        rows={2}
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text');
          if (pasted) {
            window.setTimeout(() => void triggerAutoFill(pasted), 30);
          }
        }}
        placeholder="Paste URL from ANY shopping site (Amazon, Flipkart, Meesho, Myntra, Nike, Croma, Nykaa...) — automatically fetches Title, Description, Images & context-aware Sizes/Colors (or uses AI fallback if blocked)."
        className="w-full p-3 rounded-lg border border-stone-300 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
      />

      {/* Searchable 50 Shopping Apps Quick Test */}
      <div className="space-y-2 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={appSearch}
              onChange={(e) => setAppSearch(e.target.value)}
              placeholder={`Quick test from ${SHOPPING_APP_PRESETS.length} shopping portals...`}
              aria-label="Search 50 shopping apps for quick test"
              className="w-full h-9 pl-8 pr-8 rounded-lg border border-stone-300 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
            {appSearch && (
              <button
                type="button"
                aria-label="Clear app search"
                onClick={() => setAppSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {!appSearch.trim() && (
            <button
              type="button"
              onClick={() => setShowAllApps((s) => !s)}
              className="px-3 h-9 rounded-lg bg-white border border-stone-300 hover:border-slate-900 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {showAllApps
                ? 'Show Top 10'
                : `View All ${SHOPPING_APP_PRESETS.length} Portals`}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
          {filteredApps.length === 0 ? (
            <span className="text-xs text-slate-500 py-1">
              No matching portal found for &ldquo;{appSearch}&rdquo;. You can still paste any URL directly above.
            </span>
          ) : (
            filteredApps.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectSampleApp(preset)}
                className="px-2.5 py-1 rounded-md bg-white border border-stone-200 hover:border-slate-900 hover:bg-stone-100 text-xs font-medium text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {preset.name}
              </button>
            ))
          )}
        </div>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="p-3 rounded-lg bg-emerald-950 text-emerald-50 text-xs font-medium flex items-center gap-2"
        >
          {isSyncingLink ? (
            <Wand2 className="w-4 h-4 shrink-0 animate-pulse text-emerald-300" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
          )}
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
