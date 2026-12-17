import React, { useState, useEffect, useMemo } from 'react';
import Drawer from './Drawer';
import Input from '../common/Input';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { suppliersService } from '../../services/suppliers.service';
import { catalogService } from '../../services/catalog.service';
import { formatPHP } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export function CreatePoDrawer({
  isOpen,
  onClose,
  suppliers = [],
  onPoCreated,
}) {
  const { success, error: showError } = useToast();

  const [products, setProducts] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [lines, setLines] = useState([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      catalogService.getProducts().then((res) => {
        if (res?.success) {
          setProducts(res.data);
          // Initialize with 1 empty line
          if (res.data.length > 0) {
            setLines([
              {
                product_id: res.data[0].id,
                quantity: '10',
                unit_cost: parseFloat(res.data[0].cost_price || 0).toFixed(2),
              },
            ]);
          }
        }
      });

      if (suppliers.length > 0) {
        setSupplierId(suppliers[0].id);
      }
      setNotes('');
    }
  }, [isOpen, suppliers]);

  const addLine = () => {
    if (products.length === 0) return;
    setLines((prev) => [
      ...prev,
      {
        product_id: products[0].id,
        quantity: '10',
        unit_cost: parseFloat(products[0].cost_price || 0).toFixed(2),
      },
    ]);
  };

  const updateLine = (index, field, value) => {
    setLines((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };

      // If product changed, update default unit cost from product cost price
      if (field === 'product_id') {
        const prod = products.find((p) => p.id === value);
        if (prod) {
          updated[index].unit_cost = parseFloat(prod.cost_price || 0).toFixed(2);
        }
      }

      return updated;
    });
  };

  const removeLine = (index) => {
    setLines((prev) => prev.filter((_, idx) => idx !== index));
  };

  const totalCost = useMemo(() => {
    return lines.reduce((sum, line) => {
      const qty = parseInt(line.quantity, 10) || 0;
      const cost = parseFloat(line.unit_cost) || 0;
      return sum + qty * cost;
    }, 0);
  }, [lines]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supplierId) {
      showError('Validation Error', 'Supplier must be selected.');
      return;
    }
    if (lines.length === 0) {
      showError('Validation Error', 'At least one line item is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        supplier_id: supplierId,
        items: lines.map((l) => ({
          product_id: l.product_id,
          quantity: parseInt(l.quantity, 10),
          unit_cost: parseFloat(l.unit_cost),
        })),
        notes: notes.trim() || undefined,
      };

      const res = await suppliersService.createPurchaseOrder(payload);
      if (res?.success) {
        success('Purchase Order Created', `PO #${res.data.po.po_number} created as Pending.`);
        if (onPoCreated) onPoCreated(res.data);
        onClose();
      }
    } catch (err) {
      showError('Failed to Create PO', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty = lines.length > 1 || notes.trim() !== '' || (lines[0] && (lines[0].quantity !== '10' || lines[0].product_id !== products[0]?.id));

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      isDirty={isDirty}
      title="Create Purchase Order"
      subtitle="Draft a supplier replenishment order with expected delivery dates and line-item unit costs."
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="copper"
            onClick={handleSubmit}
            disabled={submitting || lines.length === 0}
            className="flex items-center gap-1.5"
          >
            <SvgIcon name="check" size={16} />
            <span>{submitting ? 'Creating...' : 'Save as Pending'}</span>
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Supplier Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Supplier Vendor <span className="text-red-600 ml-0.5">*</span>
          </label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.company_name}
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic Line Items Table */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-700">
              Procurement Items <span className="text-red-600 ml-0.5">*</span>
            </label>
            <Button type="button" variant="outline" size="sm" onClick={addLine}>
              + Add Line
            </Button>
          </div>

          <div className="space-y-2.5">
            {lines.map((line, idx) => {
              const lineTotal = (parseInt(line.quantity, 10) || 0) * (parseFloat(line.unit_cost) || 0);
              return (
                <div
                  key={idx}
                  className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={line.product_id}
                      onChange={(e) => updateLine(idx, 'product_id', e.target.value)}
                      className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>
                    {lines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLine(idx)}
                        className="text-slate-400 hover:text-red-600 p-1"
                        title="Remove line"
                      >
                        <SvgIcon name="trash" size={15} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Qty</span>
                      <input
                        type="number"
                        min="1"
                        value={line.quantity}
                        onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                        className="w-full px-2 py-1 text-xs font-mono font-bold border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Unit Cost (₱)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.unit_cost}
                        onChange={(e) => updateLine(idx, 'unit_cost', e.target.value)}
                        className="w-full px-2 py-1 text-xs font-mono font-bold border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">Subtotal</span>
                      <span className="font-mono font-bold text-slate-900 text-xs">
                        {formatPHP(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Total Cost Display */}
        <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3.5 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700">Total Purchase Value:</span>
          <span className="font-mono font-black text-xl text-[#0D5C75]">
            {formatPHP(totalCost)}
          </span>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Notes / Instructions (optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Delivery requested for Tuesday 8:00 AM roastery door"
            className="w-full p-2.5 text-xs border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
          />
        </div>
      </form>
    </Drawer>
  );
}

export default CreatePoDrawer;
