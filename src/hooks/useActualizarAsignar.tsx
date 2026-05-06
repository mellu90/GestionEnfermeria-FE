import { useState } from "react";
import type { AsignarDTO } from "../types/Asignar";

export function useActualizarAsignar() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const actualizarAsignar = async (enfId: string, turnoId: string, item: AsignarDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`https://gestionenfermeria-be-production.up.railway.app/api/Asignar/${turnoId}/${enfId}`, {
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

    return { actualizarAsignar, loading, error };
}
