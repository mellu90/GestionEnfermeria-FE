import { useState } from "react";
import type { EnfermeraDTO } from "../types/Enfermera";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export function useAgregarEnfermera() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const agregarEnfermera = async (enfermera: EnfermeraDTO) => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(
                `${API_BASE}/api/Enfermeras`,
                {
                    method: "POST",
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
                err instanceof Error ? err.message : "Error al agregar enfermera";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { agregarEnfermera, loading, error };
}