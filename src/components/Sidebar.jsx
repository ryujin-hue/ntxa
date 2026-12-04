import { NavLink } from 'react-router-dom';
import {
  Bot,
  Boxes,
  LayoutDashboard,
  Settings2,
  Users,
  LifeBuoy,
} from 'lucide-react';

import Brand from './Brand.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/bots', label: 'Bots', icon: Bot },
  { to: '/stickers', label: 'Sticker Studio', icon: Boxes },
  { to: '/groups', label: 'Groups', icon: Users },
  { to: '/builder', label: 'Bot Builder', icon: Settings2 },
];

function NavItem({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors
        ${isActive ? 'bg-raised text-fg' : 'text-muted hover:bg-raised/60 hover:text-fg'}`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-accent transition-opacity
              ${isActive ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden
          />
          <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent' : 'text-subtle group-hover:text-muted'}`} aria-hidden />
          {item.label}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] lg:hidden" onClick={onClose} aria-hidden />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-line bg-surface transition-transform duration-200
          lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-14 items-center border-b border-line px-4">
          <Brand />
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          <p className="label mb-2 px-2.5 pt-1">Workspace</p>
          {NAV.map((item) => (
            <NavItem key={item.to} item={item} onNavigate={onClose} />
          ))}
        </nav>

        <div className="border-t border-line p-3">
          <a
            href="https://github.com/agusrev17/raesyacode"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted transition-colors hover:bg-raised/60 hover:text-fg"
          >
            <LifeBuoy className="h-4 w-4 text-subtle" aria-hidden />
            Dokumentasi
          </a>
          <div className="mt-2 rounded-lg border border-line bg-raised px-3 py-2.5">
            <p className="text-2xs text-subtle">Backend</p>
            <p className="mt-0.5 font-mono text-2xs text-muted">Node.js 22.13 · Baileys</p>
          </div>
        </div>
      </aside>
    </>
  );
}
