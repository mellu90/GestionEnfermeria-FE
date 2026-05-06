import { useState } from "react";
import type { AsignarDTO } from "../types/Asignar";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export function useAgregarAsignar() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const agregarAsignar = async (item: AsignarDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_BASE}/api/Asignar`, {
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

    return { agregarAsignar, loading, error };
}
