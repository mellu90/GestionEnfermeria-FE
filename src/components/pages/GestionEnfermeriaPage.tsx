import { useState, type ReactNode } from "react";
import { DashboardLayout } from "../templates/DashboardLayout";
import { DashboardSection } from "../organism/DashboardSection";
import { EnfermeraSection } from "../organism/EnfermeraSection";
import { TurnoSection } from "../organism/TurnoSection";
import { SeguimientoSection } from "../organism/SeguimientoSection";
import { RecetasSection } from "../organism/RecetasSection";

type SectionId =
    | "dashboard"
    | "enfermeras"
    | "turnos"
    | "seguimiento"
    | "recetas";

const SECTIONS: Record<SectionId, ReactNode> = {
    dashboard:             <DashboardSection />,
    enfermeras:             <EnfermeraSection />,
    turnos:                 <TurnoSection />,
    seguimiento:            <SeguimientoSection />,
    recetas:                <RecetasSection />
};

export function GestionEnfermeriaPage() {
    const [active, setActive] = useState<SectionId>("dashboard");

    return (
        <DashboardLayout active={active} onSelect={(id) => setActive(id as SectionId)}>
            {SECTIONS[active]}
        </DashboardLayout>
    );
}
