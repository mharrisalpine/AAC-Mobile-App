import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CreditCard,
  Heart,
  LibraryBig,
  LogOut,
  Mail,
  Mic2,
  Shield,
  Store,
  Tag,
  User,
  Users,
  X,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { getFullName } from '@/lib/memberProfile';
import { cn } from '@/lib/utils';

export const bottomPortalItems = [
  { to: '/', icon: User, label: 'Profile', match: (path) => path === '/' || path === '' },
  { to: '/rescue', icon: Shield, label: 'Rescue', match: (path) => path === '/rescue' },
  { to: '/account', icon: Settings, label: 'Account Settings', match: (path) => path === '/account' },
];

export const menuPortalSections = [
  {
    title: 'Member Tools',
    items: [
      { to: '/membership', icon: CreditCard, label: 'Membership', match: (path) => path === '/membership' },
      { to: '/donate', icon: Heart, label: 'Donate', match: (path) => path === '/donate' },
    ],
  },
  {
    title: 'Explore',
    items: [
      {
        to: '/store',
        icon: Store,
        label: 'Store',
        match: (path) => path.startsWith('/store') || path.startsWith('/product'),
      },
      { to: '/publications', icon: LibraryBig, label: 'Publications', match: (path) => path === '/publications' },
      { to: '/discounts', icon: Tag, label: 'Discounts', match: (path) => path === '/discounts' },
      { to: '/podcasts', icon: Mic2, label: 'Podcasts', match: (path) => path === '/podcasts' },
      { to: '/meetups', icon: Users, label: 'Events', match: (path) => path === '/meetups' },
      { to: '/contact', icon: Mail, label: 'Contact Us', match: (path) => path === '/contact' },
    ],
  },
];

const drawerCardBase =
  'flex items-center gap-3 rounded-[1.2rem] border px-4 py-3 text-sm font-medium transition-all';

export function PortalMenuLinks({ onNavigate, className }) {
  const { pathname } = useLocation();

  return (
    <nav className={cn('flex flex-col gap-6', className)} aria-label="Member portal menu">
      {menuPortalSections.map((section) => (
        <div key={section.title}>
          <p className="mb-3 px-1 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8f1515]">
            {section.title}
          </p>
          <ul className="space-y-2">
            {section.items.map((item) => {
              const active = item.match(pathname);

              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    className={cn(
                      drawerCardBase,
                      active
                        ? 'border-[#d1ab3d]/55 bg-[#d1ab3d]/14 text-white shadow-[0_14px_30px_rgba(209,171,61,0.16)]'
                        : 'border-white/10 bg-white/[0.04] text-white/90 hover:border-white/20 hover:bg-white/[0.08]',
                    )}
                  >
                    <item.icon className={cn('h-5 w-5 shrink-0', active ? 'text-[#d1ab3d]' : 'text-white/72')} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function PortalBottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[rgba(10,8,8,0.94)] px-3 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] pt-2 backdrop-blur"
      aria-label="Primary portal navigation"
    >
      <div className="mx-auto grid max-w-[32rem] grid-cols-3 gap-2">
        {bottomPortalItems.map((item) => {
          const active = item.match(pathname);

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-[1rem] px-2 py-2.5 text-center text-[0.68rem] font-semibold uppercase leading-tight tracking-[0.12em] transition-colors',
                active ? 'bg-[#1b1412] text-white shadow-lg' : 'text-white/68 hover:bg-white/[0.06]',
              )}
            >
              <item.icon className={cn('h-5 w-5', active ? 'text-[#d1ab3d]' : 'text-white/72')} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

const PortalSidebar = ({ mobileOpen, onMobileClose, onLogout }) => {
  const { profile } = useAuth();
  const memberName = getFullName(profile?.account_info);
  const membershipTier = profile?.profile_info?.tier || 'Member';
  const membershipStatus = profile?.profile_info?.status || 'Inactive';

  return mobileOpen ? (
    <div
      className="fixed inset-0 z-[60] bg-black/60"
      onClick={onMobileClose}
      role="presentation"
    >
      <aside
        className="absolute left-0 top-0 flex h-full w-[min(86vw,22rem)] flex-col overflow-y-auto border-r border-white/10 bg-[#12100f] px-4 pb-6 pt-[calc(env(safe-area-inset-top,0px)+1rem)] shadow-xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Member portal menu"
      >
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[#d1ab3d]">
              Member portal
            </p>
            <h2 className="mt-2 text-xl font-bold text-white">Navigate the app</h2>
            <p className="mt-2 text-sm leading-6 text-white/68">
              The menu mirrors the WordPress-matched web app, condensed for mobile.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onMobileClose}
            className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/10 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
          <p className="text-sm font-medium text-white">Quick access stays on the bottom bar.</p>
          <p className="mt-1 text-sm text-white/65">Profile, Rescue, and Account Settings are always one tap away.</p>
        </div>

        <div className="mt-4 rounded-[1.5rem] border border-[#d1ab3d]/20 bg-[linear-gradient(180deg,rgba(209,171,61,0.12),rgba(255,255,255,0.03))] p-4">
          <div className="flex items-start gap-3">
            {profile?.account_info?.photo_url ? (
              <img
                src={profile.account_info.photo_url}
                alt={memberName}
                className="h-14 w-14 shrink-0 rounded-full border border-[#d1ab3d]/45 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#d1ab3d]/35 bg-white/[0.05]">
                <User className="h-6 w-6 text-[#d1ab3d]" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#d1ab3d]">
                Current Member
              </p>
              <p className="mt-1 truncate text-base font-semibold text-white">{memberName || 'AAC Member'}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/[0.08] px-2.5 py-1 text-[0.72rem] font-medium text-white/88">
                  {membershipTier}
                </span>
                <span className="rounded-full bg-[#d1ab3d]/18 px-2.5 py-1 text-[0.72rem] font-semibold text-[#f4d98c]">
                  {membershipStatus}
                </span>
              </div>
            </div>
          </div>
        </div>

        <PortalMenuLinks onNavigate={onMobileClose} className="mt-6" />

        <Button
          type="button"
          onClick={onLogout}
          variant="ghost"
          className="mt-auto h-12 justify-start rounded-[1.2rem] border border-white/10 bg-white/[0.04] px-4 text-white hover:bg-white/10 hover:text-white"
        >
          <LogOut className="mr-3 h-5 w-5 text-[#d1ab3d]" />
          Log Out
        </Button>
      </aside>
    </div>
  ) : null;
};

export default PortalSidebar;
