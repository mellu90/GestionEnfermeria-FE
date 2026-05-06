import "./Sidebar.css";

interface NavItem {
    id: string;
    label: string;
    icon: string;
}

const NAV_ITEMS: NavItem[] = [
    { id: "dashboard",            label: "Dashboard",            icon: "📊" },
    { id: "enfermeras",           label: "Enfermeras",           icon: "👩‍⚕️" },
    { id: "turnos",               label: "Turnos",               icon: "🕐" },
    { id: "seguimiento",          label: "Seguimiento",          icon: "📈" }
];

interface SidebarProps {
    active: string;
    onSelect: (id: string) => void;
}

export function Sidebar({ active, onSelect }: SidebarProps) {
    return (
        <aside className="sidebar" role="navigation" aria-label="Menú principal">
            {/* Logo */}
            <div className="sidebar__logo">
                <div className="sidebar__logo-icon">🏨</div>
                <div className="sidebar__logo-text">
                    <span className="sidebar__logo-title">Hospital Central</span>
                    <span className="sidebar__logo-subtitle">Gestión Enfermería</span>
                </div>
            </div>

            {/* Nav */}
            <span className="sidebar__section-label">Módulos</span>
            <nav className="sidebar__nav">
                {NAV_ITEMS.map((item) => (
                    <button
                        key={item.id}
                        id={`nav-${item.id}`}
                        className={`sidebar__nav-item ${active === item.id ? "sidebar__nav-item--active" : ""}`}
                        onClick={() => onSelect(item.id)}
                        aria-current={active === item.id ? "page" : undefined}
                    >
                        <span className="sidebar__nav-icon">{item.icon}</span>
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="sidebar__footer">
                <p className="sidebar__footer-text">© 2026 Hospital Central</p>
            </div>
        </aside>
    );
}
