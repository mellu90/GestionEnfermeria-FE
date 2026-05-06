import { useEffect, useState, useCallback } from "react";
import type { Detalle_SeguimientoDTO } from "../types/Detalle_Seguimiento";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

const BASE_URL = `${API_BASE}/api/Detalles_Seguimientos`;

function listUrl(): string {
    return `${BASE_URL}?_=${Date.now()}`;
}

export function useDetalleSeguimientos() {
    const [detalles, setDetalles] = useState<Detalle_SeguimientoDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(async (): Promise<void> => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(listUrl(), {
                cache: "no-store",
                headers: {
                    Accept: "application/json",
                    "Cache-Control": "no-cache",
                    Pragma: "no-cache",
                },
            });
            if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
            const data = await res.json();
            setDetalles(Array.isArray(data) ? data : []);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Error al cargar detalles de seguimiento");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchAll();
    }, [fetchAll]);

    const create = async (item: Detalle_SeguimientoDTO) => {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        await fetchAll();
    };

    const update = async (codigo_Enfermera: string, codigo_Seguimiento: string, item: Detalle_SeguimientoDTO) => {
        const res = await fetch(
            `${BASE_URL}/${encodeURIComponent(codigo_Enfermera)}/${encodeURIComponent(codigo_Seguimiento)}`,
            {
                method: "PUT",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(item),
            },
        );
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        await fetchAll();
    };

    const remove = async (codigo_Enfermera: string, codigo_Seguimiento: string) => {
        const res = await fetch(
            `${BASE_URL}/${encodeURIComponent(codigo_Enfermera)}/${encodeURIComponent(codigo_Seguimiento)}`,
            {
                method: "DELETE",
                headers: { Accept: "application/json" },
                cache: "no-store",
            },
        );
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        await fetchAll();
    };

    return { detalles, loading, error, create, update, remove, refresh: fetchAll };
}
