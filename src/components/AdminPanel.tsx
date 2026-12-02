import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  AdminSettings,
  CLOTHING_SIZE_OPTIONS,
  FOOTWEAR_SIZE_OPTIONS,
  ORDER_STATUS_STAGES,
  Order,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  getCategorySizeMode,
} from '../types';
import { ParsedShareResult } from '../utils/smartLinkParser';
import {
  CATEGORY_FALLBACK_IMAGES,
  ensureFourProductImages,
  formatINR,
  getListingPrice,
} from '../utils/storage';
import { ResilientImage } from './ResilientImage';
import { SmartPasteBox } from './SmartPasteBox';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  adminSettings: AdminSettings;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateSettings: (settings: AdminSettings) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  orders,
  adminSettings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'add' | 'catalog' | 'orders' | 'settings'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'All'>>('Kurti');
  const [supplierBasePrice, setSupplierBasePrice] = useState('550');
  const [productLink, setProductLink] = useState('');
  const [stockQuantity, setStockQuantity] = useState('30');
  const [prose, setProse] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [sizes, setSizes] = useState<string[]>(['Small', 'Medium', 'XL', 'XXL', 'XXXL']);
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [showSizeOverrideForNonSized, setShowSizeOverrideForNonSized] = useState(false);
  const [colors, setColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Settings form state
  const [markupInput, setMarkupInput] = useState(String(adminSettings.markupPercent));
  const [storeNameInput, setStoreNameInput] = useState(adminSettings.resellerStoreName);
  const [upiInput, setUpiInput] = useState(adminSettings.settlementUpi?.upiId || '');
  const [settingsSaved, setSettingsSaved] = useState(false);

  const sizeMode = useMemo(
    () => getCategorySizeMode(category, title),
    [category, title]
  );

  const handleCategoryChange = (nextCategory: Exclude<ProductCategory, 'All'>) => {
    setCategory(nextCategory);
    const nextMode = getCategorySizeMode(nextCategory, title);
    if (nextMode === 'none') {
      // Automatically clear clothing/shoe sizes for non-sized categories unless user adds custom
      setSizes([]);
      setShowSizeOverrideForNonSized(false);
    } else if (nextMode === 'footwear') {
      setSizes(['6', '7', '8', '9', '10']);
      setShowSizeOverrideForNonSized(false);
    } else if (nextMode === 'clothing' && sizes.length === 0) {
      setSizes(
        nextCategory === 'Kids'
          ? ['Child', 'Small', 'Medium']
          : ['Small', 'Medium', 'XL', 'XXL', 'XXXL']
      );
    }
  };

  const handleAutoFill = (parsed: ParsedShareResult) => {
    setTitle(parsed.title);
    setCategory(parsed.category);
    if (parsed.supplier_base_price) {
      setSupplierBasePrice(String(parsed.supplier_base_price));
    }
    if (parsed.product_link) {
      setProductLink(parsed.product_link);
    }
    setProse(parsed.prose || '');
    setImages(parsed.images || []);
    setSizes(Array.isArray(parsed.sizes) ? parsed.sizes : []);
    setColors(Array.isArray(parsed.colors) ? parsed.colors : []);
    setShowSizeOverrideForNonSized(false);
  };

  const toggleSizeChip = (chip: string) => {
    setSizes((prev) =>
      prev.includes(chip) ? prev.filter((s) => s !== chip) : [...prev, chip]
    );
  };

  const handleAddCustomSize = () => {
    const clean = customSizeInput.trim();
    if (!clean) return;
    if (!sizes.includes(clean)) {
      setSizes((prev) => [...prev, clean]);
    }
    setCustomSizeInput('');
  };

  const handleAddColor = () => {
    const clean = colorInput.trim();
    if (!clean) return;
    if (!colors.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setColors((prev) => [...prev, clean]);
    }
    setColorInput('');
  };

  const handleAddImageUrl = () => {
    const clean = newImageUrl.trim();
    if (!clean) return;
    setImages((prev) => [...prev, clean]);
    setNewImageUrl('');
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Kurti');
    setSupplierBasePrice('550');
    setProductLink('');
    setStockQuantity('30');
    setProse('');
    setImages([]);
    setSizes(['Small', 'Medium', 'XL', 'XXL', 'XXXL']);
    setColors([]);
    setShowSizeOverrideForNonSized(false);
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const basePrice = Math.max(10, Math.round(Number(supplierBasePrice) || 499));
    const stock = Math.max(1, Math.round(Number(stockQuantity) || 20));
    const fallbackImg = CATEGORY_FALLBACK_IMAGES[category];
    const gallery = ensureFourProductImages(
      images[0] || fallbackImg,
      images,
      fallbackImg
    );

    const productPayload: Product = {
      id: editingId || `hs-prod-${Date.now()}`,
      title: cleanTitle,
      category,
      image_url: gallery[0],
      images: gallery,
      sizes: sizes.length > 0 ? sizes : [],
      colors: colors.length > 0 ? colors : [],
      prose:
        prose.trim() ||
        `${cleanTitle} curated with verified supplier quality and transparent HomeShop pricing.`,
      description:
        prose.trim() ||
        `${cleanTitle} curated with verified supplier quality and transparent HomeShop pricing.`,
      supplier_base_price: basePrice,
      product_link: productLink.trim() || 'https://homeshop.example/product',
      stock_quantity: stock,
      rating: 4.7,
      reviews_count: editingId ? 48 : 12,
      created_at: new Date().toISOString(),
      seller_id: adminSettings.resellerId,
      seller_role: 'admin',
      seller_name: adminSettings.resellerStoreName,
    };

    if (editingId) {
      onUpdateProduct(productPayload);
      setFormSuccess(`Updated "${cleanTitle}" in your HomeShop catalog.`);
    } else {
      onAddProduct(productPayload);
      setFormSuccess(`Published "${cleanTitle}" to HomeShop Storefront!`);
    }

    resetForm();
    window.setTimeout(() => setFormSuccess(''), 4500);
  };

  const startEditProduct = (product: Product) => {
    setEditingId(product.id);
    setTitle(product.title);
    setCategory(product.category);
    setSupplierBasePrice(String(product.supplier_base_price));
    setProductLink(product.product_link);
    setStockQuantity(String(product.stock_quantity));
    setProse(product.prose || product.description || '');
    setImages(product.images && product.images.length > 0 ? product.images : [product.image_url]);
    setSizes(product.sizes ? [...product.sizes] : []);
    setColors(product.colors ? [...product.colors] : []);
    setActiveTab('add');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...adminSettings,
      resellerStoreName: storeNameInput.trim() || 'HomeShop Direct',
      markupPercent: Math.max(0, Math.min(200, Number(markupInput) || 25)),
      settlementUpi: upiInput.trim()
        ? {
            upiId: upiInput.trim(),
            verified: true,
            linkedAt: new Date().toISOString(),
          }
        : null,
    });
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 3000);
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.final_paid_amount, 0);
  const totalNetProfit = orders.reduce((sum, o) => sum + o.net_profit, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & KPI Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs font-medium text-stone-500 mb-1">
            Supplier Console · {adminSettings.resellerStoreName}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Catalog &amp; Order Management
          </h1>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          <div className="px-4 py-3 rounded-xl bg-white border border-stone-200">
            <div className="text-xs text-stone-500">Products</div>
            <div className="text-lg font-bold text-slate-900 tabular-nums">
              {products.length}
            </div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-white border border-stone-200">
            <div className="text-xs text-stone-500">Orders</div>
            <div className="text-lg font-bold text-slate-900 tabular-nums">
              {orders.length}
            </div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-white border border-stone-200">
            <div className="text-xs text-stone-500">Net Profit</div>
            <div className="text-lg font-bold text-emerald-700 tabular-nums">
              {formatINR(totalNetProfit)}
            </div>
          </div>
        </div>
      </div>

      {/* Section Segmented Navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-xl w-fit">
        {(
          [
            { id: 'add', label: editingId ? 'Edit Product' : 'Add via Link' },
            { id: 'catalog', label: `Catalog (${products.length})` },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'settings', label: 'Markup & Payouts' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Add / Edit Product with Smart Link Sync */}
      {activeTab === 'add' && (
        <div className="space-y-6">
          <SmartPasteBox onAutoFill={handleAutoFill} />

          <form
            onSubmit={handleSubmitProduct}
            className="bg-white border border-stone-200 rounded-xl p-5 sm:p-6 space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Listed Product' : 'Product Listing Details'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-stone-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            {formSuccess && (
              <div
                role="status"
                className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2"
              >
                <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Sonus Portable Bluetooth Speaker or Cotton Chikankari Kurti"
                  className="w-full h-10 px-3.5 rounded-lg border border-stone-300 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(
                      e.target.value as Exclude<ProductCategory, 'All'>
                    )
                  }
                  className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm text-slate-900 bg-white focus:border-slate-900 focus:outline-none"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Supplier Base Price (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={supplierBasePrice}
                    onChange={(e) => setSupplierBasePrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  External Portal Link (Supplier URL)
                </label>
                <input
                  type="url"
                  value={productLink}
                  onChange={(e) => setProductLink(e.target.value)}
                  placeholder="https://www.amazon.in/dp/..."
                  className="w-full h-10 px-3.5 rounded-lg border border-stone-300 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Product Description
                </label>
                <textarea
                  rows={3}
                  value={prose}
                  onChange={(e) => setProse(e.target.value)}
                  placeholder="Describe fabric/build quality, features, and dimensions..."
                  className="w-full p-3.5 rounded-lg border border-stone-300 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              {/* Context-Aware Optional Sizes */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Sizes (Optional)
                    </div>
                    <div className="text-xs text-stone-500">
                      {sizeMode === 'footwear'
                        ? 'Footwear sizing detected — select applicable UK/India sizes or leave blank.'
                        : sizeMode === 'clothing'
                          ? 'Clothing sizing detected — select applicable sizes or leave blank.'
                          : 'No size required for this product type — leave blank so Storefront hides Size selector.'}
                    </div>
                  </div>
                  {sizes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSizes([])}
                      className="text-xs font-semibold text-rose-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Clear Sizes
                    </button>
                  )}
                </div>

                {sizeMode === 'clothing' && (
                  <div className="flex flex-wrap gap-1.5">
                    {CLOTHING_SIZE_OPTIONS.map((sz) => {
                      const active = sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSizeChip(sz)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-stone-300 hover:border-slate-900'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                )}

                {sizeMode === 'footwear' && (
                  <div className="flex flex-wrap gap-1.5">
                    {FOOTWEAR_SIZE_OPTIONS.map((sz) => {
                      const active = sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSizeChip(sz)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-stone-300 hover:border-slate-900'
                          }`}
                        >
                          {sz === 'Child' ? 'Child' : `UK ${sz}`}
                        </button>
                      );
                    })}
                  </div>
                )}

                {sizeMode === 'none' && !showSizeOverrideForNonSized && sizes.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSizeOverrideForNonSized(true)}
                    className="text-xs font-semibold text-slate-700 underline hover:text-slate-900 cursor-pointer"
                  >
                    Need custom size variants anyway? Add manually
                  </button>
                )}

                {(sizeMode !== 'none' || showSizeOverrideForNonSized || sizes.length > 0) && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customSizeInput}
                      onChange={(e) => setCustomSizeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomSize();
                        }
                      }}
                      placeholder="Custom size (e.g. 500ml, Free Size)"
                      className="flex-1 h-9 px-3 rounded-lg border border-stone-300 bg-white text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomSize}
                      className="px-3 h-9 rounded-lg bg-white border border-stone-300 hover:border-slate-900 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                )}

                {sizes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sizes.map((sz) => (
                      <span
                        key={sz}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-stone-200 text-xs font-medium text-slate-800"
                      >
                        {sz}
                        <button
                          type="button"
                          aria-label={`Remove size ${sz}`}
                          onClick={() => toggleSizeChip(sz)}
                          className="text-stone-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Colors */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Colors (Optional)
                    </div>
                    <div className="text-xs text-stone-500">
                      Add colors only if variants exist. Leave blank to hide Color selector.
                    </div>
                  </div>
                  {colors.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setColors([])}
                      className="text-xs font-semibold text-rose-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Clear Colors
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddColor();
                      }
                    }}
                    placeholder="Add color (e.g. Matte Black, Sage Green)"
                    className="flex-1 h-9 px-3 rounded-lg border border-stone-300 bg-white text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddColor}
                    className="px-3 h-9 rounded-lg bg-white border border-stone-300 hover:border-slate-900 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {colors.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {colors.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-stone-200 text-xs font-medium text-slate-800"
                      >
                        {c}
                        <button
                          type="button"
                          aria-label={`Remove color ${c}`}
                          onClick={() =>
                            setColors((prev) => prev.filter((item) => item !== c))
                          }
                          className="text-stone-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Gallery Images */}
              <div className="md:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Product Images ({images.length} selected)
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Paste additional image URL (optional)"
                    className="flex-1 h-9 px-3 rounded-lg border border-stone-300 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3 h-9 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    Add Photo
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {images.map((img, idx) => (
                      <div
                        key={`${img.slice(0, 32)}-${idx}`}
                        className="relative aspect-4/3 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 group"
                      >
                        <ResilientImage
                          src={img}
                          alt={`Product preview ${idx + 1}`}
                          fallbackSrc={CATEGORY_FALLBACK_IMAGES[category]}
                        />
                        <button
                          type="button"
                          aria-label={`Remove image ${idx + 1}`}
                          onClick={() =>
                            setImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-white/90 text-slate-800 hover:text-rose-600 flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-200">
              <div className="text-xs text-stone-600 tabular-nums">
                Listing price with {adminSettings.markupPercent}% markup:{' '}
                <span className="font-bold text-slate-900">
                  {formatINR(
                    getListingPrice(
                      Number(supplierBasePrice) || 0,
                      adminSettings.markupPercent
                    )
                  )}
                </span>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{editingId ? 'Save Changes' : 'Publish to Storefront'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: Catalog List */}
      {activeTab === 'catalog' && (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="divide-y divide-stone-200">
            {products.map((p) => {
              const listing = getListingPrice(
                p.supplier_base_price,
                adminSettings.markupPercent
              );
              return (
                <div
                  key={p.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-12 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                      <ResilientImage src={p.image_url} alt={p.title} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {p.title}
                      </div>
                      <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 tabular-nums">
                        <span>{p.category}</span>
                        <span>·</span>
                        <span>Base {formatINR(p.supplier_base_price)}</span>
                        <span>·</span>
                        <span>List {formatINR(listing)}</span>
                        <span>·</span>
                        <span>
                          {p.sizes && p.sizes.length > 0
                            ? `Sizes: ${p.sizes.join(', ')}`
                            : 'No size needed'}
                        </span>
                        {p.colors && p.colors.length > 0 && (
                          <>
                            <span>·</span>
                            <span>Colors: {p.colors.join(', ')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {p.product_link && (
                      <a
                        href={p.product_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:text-slate-900"
                        title="Open supplier link"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => startEditProduct(p)}
                      className="px-3 py-1.5 rounded-lg border border-stone-200 hover:border-slate-900 text-xs font-semibold text-slate-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(p.id)}
                      className="p-2 rounded-lg border border-stone-200 hover:border-rose-300 text-stone-500 hover:text-rose-600 cursor-pointer"
                      aria-label={`Delete ${p.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Orders Management */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="p-10 text-center bg-white border border-stone-200 rounded-xl text-sm text-stone-500">
              No customer orders placed yet. Orders placed from the Storefront will appear here for supplier dispatch.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-stone-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Order #{order.id} · {order.customer_name}
                    </div>
                    <div className="text-xs text-stone-500 tabular-nums">
                      {new Date(order.created_at).toLocaleString('en-IN')} ·{' '}
                      {order.payment_method === 'COD' ? 'Cash on Delivery' : 'Online UPI'} ·{' '}
                      Paid {formatINR(order.final_paid_amount)} · Profit{' '}
                      <span className="text-emerald-700 font-semibold">
                        {formatINR(order.net_profit)}
                      </span>
                    </div>
                  </div>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                    }
                    className="h-9 px-3 rounded-lg border border-stone-300 text-xs font-semibold text-slate-900 bg-white focus:border-slate-900 focus:outline-none"
                  >
                    {ORDER_STATUS_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs text-stone-600 space-y-1">
                  {order.items.map((item, i) => (
                    <div key={`${item.productId}-${i}`} className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">
                        {item.quantity}x {item.title}
                      </span>
                      {item.selectedSize && <span>· Size: {item.selectedSize}</span>}
                      {item.selectedColor && <span>· Color: {item.selectedColor}</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: Markup & Settlement */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-stone-200 rounded-xl p-6 max-w-xl space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Pricing Markup &amp; Payout Settings
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Store Display Name
            </label>
            <input
              type="text"
              value={storeNameInput}
              onChange={(e) => setStoreNameInput(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Default Store Markup (%)
            </label>
            <input
              type="number"
              min="0"
              max="200"
              value={markupInput}
              onChange={(e) => setMarkupInput(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Settlement UPI ID
            </label>
            <input
              type="text"
              value={upiInput}
              onChange={(e) => setUpiInput(e.target.value)}
              placeholder="yourname@okaxis"
              className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              Save Settings
            </button>
            {settingsSaved && (
              <span className="text-xs font-semibold text-emerald-700">
                Settings saved (Total revenue tracked: {formatINR(totalRevenue)})
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
