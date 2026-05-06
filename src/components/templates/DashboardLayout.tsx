import type { ReactNode } from "react";
import { Sidebar } from "../organism/Sidebar";
import "./DashboardLayout.css";

interface DashboardLayoutProps {
    active: string;
    onSelect: (id: string) => void;
    children: ReactNode;
}

export function DashboardLayout({ active, onSelect, children }: DashboardLayoutProps) {
    return (
        <div className="layout">
            <Sidebar active={active} onSelect={onSelect} />
            <div className="layout__content">
                <main className="layout__main">{children}</main>
            </div>
        </div>
    );
}
