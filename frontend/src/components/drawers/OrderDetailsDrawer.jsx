import React, { useState } from 'react';
import Drawer from './Drawer';
import Button from '../common/Button';
import Badge from '../common/Badge';
import SvgIcon from '../common/SvgIcon';
import { formatPHP, formatDateTime } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { ordersService } from '../../services/orders.service';
import { useToast } from '../../context/ToastContext';

export function OrderDetailsDrawer({
  isOpen,
  onClose,
  order,
  onOrderUpdated,
  onReprintReceipt,
}) {
  const { isAdmin } = useAuth();
  const { success, error: showError } = useToast();
  const [showVoidSection, setShowVoidSection] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [isVoiding, setIsVoiding] = useState(false);

  if (!order) return null;

  const isCompleted = order.status_code === 'COMPLETED';
  const isCancelled = order.status_code === 'CANCELLED';
  const items = order.items || [];

  const handleConfirmVoid = async () => {
    if (!voidReason || voidReason.trim().length < 5) {
      showError('Validation Error', 'Void reason must be at least 5 characters.');
      return;
    }

    try {
      setIsVoiding(true);
      const res = await ordersService.voidOrder(order.id, voidReason.trim());
      if (res.success) {
        success('Order Voided & Restocked', `Order ${order.order_number} has been cancelled and items returned to stock.`);
        setShowVoidSection(false);
        setVoidReason('');
        if (onOrderUpdated) onOrderUpdated();
        onClose();
      }
    } catch (err) {
      showError('Void Failed', err.message || 'Unable to void order.');
    } finally {
      setIsVoiding(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={() => {
        setShowVoidSection(false);
        onClose();
      }}
      title={`Order ${order.order_number}`}
      subtitle="Review line-item totals, tender authorization, and supervisor audit actions."
      footer={
        <div className="flex justify-between w-full gap-2">
          <Button
            variant="outline"
            className="flex-1 flex items-center justify-center gap-1.5"
            onClick={() => onReprintReceipt(order)}
          >
            <SvgIcon name="printer" size={15} />
            <span>Reprint Receipt</span>
          </Button>

          {isCompleted && isAdmin && !showVoidSection && (
            <Button
              variant="destructive"
              className="flex-1 flex items-center justify-center gap-1.5"
              onClick={() => setShowVoidSection(true)}
            >
              <SvgIcon name="trash" size={15} />
              <span>Void Order</span>
            </Button>
          )}

          {(!isAdmin || !isCompleted) && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Close
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        {/* Status banner */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
          <div>
            <div className="text-xs text-slate-500">Transaction Status</div>
            <div className="mt-1">
              <Badge
                variant={isCompleted ? 'in_stock' : 'out_of_stock'}
              >
                {order.status_name || order.status_code}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Date &amp; Time</div>
            <div className="text-xs font-semibold text-slate-800 mt-1">
              {formatDateTime(order.created_at)}
            </div>
          </div>
        </div>

        {/* Cashier & Customer Info */}
        <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Terminal Cashier:</span>
            <span className="font-bold text-slate-800">{order.cashier_name || 'Staff'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Customer:</span>
            <span className="font-bold text-slate-800">
              {order.customer_name ? `${order.customer_name} (${order.customer_phone || ''})` : 'Walk-In Guest'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Payment Tender:</span>
            <span className="font-bold font-mono text-[#0D5C75]">{order.payment_method_code}</span>
          </div>
          {order.card_auth_ref && (
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Approval Ref:</span>
              <span className="font-mono text-slate-700">{order.card_auth_ref}</span>
            </div>
          )}
        </div>

        {/* Void Info if Cancelled */}
        {isCancelled && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 space-y-1.5 text-xs">
            <div className="font-bold text-red-800 flex items-center gap-1.5">
              <SvgIcon name="info" size={15} />
              <span>Order Voided / Cancelled</span>
            </div>
            {order.voided_by_name && (
              <div className="text-red-700">
                Supervisor: <strong>{order.voided_by_name}</strong>
              </div>
            )}
            {order.void_reason && (
              <div className="text-red-900 bg-white/70 p-2 rounded border border-red-200 italic">
                "{order.void_reason}"
              </div>
            )}
            <div className="text-[11px] text-red-600">
              Stock was automatically restored to inventory with SALE_RETURN audit movement.
            </div>
          </div>
        )}

        {/* Frozen Line Items */}
        <div>
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Historical Line Items</span>
            <span className="text-[11px] font-normal text-slate-400">Locked unit price at checkout</span>
          </div>
          <div className="border border-[#E7E5E4] rounded-lg divide-y divide-[#F1F0EF] overflow-hidden">
            {items.map((it, idx) => (
              <div key={idx} className="p-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-slate-800">
                    {it.quantity}x {it.item_name}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                    Unit: {formatPHP(it.unit_price_at_sale)}
                  </div>
                </div>
                <div className="font-bold font-mono text-slate-900">
                  {formatPHP(it.line_total)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Summary */}
        <div className="space-y-1.5 text-xs pt-2">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-mono">{formatPHP(order.subtotal)}</span>
          </div>
          {parseFloat(order.discount_amount || 0) > 0 && (
            <div className="flex justify-between text-amber-800">
              <span>Discount ({parseFloat(order.discount_pct)}%)</span>
              <span className="font-mono">-{formatPHP(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-500 text-[11px]">
            <span>12% Statutory VAT</span>
            <span className="font-mono">{formatPHP(order.tax_amount)}</span>
          </div>
          <div className="flex justify-between font-extrabold text-sm text-slate-900 pt-2 border-t border-[#E7E5E4]">
            <span>TOTAL PAID</span>
            <span className="font-mono text-[#0D5C75] text-base">{formatPHP(order.total_amount)}</span>
          </div>
          <div className="flex justify-between text-slate-600 pt-1">
            <span>Amount Tendered</span>
            <span className="font-mono">{formatPHP(order.amount_tendered || order.total_amount)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Change Dispensed</span>
            <span className="font-mono font-bold text-emerald-700">{formatPHP(order.change_amount || 0)}</span>
          </div>
        </div>

        {/* Supervisor Void Form */}
        {showVoidSection && (
          <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-1.5 font-bold text-red-800 text-xs uppercase tracking-wide">
              <SvgIcon name="alert-triangle" size={16} />
              <span>Supervisor Void Confirmation</span>
            </div>
            <p className="text-xs text-red-700">
              Voiding this order will atomically restock all items back to current inventory and reverse customer loyalty points earned.
            </p>
            <div>
              <label className="block text-xs font-semibold text-red-900 mb-1">
                Void Audit Reason <span className="text-red-600">* (min 5 chars)</span>
              </label>
              <textarea
                rows={2}
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                placeholder="e.g. Customer cancelled coffee order before barista pulled shot"
                className="w-full p-2.5 text-xs border border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowVoidSection(false)}
                disabled={isVoiding}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleConfirmVoid}
                disabled={isVoiding || voidReason.trim().length < 5}
              >
                {isVoiding ? 'Restocking...' : 'Confirm Void & Restock'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}

export default OrderDetailsDrawer;
