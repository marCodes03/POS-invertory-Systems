import React from 'react';
import SvgIcon from '../common/SvgIcon';

export function PosShell({
  children,
  searchQuery = '',
  onSearchChange,
  onExit,
  onBackofficeClick,
  onLogout,
  cashierName = 'Jane Santos',
  registerName = 'Register 1 • Front Counter',
  stationName,
}) {
  const displayRegister = stationName || registerName;
  const handleExit = onBackofficeClick || onExit;
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-surface-canvas font-sans select-none">
      {/* 58px High-Velocity Top Bar */}
      <header className="h-[58px] bg-slate-dark text-white flex items-center gap-4 px-5 flex-shrink-0 z-20 shadow-sm border-b border-gray-800">
        {/* Brand Mark */}
        <div className="flex items-center gap-2.5 font-extrabold text-sm tracking-tight flex-shrink-0">
          <img
            src="/copper-crema-icon.svg"
            alt="Copper Crema Logo"
            className="w-7 h-7 rounded-full bg-white p-0.5 object-contain"
          />
          <div className="flex items-center gap-1.5">
            <span className="text-white">COPPER CREMA</span>
            <span className="text-brand-copper font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-gray-800">
              POS
            </span>
          </div>
        </div>

        {/* Live Search Bar */}
        <div className="flex-1 max-w-md relative flex items-center">
          <div className="absolute left-3 text-gray-400 pointer-events-none">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search menu items or SKU... (Press / to focus)"
            className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-gray-800 text-white placeholder-gray-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal border border-gray-700 transition-all"
          />
        </div>

        {/* Right Station Info & Cashier Profile */}
        <div className="ml-auto flex items-center gap-4 text-xs text-gray-300">
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-800/80 border border-gray-700 text-gray-300 text-[11.5px] font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{displayRegister}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold text-xs select-none">
              {cashierName
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <span className="hidden sm:inline font-semibold text-white">{cashierName}</span>
          </div>

          {/* Exit to Backoffice Button */}
          <button
            type="button"
            onClick={handleExit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800 border border-gray-700 transition-colors cursor-pointer text-xs font-medium"
            title="Switch to Backoffice"
          >
            <SvgIcon name="dashboard" size={14} />
            <span className="hidden sm:inline">Backoffice</span>
          </button>

          {/* Direct Cashier Sign Out Button */}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-amber-300 hover:text-amber-100 hover:bg-red-950/40 hover:border-red-700/80 border border-gray-700 transition-colors cursor-pointer text-xs font-medium"
              title="Sign Out of Register"
            >
              <SvgIcon name="logout" size={14} />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          )}
        </div>
      </header>

      {/* POS Viewport (Ribbon, Strip, Grid + Cart) */}
      <div className="flex-1 flex flex-col overflow-hidden min-h-0 bg-surface-canvas">
        {children}
      </div>
    </div>
  );
}

export default PosShell;
