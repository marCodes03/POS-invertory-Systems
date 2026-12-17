import React, { useState } from 'react';
import SvgIcon from '../components/common/SvgIcon';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ForgotPasswordModal from '../components/modals/ForgotPasswordModal';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export function Login({ onNavigate, onLoginSuccess }) {
  const { login, loginAsAdmin, loginAsBarista } = useAuth();
  const { success, error: showError } = useToast();

  const [email, setEmail] = useState('admin@coppercrema.com');
  const [password, setPassword] = useState('Admin123!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberTerminal, setRememberTerminal] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

  const handleSignIn = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await login(email.trim(), password);
      success('Welcome Back', `Signed in as ${res?.user?.name || 'Staff'}.`);
      if (res?.user?.role_code === 'ADMIN') {
        onNavigate ? onNavigate('dashboard') : (onLoginSuccess && onLoginSuccess('dashboard'));
      } else {
        onNavigate ? onNavigate('pos') : (onLoginSuccess && onLoginSuccess('pos'));
      }
    } catch (err) {
      const msg = err.message || 'The email address or password you entered does not match our records.';
      setErrorMessage(msg);
      showError('Authentication Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAdmin = async () => {
    try {
      setLoading(true);
      setEmail('admin@coppercrema.com');
      setPassword('Admin123!');
      const res = await loginAsAdmin();
      success('Admin Access Granted', `Welcome, ${res?.user?.name || 'Alex Dizon'}.`);
      onNavigate ? onNavigate('dashboard') : (onLoginSuccess && onLoginSuccess('dashboard'));
    } catch (err) {
      setErrorMessage(err.message);
      showError('Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoBarista = async () => {
    try {
      setLoading(true);
      setEmail('barista@coppercrema.com');
      setPassword('Barista123!');
      const res = await loginAsBarista();
      success('Cashier Access Granted', `Welcome, ${res?.user?.name || 'Jane Santos'}.`);
      onNavigate ? onNavigate('pos') : (onLoginSuccess && onLoginSuccess('pos'));
    } catch (err) {
      setErrorMessage(err.message);
      showError('Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-wrap bg-[#FAF8F5] text-slate-900 font-sans">
      {/* Left Column: Tactile Login Form */}
      <div className="flex-1 min-w-[340px] md:min-w-[440px] flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-[380px] space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <img
              src="/copper-crema-icon.svg"
              alt="Copper Crema Logo"
              className="w-10 h-10 rounded-full bg-white p-0.5 object-contain shadow-xs border border-stone-200"
            />
            <div>
              <div className="font-extrabold text-base tracking-tight text-slate-900">
                COPPER CREMA
              </div>
              <div className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                Coffee &amp; Roastery
              </div>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Welcome back, Barista.
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sign in to your POS terminal &amp; inventory operations workspace.
            </p>
          </div>

          {/* Error Alert Box */}
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xl flex items-start gap-2 animate-fadeIn">
              <SvgIcon name="info" size={16} className="text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="barista@coppercrema.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Password<span className="text-red-600 ml-0.5">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3D1] rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E] transition-colors pr-10 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1 focus:outline-none transition-colors"
                >
                  <SvgIcon name={showPassword ? 'eye-off' : 'eye'} size={16} />
                </button>
              </div>
            </div>

            {/* Remember Terminal & Forgot Password */}
            <div className="flex items-center justify-between text-xs text-stone-600 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberTerminal}
                  onChange={(e) => setRememberTerminal(e.target.checked)}
                  className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                />
                <span>Remember this terminal</span>
              </label>
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(true)}
                className="text-[#0F766E] hover:text-[#0D5C75] font-semibold transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Primary Sign In Button */}
            <Button
              type="submit"
              variant="copper"
              size="lg"
              className="w-full justify-center tracking-wide font-black uppercase text-xs mt-2"
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In to Register'}
            </Button>
          </form>

          {/* Prototype Quick Shortcuts */}
          <div className="pt-5 border-t border-dashed border-[#E7E5E4] space-y-2.5">
            <div className="text-[10px] uppercase font-bold tracking-wider text-stone-400 text-center">
              Prototype shortcuts — jump straight into a role
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDemoAdmin}
                className="px-3 py-2.5 bg-teal-50 border border-teal-200 text-[#0D5C75] rounded-xl text-xs font-bold text-center hover:bg-teal-100 hover:border-teal-300 transition-all flex items-center justify-center gap-1 shadow-2xs"
              >
                <span>Admin Login →</span>
              </button>
              <button
                type="button"
                onClick={handleDemoBarista}
                className="px-3 py-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs font-bold text-center hover:bg-amber-100 hover:border-amber-300 transition-all flex items-center justify-center gap-1 shadow-2xs"
              >
                <span>Cashier Login →</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Dark Coffee Roast Visual Gradient */}
      <div className="hidden lg:flex flex-1 min-w-[400px] bg-gradient-to-br from-[#111827] via-[#1F2937] to-[#4A2E18] text-white p-12 flex-col items-center justify-center text-center relative overflow-hidden select-none">
        {/* Subtle Decorative Ambient Background Glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#D97706]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#0F766E]/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-sm space-y-5">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-white/10 backdrop-blur-md p-3 border border-white/20 shadow-2xl flex items-center justify-center">
            <img
              src="/copper-crema-icon.svg"
              alt="Copper Crema Emblem"
              className="w-full h-full object-contain filter drop-shadow"
            />
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-black tracking-tight text-white">
              Copper Crema Coffee
            </h2>
            <p className="text-xs uppercase tracking-widest text-amber-400 font-bold">
              Artisan Roastery &amp; POS System
            </p>
          </div>

          <p className="text-xs text-amber-100/80 leading-relaxed max-w-xs mx-auto">
            Craft espresso roastery, precision batch inventory, and lightning-fast register operations. Handcrafted daily in every cup.
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        initialEmail={email}
        onFillDemoCreds={(role) => {
          if (role === 'admin') {
            setEmail('admin@coppercrema.com');
            setPassword('Admin123!');
          } else {
            setEmail('barista@coppercrema.com');
            setPassword('Barista123!');
          }
        }}
      />
    </div>
  );
}

export default Login;
