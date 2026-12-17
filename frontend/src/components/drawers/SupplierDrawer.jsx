import React, { useState, useEffect } from 'react';
import Drawer from './Drawer';
import Input from '../common/Input';
import Button from '../common/Button';
import SvgIcon from '../common/SvgIcon';
import { suppliersService } from '../../services/suppliers.service';
import { useToast } from '../../context/ToastContext';

export function SupplierDrawer({
  isOpen,
  onClose,
  supplier = null,
  onSaved,
}) {
  const isEditing = Boolean(supplier && supplier.id);
  const { success, error: showError } = useToast();

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (supplier) {
        setCompanyName(supplier.company_name || '');
        setContactPerson(supplier.contact_person || '');
        setPhone(supplier.phone || '');
        setEmail(supplier.email || '');
        setAddress(supplier.address || '');
      } else {
        setCompanyName('');
        setContactPerson('');
        setPhone('');
        setEmail('');
        setAddress('');
      }
    }
  }, [isOpen, supplier]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      showError('Validation Error', 'Company name is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        company_name: companyName.trim(),
        contact_person: contactPerson.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
        address: address.trim() || null,
      };

      let res;
      if (isEditing) {
        res = await suppliersService.updateSupplier(supplier.id, payload);
      } else {
        res = await suppliersService.createSupplier(payload);
      }

      if (res?.success) {
        success(
          isEditing ? 'Supplier Updated' : 'Supplier Added',
          `${companyName.trim()} has been saved to your vendor list.`
        );
        if (onSaved) onSaved(res.data);
        onClose();
      }
    } catch (err) {
      showError('Save Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const isDirty = isEditing
    ? companyName !== (supplier?.company_name || '') ||
      contactPerson !== (supplier?.contact_person || '') ||
      phone !== (supplier?.phone || '') ||
      email !== (supplier?.email || '') ||
      address !== (supplier?.address || '')
    : companyName.trim() !== '' || contactPerson.trim() !== '' || phone.trim() !== '' || email.trim() !== '' || address.trim() !== '';

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      isDirty={isDirty}
      title={isEditing ? 'Edit Supplier' : 'Add New Supplier Vendor'}
      subtitle={isEditing ? 'Update vendor details, account terms, and procurement lead times.' : 'Register a new wholesale distributor or packaging vendor.'}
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
            <span>{submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Supplier'}</span>
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Company / Vendor Name"
          required
          placeholder="e.g. Highland Green Bean Importers & Roasting Supply"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Contact Person"
            placeholder="e.g. Marcus Vance"
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
          />

          <Input
            label="Phone Number"
            required
            type="tel"
            placeholder="e.g. (02) 8789-ROAST"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          placeholder="orders@highlandroastsupply.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Mailing / Warehouse Address
          </label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, City, Postal Code"
            className="w-full p-2.5 text-xs border border-[#E7E5E4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#D97706]"
          />
        </div>
      </form>
    </Drawer>
  );
}

export default SupplierDrawer;
