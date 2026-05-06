import { useState } from "react";
import type { Detalle_SeguimientoDTO } from "../types/Detalle_Seguimiento";

const BASE_URL = "https://gestionenfermeria-be-production.up.railway.app/api/Detalles_Seguimientos";

export function useAgregarDetalleSeguimiento() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /** Body debe incluir codigo_Seguimiento (del card), codigo_Enfermera (select) y el resto del DTO. */
    const agregarDetalleSeguimiento = async (item: Detalle_SeguimientoDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(BASE_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item),
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `${res.status} - ${res.statusText}`);
            }
            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error al agregar";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { agregarDetalleSeguimiento, loading, error };
}
