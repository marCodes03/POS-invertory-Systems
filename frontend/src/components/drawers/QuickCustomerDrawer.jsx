import React, { useState } from 'react';
import Drawer from './Drawer';
import Input from '../common/Input';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { customersService } from '../../services/customers.service';
import { useToast } from '../../context/ToastContext';

export function QuickCustomerDrawer({
  isOpen,
  onClose,
  onCustomerCreated,
}) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [genderCode, setGenderCode] = useState('FEMALE');
  const [submitting, setSubmitting] = useState(false);
  const { success, error: showError } = useToast();

  const handleReset = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setGenderCode('FEMALE');
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !genderCode) {
      showError('Validation Error', 'Please complete all required fields (*)');
      return;
    }

    try {
      setSubmitting(true);
      const res = await customersService.createCustomer({
        name: `${firstName.trim()} ${lastName.trim()}`,
        phone: phone.trim(),
        email: email.trim() || null,
        gender_code: genderCode,
      });

      if (res.success && res.data) {
        success('Customer Registered', `${res.data.name} is now linked to the sale!`);
        onCustomerCreated(res.data);
        handleClose();
      }
    } catch (err) {
      showError('Failed to Create Customer', err.message || 'Phone number may already be registered.');
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty = firstName.trim() !== '' || lastName.trim() !== '' || phone.trim() !== '' || email.trim() !== '';

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleClose}
      isDirty={isDirty}
      title="Quick Customer Registration"
      subtitle="Quick counter registration to immediately link loyalty points to the active order."
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="copper"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-1.5"
          >
            <SvgIcon name="check" size={16} />
            <span>{submitting ? 'Saving...' : 'Save & Select'}</span>
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-slate-500">
          Register a walk-in guest to earn loyalty points (1 point per ₱1 spent) and receive digital receipts.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First Name"
            required
            placeholder="e.g. Maria"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <Input
            label="Last Name"
            required
            placeholder="e.g. Santos"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>

        <Input
          label="Phone Number"
          required
          type="tel"
          placeholder="0917 555 1234"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          helperText="Used for loyalty lookup and checkout lookup"
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="maria.santos@email.ph"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          helperText="Optional: for e-receipts and promotional offers"
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Gender <span className="text-red-600 ml-0.5">*</span>
          </label>
          <select
            value={genderCode}
            onChange={(e) => setGenderCode(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
          >
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
            <option value="NON_BINARY">Non-Binary</option>
            <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
          </select>
        </div>
      </form>
    </Drawer>
  );
}

export default QuickCustomerDrawer;
