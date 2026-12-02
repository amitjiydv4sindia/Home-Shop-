import React, { useState } from 'react';
import { Heart, MapPin, PackageCheck, ShoppingBag } from 'lucide-react';
import {
  ORDER_STATUS_STAGES,
  Order,
  Product,
  UserProfile,
} from '../types';
import { formatINR, getFinalUnitPrice } from '../utils/storage';
import { ResilientImage } from './ResilientImage';

export const OrdersView: React.FC<{ orders: Order[] }> = ({ orders }) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
    <h1 className="text-2xl font-bold text-slate-900">Your Orders</h1>

    {orders.length === 0 ? (
      <div className="p-12 text-center bg-white border border-stone-200 rounded-xl space-y-2">
        <PackageCheck className="w-8 h-8 text-stone-400 mx-auto" />
        <p className="text-base font-semibold text-slate-900">No orders yet</p>
        <p className="text-xs text-stone-500">
          Orders placed from the storefront will show live tracking stages here.
        </p>
      </div>
    ) : (
      <div className="space-y-4">
        {orders.map((order) => {
          const currentIdx = ORDER_STATUS_STAGES.indexOf(order.status);
          return (
            <div
              key={order.id}
              className="bg-white border border-stone-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    Order #{order.id}
                  </div>
                  <div className="text-xs text-stone-500 tabular-nums">
                    {new Date(order.created_at).toLocaleDateString('en-IN')} ·{' '}
                    {order.payment_method === 'COD' ? 'Cash on Delivery' : 'Online UPI'}
                  </div>
                </div>
                <div className="text-sm font-bold text-slate-900 tabular-nums">
                  {formatINR(order.final_paid_amount)}
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {ORDER_STATUS_STAGES.map((st, idx) => (
                  <div key={st} className="space-y-1">
                    <div
                      className={`h-1.5 rounded-full ${
                        idx <= currentIdx ? 'bg-emerald-600' : 'bg-stone-200'
                      }`}
                    />
                    <div
                      className={`text-[11px] truncate ${
                        idx <= currentIdx
                          ? 'font-semibold text-slate-900'
                          : 'text-stone-400'
                      }`}
                    >
                      {st}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-1">
                {order.items.map((item, i) => (
                  <div
                    key={`${item.productId}-${i}`}
                    className="flex items-center gap-3"
                  >
                    <div className="w-14 h-11 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                      <ResilientImage src={item.image_url} alt={item.title} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-stone-500 tabular-nums">
                        Qty {item.quantity}
                        {item.selectedSize && ` · Size: ${item.selectedSize}`}
                        {item.selectedColor && ` · Color: ${item.selectedColor}`}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-slate-900 tabular-nums">
                      {formatINR(item.final_unit_price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

export const WishlistView: React.FC<{
  products: Product[];
  wishlistIds: string[];
  markupPercent: number;
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: Product) => void;
}> = ({ products, wishlistIds, markupPercent, onToggleWishlist, onQuickAdd }) => {
  const saved = products.filter((p) => wishlistIds.includes(p.id));
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        Saved Items ({saved.length})
      </h1>

      {saved.length === 0 ? (
        <div className="p-12 text-center bg-white border border-stone-200 rounded-xl space-y-2">
          <Heart className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="text-base font-semibold text-slate-900">
            No saved items yet
          </p>
          <p className="text-xs text-stone-500">
            Tap the heart icon on any storefront product to keep it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-4/3 bg-stone-100">
                <ResilientImage src={p.image_url} alt={p.title} />
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-stone-500">{p.category}</div>
                  <h2 className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {p.title}
                  </h2>
                  <div className="text-sm font-bold text-slate-900 mt-1 tabular-nums">
                    {formatINR(
                      getFinalUnitPrice(
                        p.supplier_base_price,
                        markupPercent,
                        p.id
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(p.id)}
                    className="h-9 rounded-lg border border-stone-300 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(p)}
                    className="h-9 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProfileView: React.FC<{
  profile: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
}> = ({ profile, onUpdateProfile }) => {
  const [fullName, setFullName] = useState(profile.fullName);
  const [mobile, setMobile] = useState(profile.mobile);
  const [email, setEmail] = useState(profile.email);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      fullName: fullName.trim() || profile.fullName,
      mobile: mobile.trim() || profile.mobile,
      email: email.trim() || profile.email,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Account &amp; Addresses</h1>

      <form
        onSubmit={handleSave}
        className="bg-white border border-stone-200 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mobile
            </label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            Save Profile
          </button>
          {saved && (
            <span className="text-xs font-semibold text-emerald-700">
              Profile updated
            </span>
          )}
        </div>
      </form>

      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
        <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-orange-600" />
          <span>Saved Delivery Address</span>
        </div>
        {profile.addresses.map((addr) => (
          <div
            key={addr.id}
            className="p-4 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-700 space-y-0.5"
          >
            <div className="font-semibold text-slate-900">
              {addr.fullName} · {addr.mobile}
            </div>
            <div>
              {addr.street}, {addr.city}, {addr.state} — {addr.pincode}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
