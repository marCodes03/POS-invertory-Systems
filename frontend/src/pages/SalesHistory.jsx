import React, { useState, useEffect } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import KebabMenu from '../components/common/KebabMenu';
import { TableSkeleton } from '../components/common/Skeleton';
import OrderDetailsDrawer from '../components/drawers/OrderDetailsDrawer';
import ReceiptModal from '../components/modals/ReceiptModal';
import { ordersService } from '../services/orders.service';
import { formatPHP, formatDateTime } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function SalesHistory({ onNavigate }) {
  const { user, isAdmin, loginAsAdmin, loginAsBarista } = useAuth();
  const { error: showError } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Active inspected order for slide-in drawer
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Reprint thermal receipt modal
  const [reprintOrderData, setReprintOrderData] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await ordersService.getOrders({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        limit: 50,
      });
      if (res?.success) {
        setOrders(res.data);
      }
    } catch (err) {
      showError('Failed to fetch sales history', err.message || 'Server error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleOpenOrder = async (orderId) => {
    setSelectedOrderId(orderId);
    try {
      setLoadingDetails(true);
      const res = await ordersService.getOrderById(orderId);
      if (res?.success) {
        setSelectedOrderDetails(res.data);
      }
    } catch (err) {
      showError('Error loading order', err.message);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleReprint = (order) => {
    setReprintOrderData({
      order: selectedOrderDetails?.order || order,
      items: selectedOrderDetails?.items || [],
      customer: selectedOrderDetails?.order?.customer_name ? { name: selectedOrderDetails.order.customer_name } : null,
    });
    setIsReceiptModalOpen(true);
  };

  return (
    <AppShell
      currentPath="sales"
      pageTitle="Sales Transaction History"
      userName={user?.name || 'Jane Doe'}
      userRole={user?.role_name || user?.role_code || 'Staff'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Strip & Role Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Sales History
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Complete historical transaction archive with line item inspection, thermal receipt reprint, and supervisor void restocks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="copper"
              className="flex items-center gap-2"
              onClick={() => onNavigate && onNavigate('pos')}
            >
              <SvgIcon name="terminal" size={16} />
              <span>Open POS Terminal</span>
            </Button>
          </div>
        </div>

        {/* Toolbar: Search & Filters */}
        <div className="bg-white border border-[#E7E5E4] rounded-xl p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <SvgIcon name="search" size={16} />
              </span>
              <input
                type="text"
                placeholder="Search order #, customer name, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-[#D6D3D1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>
            <Button variant="outline" size="sm" type="submit">
              Search
            </Button>
          </form>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-[#D6D3D1] rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            >
              <option value="">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Voided / Cancelled</option>
            </select>

            <Button variant="outline" size="sm" onClick={fetchOrders} title="Refresh Table">
              <SvgIcon name="refresh-cw" size={14} />
            </Button>
          </div>
        </div>

        {/* Orders Data Table */}
        <div className="bg-white border border-[#E7E5E4] rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                  <th className="py-3 px-4">Order Number</th>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Cashier</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4 text-center">Items</th>
                  <th className="py-3 px-4 text-right">Total Amount</th>
                  <th className="py-3 px-4">Tender</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F0EF]">
                {loading ? (
                  <TableSkeleton rows={6} cols={8} />
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      No sales records found matching the criteria.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => {
                    const isCompleted = ord.status_code === 'COMPLETED';
                    return (
                      <tr key={ord.id} className="hover:bg-[#FAF8F5] transition-colors">
                        {/* Order Number cell with Kebab Menu */}
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                          <div className="flex items-center justify-between gap-2">
                            <span>{ord.order_number}</span>
                            <KebabMenu
                              align="left"
                              items={[
                                {
                                  label: 'Inspect Order',
                                  icon: 'eye',
                                  onClick: () => handleOpenOrder(ord.id),
                                },
                                {
                                  label: 'Reprint Receipt',
                                  icon: 'printer',
                                  onClick: () => handleReprint(ord),
                                },
                              ]}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                          {formatDateTime(ord.created_at)}
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {ord.cashier_name}
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {ord.customer_name ? (
                            <span>
                              {ord.customer_name}{' '}
                              <span className="text-slate-400 text-[10px]">({ord.customer_phone})</span>
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Walk-In</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                          {ord.item_count || 1}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-black text-slate-900 whitespace-nowrap">
                          {formatPHP(ord.total_amount)}
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-xs text-[#0D5C75]">
                          {ord.payment_method_code}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={isCompleted ? 'in_stock' : 'out_of_stock'}>
                            {isCompleted ? 'Completed' : 'Voided'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Slide-in Order Details Drawer */}
      <OrderDetailsDrawer
        isOpen={!!selectedOrderId}
        onClose={() => {
          setSelectedOrderId(null);
          setSelectedOrderDetails(null);
        }}
        order={selectedOrderDetails?.order}
        onOrderUpdated={fetchOrders}
        onReprintReceipt={handleReprint}
      />

      {/* 80mm ESC/POS Thermal Receipt Reprint Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        orderData={reprintOrderData}
      />
    </AppShell>
  );
}

export default SalesHistory;
