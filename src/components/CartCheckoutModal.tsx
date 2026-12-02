import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  DeliveryAddress,
  Order,
  OrderItemSnapshot,
  PaymentMethod,
  Product,
  UserProfile,
} from '../types';
import {
  RETURN_POLICY_EXTRA_DISCOUNT_PERCENT,
  formatINR,
  getAppDiscountPercent,
  getFinalUnitPrice,
  getListingPrice,
} from '../utils/storage';
import { ResilientImage } from './ResilientImage';

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  markupPercent: number;
  profile: UserProfile;
  onUpdateQuantity: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onPlaceOrder: (order: Order) => void;
  onViewOrders: () => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  markupPercent,
  profile,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onViewOrders,
}) => {
  const defaultAddress: DeliveryAddress = profile.addresses[0] || {
    id: 'addr-1',
    label: 'Home',
    fullName: profile.fullName,
    mobile: profile.mobile,
    street: '42, Green Park Residency',
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122001',
  };

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState(defaultAddress.fullName);
  const [customerMobile, setCustomerMobile] = useState(defaultAddress.mobile);
  const [street, setStreet] = useState(defaultAddress.street);
  const [city, setCity] = useState(defaultAddress.city);
  const [stateName, setStateName] = useState(defaultAddress.state);
  const [pincode, setPincode] = useState(defaultAddress.pincode);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [placedOrderId, setPlacedOrderId] = useState('');

  const lineItems = useMemo(() => {
    return cart
      .map((item, idx) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;

        const hasSizes =
          Array.isArray(product.sizes) && product.sizes.length > 0;
        const hasColors =
          Array.isArray(product.colors) && product.colors.length > 0;

        const listingPrice = getListingPrice(
          product.supplier_base_price,
          markupPercent
        );
        const appDisc = getAppDiscountPercent(product.id);
        const baseFinal = getFinalUnitPrice(
          product.supplier_base_price,
          markupPercent,
          product.id
        );
        const unitFinal =
          item.returnPolicy === 'WRONG_DEFECTED_ONLY'
            ? Math.round(
                baseFinal * (1 - RETURN_POLICY_EXTRA_DISCOUNT_PERCENT / 100)
              )
            : baseFinal;

        return {
          idx,
          item,
          product,
          listingPrice,
          appDisc,
          unitFinal,
          displaySize: hasSizes ? item.selectedSize : undefined,
          displayColor: hasColors ? item.selectedColor : undefined,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products, markupPercent]);

  const totals = useMemo(() => {
    let listingTotal = 0;
    let finalTotal = 0;
    let baseCostTotal = 0;

    for (const row of lineItems) {
      listingTotal += row.listingPrice * row.item.quantity;
      finalTotal += row.unitFinal * row.item.quantity;
      baseCostTotal += row.product.supplier_base_price * row.item.quantity;
    }

    return {
      listingTotal,
      finalTotal,
      savings: Math.max(0, listingTotal - finalTotal),
      baseCostTotal,
      netProfit: Math.max(0, finalTotal - baseCostTotal),
    };
  }, [lineItems]);

  if (!isOpen) return null;

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (lineItems.length === 0) return;

    const orderId = `HS-${Math.floor(100000 + Math.random() * 900000)}`;
    const snapshots: OrderItemSnapshot[] = lineItems.map((row) => ({
      productId: row.product.id,
      title: row.product.title,
      category: row.product.category,
      image_url: row.product.image_url,
      quantity: row.item.quantity,
      selectedSize: row.displaySize,
      selectedColor: row.displayColor,
      returnPolicy: row.item.returnPolicy || 'ALL_ISSUE_EASY',
      listing_price: row.listingPrice,
      app_discount_percent: row.appDisc,
      final_unit_price: row.unitFinal,
      supplier_base_price: row.product.supplier_base_price,
      product_link: row.product.product_link,
    }));

    const order: Order = {
      id: orderId,
      created_at: new Date().toISOString(),
      customer_name: customerName.trim() || profile.fullName,
      customer_mobile: customerMobile.trim() || profile.mobile,
      customer_email: profile.email,
      delivery_address: {
        id: `addr-${Date.now()}`,
        label: 'Delivery',
        fullName: customerName.trim() || profile.fullName,
        mobile: customerMobile.trim() || profile.mobile,
        street: street.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
      },
      items: snapshots,
      listing_total: totals.listingTotal,
      app_discount_amount: totals.savings,
      app_discount_percent_avg:
        totals.listingTotal > 0
          ? Math.round((totals.savings / totals.listingTotal) * 100)
          : 0,
      final_paid_amount: totals.finalTotal,
      supplier_base_cost_total: totals.baseCostTotal,
      net_profit: totals.netProfit,
      payment_method: paymentMethod,
      payment_reference:
        paymentMethod === 'ONLINE_UPI_RAZORPAY'
          ? `UPI-${Date.now().toString().slice(-6)}`
          : undefined,
      status: 'Order Placed',
      is_new_for_admin: true,
    };

    onPlaceOrder(order);
    setPlacedOrderId(orderId);
    setStep('confirmed');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-stone-200 shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-slate-900" />
            <h2 className="text-base font-bold text-slate-900">
              {step === 'bag'
                ? `Your Bag (${lineItems.reduce((s, r) => s + r.item.quantity, 0)})`
                : step === 'checkout'
                  ? 'Delivery & Payment'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={() => {
              setStep('bag');
              onClose();
            }}
            className="p-2 rounded-lg text-stone-500 hover:text-slate-900 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-emerald-700" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900">
                  Order #{placedOrderId} Confirmed
                </h3>
                <p className="text-sm text-stone-600">
                  Your order is queued for supplier dispatch to {city}, {pincode}.
                </p>
              </div>
              <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    onClose();
                    onViewOrders();
                  }}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                >
                  Track Order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('bag');
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-lg border border-stone-300 text-slate-800 text-sm font-semibold cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : lineItems.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900">
                Your bag is empty
              </p>
              <p className="text-xs text-stone-500">
                Add clothing, footwear, or everyday gadgets from the storefront.
              </p>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-4">
              {lineItems.map((row) => (
                <div
                  key={`${row.product.id}-${row.displaySize || ''}-${row.displayColor || ''}-${row.idx}`}
                  className="p-3.5 rounded-xl border border-stone-200 flex gap-3.5"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                    <ResilientImage
                      src={row.product.image_url}
                      alt={row.product.title}
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                        {row.product.title}
                      </h3>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => onRemoveItem(row.idx)}
                        className="text-stone-400 hover:text-rose-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {(row.displaySize || row.displayColor) && (
                      <div className="text-xs text-stone-500">
                        {row.displaySize && `Size: ${row.displaySize}`}
                        {row.displaySize && row.displayColor && ' · '}
                        {row.displayColor && `Color: ${row.displayColor}`}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center border border-stone-300 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => onUpdateQuantity(row.idx, -1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold tabular-nums">
                          {row.item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => onUpdateQuantity(row.idx, 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(row.unitFinal * row.item.quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form
              id="checkout-form"
              onSubmit={handleConfirmOrder}
              className="space-y-4"
            >
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span>Delivery Address</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="h-10 px-3 rounded-lg border border-stone-300 text-sm focus:border-slate-900 focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                  placeholder="10-digit Mobile"
                  className="h-10 px-3 rounded-lg border border-stone-300 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                />
              </div>

              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="House No, Street, Locality"
                className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm focus:border-slate-900 focus:outline-none"
              />

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="h-10 px-3 rounded-lg border border-stone-300 text-sm focus:border-slate-900 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className="h-10 px-3 rounded-lg border border-stone-300 text-sm focus:border-slate-900 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Pincode"
                  className="h-10 px-3 rounded-lg border border-stone-300 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="pt-2 space-y-2">
                <div className="text-xs font-bold text-slate-900">
                  Payment Method
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-3 rounded-lg border text-left flex items-center gap-2 cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'border-slate-900 bg-stone-50'
                        : 'border-stone-200'
                    }`}
                  >
                    <Truck className="w-4 h-4 text-slate-700 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Cash on Delivery
                      </div>
                      <div className="text-xs text-stone-500">Pay at door</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ONLINE_UPI_RAZORPAY')}
                    className={`p-3 rounded-lg border text-left flex items-center gap-2 cursor-pointer ${
                      paymentMethod === 'ONLINE_UPI_RAZORPAY'
                        ? 'border-slate-900 bg-stone-50'
                        : 'border-stone-200'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-slate-700 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Online UPI
                      </div>
                      <div className="text-xs text-stone-500">Instant pay</div>
                    </div>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {step !== 'confirmed' && lineItems.length > 0 && (
          <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 space-y-3">
            <div className="flex items-center justify-between text-xs text-stone-600 tabular-nums">
              <span>Free Delivery · You save {formatINR(totals.savings)}</span>
              <span className="text-base font-bold text-slate-900">
                Total: {formatINR(totals.finalTotal)}
              </span>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-11 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="h-11 rounded-lg border border-stone-300 bg-white text-sm font-semibold text-slate-800 cursor-pointer"
                >
                  Back to Bag
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="h-11 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Place Order
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
