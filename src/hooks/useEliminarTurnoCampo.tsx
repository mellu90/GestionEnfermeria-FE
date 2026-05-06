import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

/** DELETE `api/Turno_Campos/{codigoTurno}/{codigoCampo}` — mismo estilo que `useEliminarAsignar`. */
export function useEliminarTurnoCampo() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const eliminarTurnoCampo = async (codigoTurno: string, codigoCampo: string) => {
        const turnoId = codigoTurno?.trim();
        const campoId = codigoCampo?.trim();
        if (!turnoId || !campoId) {
            const msg = "Debe indicar el código del turno y el código del campo.";
            setError(msg);
            throw new Error(msg);
        }

        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_BASE}/api/Turno_Campos/${turnoId}/${campoId}`, { method: "DELETE" });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `${res.status} - ${res.statusText}`);
            }
            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error al eliminar";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { eliminarTurnoCampo, loading, error };
}
