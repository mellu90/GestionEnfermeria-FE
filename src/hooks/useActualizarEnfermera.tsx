import { useState } from "react";
import type { EnfermeraDTO } from "../types/Enfermera";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export function useActualizarEnfermera() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const actualizarEnfermera = async (codigo: string, enfermera: EnfermeraDTO) => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(
                `${API_BASE}/api/Enfermeras/${codigo}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(enfermera),
                }
            );

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `${res.status} - ${res.statusText}`);
            }

            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : "Error al actualizar enfermera";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { actualizarEnfermera, loading, error };
}