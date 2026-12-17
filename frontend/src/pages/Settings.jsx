import React, { useState, useEffect } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ImageDropzone from '../components/common/ImageDropzone';
import { settingsService } from '../services/settings.service';
import { formatPHP } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const DEFAULT_DISCOUNT_TIERS = [
  { id: '1', label: 'None', percentage: 0 },
  { id: '2', label: 'Promo', percentage: 5 },
  { id: '3', label: 'Regular', percentage: 10 },
  { id: '4', label: 'Staff', percentage: 15 },
  { id: '5', label: 'Senior / PWD', percentage: 20 },
];

export function Settings({ onNavigate }) {
  const { user, isAdmin } = useAuth();
  const { success, error: showError } = useToast();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [storeName, setStoreName] = useState('Copper Crema Coffee');
  const [address, setAddress] = useState('108 Roastworks Blvd, Artisan Quarter');
  const [phone, setPhone] = useState('(02) 8234-BREW');
  const [taxRatePct, setTaxRatePct] = useState('12.00');
  const [receiptHeader, setReceiptHeader] = useState('COPPER CREMA COFFEE\nRoastery & Espresso Bar');
  const [receiptFooter, setReceiptFooter] = useState('Crafted with passion in every cup.\nPlease visit Copper Crema Coffee again!');
  const [paperWidth, setPaperWidth] = useState('80mm');

  // Configurable Discount Tiers
  const [discountTiers, setDiscountTiers] = useState(DEFAULT_DISCOUNT_TIERS);
  const [newTierLabel, setNewTierLabel] = useState('');
  const [newTierPct, setNewTierPct] = useState('');

  // Checkout QR Payment Photos (Multiple Providers: GCash, Maya, QR Ph, etc.)
  const [qrCodes, setQrCodes] = useState([]);
  const [newQrProvider, setNewQrProvider] = useState('GCash');
  const [newQrAccountName, setNewQrAccountName] = useState('');
  const [newQrAccountNumber, setNewQrAccountNumber] = useState('');
  const [newQrImage, setNewQrImage] = useState(null);
  const [isAddingQr, setIsAddingQr] = useState(false);
  const [savingQr, setSavingQr] = useState(false);
  const [previewQrIndex, setPreviewQrIndex] = useState(0);

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const res = await settingsService.getSettings();
        if (res?.success && res.data) {
          const s = res.data;
          setStoreName(s.store_name || 'Copper Crema Coffee');
          setAddress(s.address || '108 Roastworks Blvd, Artisan Quarter');
          setPhone(s.phone || '(02) 8234-BREW');
          setTaxRatePct(String(s.tax_rate_pct ?? '12.00'));
          if (s.receipt_header) setReceiptHeader(s.receipt_header);
          if (s.receipt_footer) setReceiptFooter(s.receipt_footer);
          if (s.discount_tiers && Array.isArray(s.discount_tiers) && s.discount_tiers.length > 0) {
            setDiscountTiers(s.discount_tiers);
          }
          if (s.qr_codes && Array.isArray(s.qr_codes) && s.qr_codes.length > 0) {
            setQrCodes(s.qr_codes);
          } else if (s.qr_image_url) {
            setQrCodes([
              {
                id: 'qr-legacy-1',
                provider: 'GCash / Maya',
                account_name: s.store_name || 'Copper Crema Coffee',
                account_number: s.phone || '',
                image_url: s.qr_image_url,
                is_default: true,
              },
            ]);
          }
        }
      } catch (err) {
        showError('Failed to Load Settings', err.message);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const persistQrCodes = async (updatedList) => {
    try {
      setSavingQr(true);
      setQrCodes(updatedList);
      const defaultItem = updatedList.find((q) => q.is_default) || updatedList[0];
      await settingsService.updateSettings({
        qr_codes: updatedList,
        qr_image_url: defaultItem?.image_url || null,
      });
      success('QR Codes Saved', 'Payment QR codes have been updated and are live at checkout.');
    } catch (err) {
      showError('Failed to Save QR Codes', err.message);
    } finally {
      setSavingQr(false);
    }
  };

  const handleAddQrCode = async (e) => {
    e?.preventDefault();
    if (!newQrProvider.trim()) {
      showError('Provider Required', 'Please enter or select a payment provider (e.g. GCash, Maya).');
      return;
    }
    if (!newQrImage) {
      showError('QR Image Required', 'Please upload or drop a QR code image.');
      return;
    }

    const newEntry = {
      id: `qr-${Date.now()}`,
      provider: newQrProvider.trim(),
      account_name: newQrAccountName.trim() || storeName,
      account_number: newQrAccountNumber.trim(),
      image_url: newQrImage,
      is_default: qrCodes.length === 0,
    };

    const nextList = [...qrCodes, newEntry];
    await persistQrCodes(nextList);

    setNewQrProvider('GCash');
    setNewQrAccountName('');
    setNewQrAccountNumber('');
    setNewQrImage(null);
    setIsAddingQr(false);
  };

  const handleSetDefaultQr = async (id) => {
    const nextList = qrCodes.map((q) => ({
      ...q,
      is_default: q.id === id,
    }));
    await persistQrCodes(nextList);
  };

  const handleRemoveQrCode = async (id) => {
    const nextList = qrCodes.filter((q) => q.id !== id);
    if (nextList.length > 0 && !nextList.some((q) => q.is_default)) {
      nextList[0].is_default = true;
    }
    await persistQrCodes(nextList);
  };

  const handleAddTier = (e) => {
    e.preventDefault();
    const label = newTierLabel.trim();
    const pct = parseFloat(newTierPct);
    if (!label) {
      showError('Validation Error', 'Please enter a name for the discount tier.');
      return;
    }
    if (isNaN(pct) || pct < 0 || pct > 100) {
      showError('Validation Error', 'Discount percentage must be between 0% and 100%.');
      return;
    }

    const newTier = {
      id: Date.now().toString(),
      label,
      percentage: pct,
    };

    setDiscountTiers([...discountTiers, newTier]);
    setNewTierLabel('');
    setNewTierPct('');
  };

  const handleRemoveTier = (id) => {
    if (discountTiers.length <= 1) {
      showError('Cannot Remove', 'At least one discount tier (e.g. 0% None) is required.');
      return;
    }
    setDiscountTiers(discountTiers.filter((t) => t.id !== id));
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    try {
      setSubmitting(true);
      const defaultItem = qrCodes.find((q) => q.is_default) || qrCodes[0];
      const payload = {
        store_name: storeName.trim(),
        address: address.trim(),
        phone: phone.trim(),
        tax_rate_pct: parseFloat(taxRatePct) || 12.00,
        receipt_header: receiptHeader.trim(),
        receipt_footer: receiptFooter.trim(),
        discount_tiers: discountTiers,
        qr_image_url: defaultItem?.image_url || null,
        qr_codes: qrCodes,
      };

      const res = await settingsService.updateSettings(payload);
      if (res?.success) {
        success('Settings Saved', 'Store configuration, discount presets, and QR code updated.');
      }
    } catch (err) {
      showError('Save Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Mock Receipt Sample Calculations for Live Preview (Philippine BIR 12% statutory VAT-inclusive)
  const sampleGrossTotal = 445.00;
  const sampleVatRate = parseFloat(taxRatePct) || 12.00;
  const sampleTax = Math.round((sampleGrossTotal - (sampleGrossTotal / (1 + (sampleVatRate / 100)))) * 100) / 100;
  const sampleSubtotal = Math.round((sampleGrossTotal - sampleTax) * 100) / 100;

  // Cashier RBAC Guard: If not admin, render Access Restricted Screen
  if (!isAdmin) {
    return (
      <AppShell
        currentPath="settings"
        pageTitle="Store Configuration"
        userName={user?.name || 'Jane Santos'}
        userRole={user?.role_name || user?.role_code || 'Cashier / Barista'}
        onNavigate={onNavigate}
      >
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-8 max-w-lg mx-auto my-12 shadow-xs text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-amber-50 rounded-full flex items-center justify-center text-amber-600 border border-amber-200">
            <SvgIcon name="shield" size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Administrator Access Required
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Store configuration, statutory VAT rates, and receipt formatting are restricted to Administrator accounts. Your current profile has front-of-house cashier privileges.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button variant="copper" onClick={() => onNavigate && onNavigate('pos')}>
              <SvgIcon name="terminal" size={16} />
              <span>Go to POS Register</span>
            </Button>
            <Button variant="outline" onClick={() => onNavigate && onNavigate('sales')}>
              <SvgIcon name="sales" size={16} />
              <span>View Sales History</span>
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      currentPath="settings"
      pageTitle="Store Configuration & Identity"
      userName={user?.name || 'Alex Dizon'}
      userRole={user?.role_name || user?.role_code || 'Administrator'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Store &amp; Receipt Configuration
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Customize company identity, statutory 12% VAT taxation, discount presets, payment QR, and 80mm ESC/POS receipts.
            </p>
          </div>

          <Button
            variant="copper"
            className="flex items-center gap-1.5"
            onClick={handleSave}
            disabled={submitting}
          >
            <SvgIcon name="check" size={16} />
            <span>{submitting ? 'Saving...' : 'Save Settings'}</span>
          </Button>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Form Settings (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Store Profile & Location */}
            <form onSubmit={handleSave} className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-5">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 mb-1">
                  Store Profile &amp; Location
                </h3>
                <p className="text-xs text-slate-500">
                  Official store information printed at the top of every physical customer receipt.
                </p>
              </div>

              <Input
                label="Store / Business Name"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Copper Crema Coffee & Roastery"
              />

              <Input
                label="Store Address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="108 Roastworks Blvd, Artisan Quarter"
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Telephone / Mobile"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(02) 8234-BREW"
                />

                <Input
                  label="Statutory Tax Rate (%)"
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={taxRatePct}
                  onChange={(e) => setTaxRatePct(e.target.value)}
                  helperText="Philippine VAT standard: 12.00%"
                />
              </div>
            </form>

            {/* 2. Configurable POS Discount Presets & Tiers */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 mb-1">
                  POS Cart Discount Presets &amp; Tiers
                </h3>
                <p className="text-xs text-slate-500">
                  Configure the quick-discount buttons shown in the POS cart footer. Cashiers click these for 1-touch discounts.
                </p>
              </div>

              {/* Tiers List */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                  <div className="col-span-6">Tier Name</div>
                  <div className="col-span-4">Discount %</div>
                  <div className="col-span-2 text-right">Action</div>
                </div>

                <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden bg-stone-50/50">
                  {discountTiers.map((tier) => (
                    <div key={tier.id} className="grid grid-cols-12 gap-2 items-center px-3 py-2.5 bg-white text-xs">
                      <div className="col-span-6 font-semibold text-slate-800 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span>{tier.label}</span>
                      </div>
                      <div className="col-span-4 font-mono font-bold text-amber-700">
                        {tier.percentage}%
                      </div>
                      <div className="col-span-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveTier(tier.id)}
                          className="text-stone-400 hover:text-rose-600 p-1 rounded transition-colors"
                          title="Remove tier"
                          aria-label={`Remove ${tier.label} discount tier`}
                        >
                          <SvgIcon name="trash" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add New Tier Form */}
              <form onSubmit={handleAddTier} className="p-3 bg-[#FAF8F5] border border-dashed border-[#D6D3D1] rounded-xl space-y-2">
                <div className="text-xs font-bold text-slate-700">Add Discount Tier</div>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Tier Name (e.g. Employee)"
                    value={newTierLabel}
                    onChange={(e) => setNewTierLabel(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs border border-stone-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                  />
                  <div className="relative w-24">
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="100"
                      placeholder="%"
                      value={newTierPct}
                      onChange={(e) => setNewTierPct(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-mono font-bold border border-stone-300 rounded-lg bg-white pr-6 focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                  </div>
                  <Button variant="teal" size="sm" type="submit" className="flex-shrink-0">
                    <SvgIcon name="plus" size={14} />
                    <span>Add Tier</span>
                  </Button>
                </div>
              </form>
            </div>

            {/* 3. Checkout QR Payment Photos (Multiple Providers: GCash / Maya / QR Ph) */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base text-slate-900">
                      Merchant Payment QR Codes
                    </h3>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                      {qrCodes.length} {qrCodes.length === 1 ? 'Code' : 'Codes'} Active
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure multiple QR payment accounts (GCash, Maya, QR Ph, Banks). Changes save immediately and appear as 1-tap tabs at checkout.
                  </p>
                </div>

                {!isAddingQr && (
                  <Button
                    variant="copper"
                    size="sm"
                    className="flex items-center gap-1.5 self-start sm:self-auto"
                    onClick={() => setIsAddingQr(true)}
                  >
                    <SvgIcon name="plus" size={14} />
                    <span>Add QR Code</span>
                  </Button>
                )}
              </div>

              {/* Add New QR Form */}
              {isAddingQr && (
                <form
                  onSubmit={handleAddQrCode}
                  className="p-4 bg-[#FAF8F5] border border-amber-200 rounded-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                    <span className="font-bold text-xs text-stone-800 uppercase tracking-wider">
                      Add New Merchant QR Provider
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddingQr(false)}
                      className="text-stone-400 hover:text-stone-600 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Provider Quick Picker */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Payment Provider / Wallet <span className="text-red-600">*</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {['GCash', 'Maya', 'QR Ph', 'ShopeePay', 'Bank Transfer'].map((prov) => (
                        <button
                          key={prov}
                          type="button"
                          onClick={() => setNewQrProvider(prov)}
                          className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                            newQrProvider === prov
                              ? 'bg-brand-copper text-white shadow-xs'
                              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                          }`}
                        >
                          {prov}
                        </button>
                      ))}
                    </div>
                    <Input
                      placeholder="Or enter custom provider name..."
                      value={newQrProvider}
                      onChange={(e) => setNewQrProvider(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Merchant / Account Name
                      </label>
                      <Input
                        placeholder="e.g. Copper Crema Roastery"
                        value={newQrAccountName}
                        onChange={(e) => setNewQrAccountName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mobile or Account Number
                      </label>
                      <Input
                        placeholder="e.g. 0917-823-4567"
                        value={newQrAccountNumber}
                        onChange={(e) => setNewQrAccountNumber(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Upload QR Code Image <span className="text-red-600">*</span>
                    </label>
                    <ImageDropzone
                      value={newQrImage}
                      onChange={(url) => setNewQrImage(url)}
                      onFileRemove={() => setNewQrImage(null)}
                      label="Drop merchant QR image (PNG/JPG)"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      onClick={() => setIsAddingQr(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="copper"
                      size="sm"
                      type="submit"
                      disabled={savingQr || !newQrImage || !newQrProvider.trim()}
                      className="flex items-center gap-1.5"
                    >
                      <SvgIcon name="check" size={14} />
                      <span>{savingQr ? 'Saving QR...' : 'Save & Make Live'}</span>
                    </Button>
                  </div>
                </form>
              )}

              {/* Active QR Codes List */}
              {qrCodes.length === 0 ? (
                <div className="p-6 bg-[#FAF8F5] border border-dashed border-stone-300 rounded-xl text-center space-y-2">
                  <div className="w-10 h-10 mx-auto rounded-full bg-stone-200 flex items-center justify-center text-stone-500">
                    <SvgIcon name="qr" size={20} />
                  </div>
                  <div className="text-xs font-bold text-stone-700">No Custom QR Codes Uploaded</div>
                  <p className="text-[11px] text-stone-500 max-w-sm mx-auto">
                    The POS terminal checkout currently displays the tactile default placeholder. Click "Add QR Code" above to upload your official GCash, Maya, or QR Ph codes.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {qrCodes.map((qr) => (
                    <div
                      key={qr.id}
                      className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                        qr.is_default
                          ? 'bg-amber-50/60 border-amber-300 shadow-xs'
                          : 'bg-white border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {qr.image_url ? (
                          <img
                            src={qr.image_url}
                            alt={qr.provider}
                            className="w-12 h-12 object-contain bg-white rounded-lg border border-stone-200 p-1 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400 flex-shrink-0">
                            <SvgIcon name="qr" size={24} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-stone-900 truncate">
                              {qr.provider}
                            </span>
                            {qr.is_default ? (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-white tracking-wide uppercase">
                                Default
                              </span>
                            ) : null}
                          </div>
                          <div className="text-xs text-stone-600 truncate mt-0.5">
                            {qr.account_name || storeName}
                            {qr.account_number ? (
                              <span className="text-stone-400 font-mono text-[11px] ml-1.5">
                                • {qr.account_number}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        {!qr.is_default && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs"
                            disabled={savingQr}
                            onClick={() => handleSetDefaultQr(qr.id)}
                          >
                            Set Default
                          </Button>
                        )}
                        <button
                          type="button"
                          disabled={savingQr}
                          onClick={() => handleRemoveQrCode(qr.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove this QR code"
                          aria-label={`Delete ${qr.provider} QR code`}
                        >
                          <SvgIcon name="trash" size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Thermal ESC/POS Receipt Template */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 mb-1">
                  Thermal ESC/POS Receipt Template
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  Edit header lines and bottom customer appreciation message. Updates live on the right preview.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Receipt Header Banner Lines
                  </label>
                  <textarea
                    rows={2}
                    value={receiptHeader}
                    onChange={(e) => setReceiptHeader(e.target.value)}
                    className="w-full p-2.5 text-xs font-mono border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Receipt Footer Appreciation Note
                  </label>
                  <textarea
                    rows={2}
                    value={receiptFooter}
                    onChange={(e) => setReceiptFooter(e.target.value)}
                    className="w-full p-2.5 text-xs font-mono border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Thermal Paper Width
                  </label>
                  <div className="flex gap-4 text-xs font-bold">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="paper"
                        checked={paperWidth === '80mm'}
                        onChange={() => setPaperWidth('80mm')}
                      />
                      <span>80mm (Standard Desktop Receipt Printer)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="paper"
                        checked={paperWidth === '58mm'}
                        onChange={() => setPaperWidth('58mm')}
                      />
                      <span>58mm (Mobile / Handheld)</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="copper"
                  type="button"
                  onClick={handleSave}
                  disabled={submitting}
                  className="w-full font-bold flex items-center justify-center gap-2"
                >
                  <SvgIcon name="check" size={16} />
                  <span>{submitting ? 'Saving Configuration...' : 'Save All Settings'}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column: Live ESC/POS Thermal Receipt & QR Checkout Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Receipt Preview */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Live Thermal Preview
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time 80mm ESC/POS hardware print simulation.
                  </p>
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {paperWidth}
                </span>
              </div>

              {/* Thermal Receipt Paper Card */}
              <div className="bg-[#FAF8F5] border border-dashed border-[#D6D3D1] rounded-xl p-5 font-mono text-[11.5px] text-slate-900 shadow-inner select-all leading-tight max-w-[340px] mx-auto">
                {/* Header */}
                <div className="text-center space-y-1">
                  <div className="font-black text-xs tracking-tight text-[#4A2E18]">
                    {storeName.toUpperCase()}
                  </div>
                  <div className="whitespace-pre-line text-[10.5px] text-slate-600">
                    {receiptHeader}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {address}
                    <br />
                    Tel: {phone} • VAT Reg TIN: 402-881-992-000
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5"></div>

                {/* Sample Metadata */}
                <div className="text-[10.5px] space-y-0.5 text-slate-600">
                  <div className="flex justify-between">
                    <span>Receipt #:</span>
                    <span className="font-bold text-slate-900">ORD-20261107-0012</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date/Time:</span>
                    <span>{new Date().toISOString().slice(0, 16).replace('T', ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cashier:</span>
                    <span>Jane Santos (Station 01)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customer:</span>
                    <span>Mateo Cruz (0919 444 8821)</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5"></div>

                {/* Sample Items */}
                <div className="space-y-1.5 my-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold">2x</span> Vanilla Oat Flat White 12oz
                      <div className="text-[10px] text-slate-400">@ ₱175.00</div>
                    </div>
                    <span className="font-bold font-mono">₱350.00</span>
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold">1x</span> Almond Croissant
                      <div className="text-[10px] text-slate-400">@ ₱95.00</div>
                    </div>
                    <span className="font-bold font-mono">₱95.00</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5"></div>

                {/* Totals Breakdown */}
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Subtotal (Net):</span>
                    <span>{formatPHP(sampleSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-[10px]">
                    <span>12% Statutory VAT (Included):</span>
                    <span>{formatPHP(sampleTax)}</span>
                  </div>
                  <div className="flex justify-between font-black text-sm pt-1 border-t border-slate-300">
                    <span>TOTAL DUE:</span>
                    <span>{formatPHP(sampleGrossTotal)}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5"></div>

                <div className="space-y-0.5 text-[10.5px]">
                  <div className="flex justify-between">
                    <span>Tender:</span>
                    <span className="font-bold">CASH (PHP)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tendered:</span>
                    <span>₱500.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>Change:</span>
                    <span>{formatPHP(55.00)}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-400 my-2.5"></div>

                {/* Dynamic Footer */}
                <div className="text-center text-[10px] text-slate-600 whitespace-pre-line pt-1">
                  {receiptFooter}
                </div>
              </div>
            </div>

            {/* Live QR Checkout Counter Display Preview */}
            <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-xs space-y-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Register QR Code Preview
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  How the payment code appears to cashiers and counter customers.
                </p>
              </div>

              {qrCodes.length > 0 ? (
                <div className="bg-[#FAF8F5] border border-stone-200 rounded-xl p-4 text-center space-y-3">
                  {qrCodes.length > 1 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5 pb-1">
                      {qrCodes.map((q, idx) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setPreviewQrIndex(idx)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                            (previewQrIndex % qrCodes.length) === idx
                              ? 'bg-brand-copper text-white shadow-xs'
                              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                          }`}
                        >
                          {q.provider}
                        </button>
                      ))}
                    </div>
                  )}

                  {(() => {
                    const activeQr = qrCodes[previewQrIndex % qrCodes.length] || qrCodes[0];
                    return (
                      <div className="space-y-2">
                        <img
                          src={activeQr.image_url}
                          alt={activeQr.provider}
                          className="w-40 h-40 mx-auto object-contain rounded-lg border border-stone-200 bg-white p-2 shadow-sm"
                        />
                        <div className="text-xs font-bold text-stone-900">
                          {activeQr.provider}
                        </div>
                        <div className="text-[11px] text-stone-500 font-mono">
                          {activeQr.account_name} {activeQr.account_number ? `(${activeQr.account_number})` : ''}
                        </div>
                        <div className="text-xs font-bold text-[#0D5C75] flex items-center justify-center gap-1.5 pt-1">
                          <SvgIcon name="check" size={14} />
                          <span>Live at Register Checkout</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="bg-[#FAF8F5] border border-stone-200 rounded-xl p-6 text-center space-y-2 text-stone-400">
                  <div className="w-16 h-16 mx-auto rounded-xl bg-stone-100 flex items-center justify-center text-stone-400 border border-stone-200">
                    <SvgIcon name="qr" size={32} />
                  </div>
                  <div className="text-xs font-medium">No merchant QR photos uploaded</div>
                  <div className="text-[11px] text-stone-400">
                    Register will display default tactile scan placeholder.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default Settings;
