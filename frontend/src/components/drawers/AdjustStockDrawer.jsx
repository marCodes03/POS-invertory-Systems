import React, { useState, useEffect, useMemo } from 'react';
import Drawer from './Drawer';
import Input from '../common/Input';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { inventoryService } from '../../services/inventory.service';
import { useToast } from '../../context/ToastContext';

export function AdjustStockDrawer({
  isOpen,
  onClose,
  product = null,
  onAdjusted,
}) {
  const { success, error: showError } = useToast();

  const [movementType, setMovementType] = useState('RESTOCK'); // 'RESTOCK' | 'DAMAGE' | 'EXPIRED' | 'AUDIT_CORRECTION'
  const [quantity, setQuantity] = useState('1');
  const [reasonNotes, setReasonNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMovementType('RESTOCK');
      setQuantity('1');
      setReasonNotes('');
    }
  }, [isOpen, product]);

  const currentStock = product ? parseInt(product.stock_quantity, 10) || 0 : 0;
  const qtyNumber = parseInt(quantity, 10) || 0;

  // Compute projected new balance
  const projectedBalance = useMemo(() => {
    if (movementType === 'RESTOCK') return currentStock + qtyNumber;
    if (movementType === 'DAMAGE' || movementType === 'EXPIRED') return Math.max(0, currentStock - qtyNumber);
    if (movementType === 'AUDIT_CORRECTION') return qtyNumber;
    return currentStock;
  }, [currentStock, qtyNumber, movementType]);

  const requiresReason = ['DAMAGE', 'EXPIRED', 'AUDIT_CORRECTION'].includes(movementType);
  const isReasonValid = !requiresReason || (reasonNotes.trim().length >= 5);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product) return;

    if (qtyNumber <= 0 && movementType !== 'AUDIT_CORRECTION') {
      showError('Validation Error', 'Quantity must be greater than zero.');
      return;
    }

    if (requiresReason && !isReasonValid) {
      showError('Audit Note Required', 'A reason note of at least 5 characters is mandatory for write-offs.');
      return;
    }

    if ((movementType === 'DAMAGE' || movementType === 'EXPIRED') && qtyNumber > currentStock) {
      showError('Insufficient Stock', `Cannot deduct ${qtyNumber} items. Only ${currentStock} currently in stock.`);
      return;
    }

    try {
      setSubmitting(true);
      const res = await inventoryService.adjustStock({
        product_id: product.id || product.product_id,
        movement_type_code: movementType,
        quantity: qtyNumber,
        reason_notes: reasonNotes.trim() || undefined,
      });

      if (res?.success) {
        success('Stock Adjusted', `${product.name || product.product_name} updated to ${res.data.product.stock_quantity} units.`);
        if (onAdjusted) onAdjusted(res.data);
        onClose();
      }
    } catch (err) {
      showError('Adjustment Failed', err.message || 'Server error.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!product) return null;

  const isDirty = movementType !== 'RESTOCK' || quantity !== '1' || reasonNotes.trim() !== '';

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      isDirty={isDirty}
      title="Adjust Physical Stock"
      subtitle="Log physical inventory counts, damage write-offs, shrinkage, or stock restocks."
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="copper"
            onClick={handleSubmit}
            disabled={submitting || !isReasonValid}
            className="flex items-center gap-1.5"
          >
            <SvgIcon name="check" size={16} />
            <span>{submitting ? 'Applying...' : 'Save Stock Adjustment'}</span>
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Product Overview Card */}
        <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3.5 space-y-1 text-xs">
          <div className="font-bold text-slate-900 text-sm">{product.name || product.product_name}</div>
          <div className="text-slate-500 font-mono">SKU: {product.sku}</div>
          <div className="pt-2 flex justify-between items-center border-t border-[#E7E5E4]">
            <span className="text-slate-600 font-medium">Current Stock Balance:</span>
            <span className="font-mono font-black text-sm text-[#0D5C75]">
              {currentStock} units
            </span>
          </div>
        </div>

        {/* Movement Type */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Adjustment Type <span className="text-red-600 ml-0.5">*</span>
          </label>
          <select
            value={movementType}
            onChange={(e) => setMovementType(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
          >
            <option value="RESTOCK">RESTOCK (+) — Supplier Restock / Delivery Intake</option>
            <option value="DAMAGE">DAMAGE (-) — Broken / Dropped / Compromised Item</option>
            <option value="EXPIRED">EXPIRED (-) — Past Sell-by Date / Spoiled Goods</option>
            <option value="AUDIT_CORRECTION">AUDIT_CORRECTION (=) — Physical Inventory Count</option>
          </select>
        </div>

        {/* Quantity */}
        <Input
          label={movementType === 'AUDIT_CORRECTION' ? 'New Absolute Count' : 'Quantity to Adjust'}
          required
          type="number"
          min="0"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          helperText={
            movementType === 'AUDIT_CORRECTION'
              ? 'Enter the actual counted items on the shelf'
              : 'Units to add (+) or write off (-)'
          }
        />

        {/* Reason / Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Reason Notes {requiresReason && <span className="text-red-600 ml-0.5">* (min 5 chars)</span>}
          </label>
          <textarea
            rows={2}
            value={reasonNotes}
            onChange={(e) => setReasonNotes(e.target.value)}
            placeholder={
              requiresReason
                ? 'Mandatory: e.g. Dropped jar during bar prep / spoiled milk batch'
                : 'Optional reference notes or PO number'
            }
            className={`w-full p-2.5 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97706] ${
              requiresReason && !isReasonValid ? 'border-red-300 bg-red-50/50' : 'border-[#E7E5E4] bg-white'
            }`}
          />
        </div>

        {/* Projected Outcome Card */}
        <div className="bg-[#F0FDFA] border border-[#0F766E]/20 rounded-xl p-3.5 flex items-center justify-between text-xs">
          <div>
            <div className="text-slate-500 font-medium">Projected New Balance</div>
            <div className="text-[11px] text-[#0F766E]">
              {movementType === 'RESTOCK' && `+${qtyNumber} units added`}
              {(movementType === 'DAMAGE' || movementType === 'EXPIRED') && `-${qtyNumber} units deducted`}
              {movementType === 'AUDIT_CORRECTION' && `Reconciled from ${currentStock} to ${qtyNumber}`}
            </div>
          </div>
          <div className="text-xl font-black font-mono text-[#0D5C75]">
            {projectedBalance} units
          </div>
        </div>
      </form>
    </Drawer>
  );
}

export default AdjustStockDrawer;
