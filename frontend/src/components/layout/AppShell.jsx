import React, { useState } from 'react';
import SvgIcon from '../common/SvgIcon';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', section: 'main' },
  { id: 'catalog', label: 'Products & Categories', icon: 'catalog', section: 'Catalog' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory', section: 'Catalog', badge: '3' },
  { id: 'suppliers', label: 'Suppliers & POs', icon: 'suppliers', section: 'Catalog' },
  { id: 'pos', label: 'POS Terminal', icon: 'pos', section: 'Sales' },
  { id: 'sales', label: 'Sales History', icon: 'sales', section: 'Sales' },
  { id: 'customers', label: 'Customers', icon: 'customers', section: 'Sales' },
  { id: 'staff', label: 'Staff & RBAC', icon: 'staff', section: 'Admin' },
  { id: 'settings', label: 'Store Settings', icon: 'settings', section: 'Admin' },
];

export function AppShell({
  children,
  activeNav,
  currentPath,
  onNavSelect,
  onNavigate,
  systemHealth,
  pageTitle,
  userName = 'Alex Dizon',
  userRole = 'Administrator',
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('cc_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleCollapsed = (nextVal) => {
    const val = typeof nextVal === 'boolean' ? nextVal : !collapsed;
    setCollapsed(val);
    try {
      localStorage.setItem('cc_sidebar_collapsed', String(val));
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  const { isAdmin: authIsAdmin } = useAuth();
  const isAdmin = authIsAdmin !== undefined ? authIsAdmin : (userRole === 'Administrator' || userRole === 'ADMIN');
  const currentNav = activeNav || currentPath || 'dashboard';
  const handleNavSelect = (id) => {
    if (onNavSelect) onNavSelect(id);
    else if (onNavigate) onNavigate(id);
  };

  // Compute initials
  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-surface-canvas font-sans text-stone-900">
      {/* 230px / 64px Collapsible Dark Slate Sidebar */}
      <aside
        className={`relative flex flex-col bg-slate-dark text-white transition-[width] duration-200 ease-out select-none flex-shrink-0 ${
          collapsed ? 'w-[64px] z-30' : 'w-[230px] z-20'
        }`}
      >
        {/* Brand Lockup Header */}
        <div
          onClick={() => collapsed && toggleCollapsed(false)}
          className={`flex items-center gap-2.5 px-3.5 py-4 border-b border-gray-800 ${
            collapsed ? 'justify-center cursor-pointer hover:bg-gray-800/50' : ''
          }`}
          title={collapsed ? 'Click to expand sidebar' : undefined}
        >
          <img
            src="/copper-crema-icon.svg"
            alt="Copper Crema Logo"
            className="w-8 h-8 rounded-full bg-white p-0.5 object-contain flex-shrink-0 shadow-sm transition-transform hover:scale-105"
          />
          {!collapsed && (
            <>
              <div className="flex flex-col min-w-0 overflow-hidden">
                <span className="font-extrabold text-[13.5px] tracking-tight text-white leading-tight truncate">
                  COPPER CREMA
                </span>
                <span className="text-[9.5px] uppercase tracking-wider text-gray-400 font-medium">
                  Coffee &amp; Roastery
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCollapsed(true);
                }}
                aria-label="Collapse Sidebar"
                className="text-gray-400 hover:text-white hover:bg-gray-800 rounded-md p-1.5 transition-colors focus:outline-none ml-auto"
                title="Collapse sidebar"
              >
                <SvgIcon name="hamburger" size={17} />
              </button>
            </>
          )}
        </div>

        {/* Navigation Items */}
        <nav className={`flex-1 py-3 space-y-1 ${collapsed ? 'overflow-visible' : 'overflow-y-auto'}`}>
          {/* Main Root */}
          <button
            type="button"
            onClick={() => handleNavSelect('dashboard')}
            title={collapsed ? 'Dashboard' : undefined}
            className={`w-full group relative flex items-center gap-3 px-4 py-2.5 text-[13.5px] font-medium transition-colors border-l-[3px] text-left ${
              collapsed ? 'justify-center px-0' : ''
            } ${
              currentNav === 'dashboard'
                ? 'bg-gray-800 text-white border-brand-copper'
                : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200 border-transparent'
            }`}
          >
            <SvgIcon name="dashboard" size={18} />
            {!collapsed ? (
              <span>Dashboard</span>
            ) : (
              <div className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-stone-900 text-white text-xs font-semibold rounded-lg shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 whitespace-nowrap border border-stone-700">
                <span>Dashboard</span>
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-stone-900" />
              </div>
            )}
          </button>

          {/* Group: Catalog */}
          {!collapsed && (
            <div className="px-4 pt-4 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
              Catalog
            </div>
          )}
          {NAV_ITEMS.filter((i) => i.section === 'Catalog').map((item) => {
            const isActive = currentNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full group relative flex items-center gap-3 px-4 py-2 text-[13.5px] font-medium transition-colors border-l-[3px] text-left ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-gray-800 text-white border-brand-copper'
                    : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200 border-transparent'
                }`}
              >
                <SvgIcon name={item.icon} size={18} />
                {!collapsed ? (
                  <>
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto bg-brand-copper-dark text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </>
                ) : (
                  <div className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-stone-900 text-white text-xs font-semibold rounded-lg shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 whitespace-nowrap border border-stone-700">
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="ml-1.5 bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-stone-900" />
                  </div>
                )}
              </button>
            );
          })}

          {/* Group: Sales */}
          {!collapsed && (
            <div className="px-4 pt-4 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
              Sales
            </div>
          )}
          {NAV_ITEMS.filter((i) => i.section === 'Sales').map((item) => {
            const isActive = currentNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full group relative flex items-center gap-3 px-4 py-2 text-[13.5px] font-medium transition-colors border-l-[3px] text-left ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-gray-800 text-white border-brand-copper'
                    : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200 border-transparent'
                }`}
              >
                <SvgIcon name={item.icon} size={18} />
                {!collapsed ? (
                  <span className="truncate">{item.label}</span>
                ) : (
                  <div className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-stone-900 text-white text-xs font-semibold rounded-lg shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 whitespace-nowrap border border-stone-700">
                    <span>{item.label}</span>
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-stone-900" />
                  </div>
                )}
              </button>
            );
          })}

          {/* Group: Admin (Only rendered for Administrator accounts per ADR-012) */}
          {isAdmin && (
            <>
              {!collapsed && (
                <div className="px-4 pt-4 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                  Admin
                </div>
              )}
              {NAV_ITEMS.filter((i) => i.section === 'Admin').map((item) => {
                const isActive = currentNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavSelect(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full group relative flex items-center gap-3 px-4 py-2 text-[13.5px] font-medium transition-colors border-l-[3px] text-left ${
                      collapsed ? 'justify-center px-0' : ''
                    } ${
                      isActive
                        ? 'bg-gray-800 text-white border-brand-copper'
                        : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200 border-transparent'
                    }`}
                  >
                    <SvgIcon name={item.icon} size={18} />
                    {!collapsed ? (
                      <span className="truncate">{item.label}</span>
                    ) : (
                      <div className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-stone-900 text-white text-xs font-semibold rounded-lg shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 whitespace-nowrap border border-stone-700">
                        <span>{item.label}</span>
                        <div className="absolute right-full top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-stone-900" />
                      </div>
                    )}
                  </button>
                );
              })}
            </>
          )}
        </nav>

        {/* Footer: Logout */}
        <div className="p-2 border-t border-gray-800">
          <button
            type="button"
            onClick={() => handleNavSelect('logout')}
            title={collapsed ? 'Logout' : undefined}
            className={`w-full group relative flex items-center gap-3 px-3 py-2 text-[13px] font-medium text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <SvgIcon name="logout" size={18} />
            {!collapsed ? (
              <span>Logout</span>
            ) : (
              <div className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-stone-900 text-white text-xs font-semibold rounded-lg shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 whitespace-nowrap border border-stone-700">
                <span>Logout</span>
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-stone-900" />
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-[60px] bg-white border-b border-surface-border px-6 flex items-center justify-between flex-shrink-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-[16px] font-bold text-slate-dark tracking-tight">
              Copper Crema Coffee &amp; Roastery
            </h2>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold text-[12.5px] shadow-sm select-none">
              {initials}
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[13px] font-bold text-slate-dark leading-tight">
                {userName}
              </span>
              <span className="text-[11px] text-gray-500 font-medium">
                {userRole}
              </span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-surface-canvas">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
