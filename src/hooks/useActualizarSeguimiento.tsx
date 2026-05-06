import { useState } from "react";
import type { SeguimientoDTO } from "../types/Seguimiento";

export function useActualizarSeguimiento() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const actualizarSeguimiento = async (codigo: string, item: SeguimientoDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`https://gestionenfermeria-be-production.up.railway.app/api/Seguimientos/${codigo}`, {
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

    return { actualizarSeguimiento, loading, error };
}
