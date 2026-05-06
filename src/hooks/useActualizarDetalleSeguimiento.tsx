import { useState } from "react";
import type { Detalle_SeguimientoDTO } from "../types/Detalle_Seguimiento";

const BASE_URL = "https://gestionenfermeria-be-production.up.railway.app/api/Detalles_Seguimientos";

export function useActualizarDetalleSeguimiento() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /** PUT con ruta /{codigo_Enfermera}/{codigo_Seguimiento} (mismo criterio que eliminar asignación). */
    const actualizarDetalleSeguimiento = async (
        codigo_Enfermera: string,
        codigo_Seguimiento: string,
        item: Detalle_SeguimientoDTO,
    ) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${BASE_URL}/${encodeURIComponent(codigo_Enfermera)}/${encodeURIComponent(codigo_Seguimiento)}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item),
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `${res.status} - ${res.statusText}`);
            }
            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error al actualizar";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { actualizarDetalleSeguimiento, loading, error };
}
