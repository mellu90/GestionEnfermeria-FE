import { useState } from "react";
import type { Turno_CampoDTO } from "../types/Turno_Campo";

export function useAgregarTurnoCampo() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const agregarTurnoCampo = async (item: Turno_CampoDTO) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("https://gestionenfermeria-be-production.up.railway.app/api/Turno_Campos", {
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

    return { agregarTurnoCampo, loading, error };
}
