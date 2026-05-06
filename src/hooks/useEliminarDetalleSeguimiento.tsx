import { useState } from "react";

const BASE_URL = "https://gestionenfermeria-be-production.up.railway.app/api/Detalles_Seguimientos";

export function useEliminarDetalleSeguimiento() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /** DELETE /{codigo_Enfermera}/{codigo_Seguimiento}. La respuesta puede ser texto plano (no JSON). */
    const eliminarDetalleSeguimiento = async (codigo_Enfermera: string, codigo_Seguimiento: string) => {
        setLoading(true);
        setError(null);
        try {
            const enf = codigo_Enfermera?.trim();
            const seg = codigo_Seguimiento?.trim();
            if (!enf || !seg) throw new Error("Faltan código de enfermera o de seguimiento para eliminar.");

            const res = await fetch(
                `${BASE_URL}/${encodeURIComponent(enf)}/${encodeURIComponent(seg)}`,
                {
                    method: "DELETE",
                    cache: "no-store",
                    headers: { Accept: "application/json" },
                },
            );
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `${res.status} - ${res.statusText}`);
            }
            await res.json().catch(() => undefined);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error al eliminar";
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { eliminarDetalleSeguimiento, loading, error };
}
