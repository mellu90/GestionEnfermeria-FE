import { useEffect, useState, useCallback } from "react";
import type { AsignarDTO } from "../types/Asignar";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

const BASE_URL = `${API_BASE}/api/Asignar`;

export function useAsignar() {
    const [asignaciones, setAsignaciones] = useState<AsignarDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(() => {
        setLoading(true);
        setError(null);
        fetch(BASE_URL)
            .then(async (res) => {
                if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
                const data = await res.json();
                setAsignaciones(data);
            })
            .catch((err) => setError(err.message ?? "Error al cargar asignaciones"))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const create = async (item: AsignarDTO) => {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const update = async (enfId: string, turnoId: string, item: AsignarDTO) => {
        const res = await fetch(`${BASE_URL}/${enfId}/${turnoId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const remove = async (enfId: string, turnoId: string) => {
        const res = await fetch(`${BASE_URL}/${enfId}/${turnoId}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    return { asignaciones, loading, error, create, update, remove, refresh: fetchAll };
}
