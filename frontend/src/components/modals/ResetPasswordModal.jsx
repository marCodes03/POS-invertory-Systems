import React, { useState } from 'react';
import Modal from './Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import { staffService } from '../../services/staff.service';
import { useToast } from '../../context/ToastContext';

export function ResetPasswordModal({ isOpen, onClose, staffMember, onSuccess }) {
  const { success, error: showError } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleReset = async (e) => {
    if (e) e.preventDefault();

    if (!password || password.length < 8) {
      showError('Validation Error', 'Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      showError('Validation Error', 'Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      await staffService.resetPassword(staffMember.id, password);
      success('Password Reset', `Password updated for ${staffMember?.name}.`);
      setPassword('');
      setConfirmPassword('');
      onSuccess?.();
      onClose();
    } catch (err) {
      showError('Reset Failed', err.message || 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reset Staff Password"
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="copper" onClick={handleReset} disabled={submitting}>
            {submitting ? 'Resetting...' : 'Update Password'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleReset} className="space-y-4">
        <div className="bg-stone-50 border border-[#E7E5E4] rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center flex-shrink-0">
            {staffMember?.name
              ? staffMember.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()
              : 'CC'}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-stone-900 truncate">
              {staffMember?.name}
            </div>
            <div className="text-[11px] text-stone-500 font-mono truncate">
              {staffMember?.email}
            </div>
          </div>
        </div>

        <Input
          label="New Password"
          type="password"
          required
          placeholder="Minimum 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Input
          label="Confirm New Password"
          type="password"
          required
          placeholder="Re-enter password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </form>
    </Modal>
  );
}

export default ResetPasswordModal;
