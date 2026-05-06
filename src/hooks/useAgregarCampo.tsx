import { useState } from "react";
import type { CampoDTO } from "../types/Campo";

export function useAgregarCampo() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const agregarCampo = async (item: CampoDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("https://gestionenfermeria-be-production.up.railway.app/api/Campos", {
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

    return { agregarCampo, loading, error };
}
