import { useState } from "react";

export function useEliminarSeguimiento() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const eliminarSeguimiento = async (codigo: string) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`https://gestionenfermeria-be-production.up.railway.app/api/Seguimientos/${codigo}`, { method: "DELETE" });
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

    return { eliminarSeguimiento, loading, error };
}
