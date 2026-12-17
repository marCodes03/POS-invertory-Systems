import React, { useState, useEffect, useMemo } from 'react';
import Drawer from './Drawer';
import Button from '../common/Button';
import Input from '../common/Input';
import { staffService } from '../../services/staff.service';
import { useToast } from '../../context/ToastContext';

export function StaffDrawer({ isOpen, onClose, staffMember, onSaveSuccess }) {
  const isEditing = Boolean(staffMember?.id);
  const { success, error: showError } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleCode, setRoleCode] = useState('CASHIER');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (staffMember) {
      setName(staffMember.name || '');
      setEmail(staffMember.email || '');
      setRoleCode(staffMember.role_code || 'CASHIER');
      setIsActive(staffMember.is_active ?? true);
      setPassword('');
    } else {
      setName('');
      setEmail('');
      setPassword('');
      setRoleCode('CASHIER');
      setIsActive(true);
    }
  }, [staffMember, isOpen]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      showError('Validation Error', 'Full Name is required.');
      return;
    }
    if (!email.trim()) {
      showError('Validation Error', 'Email address is required.');
      return;
    }

    if (!isEditing && (!password || password.length < 8)) {
      showError('Validation Error', 'Initial password must be at least 8 characters.');
      return;
    }

    try {
      setSubmitting(true);
      if (isEditing) {
        await staffService.updateStaff(staffMember.id, {
          name: name.trim(),
          role_code: roleCode,
          is_active: isActive,
        });
        success('Staff Updated', `${name.trim()} account updated successfully.`);
      } else {
        await staffService.createStaff({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role_code: roleCode,
        });
        success('Staff Created', `${name.trim()} added to the staff roster.`);
      }

      onSaveSuccess?.();
      onClose();
    } catch (err) {
      showError('Save Failed', err.message || 'Could not save staff member.');
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty = useMemo(() => {
    if (isEditing && staffMember) {
      return (
        name !== (staffMember.name || '') ||
        email !== (staffMember.email || '') ||
        roleCode !== (staffMember.role_code || 'CASHIER') ||
        isActive !== (staffMember.is_active ?? true)
      );
    }
    return name.trim() !== '' || email.trim() !== '' || password !== '' || roleCode !== 'CASHIER';
  }, [name, email, password, roleCode, isActive, isEditing, staffMember]);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      isDirty={isDirty}
      title={isEditing ? 'Edit Staff Account' : 'Add New Staff Member'}
      subtitle={isEditing ? 'Update profile information, login credentials, and role permissions.' : 'Configure staff credentials, contact details, and role permissions.'}
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="copper" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Staff'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          required
          placeholder="e.g. Maria Santos"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Input
          label="Email Address"
          type="email"
          required
          disabled={isEditing}
          placeholder="e.g. maria@coppercrema.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {!isEditing && (
          <div>
            <Input
              label="Initial Password"
              type="password"
              required
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p className="text-[11px] text-stone-400 mt-1">
              Must be at least 8 characters. The staff member can use this to sign in.
            </p>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            Role &amp; Permissions<span className="text-red-600 ml-0.5">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRoleCode('CASHIER')}
              className={`p-3 rounded-xl border text-left transition-all ${
                roleCode === 'CASHIER'
                  ? 'border-[#0F766E] bg-teal-50/60 ring-1 ring-[#0F766E]'
                  : 'border-[#E7E5E4] bg-white hover:bg-stone-50'
              }`}
            >
              <div className="text-xs font-bold text-stone-900">Cashier / Barista</div>
              <div className="text-[10px] text-stone-500 mt-0.5">
                Front-of-house POS &amp; customer sales
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRoleCode('ADMIN')}
              className={`p-3 rounded-xl border text-left transition-all ${
                roleCode === 'ADMIN'
                  ? 'border-[#D97706] bg-amber-50/60 ring-1 ring-[#D97706]'
                  : 'border-[#E7E5E4] bg-white hover:bg-stone-50'
              }`}
            >
              <div className="text-xs font-bold text-stone-900">Administrator</div>
              <div className="text-[10px] text-stone-500 mt-0.5">
                Full system control, catalog, stock &amp; voids
              </div>
            </button>
          </div>
        </div>

        {isEditing && (
          <div className="pt-2">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-[#E7E5E4] bg-stone-50 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
              />
              <div>
                <div className="text-xs font-bold text-stone-900">Active Account</div>
                <div className="text-[10px] text-stone-500">
                  Allow this staff member to sign in and process orders
                </div>
              </div>
            </label>
          </div>
        )}
      </form>
    </Drawer>
  );
}

export default StaffDrawer;
