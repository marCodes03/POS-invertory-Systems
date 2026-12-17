import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import KebabMenu from '../components/common/KebabMenu';
import { TableSkeleton } from '../components/common/Skeleton';
import CustomerDrawer from '../components/drawers/CustomerDrawer';
import CustomerHistoryDrawer from '../components/drawers/CustomerHistoryDrawer';
import { customersService } from '../services/customers.service';
import { formatPHP } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function Customers({ onNavigate }) {
  const { user } = useAuth();
  const { error: showError } = useToast();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  // Drawers
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [inspectCustomerId, setInspectCustomerId] = useState(null);

  const fetchCustomers = async (query = deferredSearch) => {
    try {
      setLoading(true);
      const res = await customersService.getCustomers({
        search: query.trim() || undefined,
        limit: 100,
      });
      if (res?.success) {
        setCustomers(res.data);
      }
    } catch (err) {
      showError('Failed to Load Customers', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers(deferredSearch);
  }, [deferredSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCustomers(search);
  };

  const handleEdit = (cust) => {
    setEditingCustomer(cust);
    setIsAddDrawerOpen(true);
  };

  return (
    <AppShell
      currentPath="customers"
      pageTitle="Customer Relationship Management"
      userName={user?.name || 'Alex Dizon'}
      userRole={user?.role_name || user?.role_code || 'Administrator'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Customer Directory &amp; Loyalty
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Profiles, purchase history, and real-time loyalty points ledger (1 pt per ₱1 spent).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="copper"
              className="flex items-center gap-1.5"
              onClick={() => {
                setEditingCustomer(null);
                setIsAddDrawerOpen(true);
              }}
            >
              <SvgIcon name="plus" size={16} />
              <span>Add Customer</span>
            </Button>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-[#E7E5E4] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <SvgIcon name="search" size={16} />
              </span>
              <input
                type="text"
                placeholder="Search customers by name, phone, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-[#D6D3D1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
              />
            </div>
            <Button variant="outline" size="sm" type="submit">
              Search
            </Button>
          </form>

          <Button variant="outline" size="sm" onClick={fetchCustomers} title="Refresh">
            <SvgIcon name="refresh-cw" size={14} />
          </Button>
        </div>

        {/* Customers Table */}
        <div className="bg-white border border-[#E7E5E4] rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-center">Gender</th>
                  <th className="py-3 px-4 text-right">Lifetime Spend</th>
                  <th className="py-3 px-4 text-right">Loyalty Points</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F0EF]">
                {loading ? (
                  <TableSkeleton rows={6} cols={7} />
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No customers found matching the search.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                      onClick={() => setInspectCustomerId(c.id)}
                    >
                      {/* Customer Name cell with Kebab Menu */}
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate">{c.name}</span>
                          <div onClick={(e) => e.stopPropagation()}>
                            <KebabMenu
                              align="left"
                              items={[
                                {
                                  label: 'Inspect History',
                                  icon: 'clock',
                                  onClick: () => setInspectCustomerId(c.id),
                                },
                                {
                                  label: 'Edit Profile',
                                  icon: 'edit',
                                  onClick: () => handleEdit(c),
                                },
                              ]}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-semibold text-slate-600 whitespace-nowrap">
                        {c.phone}
                      </td>

                      <td className="py-3 px-4 text-slate-600">
                        {c.email || '—'}
                      </td>

                      <td className="py-3 px-4 text-center text-slate-500">
                        {c.gender_name || c.gender_code}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-[#0D5C75]">
                        {formatPHP(c.total_spent || 0)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-black text-amber-700">
                        {c.loyalty_points || 0} pts
                      </td>

                      <td className="py-3 px-4 text-center">
                        <Badge variant={c.is_active ? 'in_stock' : 'muted'}>
                          {c.is_active ? 'Active' : 'Inactive'}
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

      {/* Add / Edit Customer Drawer */}
      <CustomerDrawer
        isOpen={isAddDrawerOpen}
        onClose={() => setIsAddDrawerOpen(false)}
        customer={editingCustomer}
        onSaved={fetchCustomers}
      />

      {/* Customer Purchase & Points Drawer */}
      <CustomerHistoryDrawer
        isOpen={!!inspectCustomerId}
        onClose={() => setInspectCustomerId(null)}
        customerId={inspectCustomerId}
        onEditProfile={(c) => {
          setInspectCustomerId(null);
          handleEdit(c);
        }}
      />
    </AppShell>
  );
}

export default Customers;
