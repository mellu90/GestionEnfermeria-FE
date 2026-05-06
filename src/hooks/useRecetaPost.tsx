import { useState } from "react";
import type { RecetaPostDTO } from "../types/RecetaPostDTO";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

const BASE_URL = `${API_BASE}/api/Receta/Asignar`;

export function useRecetaPost() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /** POST: asocia código de medicamento/receta con código de enfermera. */
    const postReceta = async (dto: RecetaPostDTO) => {
        const rec = dto.codigo_Receta?.trim();
        const enf = dto.codigo_Enfermera?.trim();
        if (!rec || !enf) throw new Error("codigo_Receta y codigo_Enfermera son obligatorios.");

        setLoading(true);
        setError(null);
        try {
            const res = await fetch(BASE_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({
                    recetaCodigo: rec,
                    enfermeraCodigo: enf
                }),
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `${res.status} — ${res.statusText}`);
            }
            return await res.json().catch(() => ({}));
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Error al registrar receta";
            setError(msg);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { postReceta, loading, error };
}
