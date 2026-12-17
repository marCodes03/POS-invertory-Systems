import React, { useState, useEffect } from 'react';
import Drawer from './Drawer';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { suppliersService } from '../../services/suppliers.service';
import { formatPHP } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export function ReceivePoDrawer({
  isOpen,
  onClose,
  po = null,
  onReceived,
}) {
  const { success, error: showError } = useToast();
  const [poDetails, setPoDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && po) {
      setLoading(true);
      suppliersService
        .getPurchaseOrderById(po.id)
        .then((res) => {
          if (res?.success) setPoDetails(res.data);
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, po]);

  if (!isOpen || !po) return null;

  const items = poDetails?.items || [];

  const handleConfirmReceive = async () => {
    try {
      setSubmitting(true);
      const res = await suppliersService.receivePurchaseOrder(po.id);
      if (res?.success) {
        success(
          'Shipment Received & Restocked',
          `PO #${po.po_number} marked as Received. Inventory stock has been updated.`
        );
        if (onReceived) onReceived(res.data);
        onClose();
      }
    } catch (err) {
      showError('Receive Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={`Receive Shipment — ${po.po_number}`}
      subtitle="Verify delivered item quantities and intake into active store stock."
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="teal"
            onClick={handleConfirmReceive}
            disabled={submitting || po.status_code === 'RECEIVED'}
            className="flex items-center gap-1.5"
          >
            <SvgIcon name="check" size={16} />
            <span>{submitting ? 'Receiving & Restocking...' : 'Confirm & Receive'}</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-xs text-slate-600 leading-relaxed">
          Confirm receipt of delivery from <strong>{po.supplier_name}</strong>. This action will increment physical on-hand inventory for all line items and append an immutable <code>PURCHASE_RECEIVE</code> entry in the movement ledger.
        </p>

        {/* PO Line Items Table */}
        <div className="border border-[#E7E5E4] rounded-xl overflow-hidden text-xs">
          <table className="w-full border-collapse text-left">
            <thead className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase">
              <tr>
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3 text-center">Ordered Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Cost</th>
                <th className="py-2.5 px-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F0EF]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    Loading PO items...
                  </td>
                </tr>
              ) : (
                items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">{it.product_name}</div>
                      <div className="font-mono text-[10px] text-slate-400">{it.product_sku}</div>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-800">
                      +{it.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                      {formatPHP(it.unit_cost)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      {formatPHP(it.line_total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Total Cost Strip */}
        <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3 flex justify-between items-center text-xs">
          <span className="font-bold text-slate-700">Total Purchase Order Value:</span>
          <span className="font-mono font-black text-lg text-[#0D5C75]">
            {formatPHP(po.total_cost)}
          </span>
        </div>

        {/* Confirmation Warning Notice */}
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 flex items-start gap-3 text-xs">
          <SvgIcon name="alert-triangle" size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Irreversible Inventory Increment:</strong>
            <div className="mt-0.5">
              Confirming receipt will atomically restock the physical items on your shelves. Verify the delivered goods match the carton count before submitting.
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  );
}

export default ReceivePoDrawer;
