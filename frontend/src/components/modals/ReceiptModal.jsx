import React, { useRef } from 'react';
import Modal from './Modal';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { formatPHP, formatDateTime } from '../../utils/formatters';

export function ReceiptModal({
  isOpen,
  onClose,
  orderData,
  onNewOrder,
}) {
  const receiptRef = useRef(null);

  if (!orderData) return null;

  const order = orderData.order || orderData;
  const items = orderData.items || order.items || [];
  const customer = orderData.customer || order.customer;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Receipt Completed"
      size="sm"
      footer={
        <div className="flex w-full gap-2">
          <Button
            variant="outline"
            className="flex-1 flex items-center justify-center gap-1.5"
            onClick={handlePrint}
          >
            <SvgIcon name="printer" size={15} />
            <span>Print Thermal</span>
          </Button>
          {onNewOrder ? (
            <Button
              variant="copper"
              className="flex-1 flex items-center justify-center gap-1.5"
              onClick={onNewOrder}
            >
              <SvgIcon name="plus" size={15} />
              <span>New Order</span>
            </Button>
          ) : (
            <Button
              variant="teal"
              className="flex-1"
              onClick={onClose}
            >
              Close
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Success confirmation strip */}
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-2.5 text-xs font-semibold flex items-center gap-2.5">
          <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 animate-in zoom-in-75 duration-300 ease-out">
            <SvgIcon name="check" size={13} className="text-emerald-700" />
          </div>
          <span>
            Order <strong className="font-mono">{order.order_number}</strong> completed successfully!
          </span>
        </div>

        {/* 80mm ESC/POS Thermal Paper Simulation */}
        <div
          ref={receiptRef}
          id="printable-receipt"
          className="bg-white border border-[#E7E5E4] rounded-lg p-4 font-mono text-[12px] text-slate-900 shadow-inner select-all leading-tight max-w-[340px] mx-auto"
        >
          {/* Header */}
          <div className="text-center space-y-1 mb-2">
            <div className="font-black text-sm tracking-tight text-[#4A2E18]">
              COPPER CREMA COFFEE
            </div>
            <div className="text-[11px] text-slate-600">
              Roastery &amp; Espresso Bar
            </div>
            <div className="text-[10.5px] text-slate-500">
              108 Roastworks Blvd, Artisan Quarter
              <br />
              Tel: (02) 8234-BREW • VAT Reg TIN: 402-881-992-000
            </div>
          </div>

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          {/* Metadata */}
          <div className="text-[11px] space-y-0.5">
            <div className="flex justify-between">
              <span>Receipt #:</span>
              <span className="font-bold">{order.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span>Date/Time:</span>
              <span>{formatDateTime(order.created_at || new Date().toISOString())}</span>
            </div>
            <div className="flex justify-between">
              <span>Barista:</span>
              <span>{order.cashier_name || 'Staff'}</span>
            </div>
            {order.customer_name ? (
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>{order.customer_name}</span>
              </div>
            ) : (
              <div className="flex justify-between text-slate-500">
                <span>Customer:</span>
                <span>Walk-In Guest</span>
              </div>
            )}
          </div>

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          {/* Items Table */}
          <div className="space-y-1 my-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start text-[11.5px]">
                <div className="flex-1 pr-2">
                  <div>
                    <span className="font-bold">{item.quantity}x</span> {item.item_name || item.product?.name || item.name}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    @ {formatPHP(item.unit_price_at_sale || item.unit_price || item.product?.selling_price || 0)}
                  </div>
                </div>
                <div className="font-bold whitespace-nowrap">
                  {formatPHP(item.line_total || (item.quantity * (item.unit_price || 0)))}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          {/* Totals Breakdown */}
          <div className="space-y-1 text-[11.5px]">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatPHP(order.subtotal || 0)}</span>
            </div>
            {parseFloat(order.discount_amount || 0) > 0 && (
              <div className="flex justify-between text-amber-800">
                <span>Discount ({parseFloat(order.discount_pct)}%):</span>
                <span>-{formatPHP(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600 text-[10.5px]">
              <span>VAT (12% Statutory):</span>
              <span>{formatPHP(order.tax_amount || 0)}</span>
            </div>
            <div className="flex justify-between font-black text-sm pt-1 border-t border-slate-300">
              <span>TOTAL DUE:</span>
              <span>{formatPHP(order.total_amount || 0)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          {/* Payment & Change */}
          <div className="space-y-0.5 text-[11px]">
            <div className="flex justify-between">
              <span>Payment Tender:</span>
              <span className="font-semibold">{order.payment_method_code || 'CASH'}</span>
            </div>
            {order.card_auth_ref && (
              <div className="flex justify-between text-[10px] text-slate-600">
                <span>Ref / Trace:</span>
                <span>{order.card_auth_ref}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Amount Tendered:</span>
              <span>{formatPHP(order.amount_tendered || order.total_amount || 0)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900">
              <span>Change Dispensed:</span>
              <span>{formatPHP(order.change_amount || 0)}</span>
            </div>
          </div>

          {/* Loyalty Section */}
          {customer && (
            <>
              <div className="border-t border-dashed border-slate-400 my-2"></div>
              <div className="text-[10.5px] space-y-0.5 text-center">
                <div className="font-bold text-[#0D5C75]">
                  LOYALTY REWARDS SUMMARY
                </div>
                <div>Points Earned on Sale: +{Math.floor(parseFloat(order.total_amount || 0))} pts</div>
                {customer.loyalty_points !== undefined && (
                  <div>Current Total Balance: {customer.loyalty_points} pts</div>
                )}
              </div>
            </>
          )}

          <div className="border-t border-dashed border-slate-400 my-2"></div>

          {/* Thermal Footer */}
          <div className="text-center text-[10.5px] text-slate-600 space-y-0.5 pt-1">
            <div className="font-semibold text-slate-800">
              Crafted with passion in every cup.
            </div>
            <div>This document serves as an Official Receipt.</div>
            <div>Please visit us again!</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ReceiptModal;
