import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, ShieldAlert, X } from 'lucide-react';
import { BRAND_ICON, MOTHERLY_MODULES } from '../../config/modules';

interface AppShellProps {
  children: ReactNode;
  apiStatusLabel?: string;
}

export function AppShell({ children, apiStatusLabel }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const BrandIcon = BRAND_ICON;

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
      {MOTHERLY_MODULES.map((mod) => {
        const Icon = mod.icon;
        return (
          <NavLink
            key={mod.id}
            to={mod.path}
            end={mod.path === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-white/15 text-white shadow-xs'
                  : 'text-[#C8DFE3] hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{mod.shortLabel}</span>
            </span>
            {mod.status === 'planned' && (
              <span className="ml-2 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#D6EAEE]">
                P{mod.phase}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F4] text-[#15282B]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#0F4C5C] text-white lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5F8D7E]/30 ring-1 ring-white/20">
              <BrandIcon className="h-5 w-5 text-[#E7F0EC]" />
            </div>
            <div>
              <div className="text-base font-bold tracking-wide text-white">MOTHERLY</div>
              <div className="text-[11px] font-medium text-[#B8D7DC]">
                MOTHERLY AI Platform
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs italic text-[#D5E9EC]">
            From First Signs to Timely Care.
          </p>
        </div>

        {renderNavLinks()}

        <div className="border-t border-white/10 px-4 py-4 text-[11px] text-[#C8DFE3]">
          <div className="font-semibold text-white">Prototype Safety Mode</div>
          <p className="mt-1 leading-relaxed text-[#B8D7DC]">
            Synthetic data only (`MTH-XXXX`). Simulated facility relay.
          </p>
          {apiStatusLabel && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-[#E7F0EC]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7FD1AE]" />
              {apiStatusLabel}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A3743]/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#0F4C5C] text-white shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <div className="text-base font-bold tracking-wide">MOTHERLY</div>
                <div className="text-[11px] text-[#B8D7DC]">
                  From First Signs to Timely Care.
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1.5 text-[#D5E9EC] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setMobileNavOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-[#E4DDD0] bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg border border-[#E4DDD0] p-2 text-[#0F4C5C] hover:bg-[#FAF8F4]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <span className="text-sm font-bold tracking-wide text-[#0F4C5C]">
                MOTHERLY
              </span>
              <span className="ml-2 text-xs text-[#52676B]">AI</span>
            </div>
          </div>
          {apiStatusLabel && (
            <span className="rounded-full bg-[#E7F0EC] px-2.5 py-1 text-[11px] font-medium text-[#2F5D4E]">
              {apiStatusLabel}
            </span>
          )}
        </header>

        {/* Clinical Prototype Safety Notice */}
        <div className="border-b border-[#E4DDD0] bg-[#F4EFE6] px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs text-[#443C31]">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#0F4C5C]" />
              <span>
                <strong>Hackathon Prototype Notice:</strong> Not a clinically validated
                medical device. Uses synthetic maternal data only; never diagnoses or
                declares a mother &ldquo;100% safe&rdquo;.
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#52676B]">
              WHO / NHM Protocol Alignment · 3-Layer Clinical AI
            </span>
          </div>
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
