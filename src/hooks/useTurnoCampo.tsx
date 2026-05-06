import { useEffect, useState, useCallback } from "react";
import type { Turno_CampoDTO } from "../types/Turno_Campo";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

const BASE_URL = `${API_BASE}/api/Turno_Campos`;

export function useTurnoCampos() {
    const [turnoCampos, setTurnoCampos] = useState<Turno_CampoDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(() => {
        setLoading(true);
        setError(null);
        fetch(BASE_URL)
            .then(async (res) => {
                if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
                const data = await res.json();
                setTurnoCampos(data);
            })
            .catch((err) => setError(err.message ?? "Error al cargar turno-campos"))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const create = async (item: Turno_CampoDTO) => {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const update = async (turnoId: string, campoId: string, item: Turno_CampoDTO) => {
        const res = await fetch(`${BASE_URL}/${turnoId}/${campoId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    const remove = async (turnoId: string, campoId: string) => {
        const res = await fetch(`${BASE_URL}/${turnoId}/${campoId}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
        fetchAll();
    };

    return { turnoCampos, loading, error, create, update, remove, refresh: fetchAll };
}
