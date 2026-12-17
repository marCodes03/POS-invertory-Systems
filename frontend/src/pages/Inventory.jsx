import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import KebabMenu from '../components/common/KebabMenu';
import { TableSkeleton } from '../components/common/Skeleton';
import AdjustStockDrawer from '../components/drawers/AdjustStockDrawer';
import MovementHistoryModal from '../components/modals/MovementHistoryModal';
import { inventoryService } from '../services/inventory.service';
import { formatDateTime } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function Inventory({ onNavigate }) {
  const { user } = useAuth();
  const { error: showError } = useToast();

  const [activeTab, setActiveTab] = useState('stock'); // 'stock' | 'ledger'
  const [inventoryList, setInventoryList] = useState([]);
  const [movementsList, setMovementsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [stockFilter, setStockFilter] = useState('ALL'); // 'ALL' | 'LOW_STOCK' | 'OUT_OF_STOCK'
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState('');

  // Modals & Drawers
  const [isAdjustDrawerOpen, setIsAdjustDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [historyProduct, setHistoryProduct] = useState(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await inventoryService.getInventory();
      if (res?.success) {
        setInventoryList(res.data);
      }
    } catch (err) {
      showError('Failed to Load Inventory', err.message || 'Server error.');
    } finally {
      setLoading(false);
    }
  };

  const fetchLedger = async () => {
    try {
      setLoading(true);
      const res = await inventoryService.getMovements({
        movement_type_code: ledgerTypeFilter || undefined,
        limit: 100,
      });
      if (res?.success) {
        setMovementsList(res.data);
      }
    } catch (err) {
      showError('Failed to Load Ledger', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'stock') {
      fetchInventory();
    } else {
      fetchLedger();
    }
  }, [activeTab, ledgerTypeFilter]);

  // Inventory count stats
  const stats = useMemo(() => {
    let low = 0;
    let out = 0;
    inventoryList.forEach((it) => {
      const qty = parseInt(it.stock_quantity, 10);
      const thresh = parseInt(it.reorder_threshold, 10);
      if (qty <= 0) out++;
      else if (qty <= thresh) low++;
    });
    return {
      all: inventoryList.length,
      low,
      out,
    };
  }, [inventoryList]);

  // Filtered Stock Items
  const filteredStock = useMemo(() => {
    return inventoryList.filter((it) => {
      const qty = parseInt(it.stock_quantity, 10);
      const thresh = parseInt(it.reorder_threshold, 10);

      const matchesFilter =
        stockFilter === 'ALL'
          ? true
          : stockFilter === 'LOW_STOCK'
          ? qty > 0 && qty <= thresh
          : qty <= 0;

      const matchesSearch =
        !deferredSearch.trim() ||
        it.product_name.toLowerCase().includes(deferredSearch.toLowerCase()) ||
        it.sku.toLowerCase().includes(deferredSearch.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [inventoryList, stockFilter, deferredSearch]);

  // Actions
  const handleOpenAdjust = (prod) => {
    setSelectedProduct(prod);
    setIsAdjustDrawerOpen(true);
  };

  const handleOpenHistory = (prod) => {
    setHistoryProduct(prod);
    setIsHistoryModalOpen(true);
  };

  return (
    <AppShell
      currentPath="inventory"
      pageTitle="Inventory Control & Stock Adjustments"
      userName={user?.name || 'Alex Dizon'}
      userRole={user?.role_name || user?.role_code || 'Administrator'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Inventory Management
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Live physical on-hand stock levels, write-off adjustments, and immutable movement ledger.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={activeTab === 'stock' ? fetchInventory : fetchLedger}
              className="flex items-center gap-1.5"
            >
              <SvgIcon name="refresh-cw" size={14} />
              <span>Refresh</span>
            </Button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#E7E5E4] gap-6 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('stock')}
            className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'stock'
                ? 'border-[#D97706] text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>Current Physical Stock</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-slate-100 text-slate-700">
              {stats.all}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ledger')}
            className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'ledger'
                ? 'border-[#D97706] text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>Movement Audit Ledger</span>
          </button>
        </div>

        {/* CURRENT STOCK TAB */}
        {activeTab === 'stock' && (
          <div className="space-y-4">
            {/* Filter Pills & Search */}
            <div className="bg-white border border-[#E7E5E4] rounded-xl p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setStockFilter('ALL')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    stockFilter === 'ALL'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white border border-[#E7E5E4] text-slate-600 hover:border-slate-400'
                  }`}
                >
                  All Items ({stats.all})
                </button>

                <button
                  type="button"
                  onClick={() => setStockFilter('LOW_STOCK')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                    stockFilter === 'LOW_STOCK'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white border border-[#E7E5E4] text-amber-700 hover:border-amber-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>Low Stock ({stats.low})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStockFilter('OUT_OF_STOCK')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                    stockFilter === 'OUT_OF_STOCK'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-white border border-[#E7E5E4] text-red-700 hover:border-red-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span>Out of Stock ({stats.out})</span>
                </button>
              </div>

              <div className="relative w-full md:w-64">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <SvgIcon name="search" size={15} />
                </span>
                <input
                  type="text"
                  placeholder="Filter stock by name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#D6D3D1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>
            </div>

            {/* Stock Table */}
            <div className="bg-white border border-[#E7E5E4] rounded-xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                      <th className="py-3 px-4">Product Name</th>
                      <th className="py-3 px-4">SKU</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-center">On-Hand Stock</th>
                      <th className="py-3 px-4 text-center">Reorder Level</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F0EF]">
                    {loading ? (
                      <TableSkeleton rows={6} cols={6} />
                    ) : filteredStock.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          No inventory items match the selected filter.
                        </td>
                      </tr>
                    ) : (
                      filteredStock.map((it) => {
                        const qty = parseInt(it.stock_quantity, 10);
                        const thresh = parseInt(it.reorder_threshold, 10);
                        const isOut = qty <= 0;
                        const isLow = qty > 0 && qty <= thresh;

                        return (
                          <tr key={it.product_id} className="hover:bg-[#FAF8F5] transition-colors">
                            {/* Product Name cell with Kebab Menu */}
                            <td className="py-3 px-4 font-bold text-slate-900">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate">{it.product_name}</span>
                                <KebabMenu
                                  align="left"
                                  items={[
                                    {
                                      label: 'Edit Stock',
                                      icon: 'edit',
                                      onClick: () => handleOpenAdjust(it),
                                    },
                                    {
                                      label: 'View Movement History',
                                      icon: 'clock',
                                      onClick: () => handleOpenHistory(it),
                                    },
                                  ]}
                                />
                              </div>
                            </td>

                            <td className="py-3 px-4 font-mono font-semibold text-slate-600 whitespace-nowrap">
                              {it.sku}
                            </td>

                            <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                              {it.category_name}
                            </td>

                            <td className="py-3 px-4 text-center font-mono font-black text-sm">
                              <span
                                className={
                                  isOut
                                    ? 'text-red-600'
                                    : isLow
                                    ? 'text-amber-600'
                                    : 'text-emerald-700'
                                }
                              >
                                {it.stock_quantity}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-center font-mono text-slate-500">
                              {it.reorder_threshold}
                            </td>

                            <td className="py-3 px-4 text-center">
                              <Badge
                                variant={
                                  isOut ? 'out_of_stock' : isLow ? 'low_stock' : 'in_stock'
                                }
                              >
                                {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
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
        )}

        {/* MOVEMENT AUDIT LEDGER TAB */}
        {activeTab === 'ledger' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E7E5E4] rounded-xl p-4 shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <select
                  value={ledgerTypeFilter}
                  onChange={(e) => setLedgerTypeFilter(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#D6D3D1] rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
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
              </div>

              <Button variant="outline" size="sm" onClick={fetchLedger}>
                <SvgIcon name="refresh-cw" size={14} />
              </Button>
            </div>

            <div className="bg-white border border-[#E7E5E4] rounded-xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                      <th className="py-3 px-4">Date &amp; Time</th>
                      <th className="py-3 px-4">Product Name</th>
                      <th className="py-3 px-4">SKU</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4 text-center">Delta</th>
                      <th className="py-3 px-4 text-center">Balance Before &rarr; After</th>
                      <th className="py-3 px-4">Reason / Notes</th>
                      <th className="py-3 px-4">Staff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F0EF]">
                    {loading ? (
                      <TableSkeleton rows={6} cols={8} />
                    ) : movementsList.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          No movement logs found.
                        </td>
                      </tr>
                    ) : (
                      movementsList.map((m) => {
                        const delta = parseInt(m.quantity_delta, 10);
                        const isPositive = delta > 0;
                        return (
                          <tr key={m.id} className="hover:bg-[#FAF8F5]">
                            <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                              {formatDateTime(m.created_at)}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-900">
                              {m.product_name}
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-600">
                              {m.product_sku}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                {m.movement_type_code}
                              </span>
                            </td>
                            <td
                              className={`py-3 px-4 text-center font-mono font-bold ${
                                isPositive ? 'text-emerald-600' : 'text-red-600'
                              }`}
                            >
                              {isPositive ? `+${delta}` : delta}
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-slate-600 whitespace-nowrap">
                              {m.balance_before} &rarr; <strong className="text-slate-900">{m.balance_after}</strong>
                            </td>
                            <td className="py-3 px-4 text-slate-600 max-w-sm truncate" title={m.reason_notes}>
                              {m.reason_notes || '—'}
                            </td>
                            <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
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
          </div>
        )}
      </div>

      {/* Adjust Stock Drawer */}
      <AdjustStockDrawer
        isOpen={isAdjustDrawerOpen}
        onClose={() => setIsAdjustDrawerOpen(false)}
        product={selectedProduct}
        onAdjusted={fetchInventory}
      />

      {/* Movement History Modal */}
      <MovementHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        productId={historyProduct?.product_id || historyProduct?.id}
        productName={historyProduct?.product_name || historyProduct?.name}
      />
    </AppShell>
  );
}

export default Inventory;
