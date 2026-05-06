import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export function useEliminarEnfermera() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const eliminarEnfermera = async (codigo: string) => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(
                `${API_BASE}/api/Enfermeras/${codigo}`,
                {
                    method: "DELETE",
                }
            );

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `${res.status} - ${res.statusText}`);
            }

            return await res.json().catch(() => ({}));
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : "Error al eliminar enfermera";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { eliminarEnfermera, loading, error };
}