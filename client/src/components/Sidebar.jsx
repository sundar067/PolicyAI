import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UploadCloud,
  Files,
  MessageSquareText,
  GitCompareArrows,
  ClipboardList,
  ChartNoAxesCombined,
  BrainCircuit,
  ShieldCheck,
} from "lucide-react";

const links = [
  ["/", "Dashboard", LayoutDashboard],
  ["/upload", "Upload Documents", UploadCloud],
  ["/documents", "My Documents", Files],
  ["/chat", "AI Policy Chat", MessageSquareText],
  ["/compare", "Compare Policies", GitCompareArrows],
  ["/audit", "Audit & Feedback", ClipboardList],
  ["/evaluation", "Evaluation", ChartNoAxesCombined],
];

export default function Sidebar() {
  const role = localStorage.getItem("policyai-role") || "admin";

  return (
    <aside className="sidebar fixed inset-y-0 left-0 z-30 flex h-screen w-[284px] flex-col text-slate-100 shadow-2xl max-md:static max-md:h-auto max-md:w-full">
      <div className="brand flex items-center gap-3">
        <div className="brand-mark grid shrink-0 place-items-center rounded-2xl shadow-lg">
          <BrainCircuit size={24} strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <b className="block font-display text-xl font-extrabold tracking-tight">PolicyAI</b>
          <small className="mt-1 block text-[8px] font-semibold tracking-[0.2em] text-slate-400">
            POLICY INTELLIGENCE
          </small>
        </div>
      </div>

      <div className="workspace-label font-bold uppercase">Workspace</div>

      <nav className="grid gap-2">
        {links.map(([to, label, Icon]) => (
          <NavLink
            end={to === "/"}
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-link group flex items-center gap-3 rounded-xl transition-all duration-200 ${
                isActive ? "active" : ""
              }`
            }
          >
            <Icon size={19} strokeWidth={1.9} className="shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom mt-auto">
        <div className="security-note flex items-center rounded-xl">
          <ShieldCheck size={21} strokeWidth={1.9} className="shrink-0" />
          <div className="min-w-0">
            <b className="block">Evidence-first AI</b>
            <small className="mt-1 block">Answers grounded in policies</small>
          </div>
        </div>

        <label className="role-label block" htmlFor="policy-role">
          DEMO ACCESS ROLE
        </label>

        <select
          id="policy-role"
          className="w-full rounded-lg outline-none transition focus:ring-2 focus:ring-blue-400/40"
          value={role}
          onChange={(e) => {
            localStorage.setItem("policyai-role", e.target.value);
            window.location.reload();
          }}
        >
          <option value="admin">Admin – all documents</option>
          <option value="employee">Employee – public only</option>
        </select>

        <small className="demo-note block">
          Demo role selector; not production authentication.
        </small>
      </div>
    </aside>
  );
}
