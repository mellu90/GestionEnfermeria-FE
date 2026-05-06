import { useState, useCallback } from "react";
import type { ConteoEnfermerasPorTurnoDTO } from "../types/ConteoEnfermerasPorTurno";
import type { EnfermerasDisponiblesDTO } from "../types/EnfermerasDisponibles";
import type { ListadodeSeguimientosActivosDTO } from "../types/ListadodeSeguimientosActivos";
import type { DisponibilidadRealCamposDTO } from "../types/DisponibilidadRealCampos";
import type { AlertasCriticasDTO } from "../types/AlertasCriticas";
import type { NotasAnterioresDTO } from "../types/NotasAnteriores";
import type { MedicinasPendientesDTO } from "../types/MedicinasPendientes";
import type { PacientesEgresadosDTO } from "../types/PacientesEgresados";
import type { CargaLaboralDTO } from "../types/CargaLaboral";

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

const BASE_URL = `${API_BASE}/api/Consultas`;

export function useConsultas() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchConsulta = useCallback(async <T,>(endpoint: string): Promise<T[] | null> => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${BASE_URL}/${endpoint}`);
            if (!res.ok) throw new Error(`${res.status}-${res.statusText}`);
            const data = await res.json();
            return data as T[];
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al realizar consulta";
            setError(msg);
            console.error("Consulta Error:", msg);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        // I. Personal y Carga
        getConteoEnfermerasTurno: () => fetchConsulta<ConteoEnfermerasPorTurnoDTO>("ConteoEnfermerasPorTurno"),
        getEnfermerasDisponibles: () => fetchConsulta<EnfermerasDisponiblesDTO>("EnfermerasDisponibles"),
        getCargaLaboral: () => fetchConsulta<CargaLaboralDTO>("CargaLabora"),
        getEnfermeraEspecifica: (codigo: string) => fetchConsulta<any>(`EnfermeraDeTurno/${codigo}`),
        getAnalisisCargaHoraria: () => fetchConsulta<any>("AnalisisCargaHoraria"),

        // II. Capacidad y Campos
        getDisponibilidadReal: () => fetchConsulta<DisponibilidadRealCamposDTO>("DisponibilidadRealCampos"),
        getExcesoCapacidad: () => fetchConsulta<any>("TurnosSobrepasanCapacidad"),
        getDisponibilidadInmediata: () => fetchConsulta<any>("DisponibilidadInmediata"),
        getCoberturaTurno: () => fetchConsulta<any>("CoberturaTurno"),

        // III. Seguimiento y Control
        getSeguimientosActivos: () => fetchConsulta<ListadodeSeguimientosActivosDTO>("ListadoSeguimientosActivos"),
        getPacientesEgresados: () => fetchConsulta<PacientesEgresadosDTO>("PacientesEgresados"),
        getMedicinasPendientes: () => fetchConsulta<MedicinasPendientesDTO>("MedicinasPendientes"),
        getControlMedicacionActual: () => fetchConsulta<any>("ControlMedicacionActual"),
        getNotasAnteriores: () => fetchConsulta<NotasAnterioresDTO>("NotasAnteriores"),

        // IV. Seguridad y Alertas
        getAlertasCriticas: () => fetchConsulta<AlertasCriticasDTO>("AlertasCriticas")
    };
}
