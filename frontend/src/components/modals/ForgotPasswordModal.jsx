import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import SvgIcon from '../common/SvgIcon';
import { authService } from '../../services/auth.service';
import { useToast } from '../../context/ToastContext';

export function ForgotPasswordModal({
  isOpen,
  onClose,
  initialEmail = '',
  onFillDemoCreds,
}) {
  const { success, error: showError } = useToast();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestResult, setRequestResult] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setEmail(initialEmail || '');
      setRequestResult(null);
    }
  }, [isOpen, initialEmail]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!email.trim()) {
      showError('Validation Error', 'Please enter your registered email address.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await authService.requestPasswordReset(email.trim());
      if (res?.success) {
        setRequestResult(res.data);
        success('Request Submitted', 'Password reset instructions ready.');
      }
    } catch (err) {
      showError('Account Not Found', err.message || 'Could not locate account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setRequestResult(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Forgot Password Assistance"
      size="sm"
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
          {requestResult ? (
            <Button variant="copper" onClick={handleClose} className="w-full sm:w-auto">
              Return to Login
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={handleClose} disabled={submitting}>
                Cancel
              </Button>
              <Button
                variant="copper"
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-1.5"
              >
                <SvgIcon name="mail" size={15} />
                <span>{submitting ? 'Verifying...' : 'Request Reset'}</span>
              </Button>
            </>
          )}
        </div>
      }
    >
      {requestResult ? (
        <div className="space-y-4 py-1 text-xs">
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 font-bold">
              <SvgIcon name="check" size={18} />
            </div>
            <div>
              <div className="font-bold text-sm text-emerald-950">Reset Request Logged</div>
              <div className="text-emerald-800 text-[11px] mt-0.5">
                Staff account confirmed for <strong>{requestResult.user?.name}</strong> ({requestResult.user?.role_name}).
              </div>
            </div>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 space-y-2 text-stone-700">
            <div className="font-bold text-stone-900 flex items-center gap-1.5">
              <SvgIcon name="shield" size={14} className="text-amber-600" />
              <span>Store Administrator Instructions</span>
            </div>
            <p className="text-[11.5px] leading-relaxed text-stone-600">
              Copper Crema POS accounts are managed locally on the register. Ask your Store Administrator (
              <strong>Alex Dizon</strong>, <span className="font-mono text-stone-800">admin@coppercrema.com</span>) to reset your password via{' '}
              <strong className="text-stone-800">Staff &amp; Access Control &gt; Reset Password</strong>.
            </p>
          </div>

          {/* Emergency / Demo Recovery */}
          {onFillDemoCreds && (
            <div className="pt-2 border-t border-stone-200">
              <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                Need immediate access for testing?
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onFillDemoCreds('admin');
                    handleClose();
                  }}
                  className="flex-1 py-1.5 px-2 bg-teal-50 border border-teal-200 text-teal-800 font-bold rounded-lg text-[11px] hover:bg-teal-100 transition-colors"
                >
                  Use Demo Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFillDemoCreds('barista');
                    handleClose();
                  }}
                  className="flex-1 py-1.5 px-2 bg-amber-50 border border-amber-200 text-amber-800 font-bold rounded-lg text-[11px] hover:bg-amber-100 transition-colors"
                >
                  Use Demo Cashier
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-stone-600 leading-relaxed">
            Enter your registered staff email address below. The system will verify your profile and provide shift reset instructions.
          </p>

          <Input
            label="Staff Email Address"
            type="email"
            required
            placeholder="barista@coppercrema.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            helperText="e.g. barista@coppercrema.com or admin@coppercrema.com"
          />
        </form>
      )}
    </Modal>
  );
}

export default ForgotPasswordModal;
