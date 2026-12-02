import React, { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import {
  AdminSettings,
  AppView,
  CartItem,
  Order,
  OrderStatus,
  Product,
  ReturnPolicyType,
  UserProfile,
} from './types';
import { storage } from './utils/storage';
import { Storefront } from './components/Storefront';
import { AdminPanel } from './components/AdminPanel';
import { CartCheckoutModal } from './components/CartCheckoutModal';
import {
  OrdersView,
  ProfileView,
  WishlistView,
} from './components/SecondaryViews';

export default function App() {
  const [view, setView] = useState<AppView>('store');
  const [products, setProducts] = useState<Product[]>(() =>
    storage.getProducts()
  );
  const [cart, setCart] = useState<CartItem[]>(() => storage.getCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    storage.getWishlist()
  );
  const [orders, setOrders] = useState<Order[]>(() => storage.getOrders());
  const [profile, setProfile] = useState<UserProfile>(() =>
    storage.getProfile()
  );
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() =>
    storage.getAdminSettings()
  );
  const [isBagOpen, setIsBagOpen] = useState(false);

  useEffect(() => storage.setProducts(products), [products]);
  useEffect(() => storage.setCart(cart), [cart]);
  useEffect(() => storage.setWishlist(wishlistIds), [wishlistIds]);
  useEffect(() => storage.setOrders(orders), [orders]);
  useEffect(() => storage.setProfile(profile), [profile]);
  useEffect(() => storage.setAdminSettings(adminSettings), [adminSettings]);

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToCart = (
    product: Product,
    options: {
      selectedSize?: string;
      selectedColor?: string;
      returnPolicy: ReturnPolicyType;
      openCheckoutImmediately?: boolean;
    }
  ) => {
    const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;
    const hasColors = Array.isArray(product.colors) && product.colors.length > 0;

    const cleanSize = hasSizes
      ? options.selectedSize || product.sizes![0]
      : undefined;
    const cleanColor = hasColors
      ? options.selectedColor || product.colors![0]
      : undefined;

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.selectedSize === cleanSize &&
          item.selectedColor === cleanColor &&
          (item.returnPolicy || 'ALL_ISSUE_EASY') === options.returnPolicy
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: 1,
          selectedSize: cleanSize,
          selectedColor: cleanColor,
          returnPolicy: options.returnPolicy,
        },
      ];
    });

    if (options.openCheckoutImmediately) {
      setIsBagOpen(true);
    }
  };

  const handleUpdateQuantity = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, idx) =>
          idx === index
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePlaceOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleAddProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setView('store')}
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            HomeShop
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            {(
              [
                { id: 'store', label: 'Store' },
                { id: 'orders', label: 'Orders' },
                { id: 'wishlist', label: 'Saved' },
                { id: 'admin', label: 'Supplier Studio' },
                { id: 'profile', label: 'Account' },
              ] as const
            ).map((navItem) => (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setView(navItem.id)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                  view === navItem.id
                    ? 'text-slate-900 border-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag ({totalBagCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-stone-600"
        >
          {(
            [
              { id: 'store', label: 'Store' },
              { id: 'orders', label: 'Orders' },
              { id: 'wishlist', label: 'Saved' },
              { id: 'admin', label: 'Supplier Studio' },
              { id: 'profile', label: 'Account' },
            ] as const
          ).map((navItem) => (
            <button
              key={navItem.id}
              type="button"
              onClick={() => setView(navItem.id)}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                view === navItem.id
                  ? 'text-slate-900 font-bold underline underline-offset-4'
                  : 'hover:text-slate-900'
              }`}
            >
              {navItem.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {view === 'store' && (
          <Storefront
            products={products}
            markupPercent={adminSettings.markupPercent}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onNavigateToAdmin={() => setView('admin')}
          />
        )}

        {view === 'admin' && (
          <AdminPanel
            products={products}
            orders={orders}
            adminSettings={adminSettings}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateSettings={setAdminSettings}
          />
        )}

        {view === 'orders' && <OrdersView orders={orders} />}

        {view === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            markupPercent={adminSettings.markupPercent}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={(product) =>
              handleAddToCart(product, {
                returnPolicy: 'ALL_ISSUE_EASY',
                openCheckoutImmediately: false,
              })
            }
          />
        )}

        {view === 'profile' && (
          <ProfileView profile={profile} onUpdateProfile={setProfile} />
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <span>HomeShop · Everyday Curated Commerce</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setView('store')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Storefront
            </button>
            <button
              type="button"
              onClick={() => setView('admin')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Supplier Studio
            </button>
            <button
              type="button"
              onClick={() => setView('orders')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Track Orders
            </button>
          </div>
        </div>
      </footer>

      <CartCheckoutModal
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        cart={cart}
        products={products}
        markupPercent={adminSettings.markupPercent}
        profile={profile}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => setView('orders')}
      />
    </div>
  );
}
