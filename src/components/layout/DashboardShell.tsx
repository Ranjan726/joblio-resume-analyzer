import { useState, type ReactNode } from 'react';
import {
  Bell,
  ChevronDown,
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Target,
  Upload,
  X,
} from 'lucide-react';
import type { DashboardSection, UserProfile } from '../../types/index.ts';
import { BrandMark } from '../ui/BrandMark.tsx';

interface DashboardShellProps {
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  pageTitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  profile: UserProfile | null;
  recentNoticeCount: number;
  recentNotices: Array<{ id: string; title: string; subtitle: string }>;
  onSignOut: () => void;
  onGoHome: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: Exclude<DashboardSection, 'report'>;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analyze', label: 'Analyze Resume', icon: Upload },
  { id: 'resumes', label: 'My Resumes', icon: FileText },
  { id: 'job-match', label: 'Job Match', icon: Target },
  { id: 'history', label: 'Analysis History', icon: Clock },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function DashboardShell({
  activeSection,
  onSelectSection,
  pageTitle,
  searchQuery,
  onSearchChange,
  profile,
  recentNoticeCount,
  recentNotices,
  onSignOut,
  onGoHome,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const initials = (profile?.fullName || profile?.email || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const effectiveActive = activeSection === 'report' ? 'history' : activeSection;

  return (
    <div className="min-h-screen bg-[#EEF0FC] flex">
      {/* Desktop Bento Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 p-4 sticky top-0 h-screen no-print">
        <div className="flex-1 rounded-[28px] bg-white flex flex-col overflow-hidden">
          <div className="h-[72px] px-6 flex items-center">
            <button
              type="button"
              onClick={onGoHome}
              className="flex items-center gap-2.5 text-[17px] font-extrabold tracking-[-0.02em] text-[#14122D]"
            >
              <BrandMark className="w-6 h-6" />
              <span>Joblio</span>
            </button>
          </div>

          <nav aria-label="Dashboard navigation" className="flex-1 px-3.5 py-2 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = effectiveActive === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold rounded-[14px] transition-colors ${
                    active
                      ? 'bg-[#4834F5] text-white'
                      : 'text-[#4E4C6A] hover:bg-[#EEF0FC] hover:text-[#14122D]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-3.5 border-t border-[#E4E5F5]">
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-[#4E4C6A] hover:text-[#14122D] hover:bg-[#EEF0FC] rounded-[14px] transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#14122D]/40 backdrop-blur-[3px] no-print"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 max-w-[82vw] bg-white h-full flex flex-col shadow-2xl rounded-r-[28px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[72px] px-5 flex items-center justify-between border-b border-[#E4E5F5]">
              <div className="flex items-center gap-2 text-base font-extrabold text-[#14122D]">
                <BrandMark className="w-6 h-6" />
                <span>Joblio</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#6E6C8A] hover:text-[#14122D]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile dashboard navigation" className="flex-1 p-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = effectiveActive === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold rounded-[14px] ${
                      active ? 'bg-[#4834F5] text-white' : 'text-[#4E4C6A] hover:bg-[#EEF0FC]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#E4E5F5]">
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-[#4E4C6A] hover:bg-[#EEF0FC] rounded-[14px]"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-[72px] bg-[#EEF0FC]/92 backdrop-blur-md px-5 sm:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#14122D] hover:text-[#4834F5]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#14122D] truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Search */}
            <div className="hidden md:flex items-center relative">
              <Search className="w-4 h-4 text-[#6E6C8A] absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search resumes..."
                aria-label="Search resumes and analyses"
                className="w-56 rounded-full bg-white pl-9 pr-4 py-2 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/80 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30 transition-shadow"
              />
            </div>

            {/* Notifications popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label="Recent activity notifications"
                className="relative p-2.5 rounded-full bg-white text-[#14122D] hover:text-[#4834F5] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {recentNoticeCount > 0 && (
                  <span className="sr-only">{recentNoticeCount} recent updates</span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="animate-modal absolute right-0 mt-2 w-72 rounded-[22px] bg-white shadow-[0_18px_36px_rgba(20,18,45,0.12)] p-4 space-y-2 z-40"
                  role="menu"
                >
                  <p className="text-xs font-extrabold text-[#14122D] px-2 pt-0.5">Recent activity</p>
                  {recentNotices.length === 0 ? (
                    <p className="text-xs text-[#6E6C8A] px-2 py-3">
                      Upload a resume to see analysis updates here.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E4E5F5]">
                      {recentNotices.map((notice) => (
                        <div key={notice.id} className="px-2 py-2.5">
                          <p className="text-xs font-semibold text-[#14122D] truncate">{notice.title}</p>
                          <p className="text-[11px] text-[#6E6C8A] mt-0.5">{notice.subtitle}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
                className="inline-flex items-center gap-2 rounded-full bg-white pl-1 pr-3 py-1 hover:bg-[#C9C5FA]/40 transition-colors"
              >
                <span className="w-7 h-7 rounded-full bg-[#4834F5] text-white text-xs font-bold flex items-center justify-center">
                  {initials}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#4E4C6A]" />
              </button>

              {profileMenuOpen && (
                <div
                  className="animate-modal absolute right-0 mt-2 w-56 rounded-[22px] bg-white shadow-[0_18px_36px_rgba(20,18,45,0.12)] py-2 z-40"
                  role="menu"
                >
                  <div className="px-4 py-2.5 border-b border-[#E4E5F5]">
                    <p className="text-sm font-bold text-[#14122D] truncate">
                      {profile?.fullName || 'Workspace Member'}
                    </p>
                    <p className="text-xs text-[#6E6C8A] truncate">{profile?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onSelectSection('settings');
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-medium text-[#14122D] hover:bg-[#EEF0FC]"
                  >
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-5 sm:px-8 pt-2 pb-10 max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
