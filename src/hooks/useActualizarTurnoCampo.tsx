import { useState } from "react";
import type { Turno_CampoDTO } from "../types/Turno_Campo";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export function useActualizarTurnoCampo() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const actualizarTurnoCampo = async (turnoId: string, campoId: string, item: Turno_CampoDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_BASE}/api/Turno_Campos/${turnoId}/${campoId}`, {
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

    return { actualizarTurnoCampo, loading, error };
}
