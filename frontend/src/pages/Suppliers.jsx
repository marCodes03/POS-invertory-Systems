import React, { useState, useEffect, useMemo } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import KebabMenu from '../components/common/KebabMenu';
import { TableSkeleton } from '../components/common/Skeleton';
import CreatePoDrawer from '../components/drawers/CreatePoDrawer';
import ReceivePoDrawer from '../components/drawers/ReceivePoDrawer';
import SupplierDrawer from '../components/drawers/SupplierDrawer';
import { suppliersService } from '../services/suppliers.service';
import { formatPHP, formatDate } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function Suppliers({ onNavigate }) {
  const { user } = useAuth();
  const { error: showError } = useToast();

  const [activeTab, setActiveTab] = useState('po'); // 'po' | 'suppliers'
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliersList, setSuppliersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [poStatusFilter, setPoStatusFilter] = useState('');
  const [searchSupplier, setSearchSupplier] = useState('');

  // Drawers
  const [isCreatePoOpen, setIsCreatePoOpen] = useState(false);
  const [isReceivePoOpen, setIsReceivePoOpen] = useState(false);
  const [selectedPoToReceive, setSelectedPoToReceive] = useState(null);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [posRes, supsRes] = await Promise.all([
        suppliersService.getPurchaseOrders({ status: poStatusFilter || undefined }),
        suppliersService.getSuppliers({ search: searchSupplier || undefined }),
      ]);

      if (posRes?.success) setPurchaseOrders(posRes.data);
      if (supsRes?.success) setSuppliersList(supsRes.data);
    } catch (err) {
      showError('Failed to Load Procurement Data', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [poStatusFilter]);

  const handleOpenReceive = (po) => {
    setSelectedPoToReceive(po);
    setIsReceivePoOpen(true);
  };

  const handleEditSupplier = (sup) => {
    setSelectedSupplier(sup);
    setIsSupplierDrawerOpen(true);
  };

  return (
    <AppShell
      currentPath="suppliers"
      pageTitle="Suppliers & Purchase Orders"
      userName={user?.name || 'Alex Dizon'}
      userRole={user?.role_name || user?.role_code || 'Administrator'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Procurement &amp; Suppliers
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage roastery bean vendors, packaging suppliers, purchase orders, and stock receiving intake.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'po' ? (
              <Button
                variant="copper"
                className="flex items-center gap-1.5"
                onClick={() => setIsCreatePoOpen(true)}
              >
                <SvgIcon name="plus" size={16} />
                <span>Create Purchase Order</span>
              </Button>
            ) : (
              <Button
                variant="teal"
                className="flex items-center gap-1.5"
                onClick={() => {
                  setSelectedSupplier(null);
                  setIsSupplierDrawerOpen(true);
                }}
              >
                <SvgIcon name="plus" size={16} />
                <span>Add Supplier Vendor</span>
              </Button>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#E7E5E4] gap-6 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('po')}
            className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'po'
                ? 'border-[#D97706] text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>Purchase Orders</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-100 text-slate-700">
              {purchaseOrders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('suppliers')}
            className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'suppliers'
                ? 'border-[#D97706] text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>Supplier Directory</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-100 text-slate-700">
              {suppliersList.length}
            </span>
          </button>
        </div>

        {/* PURCHASE ORDERS TAB */}
        {activeTab === 'po' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E7E5E4] rounded-xl p-4 shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <select
                  value={poStatusFilter}
                  onChange={(e) => setPoStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#D6D3D1] rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending Delivery</option>
                  <option value="RECEIVED">Received &amp; Restocked</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <Button variant="outline" size="sm" onClick={loadData} title="Refresh">
                <SvgIcon name="refresh-cw" size={14} />
              </Button>
            </div>

            {/* POs Table */}
            <div className="bg-white border border-[#E7E5E4] rounded-xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                      <th className="py-3 px-4">PO Number</th>
                      <th className="py-3 px-4">Supplier Vendor</th>
                      <th className="py-3 px-4 text-center">Items</th>
                      <th className="py-3 px-4 text-right">Total Cost</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4">Order Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F0EF]">
                    {loading ? (
                      <TableSkeleton rows={5} cols={6} />
                    ) : purchaseOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          No purchase orders found matching filter.
                        </td>
                      </tr>
                    ) : (
                      purchaseOrders.map((po) => {
                        const isPending = po.status_code === 'PENDING';
                        const isReceived = po.status_code === 'RECEIVED';
                        return (
                          <tr key={po.id} className="hover:bg-[#FAF8F5] transition-colors">
                            {/* PO Number cell with action */}
                            <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                              <div className="flex items-center justify-between gap-2">
                                <span>{po.po_number}</span>
                                {isPending ? (
                                  <Button
                                    variant="copper"
                                    size="sm"
                                    className="text-[11px] py-1 px-2.5 font-bold"
                                    onClick={() => handleOpenReceive(po)}
                                  >
                                    Receive
                                  </Button>
                                ) : (
                                  <span className="text-slate-400 font-mono text-[11px]">
                                    {isReceived ? 'Archived' : 'Cancelled'}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3 px-4 font-semibold text-slate-800">
                              {po.supplier_name}
                            </td>

                            <td className="py-3 px-4 text-center font-mono text-slate-600">
                              {po.item_count || 1}
                            </td>

                            <td className="py-3 px-4 text-right font-mono font-bold text-[#0D5C75]">
                              {formatPHP(po.total_cost)}
                            </td>

                            <td className="py-3 px-4 text-center">
                              <Badge
                                variant={
                                  isReceived ? 'in_stock' : isPending ? 'low_stock' : 'muted'
                                }
                              >
                                {isReceived ? 'Received' : isPending ? 'Pending' : po.status_code}
                              </Badge>
                            </td>

                            <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                              {formatDate(po.created_at)}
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
        )}

        {/* SUPPLIER DIRECTORY TAB */}
        {activeTab === 'suppliers' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E7E5E4] rounded-xl p-4 shadow-xs flex items-center justify-between">
              <div className="relative w-72">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <SvgIcon name="search" size={15} />
                </span>
                <input
                  type="text"
                  placeholder="Filter suppliers by name..."
                  value={searchSupplier}
                  onChange={(e) => setSearchSupplier(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#D6D3D1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>

              <Button variant="outline" size="sm" onClick={loadData}>
                <SvgIcon name="refresh-cw" size={14} />
              </Button>
            </div>

            {/* Suppliers Table */}
            <div className="bg-white border border-[#E7E5E4] rounded-xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                      <th className="py-3 px-4">Company Name</th>
                      <th className="py-3 px-4">Contact Person</th>
                      <th className="py-3 px-4">Phone Number</th>
                      <th className="py-3 px-4">Email Address</th>
                      <th className="py-3 px-4 text-center">Total POs</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F0EF]">
                    {loading ? (
                      <TableSkeleton rows={5} cols={6} />
                    ) : suppliersList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          No suppliers found.
                        </td>
                      </tr>
                    ) : (
                      suppliersList.map((s) => (
                        <tr key={s.id} className="hover:bg-[#FAF8F5] transition-colors">
                          {/* Company Name with Kebab Menu */}
                          <td className="py-3 px-4 font-bold text-slate-900">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate">{s.company_name}</span>
                              <KebabMenu
                                align="left"
                                items={[
                                  {
                                    label: 'Edit Supplier',
                                    icon: 'edit',
                                    onClick: () => handleEditSupplier(s),
                                  },
                                ]}
                              />
                            </div>
                          </td>

                          <td className="py-3 px-4 text-slate-700">
                            {s.contact_person || '—'}
                          </td>

                          <td className="py-3 px-4 font-mono font-semibold text-slate-600 whitespace-nowrap">
                            {s.phone || '—'}
                          </td>

                          <td className="py-3 px-4 text-slate-600">
                            {s.email || '—'}
                          </td>

                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-800">
                            {s.po_count || 0}
                          </td>

                          <td className="py-3 px-4 text-center">
                            <Badge variant={s.is_active ? 'in_stock' : 'muted'}>
                              {s.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create PO Drawer */}
      <CreatePoDrawer
        isOpen={isCreatePoOpen}
        onClose={() => setIsCreatePoOpen(false)}
        suppliers={suppliersList}
        onPoCreated={loadData}
      />

      {/* Receive PO Drawer */}
      <ReceivePoDrawer
        isOpen={isReceivePoOpen}
        onClose={() => setIsReceivePoOpen(false)}
        po={selectedPoToReceive}
        onReceived={loadData}
      />

      {/* Supplier Drawer */}
      <SupplierDrawer
        isOpen={isSupplierDrawerOpen}
        onClose={() => setIsSupplierDrawerOpen(false)}
        supplier={selectedSupplier}
        onSaved={loadData}
      />
    </AppShell>
  );
}

export default Suppliers;
