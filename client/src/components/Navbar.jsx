import { Bell, Search, Sparkles } from "lucide-react";

export default function Navbar() {
  return (
    <header
      className="
        topbar
        sticky top-0
        z-[100]
        isolate
        flex w-full shrink-0
        items-center justify-between
        border-b border-slate-200
        bg-white
        px-7
        shadow-sm
      "
    >
      {/* Mobile Brand */}
      <div className="mobile-brand hidden items-center gap-2 font-display font-extrabold text-blue-700 md:hidden">
        <Sparkles size={20} />
        <span>PolicyAI</span>
      </div>

      {/* Breadcrumb */}
      <div className="breadcrumb flex items-center gap-3 whitespace-nowrap font-medium">
        <span className="!p-0 text-slate-500">Workspace</span>

        <span className="!px-0 text-slate-300">›</span>

        <strong className="font-semibold text-slate-900">
          Policy Intelligence
        </strong>
      </div>

      {/* Right Actions */}
      <div className="top-actions ml-auto flex items-center gap-4">
        {/* Search */}
        <div className="top-search hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 shadow-sm md:flex">
          <Search
            size={18}
            strokeWidth={1.8}
            className="shrink-0 text-slate-500"
          />

          <span className="flex-1 whitespace-nowrap text-xs font-medium">
            Search workspace
          </span>

          <kbd className="whitespace-nowrap rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
            ⌘ K
          </kbd>
        </div>

        {/* Notifications */}
        <button
          type="button"
          className="icon-button grid place-items-center rounded-xl transition hover:bg-blue-50 hover:text-blue-700"
          aria-label="Notifications"
        >
          <Bell size={21} strokeWidth={1.8} />
        </button>

        {/* User Avatar */}
        <div
          className="avatar grid shrink-0 place-items-center rounded-full font-display font-extrabold text-white ring-2 ring-blue-100"
          title="PA"
          aria-label="User profile PA"
        >
          SS
        </div>
      </div>
    </header>
  );
}
