import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import AppShell from '../components/layout/AppShell';
import SvgIcon from '../components/common/SvgIcon';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import KebabMenu from '../components/common/KebabMenu';
import { TableSkeleton } from '../components/common/Skeleton';
import StaffDrawer from '../components/drawers/StaffDrawer';
import ResetPasswordModal from '../components/modals/ResetPasswordModal';
import { staffService } from '../services/staff.service';
import { formatDate } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function Staff({ onNavigate }) {
  const { user, isAdmin } = useAuth();
  const { success, error: showError } = useToast();

  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [roleFilter, setRoleFilter] = useState('ALL'); // 'ALL' | 'ADMIN' | 'CASHIER'

  // Modals & Drawers
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetStaff, setResetStaff] = useState(null);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const res = await staffService.getStaff();
      if (res?.success && Array.isArray(res.data)) {
        setStaffList(res.data);
      }
    } catch (err) {
      showError('Failed to Load Staff', err.message || 'Access restricted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchStaff();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      const matchesSearch =
        !deferredSearch.trim() ||
        s.name.toLowerCase().includes(deferredSearch.toLowerCase()) ||
        s.email.toLowerCase().includes(deferredSearch.toLowerCase());
      const matchesRole = roleFilter === 'ALL' || s.role_code === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [staffList, deferredSearch, roleFilter]);

  const handleOpenAdd = () => {
    setSelectedStaff(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (staff) => {
    setSelectedStaff(staff);
    setIsDrawerOpen(true);
  };

  const handleOpenReset = (staff) => {
    setResetStaff(staff);
    setIsResetModalOpen(true);
  };

  const handleToggleActive = async (staff) => {
    const newStatus = !staff.is_active;
    const actionLabel = newStatus ? 'activated' : 'deactivated';
    try {
      await staffService.updateStaff(staff.id, {
        is_active: newStatus,
      });
      success('Staff Status Updated', `${staff.name} has been ${actionLabel}.`);
      fetchStaff();
    } catch (err) {
      showError('Status Update Failed', err.message || 'Could not update staff status.');
    }
  };

  // Cashier RBAC Guard: If not admin, render Access Restricted Screen
  if (!isAdmin) {
    return (
      <AppShell
        currentPath="staff"
        pageTitle="Staff & Role Management"
        userName={user?.name || 'Jane Santos'}
        userRole={user?.role_name || user?.role_code || 'Cashier / Barista'}
        onNavigate={onNavigate}
      >
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-8 max-w-lg mx-auto my-12 shadow-xs text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-amber-50 rounded-full flex items-center justify-center text-amber-600 border border-amber-200">
            <SvgIcon name="shield" size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Administrator Access Required
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Staff management and Role-Based Access Control (RBAC) are restricted to Administrator accounts. Your current profile has front-of-house cashier privileges.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button variant="copper" onClick={() => onNavigate && onNavigate('pos')}>
              <SvgIcon name="terminal" size={16} />
              <span>Go to POS Register</span>
            </Button>
            <Button variant="outline" onClick={() => onNavigate && onNavigate('sales')}>
              <SvgIcon name="sales" size={16} />
              <span>View Sales History</span>
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      currentPath="staff"
      pageTitle="Staff & Access Control (RBAC)"
      userName={user?.name || 'Alex Dizon'}
      userRole={user?.role_name || user?.role_code || 'Administrator'}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Header Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Staff &amp; Access Control
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage baristas, supervisor credentials, and Role-Based Access Control permissions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="copper"
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 text-xs font-bold"
            >
              <SvgIcon name="plus" size={16} />
              <span>Add Staff Member</span>
            </Button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-stone-50 border border-[#E7E5E4] rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:bg-white focus:border-[#0F766E] transition-all"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
              <SvgIcon name="search" size={15} />
            </div>
          </div>

          <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mr-1">
              Role:
            </span>
            <button
              type="button"
              onClick={() => setRoleFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                roleFilter === 'ALL'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-[#E7E5E4]'
              }`}
            >
              All Roles ({staffList.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('ADMIN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                roleFilter === 'ADMIN'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-[#E7E5E4]'
              }`}
            >
              Administrators ({staffList.filter((s) => s.role_code === 'ADMIN').length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('CASHIER')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                roleFilter === 'CASHIER'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-[#E7E5E4]'
              }`}
            >
              Cashiers / Baristas ({staffList.filter((s) => s.role_code === 'CASHIER').length})
            </button>
          </div>
        </div>

        {/* Staff Table */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-50/75 border-b border-[#E7E5E4] text-[11px] uppercase tracking-wider text-stone-500 font-bold select-none">
                  <th className="py-3 px-4">Staff Member</th>
                  <th className="py-3 px-4">System Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Orders Handled</th>
                  <th className="py-3 px-4">Date Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E4] font-medium text-stone-700">
                {loading ? (
                  <TableSkeleton rows={5} cols={5} />
                ) : filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-stone-400">
                      No staff members match the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((staff) => {
                    const initials = staff.name
                      ? staff.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase()
                      : 'CC';

                    const isAdminRole = staff.role_code === 'ADMIN';

                    return (
                      <tr
                        key={staff.id}
                        className="hover:bg-stone-50/80 transition-colors"
                      >
                        {/* Member avatar & details with Kebab Menu */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-2xs ${
                                  isAdminRole
                                    ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                    : 'bg-teal-100 text-teal-900 border border-teal-200'
                                }`}
                              >
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-stone-900 text-[13px] truncate">
                                  {staff.name}
                                  {staff.id === user?.id && (
                                    <span className="ml-1.5 text-[10px] font-semibold text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded">
                                      You
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-stone-500 font-mono truncate">
                                  {staff.email}
                                </div>
                              </div>
                            </div>
                            <KebabMenu
                              align="left"
                              items={[
                                {
                                  label: 'Edit Profile & Role',
                                  icon: 'edit',
                                  onClick: () => handleOpenEdit(staff),
                                },
                                {
                                  label: 'Reset Password',
                                  icon: 'lock',
                                  onClick: () => handleOpenReset(staff),
                                },
                                { separator: true },
                                {
                                  label: staff.is_active ? 'Deactivate Account' : 'Activate Account',
                                  icon: staff.is_active ? 'trash' : 'check',
                                  danger: staff.is_active,
                                  onClick: () => handleToggleActive(staff),
                                },
                              ]}
                            />
                          </div>
                        </td>

                        {/* Role Badge */}
                        <td className="py-3.5 px-4">
                          {isAdminRole ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                              <SvgIcon name="shield" size={12} className="text-amber-600" />
                              <span>Administrator</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                              <SvgIcon name="terminal" size={12} className="text-teal-600" />
                              <span>Cashier / Barista</span>
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          {staff.is_active ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="danger">Deactivated</Badge>
                          )}
                        </td>

                        {/* Orders Handled */}
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-stone-800 tabular-nums">
                          {staff.orders_processed || 0}
                        </td>

                        {/* Date Added */}
                        <td className="py-3.5 px-4 text-stone-500 font-mono text-[11px]">
                          {formatDate(staff.created_at)}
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

      {/* Slide-in Staff Drawer */}
      <StaffDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        staffMember={selectedStaff}
        onSaveSuccess={fetchStaff}
      />

      {/* Password Reset Modal */}
      <ResetPasswordModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        staffMember={resetStaff}
        onSuccess={fetchStaff}
      />
    </AppShell>
  );
}

export default Staff;
