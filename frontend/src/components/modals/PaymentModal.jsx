import React, { useState, useEffect, useMemo } from 'react';
import Modal from './Modal';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { formatPHP } from '../../utils/formatters';

export function PaymentModal({
  isOpen,
  onClose,
  totalAmount,
  onComplete,
  isSubmitting = false,
  qrImageUrl,
  qrCodes = [],
}) {
  const [paymentMethod, setPaymentMethod] = useState('CASH'); // 'CASH' | 'CARD' | 'QR'
  const [tenderedInput, setTenderedInput] = useState('');
  const [cardAuthRef, setCardAuthRef] = useState('');
  const [showQrZoom, setShowQrZoom] = useState(false);
  const [selectedQrId, setSelectedQrId] = useState(null);

  // Initialize or reset active QR provider
  useEffect(() => {
    if (isOpen) {
      setPaymentMethod('CASH');
      setTenderedInput(totalAmount ? totalAmount.toFixed(2) : '0.00');
      setCardAuthRef('');
      setShowQrZoom(false);

      if (qrCodes && qrCodes.length > 0) {
        const def = qrCodes.find((q) => q.is_default) || qrCodes[0];
        setSelectedQrId(def?.id || null);
      } else {
        setSelectedQrId(null);
      }
    }
  }, [isOpen, totalAmount, qrCodes]);

  const activeQr = useMemo(() => {
    if (qrCodes && qrCodes.length > 0) {
      return qrCodes.find((q) => q.id === selectedQrId) || qrCodes[0];
    }
    if (qrImageUrl) {
      return {
        id: 'legacy-qr',
        provider: 'GCash / Maya',
        image_url: qrImageUrl,
      };
    }
    return null;
  }, [qrCodes, selectedQrId, qrImageUrl]);

  const tenderedNumber = useMemo(() => {
    const parsed = parseFloat(tenderedInput);
    return isNaN(parsed) ? 0 : parsed;
  }, [tenderedInput]);

  const change = useMemo(() => {
    if (paymentMethod !== 'CASH') return 0;
    return Math.round((tenderedNumber - totalAmount) * 100) / 100;
  }, [tenderedNumber, totalAmount, paymentMethod]);

  const isUnderpaid = paymentMethod === 'CASH' && tenderedNumber < totalAmount;

  const handleQuickBill = (amount) => {
    if (amount === 'EXACT') {
      setTenderedInput(totalAmount.toFixed(2));
    } else {
      setTenderedInput(amount.toFixed(2));
    }
  };

  const handleAddBill = (addAmount) => {
    const current = parseFloat(tenderedInput) || 0;
    setTenderedInput((current + addAmount).toFixed(2));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isUnderpaid || isSubmitting) return;

    onComplete({
      payment_method_code: paymentMethod,
      amount_tendered: paymentMethod === 'CASH' ? tenderedNumber : totalAmount,
      card_auth_ref: paymentMethod !== 'CASH' ? cardAuthRef || `REF-${Date.now().toString().slice(-6)}` : null,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Payment Tender"
      size="md"
      footer={
        <div className="flex w-full gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="copper"
            className="flex-2 flex items-center justify-center gap-2"
            onClick={handleSubmit}
            disabled={isUnderpaid || isSubmitting}
          >
            {isSubmitting ? (
              <span>Processing...</span>
            ) : (
              <>
                <SvgIcon name="check" size={16} />
                <span>Complete Sale &amp; Print</span>
              </>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Payable Balance Monospace Display */}
        <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-4 text-center">
          <div className="text-xs uppercase tracking-wider font-semibold text-[#78716C] mb-1">
            Payable Balance Due
          </div>
          <div className="text-3xl font-extrabold font-mono text-[#0D5C75]">
            {formatPHP(totalAmount)}
          </div>
        </div>

        {/* Payment Method Selector */}
        <div>
          <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Payment Method
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setPaymentMethod('CASH');
                setTenderedInput(totalAmount.toFixed(2));
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg border text-sm font-semibold transition-all ${
                paymentMethod === 'CASH'
                  ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0D5C75] ring-2 ring-[#0F766E]/20'
                  : 'border-[#E7E5E4] bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              <SvgIcon name="cash" size={20} />
              <span>Cash (PHP)</span>
            </button>

            <button
              type="button"
              disabled
              title="Card Terminal Integration Coming Soon"
              className="relative flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg border border-[#E7E5E4] bg-stone-50 text-stone-400 opacity-65 cursor-not-allowed select-none"
            >
              <span className="absolute -top-2 right-1 px-1.5 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300 shadow-xs">
                Coming Soon
              </span>
              <SvgIcon name="card" size={20} className="text-stone-400" />
              <span>Debit / Credit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod('QR');
                setTenderedInput(totalAmount.toFixed(2));
              }}
              className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-lg border text-sm font-semibold transition-all ${
                paymentMethod === 'QR'
                  ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0D5C75] ring-2 ring-[#0F766E]/20'
                  : 'border-[#E7E5E4] bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              <SvgIcon name="qr" size={20} />
              <span>GCash / Maya</span>
            </button>
          </div>
        </div>

        {/* CASH TENDER SECTION */}
        {paymentMethod === 'CASH' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Quick Philippine Peso Denominations
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickBill('EXACT')}
                  className="flex-1 min-w-[75px] py-2 px-2.5 text-xs font-bold font-mono rounded-lg border border-[#E7E5E4] bg-white hover:border-[#D97706] hover:bg-[#FEF3C7]/40 active:scale-95 transition-all select-none"
                >
                  Exact
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickBill(100)}
                  className="flex-1 min-w-[75px] py-2 px-2.5 text-xs font-bold font-mono rounded-lg border border-[#E7E5E4] bg-white hover:border-[#D97706] hover:bg-[#FEF3C7]/40 active:scale-95 transition-all select-none"
                >
                  ₱100
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickBill(200)}
                  className="flex-1 min-w-[75px] py-2 px-2.5 text-xs font-bold font-mono rounded-lg border border-[#E7E5E4] bg-white hover:border-[#D97706] hover:bg-[#FEF3C7]/40 active:scale-95 transition-all select-none"
                >
                  ₱200
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickBill(500)}
                  className="flex-1 min-w-[75px] py-2 px-2.5 text-xs font-bold font-mono rounded-lg border border-[#E7E5E4] bg-white hover:border-[#D97706] hover:bg-[#FEF3C7]/40 active:scale-95 transition-all select-none"
                >
                  ₱500
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickBill(1000)}
                  className="flex-1 min-w-[75px] py-2 px-2.5 text-xs font-bold font-mono rounded-lg border border-[#E7E5E4] bg-white hover:border-[#D97706] hover:bg-[#FEF3C7]/40 active:scale-95 transition-all select-none"
                >
                  ₱1,000
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Amount Tendered (₱)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-bold text-slate-500 text-lg">
                  ₱
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  value={tenderedInput}
                  onChange={(e) => setTenderedInput(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xl font-mono font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:border-transparent"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Change Due Card */}
            <div
              className={`rounded-xl p-4 flex items-center justify-between border ${
                isUnderpaid
                  ? 'bg-red-50 border-red-200'
                  : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              <div>
                <div className={`text-xs uppercase font-bold tracking-wider ${isUnderpaid ? 'text-red-700' : 'text-emerald-800'}`}>
                  {isUnderpaid ? 'Shortfall / Underpaid' : 'Change Due to Customer'}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {isUnderpaid
                    ? `Additional ${formatPHP(Math.abs(change))} required`
                    : 'Dispense cash from drawer'}
                </div>
              </div>
              <div
                className={`text-2xl font-black font-mono ${
                  isUnderpaid ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                {formatPHP(Math.abs(change))}
              </div>
            </div>
          </div>
        )}

        {/* CARD REFERENCE SECTION */}
        {paymentMethod === 'CARD' && (
          <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-xl border border-[#E7E5E4]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0D5C75] uppercase">
              <SvgIcon name="card" size={16} />
              <span>Card Terminal Approval</span>
            </div>
            <p className="text-xs text-slate-600">
              Insert, swipe or tap customer card on terminal. Enter the transaction authorization or trace code below for audit tracking.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Auth / Approval Reference <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={cardAuthRef}
                onChange={(e) => setCardAuthRef(e.target.value)}
                placeholder="e.g. AUTH-482910"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>
          </div>
        )}

        {/* QR WALLET SECTION */}
        {paymentMethod === 'QR' && (
          <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-xl border border-[#E7E5E4] text-center">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#0D5C75] uppercase">
              <SvgIcon name="qr" size={16} />
              <span>Digital Wallet QR Payment</span>
            </div>

            {/* Provider Tab Switcher Pills */}
            {qrCodes && qrCodes.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 pb-1">
                {qrCodes.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSelectedQrId(q.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all select-none ${
                      activeQr?.id === q.id
                        ? 'bg-[#0F766E] text-white shadow-xs'
                        : 'bg-white border border-[#E7E5E4] text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {q.provider}
                  </button>
                ))}
              </div>
            )}

            {activeQr?.image_url ? (
              <div className="space-y-2">
                <div
                  onClick={() => setShowQrZoom(true)}
                  className="w-44 h-44 mx-auto bg-white border border-[#E7E5E4] rounded-xl p-2.5 flex items-center justify-center shadow-sm cursor-pointer hover:border-[#0F766E] transition-all group"
                  title="Click to zoom for counter customer"
                >
                  <img
                    src={activeQr.image_url}
                    alt={`${activeQr.provider} QR Payment`}
                    className="w-full h-full object-contain rounded"
                  />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    {activeQr.provider}
                  </div>
                  {(activeQr.account_name || activeQr.account_number) && (
                    <div className="text-[11px] text-slate-500 font-mono">
                      {activeQr.account_name} {activeQr.account_number ? `(${activeQr.account_number})` : ''}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowQrZoom(true)}
                    className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0D5C75] bg-[#F0FDFA] border border-[#0F766E]/20 rounded-lg hover:bg-[#CCFBF1] transition-colors"
                  >
                    <SvgIcon name="eye" size={14} />
                    <span>Zoom / Fullscreen Counter Display</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-36 h-36 mx-auto bg-white border border-[#E7E5E4] rounded-lg p-2 flex flex-col items-center justify-center shadow-sm">
                  <div className="grid grid-cols-4 gap-1 w-24 h-24 bg-slate-100 p-2 rounded">
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-300 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-300 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-300 rounded-xs"></div>
                    <div className="bg-slate-300 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-300 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-300 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                    <div className="bg-slate-800 rounded-xs"></div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 font-semibold">Scan to Pay</span>
                </div>
                <div className="text-[11px] text-amber-700 font-medium">
                  Default tactile QR (Admin can upload merchant QR in Store Settings)
                </div>
              </div>
            )}

            <p className="text-xs text-slate-600">
              Customer scans QR and pays {formatPHP(totalAmount)}. Enter the reference number from SMS or customer screen:
            </p>
            <input
              type="text"
              value={cardAuthRef}
              onChange={(e) => setCardAuthRef(e.target.value)}
              placeholder="e.g. MP-99882201"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            />
          </div>
        )}

        {/* Counter Customer Fullscreen / Zoom QR Overlay Modal */}
        {showQrZoom && (
          <div
            className="fixed inset-0 z-[80] bg-stone-900/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setShowQrZoom(false)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border border-stone-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                <div className="text-xs font-bold text-[#0D5C75] tracking-wider uppercase flex items-center gap-1.5">
                  <SvgIcon name="qr" size={16} />
                  <span>Scan to Pay • {activeQr?.provider || 'Digital Wallet'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrZoom(false)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100"
                  aria-label="Close zoomed QR"
                >
                  <SvgIcon name="x" size={16} />
                </button>
              </div>

              {/* Provider & Account Info Header */}
              {activeQr && (activeQr.account_name || activeQr.account_number) && (
                <div className="bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs">
                  <div className="font-bold text-stone-900">{activeQr.provider}</div>
                  <div className="text-stone-600 font-mono text-[11px]">
                    {activeQr.account_name} {activeQr.account_number ? `(${activeQr.account_number})` : ''}
                  </div>
                </div>
              )}

              <div className="text-xs text-slate-500">Payable Total Amount</div>
              <div className="text-3xl font-black font-mono text-[#0D5C75]">
                {formatPHP(totalAmount)}
              </div>

              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 inline-block">
                {activeQr?.image_url ? (
                  <img
                    src={activeQr.image_url}
                    alt={`${activeQr.provider} QR`}
                    className="w-64 h-64 object-contain mx-auto rounded"
                  />
                ) : (
                  <div className="w-64 h-64 flex items-center justify-center bg-white rounded border border-stone-200 text-stone-400">
                    <SvgIcon name="qr" size={96} />
                  </div>
                )}
              </div>

              <p className="text-[11.5px] text-stone-500">
                Turn register towards customer or display code to scan with any QRPh-compliant mobile banking app.
              </p>

              <Button variant="outline" size="sm" className="w-full" onClick={() => setShowQrZoom(false)}>
                Back to Tender
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default PaymentModal;
