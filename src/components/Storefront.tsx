import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Heart,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORY_TABS,
  Product,
  ProductCategory,
  ReturnPolicyType,
} from '../types';
import {
  HERO_BANNER_IMAGE,
  RETURN_POLICY_EXTRA_DISCOUNT_PERCENT,
  ensureFourProductImages,
  formatINR,
  getAppDiscountPercent,
  getFinalUnitPrice,
  getListingPrice,
} from '../utils/storage';
import { ResilientImage } from './ResilientImage';

interface StorefrontProps {
  products: Product[];
  markupPercent: number;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (
    product: Product,
    options: {
      selectedSize?: string;
      selectedColor?: string;
      returnPolicy: ReturnPolicyType;
      openCheckoutImmediately?: boolean;
    }
  ) => void;
  onNavigateToAdmin: () => void;
}

export const Storefront: React.FC<StorefrontProps> = ({
  products,
  markupPercent,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onNavigateToAdmin,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Per-modal selected options (only applied when product defines sizes/colors)
  const [modalSize, setModalSize] = useState<string>('');
  const [modalColor, setModalColor] = useState<string>('');
  const [modalPolicy, setModalPolicy] = useState<ReturnPolicyType>('ALL_ISSUE_EASY');
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const availableCategories = useMemo(() => {
    const present = new Set(products.map((p) => p.category));
    return ALL_CATEGORY_TABS.filter(
      (cat) => cat === 'All' || present.has(cat)
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch =
        selectedCategory === 'All' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.prose || p.description || '').toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  const openProductModal = (product: Product) => {
    const validSizes = product.sizes && product.sizes.length > 0 ? product.sizes : [];
    const validColors = product.colors && product.colors.length > 0 ? product.colors : [];
    setActiveProduct(product);
    setActiveImageIndex(0);
    setModalSize(validSizes.length > 0 ? validSizes[0] : '');
    setModalColor(validColors.length > 0 ? validColors[0] : '');
    setModalPolicy('ALL_ISSUE_EASY');
  };

  const handleCardQuickAdd = (product: Product, buyNow = false) => {
    const validSizes = product.sizes && product.sizes.length > 0 ? product.sizes : [];
    const validColors = product.colors && product.colors.length > 0 ? product.colors : [];
    onAddToCart(product, {
      selectedSize: validSizes.length > 0 ? validSizes[0] : undefined,
      selectedColor: validColors.length > 0 ? validColors[0] : undefined,
      returnPolicy: 'ALL_ISSUE_EASY',
      openCheckoutImmediately: buyNow,
    });
    if (!buyNow) {
      setAddedFeedbackId(product.id);
      window.setTimeout(() => setAddedFeedbackId(null), 1600);
    }
  };

  const handleModalAction = (buyNow: boolean) => {
    if (!activeProduct) return;
    const validSizes =
      activeProduct.sizes && activeProduct.sizes.length > 0
        ? activeProduct.sizes
        : [];
    const validColors =
      activeProduct.colors && activeProduct.colors.length > 0
        ? activeProduct.colors
        : [];

    onAddToCart(activeProduct, {
      selectedSize:
        validSizes.length > 0 ? modalSize || validSizes[0] : undefined,
      selectedColor:
        validColors.length > 0 ? modalColor || validColors[0] : undefined,
      returnPolicy: modalPolicy,
      openCheckoutImmediately: buyNow,
    });

    if (buyNow) {
      setActiveProduct(null);
    } else {
      setAddedFeedbackId(activeProduct.id);
      window.setTimeout(() => setAddedFeedbackId(null), 1600);
    }
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Storefront Hero Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-stone-900 text-white items-stretch">
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-stone-300">
                Direct-to-Home Retail · Verified Everyday Goods
              </p>
              <h1 className="font-display-serif text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                Curated essentials, priced transparently.
              </h1>
              <p className="text-sm text-stone-300 leading-relaxed max-w-md">
                Shop apparel, footwear, and everyday electronics with instant Cash on Delivery or UPI, smart size matching, and direct supplier fulfillment.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#catalog-grid"
                className="px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse Collection</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onNavigateToAdmin}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-orange-300" />
                <span>Import Link</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[240px] sm:min-h-[320px]">
            <ResilientImage
              src={HERO_BANNER_IMAGE}
              alt="HomeShop curated apparel, footwear, and audio showcase"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </section>

      {/* Search & Category Filters */}
      <section
        id="catalog-grid"
        className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search kurtis, footwear, speakers, denim..."
              aria-label="Search products"
              className="w-full h-10 pl-10 pr-9 rounded-lg border border-stone-300 bg-white text-sm text-slate-900 placeholder:text-stone-400 focus:border-slate-900 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-xs text-stone-500 tabular-nums">
            Showing {filteredProducts.length} of {products.length} items
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {availableCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-stone-200 text-slate-700 hover:border-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3-Column Uniform Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-white border border-stone-200 rounded-xl space-y-2">
            <p className="text-base font-semibold text-slate-900">
              No matching products found
            </p>
            <p className="text-xs text-stone-500">
              Try clearing your search or import a new product via Smart Link Sync.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const listing = getListingPrice(
                product.supplier_base_price,
                markupPercent
              );
              const finalPrice = getFinalUnitPrice(
                product.supplier_base_price,
                markupPercent,
                product.id
              );
              const discountPct = getAppDiscountPercent(product.id);
              const isWishlisted = wishlistIds.includes(product.id);
              const hasSizes =
                Array.isArray(product.sizes) && product.sizes.length > 0;
              const hasColors =
                Array.isArray(product.colors) && product.colors.length > 0;
              const justAdded = addedFeedbackId === product.id;

              return (
                <article
                  key={product.id}
                  className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <div
                    onClick={() => openProductModal(product)}
                    className="relative aspect-4/3 bg-stone-100 overflow-hidden cursor-pointer group"
                  >
                    <ResilientImage
                      src={product.image_url}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      aria-label={
                        isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product.id);
                      }}
                      className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/95 border border-stone-200 flex items-center justify-center text-slate-700 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWishlisted ? 'fill-rose-600 text-rose-600' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div
                      onClick={() => openProductModal(product)}
                      className="space-y-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-stone-500">
                        <span className="font-medium">{product.category}</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {product.rating.toFixed(1)}
                        </span>
                      </div>

                      <h2 className="text-base font-semibold text-slate-900 line-clamp-2 leading-snug">
                        {product.title}
                      </h2>

                      <div className="flex items-baseline gap-2 pt-0.5 tabular-nums">
                        <span className="text-base font-bold text-slate-900">
                          {formatINR(finalPrice)}
                        </span>
                        <span className="text-xs text-stone-400 line-through">
                          {formatINR(listing)}
                        </span>
                        <span className="text-xs font-semibold text-emerald-700">
                          {discountPct}% off
                        </span>
                      </div>

                      {(hasSizes || hasColors) && (
                        <div className="text-xs text-stone-500 pt-1 truncate">
                          {hasSizes && `Sizes: ${product.sizes!.join(', ')}`}
                          {hasSizes && hasColors && ' · '}
                          {hasColors && `${product.colors!.length} colors`}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCardQuickAdd(product, false)}
                        className={`h-10 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                          justAdded
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'bg-white border-stone-300 hover:border-slate-900 text-slate-900'
                        }`}
                      >
                        {justAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          hasSizes || hasColors
                            ? openProductModal(product)
                            : handleCardQuickAdd(product, true)
                        }
                        className="h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {hasSizes || hasColors ? 'Select & Buy' : 'Buy Now'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Contiguous Product Detail Modal (PDP) */}
      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProduct.title}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 shadow-xl grid grid-cols-1 md:grid-cols-12"
          >
            {/* Left Gallery */}
            <div className="md:col-span-6 p-5 bg-stone-50 border-b md:border-b-0 md:border-r border-stone-200 space-y-3">
              {(() => {
                const gallery = ensureFourProductImages(
                  activeProduct.image_url,
                  activeProduct.images
                );
                const mainSrc = gallery[activeImageIndex] || gallery[0];
                return (
                  <>
                    <div className="aspect-4/3 rounded-xl overflow-hidden bg-white border border-stone-200">
                      <ResilientImage src={mainSrc} alt={activeProduct.title} />
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {gallery.slice(0, 4).map((thumb, idx) => (
                        <button
                          key={`${thumb.slice(0, 20)}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          className={`aspect-4/3 rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                            activeImageIndex === idx
                              ? 'border-slate-900'
                              : 'border-stone-200 hover:border-stone-400'
                          }`}
                        >
                          <ResilientImage
                            src={thumb}
                            alt={`${activeProduct.title} view ${idx + 1}`}
                          />
                        </button>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Right Purchase Module */}
            <div className="md:col-span-6 p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-stone-500">
                      {activeProduct.category} · {activeProduct.rating.toFixed(1)} ★ (
                      {activeProduct.reviews_count})
                    </p>
                    <h2 className="text-xl font-bold text-slate-900 mt-1">
                      {activeProduct.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    aria-label="Close product modal"
                    onClick={() => setActiveProduct(null)}
                    className="p-2 rounded-lg text-stone-500 hover:text-slate-900 hover:bg-stone-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Pricing */}
                {(() => {
                  const listing = getListingPrice(
                    activeProduct.supplier_base_price,
                    markupPercent
                  );
                  const baseFinal = getFinalUnitPrice(
                    activeProduct.supplier_base_price,
                    markupPercent,
                    activeProduct.id
                  );
                  const policyAdjusted =
                    modalPolicy === 'WRONG_DEFECTED_ONLY'
                      ? Math.round(
                          baseFinal *
                            (1 - RETURN_POLICY_EXTRA_DISCOUNT_PERCENT / 100)
                        )
                      : baseFinal;
                  const discountPct = getAppDiscountPercent(activeProduct.id);

                  return (
                    <div className="flex items-baseline gap-2.5 tabular-nums">
                      <span className="text-2xl font-bold text-slate-900">
                        {formatINR(policyAdjusted)}
                      </span>
                      <span className="text-sm text-stone-400 line-through">
                        {formatINR(listing)}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700">
                        {discountPct}% off
                        {modalPolicy === 'WRONG_DEFECTED_ONLY'
                          ? ` + ${RETURN_POLICY_EXTRA_DISCOUNT_PERCENT}% return saver`
                          : ''}
                      </span>
                    </div>
                  );
                })()}

                <p className="text-sm text-stone-600 leading-relaxed">
                  {activeProduct.prose || activeProduct.description}
                </p>

                {/* Context-Aware Size Selector: ONLY shown when product.sizes is non-empty */}
                {activeProduct.sizes && activeProduct.sizes.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-xs font-bold text-slate-900">
                      Select Size
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.sizes.map((sz) => {
                        const selected = modalSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setModalSize(sz)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-800 border-stone-300 hover:border-slate-900'
                            }`}
                          >
                            {activeProduct.category === 'Footwear' &&
                            /^\d+$/.test(sz)
                              ? `UK ${sz}`
                              : sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Context-Aware Color Selector: ONLY shown when product.colors is non-empty */}
                {activeProduct.colors && activeProduct.colors.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-xs font-bold text-slate-900">
                      Select Color
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.colors.map((col) => {
                        const selected = modalColor === col;
                        return (
                          <button
                            key={col}
                            type="button"
                            onClick={() => setModalColor(col)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-800 border-stone-300 hover:border-slate-900'
                            }`}
                          >
                            {col}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Return Policy Selector */}
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Return Coverage</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setModalPolicy('ALL_ISSUE_EASY')}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        modalPolicy === 'ALL_ISSUE_EASY'
                          ? 'border-slate-900 bg-stone-50'
                          : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900">
                        All-Issue Easy Return
                      </div>
                      <div className="text-xs text-stone-500 mt-0.5">
                        7-day no-questions exchange
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalPolicy('WRONG_DEFECTED_ONLY')}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        modalPolicy === 'WRONG_DEFECTED_ONLY'
                          ? 'border-slate-900 bg-stone-50'
                          : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900">
                        Wrong / Defected Only
                      </div>
                      <div className="text-xs text-emerald-700 font-semibold mt-0.5">
                        Extra {RETURN_POLICY_EXTRA_DISCOUNT_PERCENT}% instant discount
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => handleModalAction(false)}
                  className="h-11 rounded-lg border border-stone-300 hover:border-slate-900 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {addedFeedbackId === activeProduct.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleModalAction(true)}
                  className="h-11 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
