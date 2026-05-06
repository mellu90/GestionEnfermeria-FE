import { useEffect, useState, useCallback } from "react";
import type { TurnoDTO } from "../types/Turno";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

const BASE_URL = `${API_BASE}/api/Turnos`;

export function useTurnos() {
    const [turnos, setTurnos] = useState<TurnoDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(() => {
        setLoading(true);
        setError(null);
        fetch(BASE_URL)
            .then(async (res) => {
                if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
                const data = await res.json();
                setTurnos(data);
            })
            .catch((err) => setError(err.message ?? "Error al cargar turnos"))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const create = async (item: TurnoDTO) => {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const update = async (id: string, item: TurnoDTO) => {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const remove = async (id: string) => {
        const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    return { turnos, loading, error, create, update, remove, refresh: fetchAll };
}
