import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import Button from '../common/Button';
import Badge from '../common/Badge';
import SvgIcon from '../common/SvgIcon';
import { inventoryService } from '../../services/inventory.service';
import { formatDateTime } from '../../utils/formatters';

export function MovementHistoryModal({
  isOpen,
  onClose,
  productId = null,
  productName = null,
}) {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');

  const fetchMovements = async () => {
    try {
      setLoading(true);
      const res = await inventoryService.getMovements({
        product_id: productId || undefined,
        movement_type_code: typeFilter || undefined,
        limit: 50,
      });
      if (res?.success) {
        setMovements(res.data);
      }
    } catch (e) {
      console.error('Failed to load movements:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMovements();
    }
  }, [isOpen, productId, typeFilter]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        productName
          ? `Stock Movement Audit: ${productName}`
          : 'Immutable Stock Movement Audit Ledger'
      }
      size="lg"
      footer={
        <div className="flex justify-end w-full">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Filter bar */}
        <div className="flex items-center justify-between gap-3 bg-[#FAF8F5] p-3 rounded-xl border border-[#E7E5E4]">
          <div className="text-xs text-slate-500 font-semibold">
            {productName ? `Filtered to product: ${productName}` : 'All Products Ledger'}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-[#D6D3D1] rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
            >
              <option value="">All Movement Types</option>
              <option value="RESTOCK">RESTOCK (+)</option>
              <option value="SALE">SALE (-)</option>
              <option value="SALE_RETURN">SALE_RETURN (+)</option>
              <option value="DAMAGE">DAMAGE (-)</option>
              <option value="EXPIRED">EXPIRED (-)</option>
              <option value="AUDIT_CORRECTION">AUDIT_CORRECTION (=)</option>
              <option value="PURCHASE_RECEIVE">PURCHASE_RECEIVE (+)</option>
            </select>

            <Button variant="outline" size="sm" onClick={fetchMovements} title="Refresh Ledger">
              <SvgIcon name="refresh-cw" size={13} />
            </Button>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="border border-[#E7E5E4] rounded-xl overflow-hidden max-h-96 overflow-y-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[#FAFAF9] border-b border-[#E7E5E4] z-10">
              <tr className="text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                <th className="py-2.5 px-3">Date &amp; Time</th>
                {!productId && <th className="py-2.5 px-3">Product</th>}
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3 text-center">Change</th>
                <th className="py-2.5 px-3 text-center">Before &rarr; After</th>
                <th className="py-2.5 px-3">Reason / Reference</th>
                <th className="py-2.5 px-3">Staff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F0EF]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Loading audit movements...
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No movement records found.
                  </td>
                </tr>
              ) : (
                movements.map((m) => {
                  const delta = parseInt(m.quantity_delta, 10);
                  const isPositive = delta > 0;
                  return (
                    <tr key={m.id} className="hover:bg-[#FAF8F5]">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {formatDateTime(m.created_at)}
                      </td>
                      {!productId && (
                        <td className="py-2.5 px-3 font-semibold text-slate-800">
                          {m.product_name}{' '}
                          <span className="font-mono text-[10px] text-slate-400">({m.product_sku})</span>
                        </td>
                      )}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {m.movement_type_code}
                        </span>
                      </td>
                      <td
                        className={`py-2.5 px-3 text-center font-mono font-bold ${
                          isPositive ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        {isPositive ? `+${delta}` : delta}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {m.balance_before} &rarr; <strong className="text-slate-900">{m.balance_after}</strong>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate" title={m.reason_notes}>
                        {m.reason_notes || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {m.user_name || 'System'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}

export default MovementHistoryModal;
