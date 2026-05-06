import { useEffect, useState, useCallback } from "react";
import type { RecetaGetDTO } from "../types/RecetaGetDTO";
// Asegúrate de que normalizeRecetasResponse esté lista para la nueva estructura
import { normalizeRecetasResponse } from "../utils/normalizeRecetaGet";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

// 1. Cambiamos la URL al nuevo endpoint que creamos en el Controller
const BASE_URL = `${API_BASE}/api/Receta/Pendientes`;

export function useRecetaGet() {
    const [recetas, setRecetas] = useState<RecetaGetDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // El cache: "no-store" y el timestamp son geniales para evitar datos viejos
            const res = await fetch(`${BASE_URL}?_=${Date.now()}`, {
                cache: "no-store",
                headers: {
                    Accept: "application/json",
                    "Cache-Control": "no-cache"
                },
            });

            if (!res.ok) throw new Error(`${res.status} — ${res.statusText}`);

            const data = await res.json();

            // 2. Pasamos la data a normalizar (ahora con objetos anidados)
            setRecetas(normalizeRecetasResponse(data));
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Error al cargar las recetas de farmacia");
            setRecetas([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    return { recetas, loading, error, refresh };
}