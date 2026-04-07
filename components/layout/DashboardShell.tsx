'use client';

import { useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';
import { useUIStore } from '@/store/ui';
import CommandPalette from './CommandPalette';

import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import Popover from '@mui/material/Popover';

import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import type { SvgIconComponent } from '@mui/icons-material';

// ── Types ──────────────────────────────────────────────────────────────────
interface NavItemConfig {
  label: string;
  href: string;
  Icon: SvgIconComponent;
  roles: Array<'user' | 'admin'>;
}

// ── Constants ──────────────────────────────────────────────────────────────
const NAV_ITEMS: NavItemConfig[] = [
  { label: 'Dashboard', href: '/dashboard', Icon: GridViewRoundedIcon,          roles: ['user', 'admin'] },
  { label: 'Expenses',  href: '/expenses',  Icon: ReceiptLongRoundedIcon,        roles: ['user', 'admin'] },
  { label: 'Analytics', href: '/analytics', Icon: BarChartRoundedIcon,           roles: ['user', 'admin'] },
  { label: 'Settings',  href: '/settings',  Icon: SettingsRoundedIcon,           roles: ['user', 'admin'] },
  { label: 'Admin',     href: '/admin',     Icon: AdminPanelSettingsRoundedIcon, roles: ['admin'] },
];

// Mobile bottom-nav uses first 4 user-visible items
const MOBILE_ITEMS = NAV_ITEMS.filter((i) => i.roles.includes('user')).slice(0, 4);

const NOTIFICATIONS = [
  { id: 1, title: 'Budget Alert',    message: "You've used 80% of your monthly budget", time: '5m ago',  read: false },
  { id: 2, title: 'Expense Added',   message: 'Lunch at Café — $12.50',                 time: '1h ago',  read: false },
  { id: 3, title: 'Weekly Summary',  message: 'Total spend last week: $342',            time: '2d ago',  read: true  },
];

// ── Utilities ──────────────────────────────────────────────────────────────
function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function nameToColor(name: string) {
  const palette = ['#4f46e5', '#7c3aed', '#0ea5e9', '#059669', '#d97706', '#dc2626'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return palette[Math.abs(h) % palette.length];
}

// ── Component ──────────────────────────────────────────────────────────────
export default function DashboardShell({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const { sidebarCollapsed, themeMode, toggleSidebar, toggleTheme, setCommandPaletteOpen } =
    useUIStore();

  const [notifAnchor,    setNotifAnchor]    = useState<HTMLElement | null>(null);
  const [userAnchor,     setUserAnchor]     = useState<HTMLElement | null>(null);
  const [mobileSidebar,  setMobileSidebar]  = useState(false);

  const user      = session?.user;
  const userName  = user?.name  ?? 'User';
  const userEmail = user?.email ?? '';
  const userImage = user?.image ?? '';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userRole  = (user as any)?.role ?? 'user';
  const unread    = NOTIFICATIONS.filter((n) => !n.read).length;

  const visibleItems = NAV_ITEMS.filter((i) => i.roles.includes(userRole));

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href + '/'));

  // ── Sidebar nav item ────────────────────────────────────────────────────
  const NavItem = ({ item }: { item: NavItemConfig }) => {
    const active = isActive(item.href);
    return (
      <Tooltip title={sidebarCollapsed ? item.label : ''} placement="right" arrow>
        <Link
          href={item.href}
          className={`flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl transition-all duration-150 group
            ${active
              ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <item.Icon
            sx={{ fontSize: 20 }}
            className={`shrink-0 transition-colors ${active ? 'text-indigo-600 dark:text-indigo-400' : 'group-hover:text-slate-900 dark:group-hover:text-white'}`}
          />
          <motion.span
            animate={{ opacity: sidebarCollapsed ? 0 : 1, width: sidebarCollapsed ? 0 : 'auto' }}
            transition={{ duration: 0.15 }}
            className="text-sm font-medium whitespace-nowrap overflow-hidden"
          >
            {item.label}
          </motion.span>
          {active && !sidebarCollapsed && (
            <motion.div
              layoutId="sidebarDot"
              className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0"
            />
          )}
        </Link>
      </Tooltip>
    );
  };

  return (
    <>
      {/* ── Root layout ────────────────────────────────────────────────── */}
      <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">

        {/* ── Desktop Sidebar ───────────────────────────────────────────── */}
        <motion.aside
          animate={{ width: sidebarCollapsed ? 72 : 240 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          className="hidden lg:flex flex-col h-screen border-r border-slate-200 dark:border-slate-800
            bg-white dark:bg-slate-900 shrink-0 overflow-hidden z-30"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 h-16 px-4 shrink-0
            border-b border-slate-200 dark:border-slate-800">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600
              rounded-lg flex items-center justify-center text-sm shrink-0 shadow-sm">
              💰
            </div>
            <motion.span
              animate={{ opacity: sidebarCollapsed ? 0 : 1 }}
              transition={{ duration: 0.15 }}
              className="font-bold text-slate-900 dark:text-white text-sm whitespace-nowrap"
            >
              Expense Tracker
            </motion.span>
          </div>

          {/* Nav items */}
          <nav className="flex-1 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden">
            {visibleItems.map((item) => <NavItem key={item.href} item={item} />)}
          </nav>

          {/* Collapse toggle */}
          <div className="border-t border-slate-200 dark:border-slate-800 p-2 shrink-0">
            <Tooltip title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
              <button
                onClick={toggleSidebar}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl
                  text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800
                  transition-colors text-sm font-medium"
              >
                {sidebarCollapsed
                  ? <ChevronRightRoundedIcon sx={{ fontSize: 20 }} />
                  : <><ChevronLeftRoundedIcon sx={{ fontSize: 20 }} /><span>Collapse</span></>
                }
              </button>
            </Tooltip>
          </div>
        </motion.aside>

        {/* ── Main column ───────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* ── Top bar ────────────────────────────────────────────────── */}
          <header className="h-16 shrink-0 flex items-center gap-3 px-4
            border-b border-slate-200 dark:border-slate-800
            bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileSidebar(true)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100
                dark:hover:bg-slate-800 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Search trigger */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2 px-3 py-2 max-w-xs w-full rounded-xl
                bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200
                dark:hover:bg-slate-700 transition-colors text-sm"
            >
              <SearchRoundedIcon sx={{ fontSize: 16 }} />
              <span className="hidden sm:block">Search…</span>
              <kbd className="ml-auto hidden sm:inline-flex items-center gap-0.5
                text-[11px] bg-white dark:bg-slate-700 text-slate-400
                px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-600 font-mono">
                <span>⌘</span>K
              </kbd>
            </button>

            {/* Right controls */}
            <div className="flex items-center gap-1 ml-auto">

              {/* Theme toggle */}
              <Tooltip title={themeMode === 'light' ? 'Dark mode' : 'Light mode'}>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-xl text-slate-500 dark:text-slate-400
                    hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {themeMode === 'light'
                    ? <DarkModeRoundedIcon sx={{ fontSize: 20 }} />
                    : <LightModeRoundedIcon sx={{ fontSize: 20 }} />}
                </button>
              </Tooltip>

              {/* Notification bell */}
              <Tooltip title="Notifications">
                <button
                  onClick={(e) => setNotifAnchor(e.currentTarget)}
                  className="p-2 rounded-xl text-slate-500 dark:text-slate-400
                    hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Badge
                    badgeContent={unread}
                    color="error"
                    sx={{ '& .MuiBadge-badge': { fontSize: 10, minWidth: 16, height: 16, p: 0 } }}
                  >
                    <NotificationsRoundedIcon sx={{ fontSize: 20 }} />
                  </Badge>
                </button>
              </Tooltip>

              {/* User avatar */}
              <button
                onClick={(e) => setUserAnchor(e.currentTarget)}
                className="ml-1 flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl
                  hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Avatar
                  src={userImage || undefined}
                  sx={{ width: 32, height: 32, fontSize: 12, fontWeight: 700,
                    bgcolor: nameToColor(userName) }}
                >
                  {getInitials(userName)}
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-none">
                    {userName}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-none max-w-[110px] truncate">
                    {userEmail}
                  </p>
                </div>
              </button>
            </div>
          </header>

          {/* ── Page content ────────────────────────────────────────────── */}
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24 lg:pb-6"
          >
            {children}
          </motion.main>
        </div>
      </div>

      {/* ── Mobile sidebar drawer ────────────────────────────────────────── */}
      {mobileSidebar && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileSidebar(false)}
          />
          <motion.div
            initial={{ x: -288 }}
            animate={{ x: 0 }}
            exit={{ x: -288 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between h-16 px-4
              border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">💰</span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">Expense Tracker</span>
              </div>
              <button
                onClick={() => setMobileSidebar(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600
                  hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="p-3 space-y-0.5">
              {visibleItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileSidebar(false)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all
                      ${active
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                  >
                    <item.Icon sx={{ fontSize: 20 }} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        </div>
      )}

      {/* ── Mobile bottom nav ─────────────────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40
        bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-around px-2 py-2">
          {MOBILE_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all
                  ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}
              >
                <item.Icon sx={{ fontSize: 22 }} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ── Notification popover ──────────────────────────────────────────── */}
      <Popover
        open={Boolean(notifAnchor)}
        anchorEl={notifAnchor}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 1 }}
        PaperProps={{ sx: { width: 340, borderRadius: 3 } }}
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Notifications</h3>
          <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium cursor-pointer hover:underline">
            Mark all read
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
          {NOTIFICATIONS.map((n) => (
            <div
              key={n.id}
              className={`p-4 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800
                ${!n.read ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0
                  ${n.read ? 'bg-slate-300 dark:bg-slate-600' : 'bg-indigo-500'}`} />
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{n.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{n.time}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-slate-700 text-center">
          <button className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
            View all notifications
          </button>
        </div>
      </Popover>

      {/* ── User menu ─────────────────────────────────────────────────────── */}
      <Menu
        anchorEl={userAnchor}
        open={Boolean(userAnchor)}
        onClose={() => setUserAnchor(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        sx={{ mt: 1 }}
        PaperProps={{ sx: { width: 220, borderRadius: 3 } }}
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{userName}</p>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{userEmail}</p>
        </div>

        <MenuItem onClick={() => { router.push('/settings'); setUserAnchor(null); }}>
          <ListItemIcon><PersonRoundedIcon fontSize="small" /></ListItemIcon>
          Profile
        </MenuItem>

        <MenuItem onClick={() => { router.push('/settings'); setUserAnchor(null); }}>
          <ListItemIcon><SettingsRoundedIcon fontSize="small" /></ListItemIcon>
          Settings
        </MenuItem>

        <Divider sx={{ my: 0.5 }} />

        <MenuItem
          onClick={() => signOut({ callbackUrl: '/login' })}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon sx={{ color: 'inherit' }}><LogoutRoundedIcon fontSize="small" /></ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>

      {/* ── Command palette (global) ──────────────────────────────────────── */}
      <CommandPalette />
    </>
  );
}
