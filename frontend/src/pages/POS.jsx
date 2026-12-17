import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import PosShell from '../components/layout/PosShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import PaymentModal from '../components/modals/PaymentModal';
import ReceiptModal from '../components/modals/ReceiptModal';
import QuickCustomerDrawer from '../components/drawers/QuickCustomerDrawer';
import ProductImage from '../components/common/ProductImage';
import { Skeleton } from '../components/common/Skeleton';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { catalogService } from '../services/catalog.service';
import { customersService } from '../services/customers.service';
import { ordersService } from '../services/orders.service';
import { settingsService } from '../services/settings.service';
import { formatPHP } from '../utils/formatters';

export function POS({ onNavigate }) {
  const { user, loginAsAdmin, loginAsBarista, isAdmin } = useAuth();
  const {
    items: cartItems,
    customer,
    setCustomer,
    discountPct,
    setDiscountPct,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totals,
  } = useCart();
  const { success, warning, error: showError } = useToast();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Customer search dropdown state
  const [showCustDropdown, setShowCustDropdown] = useState(false);
  const [custSearchTerm, setCustSearchTerm] = useState('');
  const [customersList, setCustomersList] = useState([]);
  const [showQuickCustDrawer, setShowQuickCustDrawer] = useState(false);

  // Store Configuration: Discount tiers & QR code
  const [discountTiers, setDiscountTiers] = useState([
    { id: '1', label: 'None', percentage: 0 },
    { id: '2', label: 'Promo', percentage: 5 },
    { id: '3', label: 'Regular', percentage: 10 },
    { id: '4', label: 'Staff', percentage: 15 },
    { id: '5', label: 'Senior / PWD', percentage: 20 },
  ]);
  const [storeQrImage, setStoreQrImage] = useState(null);
  const [storeQrCodes, setStoreQrCodes] = useState([]);
  const [showCustomDiscount, setShowCustomDiscount] = useState(false);

  // Modals state
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [completedOrderData, setCompletedOrderData] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Load catalog & store settings data
  const loadCatalog = async () => {
    try {
      setLoading(true);
      const [catsRes, prodsRes, settingsRes] = await Promise.all([
        catalogService.getCategories(),
        catalogService.getProducts({ is_active: true }),
        settingsService.getSettings().catch(() => null),
      ]);
      if (catsRes?.success) setCategories(catsRes.data);
      if (prodsRes?.success) setProducts(prodsRes.data);
      if (settingsRes?.success && settingsRes.data) {
        if (settingsRes.data.discount_tiers && Array.isArray(settingsRes.data.discount_tiers)) {
          setDiscountTiers(settingsRes.data.discount_tiers);
        }
        if (settingsRes.data.qr_codes && Array.isArray(settingsRes.data.qr_codes) && settingsRes.data.qr_codes.length > 0) {
          setStoreQrCodes(settingsRes.data.qr_codes);
          const def = settingsRes.data.qr_codes.find((q) => q.is_default) || settingsRes.data.qr_codes[0];
          setStoreQrImage(def?.image_url || null);
        } else if (settingsRes.data.qr_image_url) {
          const legacy = [
            {
              id: 'qr-legacy-1',
              provider: 'GCash / Maya',
              account_name: settingsRes.data.store_name || 'Copper Crema Coffee',
              account_number: settingsRes.data.phone || '',
              image_url: settingsRes.data.qr_image_url,
              is_default: true,
            },
          ];
          setStoreQrCodes(legacy);
          setStoreQrImage(settingsRes.data.qr_image_url);
        }
      }
    } catch (err) {
      showError('Failed to load menu', err.message || 'Unable to connect to backend.');
    } finally {
      setLoading(false);
    }
  };

  // Live reload store QR settings whenever opening payment modal
  const handleOpenPayment = async () => {
    if (cartItems.length === 0) {
      showError('Cart is Empty', 'Please add items to ticket before checkout.');
      return;
    }
    try {
      const settingsRes = await settingsService.getSettings().catch(() => null);
      if (settingsRes?.success && settingsRes.data) {
        if (settingsRes.data.qr_codes && Array.isArray(settingsRes.data.qr_codes) && settingsRes.data.qr_codes.length > 0) {
          setStoreQrCodes(settingsRes.data.qr_codes);
          const def = settingsRes.data.qr_codes.find((q) => q.is_default) || settingsRes.data.qr_codes[0];
          setStoreQrImage(def?.image_url || null);
        } else if (settingsRes.data.qr_image_url) {
          const legacy = [
            {
              id: 'qr-legacy-1',
              provider: 'GCash / Maya',
              account_name: settingsRes.data.store_name || 'Copper Crema Coffee',
              account_number: settingsRes.data.phone || '',
              image_url: settingsRes.data.qr_image_url,
              is_default: true,
            },
          ];
          setStoreQrCodes(legacy);
          setStoreQrImage(settingsRes.data.qr_image_url);
        }
      }
    } catch {}
    setIsPaymentOpen(true);
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  // Filter products by active category & search query
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesCategory =
        selectedCategoryId === 'ALL' || prod.category_id === selectedCategoryId;
      const matchesSearch =
        !deferredSearchQuery.trim() ||
        prod.name.toLowerCase().includes(deferredSearchQuery.toLowerCase()) ||
        prod.sku.toLowerCase().includes(deferredSearchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategoryId, deferredSearchQuery]);

  // Inventory snapshot counts
  const stockSnapshot = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outStock = 0;

    products.forEach((p) => {
      if (p.stock_quantity <= 0) {
        outStock++;
      } else if (p.stock_quantity <= p.reorder_level) {
        lowStock++;
      } else {
        inStock++;
      }
    });

    return { inStock, lowStock, outStock };
  }, [products]);

  // Customer phone / name search with debounce and race-condition prevention
  useEffect(() => {
    if (!showCustDropdown) return;
    let isActive = true;

    const timer = setTimeout(() => {
      customersService
        .getCustomers({ search: custSearchTerm, limit: 10 })
        .then((res) => {
          if (isActive && res?.success) setCustomersList(res.data);
        })
        .catch(() => {});
    }, 200);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [showCustDropdown, custSearchTerm]);

  // Checkout submission
  const handleCompleteSale = async (paymentDetails) => {
    try {
      setIsSubmittingOrder(true);
      const payload = {
        items: cartItems.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
        customer_id: customer?.id || null,
        payment_method_code: paymentDetails.payment_method_code,
        discount_pct: discountPct,
        amount_tendered: paymentDetails.amount_tendered,
        card_auth_ref: paymentDetails.card_auth_ref,
      };

      const res = await ordersService.createOrder(payload);

      if (res?.success && res.data) {
        success('Sale Completed!', `Order #${res.data.order.order_number} recorded.`);
        setCompletedOrderData(res.data);
        setIsPaymentOpen(false);
        setIsReceiptOpen(true);
        clearCart();
        loadCatalog(); // Refresh stock quantities in real time
      }
    } catch (err) {
      showError('Checkout Failed', err.message || 'Transaction could not be completed.');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleStartNewOrder = () => {
    setIsReceiptOpen(false);
    setCompletedOrderData(null);
  };

  return (
    <PosShell
      cashierName={user?.name || 'Jane Doe'}
      stationName="Station 01 (Main Bar)"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onBackofficeClick={() => onNavigate && onNavigate('sales')}
      onLogout={() => onNavigate && onNavigate('logout')}
    >

      {/* Register status bar */}
      <div className="bg-[#1F2937] text-xs text-slate-300 px-5 py-1.5 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Online Register Active</span>
          <span className="text-slate-500">•</span>
          <span className="text-amber-300 font-semibold">
            Logged in as {user?.name ? `${user.name} (${user?.role_name || user?.role_code || 'Cashier'})` : (user?.role_name || user?.role_code || 'Cashier')}
          </span>
        </div>
      </div>

      {/* Categories Filter Ribbon */}
      <div className="flex items-center gap-2 px-5 py-2.5 bg-white border-b border-[#E7E5E4] overflow-x-auto select-none">
        <button
          onClick={() => setSelectedCategoryId('ALL')}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
            selectedCategoryId === 'ALL'
              ? 'bg-[#0F766E] text-white shadow-sm'
              : 'bg-white border border-[#E7E5E4] text-[#57534E] hover:border-slate-400'
          }`}
        >
          All Items ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
              selectedCategoryId === cat.id
                ? 'bg-[#0F766E] text-white shadow-sm'
                : 'bg-white border border-[#E7E5E4] text-[#57534E] hover:border-slate-400'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Live Stock Snapshot Strip */}
      <div className="flex items-center gap-6 px-5 py-1.5 bg-[#FAFAF9] border-b border-[#E7E5E4] text-xs font-semibold text-[#57534E]">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#059669]"></span>
          <span>{stockSnapshot.inStock} In Stock</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#D97706]"></span>
          <span>{stockSnapshot.lowStock} Low Stock</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#DC2626]"></span>
          <span>{stockSnapshot.outStock} Out of Stock</span>
        </div>
      </div>

      {/* Main Terminal Body */}
      <div className="flex flex-1 min-h-0">
        {/* Product Catalog Grid (Scrollable) */}
        <div className="flex-1 p-5 overflow-y-auto">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white border border-[#E7E5E4] rounded-xl overflow-hidden shadow-xs space-y-3 p-3">
                  <Skeleton className="h-24 w-full rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <div className="flex justify-between items-center pt-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-4 w-12 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 space-y-2">
              <SvgIcon name="search" size={32} />
              <p className="text-sm">No products found matching your search or category filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((prod) => {
                const isOutOfStock = prod.stock_quantity <= 0;
                const isLowStock = prod.stock_quantity > 0 && prod.stock_quantity <= prod.reorder_level;

                return (
                  <button
                    key={prod.id}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => addItem(prod)}
                    className={`bg-white border border-[#E7E5E4] rounded-xl overflow-hidden text-left shadow-sm hover:shadow-md transition-all active:scale-[0.98] touch-manipulation flex flex-col justify-between ${
                      isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#D97706]'
                    }`}
                  >
                    {/* Thumbnail banner with Coffee Bean Fallback */}
                    <div className="h-24 bg-[#F5F0E8] relative flex items-center justify-center text-[#92400E] overflow-hidden">
                      <ProductImage
                        src={prod.image_url}
                        alt={prod.name}
                        className="w-full h-full border-0"
                        rounded="rounded-none"
                        iconSize={28}
                      />
                      <span className="absolute top-2 right-2 bg-white/95 px-2 py-0.5 rounded-full text-[10.5px] font-bold text-slate-600 shadow-xs border border-slate-200 z-10">
                        {prod.category_name}
                      </span>
                    </div>

                    {/* Product Details */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="font-bold text-sm text-slate-800 line-clamp-2 h-10 leading-tight">
                          {prod.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-1">
                          SKU: {prod.sku} • Stock: {prod.stock_quantity}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#F1F0EF]">
                        <div className="font-mono font-bold text-[#0D5C75] text-base">
                          {formatPHP(prod.selling_price)}
                        </div>
                        <Badge
                          variant={
                            isOutOfStock ? 'out_of_stock' : isLowStock ? 'low_stock' : 'in_stock'
                          }
                        >
                          {isOutOfStock ? 'Out' : `${prod.stock_quantity} left`}
                        </Badge>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Cart Dock (400px fixed width) */}
        <div className="w-[400px] flex-shrink-0 bg-white border-l border-[#E7E5E4] flex flex-col shadow-lg z-10">
          {/* Customer Attachment Header */}
          <div className="p-4 border-b border-[#E7E5E4] relative">
            {customer ? (
              <div className="flex items-center justify-between bg-[#F0FDFA] border border-[#0F766E]/30 p-2.5 rounded-lg text-xs">
                <div className="flex items-center gap-2 text-[#0D5C75] font-semibold">
                  <SvgIcon name="user" size={16} />
                  <div>
                    <div>{customer.name}</div>
                    <div className="text-[10px] text-[#0F766E]">
                      {customer.phone} • {customer.loyalty_points || 0} pts
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomer(null)}
                  className="p-1 text-slate-400 hover:text-red-600 rounded"
                  title="Detach Customer"
                >
                  <SvgIcon name="x" size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <button
                    type="button"
                    onClick={() => setShowCustDropdown(!showCustDropdown)}
                    className="w-full text-left px-3 py-2 border border-[#D6D3D1] rounded-lg text-xs bg-[#FAFAF9] text-slate-600 flex items-center justify-between hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <SvgIcon name="user" size={14} className="text-slate-400" />
                      <span>Walk-In Customer (Guest)</span>
                    </span>
                    <SvgIcon name="chevron-down" size={14} />
                  </button>

                  {/* Customer Search Dropdown */}
                  {showCustDropdown && (
                    <div className="absolute top-11 left-0 right-0 bg-white border border-[#E7E5E4] rounded-lg shadow-xl z-30 p-2 space-y-2">
                      <input
                        type="text"
                        autoFocus
                        placeholder="Search name or phone..."
                        value={custSearchTerm}
                        onChange={(e) => setCustSearchTerm(e.target.value)}
                        className="w-full p-2 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                      />
                      <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
                        {customersList.length === 0 ? (
                          <div className="p-2 text-center text-slate-400 text-[11px]">
                            No registered customers found.
                          </div>
                        ) : (
                          customersList.map((cust) => (
                            <button
                              key={cust.id}
                              type="button"
                              onClick={() => {
                                setCustomer(cust);
                                setShowCustDropdown(false);
                                setCustSearchTerm('');
                              }}
                              className="w-full text-left p-2 hover:bg-[#F0FDFA] flex items-center justify-between"
                            >
                              <div>
                                <div className="font-semibold text-slate-800">{cust.name}</div>
                                <div className="text-[10px] text-slate-500">{cust.phone}</div>
                              </div>
                              <span className="font-mono text-[11px] font-bold text-[#0D5C75]">
                                {cust.loyalty_points || 0} pts
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  variant="copper"
                  size="sm"
                  onClick={() => setShowQuickCustDrawer(true)}
                  className="flex items-center gap-1 text-xs whitespace-nowrap"
                >
                  <SvgIcon name="plus" size={14} />
                  <span>New</span>
                </Button>
              </div>
            )}
          </div>

          {/* Cart Line Items List */}
          <div className="flex-1 overflow-y-auto p-4 divide-y divide-[#F1F0EF]">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400 space-y-2">
                <SvgIcon name="shopping-cart" size={36} className="text-slate-300" />
                <div className="text-sm font-semibold text-slate-600">Your cart is empty</div>
                <div className="text-xs text-slate-400">
                  Tap any item from the catalog on the left to add it to the ticket.
                </div>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.product.id}
                  className="py-3 flex items-start justify-between gap-3 text-xs animate-in fade-in slide-in-from-right-2 duration-150"
                >
                  <div className="flex-1">
                    <div className="font-bold text-slate-800 text-sm">{item.product.name}</div>
                    <div className="text-slate-400 font-mono text-[11px] mt-0.5">
                      {formatPHP(item.unit_price)} each
                    </div>
                    {/* Stepper Controls */}
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, -1)}
                        className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 active:bg-slate-200 active:scale-90 transition-all font-bold text-sm touch-manipulation select-none"
                        aria-label={`Decrease quantity of ${item.product.name}`}
                      >
                        -
                      </button>
                      <span className="w-7 text-center font-mono font-bold text-slate-800 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, 1)}
                        className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 active:bg-slate-200 active:scale-90 transition-all font-bold text-sm touch-manipulation select-none"
                        aria-label={`Increase quantity of ${item.product.name}`}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                      {formatPHP(item.line_total)}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id)}
                      className="mt-2 text-slate-300 hover:text-red-600 p-1.5 rounded inline-block"
                      title="Remove Item"
                      aria-label={`Remove ${item.product.name} from cart`}
                    >
                      <SvgIcon name="trash" size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer: Discount Selector, VAT, Totals, Action Buttons */}
          <div className="p-4 bg-[#FAFAF9] border-t border-[#E7E5E4] space-y-3">
            {/* Configurable Discount Presets from Store Settings */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 font-semibold">Discount:</span>
                <div className="flex items-center gap-1 flex-wrap justify-end">
                  {discountTiers.map((tier) => (
                    <button
                      key={tier.id || tier.label}
                      type="button"
                      onClick={() => {
                        setDiscountPct(tier.percentage);
                        setShowCustomDiscount(false);
                      }}
                      title={`${tier.label} (${tier.percentage}%)`}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono transition-all ${
                        discountPct === tier.percentage && !showCustomDiscount
                          ? 'bg-[#D97706] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-400'
                      }`}
                    >
                      {tier.label ? `${tier.label} ${tier.percentage}%` : `${tier.percentage}%`}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowCustomDiscount(!showCustomDiscount)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono transition-all ${
                      showCustomDiscount
                        ? 'bg-[#0F766E] text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    Custom %
                  </button>
                </div>
              </div>

              {/* Optional Custom Discount Percentage Input */}
              {showCustomDiscount && (
                <div className="flex items-center justify-end gap-2 text-xs pt-1">
                  <span className="text-stone-500 font-medium">Custom Discount Rate:</span>
                  <div className="relative w-20">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={discountPct}
                      onChange={(e) =>
                        setDiscountPct(
                          Math.min(100, Math.max(0, parseFloat(e.target.value) || 0))
                        )
                      }
                      className="w-full px-2 py-1 text-xs font-mono font-bold border border-stone-300 rounded bg-white pr-5 text-right focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                    />
                    <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      %
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({totals.totalItemsCount} items)</span>
                <span className="font-mono">{formatPHP(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-amber-800">
                  <span>Discount ({totals.discountPct}%)</span>
                  <span className="font-mono">-{formatPHP(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>12% Statutory VAT (Included)</span>
                <span className="font-mono">{formatPHP(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#E7E5E4]">
                <span className="font-extrabold text-sm text-slate-900 tracking-tight">TOTAL DUE</span>
                <span className="font-mono font-black text-2xl text-[#0D5C75]">
                  {formatPHP(totals.totalAmount)}
                </span>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="space-y-2 pt-1">
              <Button
                variant="copper"
                size="lg"
                className="w-full uppercase tracking-wider font-extrabold flex items-center justify-center gap-2"
                disabled={cartItems.length === 0}
                onClick={handleOpenPayment}
              >
                <SvgIcon name="check" size={18} />
                <span>Proceed to Payment</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="w-full text-slate-600"
                disabled={cartItems.length === 0}
                onClick={clearCart}
              >
                Clear Cart
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Tender Centered Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        totalAmount={totals.totalAmount}
        onComplete={handleCompleteSale}
        isSubmitting={isSubmittingOrder}
        qrImageUrl={storeQrImage}
        qrCodes={storeQrCodes}
      />

      {/* 80mm ESC/POS Thermal Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        orderData={completedOrderData}
        onNewOrder={handleStartNewOrder}
      />

      {/* Quick Customer Drawer */}
      <QuickCustomerDrawer
        isOpen={showQuickCustDrawer}
        onClose={() => setShowQuickCustDrawer(false)}
        onCustomerCreated={(newCust) => setCustomer(newCust)}
      />
    </PosShell>
  );
}

export default POS;
