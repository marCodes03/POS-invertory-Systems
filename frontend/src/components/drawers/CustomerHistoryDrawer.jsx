import React, { useState, useEffect } from 'react';
import Drawer from './Drawer';
import Button from '../common/Button';
import Badge from '../common/Badge';
import SvgIcon from '../common/SvgIcon';
import { customersService } from '../../services/customers.service';
import { formatPHP, formatDateTime } from '../../utils/formatters';

export function CustomerHistoryDrawer({
  isOpen,
  onClose,
  customerId = null,
  onEditProfile,
}) {
  const [customerData, setCustomerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && customerId) {
      setLoading(true);
      customersService
        .getCustomerById(customerId)
        .then((res) => {
          if (res?.success) setCustomerData(res.data);
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, customerId]);

  if (!isOpen) return null;

  const orders = customerData?.orders || [];
  const totalSpent = customerData ? parseFloat(customerData.total_spent || 0) : 0;
  const loyaltyPoints = customerData ? parseInt(customerData.loyalty_points || 0, 10) : 0;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={customerData?.name || 'Customer Details'}
      subtitle="Transaction timeline, historical spend, and loyalty rewards balance."
      footer={
        <div className="flex justify-between gap-2 w-full">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onEditProfile && onEditProfile(customerData)}
          >
            Edit Profile
          </Button>
          <Button variant="teal" className="flex-1" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Customer Stats Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3 text-center">
            <div className="text-base font-extrabold font-mono text-[#0D5C75]">
              {formatPHP(totalSpent)}
            </div>
            <div className="text-[10.5px] uppercase font-bold text-slate-400 mt-1">
              Lifetime Spend
            </div>
          </div>

          <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3 text-center">
            <div className="text-base font-extrabold font-mono text-slate-800">
              {orders.length}
            </div>
            <div className="text-[10.5px] uppercase font-bold text-slate-400 mt-1">
              Orders Placed
            </div>
          </div>

          <div className="bg-[#FAF8F5] border border-[#E7E5E4] rounded-xl p-3 text-center">
            <div className="text-base font-extrabold font-mono text-[#D97706]">
              {loyaltyPoints}
            </div>
            <div className="text-[10.5px] uppercase font-bold text-slate-400 mt-1">
              Loyalty Pts
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="bg-white border border-[#E7E5E4] rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400 font-medium">Phone:</span>
            <span className="font-mono font-bold text-slate-800">{customerData?.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-medium">Email:</span>
            <span className="text-slate-700">{customerData?.email || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-medium">Gender:</span>
            <span className="text-slate-700">{customerData?.gender_name || customerData?.gender_code || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-medium">Member Since:</span>
            <span className="font-mono text-slate-600">
              {formatDateTime(customerData?.created_at)}
            </span>
          </div>
        </div>

        {/* Order History */}
        <div>
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Recent Orders
          </div>
          {loading ? (
            <div className="text-center text-xs text-slate-400 py-6">Loading purchases...</div>
          ) : orders.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-6 border border-dashed rounded-xl">
              No previous orders found for this member.
            </div>
          ) : (
            <div className="border border-[#E7E5E4] rounded-xl divide-y divide-[#F1F0EF] overflow-hidden">
              {orders.map((ord) => (
                <div key={ord.id} className="p-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-mono font-bold text-slate-900">{ord.order_number}</div>
                    <div className="text-[10.5px] text-slate-400 font-mono mt-0.5">
                      {formatDateTime(ord.created_at)} • {ord.payment_method_code}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-[#0D5C75]">
                      {formatPHP(ord.total_amount)}
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                      {ord.status_code}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
}

export default CustomerHistoryDrawer;
