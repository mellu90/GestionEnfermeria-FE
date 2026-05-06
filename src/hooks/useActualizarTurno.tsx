import { useState } from "react";
import type { TurnoDTO } from "../types/Turno";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export function useActualizarTurno() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const actualizarTurno = async (codigo: string, item: TurnoDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_BASE}/api/Turnos/${codigo}`, {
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

    return { actualizarTurno, loading, error };
}
