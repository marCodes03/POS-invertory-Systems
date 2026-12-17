import React, { useState, useEffect, useMemo } from 'react';
import Drawer from './Drawer';
import Input from '../common/Input';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { customersService } from '../../services/customers.service';
import { useToast } from '../../context/ToastContext';

export function CustomerDrawer({
  isOpen,
  onClose,
  customer = null,
  onSaved,
}) {
  const isEditing = Boolean(customer && customer.id);
  const { success, error: showError } = useToast();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [genderCode, setGenderCode] = useState('FEMALE');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (customer) {
        const parts = (customer.name || '').split(' ');
        setFirstName(parts[0] || '');
        setLastName(parts.slice(1).join(' ') || '');
        setPhone(customer.phone || '');
        setEmail(customer.email || '');
        setGenderCode(customer.gender_code || 'FEMALE');
      } else {
        setFirstName('');
        setLastName('');
        setPhone('');
        setEmail('');
        setGenderCode('FEMALE');
      }
    }
  }, [isOpen, customer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      showError('Validation Error', 'First name, last name, and phone number are required.');
      return;
    }

    try {
      setSubmitting(true);
      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      const payload = {
        name: fullName,
        phone: phone.trim(),
        email: email.trim() || null,
        gender_code: genderCode,
      };

      let res;
      if (isEditing) {
        res = await customersService.updateCustomer(customer.id, payload);
      } else {
        res = await customersService.createCustomer(payload);
      }

      if (res?.success) {
        success(
          isEditing ? 'Customer Updated' : 'Customer Registered',
          `${fullName} has been saved.`
        );
        if (onSaved) onSaved(res.data);
        onClose();
      }
    } catch (err) {
      showError('Save Failed', err.message || 'Phone number may already be registered.');
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty = useMemo(() => {
    if (isEditing && customer) {
      const parts = (customer.name || '').split(' ');
      return (
        firstName !== (parts[0] || '') ||
        lastName !== (parts.slice(1).join(' ') || '') ||
        phone !== (customer.phone || '') ||
        email !== (customer.email || '') ||
        genderCode !== (customer.gender_code || 'FEMALE')
      );
    }
    return firstName.trim() !== '' || lastName.trim() !== '' || phone.trim() !== '' || email.trim() !== '';
  }, [firstName, lastName, phone, email, genderCode, isEditing, customer]);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      isDirty={isDirty}
      title={isEditing ? 'Edit Customer Profile' : 'Add New Customer'}
      subtitle={isEditing ? 'Update patron contact details and preferences.' : 'Enroll a patron into the loyalty rewards program (1 pt per ₱1 spent).'}
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="copper"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-1.5"
          >
            <SvgIcon name="check" size={16} />
            <span>{submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Customer'}</span>
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-slate-500">
          Members earn 1 loyalty point for every ₱1 spent across POS register transactions.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First Name"
            required
            placeholder="e.g. Jane"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <Input
            label="Last Name"
            required
            placeholder="e.g. Doe"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Phone Number"
            required
            type="tel"
            placeholder="0917 555 2231"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            helperText="Lookup key at checkout"
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Gender <span className="text-red-600 ml-0.5">*</span>
            </label>
            <select
              value={genderCode}
              onChange={(e) => setGenderCode(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
            >
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
              <option value="NON_BINARY">Non-Binary</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </div>
        </div>

        <Input
          label="Email Address"
          type="email"
          placeholder="name@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          helperText="Optional for e-receipts and notifications"
        />
      </form>
    </Drawer>
  );
}

export default CustomerDrawer;
