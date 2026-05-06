import { Clock, Edit, Trash, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { useTurnos } from "../../hooks/useTurno";
import { useCampos } from "../../hooks/useCampo";
import { useTurnoCampos } from "../../hooks/useTurnoCampo";
import { useAgregarTurno } from "../../hooks/useAgregarTurno";
import { useActualizarTurno } from "../../hooks/useActualizarTurno";
import { useEliminarTurno } from "../../hooks/useEliminarTurno";
import { useAgregarCampo } from "../../hooks/useAgregarCampo";
import { useActualizarCampo } from "../../hooks/useActualizarCampo";
import { useAgregarTurnoCampo } from "../../hooks/useAgregarTurnoCampo";
import { useEliminarTurnoCampo } from "../../hooks/useEliminarTurnoCampo";
import { useEliminarCampo } from "../../hooks/useEliminarCampo";
import { useConsultas } from "../../hooks/useConsultas";
import type { TurnoDTO } from "../../types/Turno";
import type { ConteoEnfermerasPorTurnoDTO } from "../../types/ConteoEnfermerasPorTurno";
import type { DisponibilidadRealCamposDTO } from "../../types/DisponibilidadRealCampos";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Spinner } from "../atoms/Spinner";
import { Card } from "../molecules/Card";
import { Modal } from "../molecules/Modal";
import { SearchBar } from "../molecules/SearchBar";
import { Input } from "../atoms/Input";
import { generateNextId } from "../../utils/helpers";
import "./Section.css";

export function TurnoSection() {
    const { turnos, loading: l1, error: e1, refresh: fetchTurnos } = useTurnos();
    const { campos, loading: l2, error: e2, refresh: fetchCampos } = useCampos();
    const { turnoCampos, loading: l3, error: e3, refresh: fetchTurnoCampos } = useTurnoCampos();
    
    const { agregarTurno } = useAgregarTurno();
    const { actualizarTurno } = useActualizarTurno();
    const { eliminarTurno } = useEliminarTurno();
    
    const { agregarCampo } = useAgregarCampo();
    const { actualizarCampo } = useActualizarCampo();
    
    const { agregarTurnoCampo } = useAgregarTurnoCampo();
    const { eliminarTurnoCampo } = useEliminarTurnoCampo();
    const { eliminarCampo } = useEliminarCampo();

    const consultas = useConsultas();

    const [metrics, setMetrics] = useState<{
        conteo: ConteoEnfermerasPorTurnoDTO[];
        disponibilidad: DisponibilidadRealCamposDTO[];
        exceso: any[];
        cobertura: any[];
    }>({ conteo: [], disponibilidad: [], exceso: [], cobertura: [] });

    useEffect(() => {
        let m = true;
        Promise.all([
            consultas.getConteoEnfermerasTurno(),
            consultas.getDisponibilidadReal(),
            consultas.getExcesoCapacidad(),
            consultas.getCoberturaTurno()
        ]).then(([conteo, disp, exc, cob]) => {
            if (m) {
                setMetrics({
                    conteo: conteo || [],
                    disponibilidad: disp || [],
                    exceso: exc || [],
                    cobertura: cob || []
                });
            }
        });
        return () => { m = false; };
    }, []);

    const loading = l1 || l2 || l3;
    const error = e1 || e2 || e3;

    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<TurnoDTO | null>(null);
    
    // Estado combinado para Turno y la Cantidad del Campo
    const [form, setForm] = useState<TurnoDTO>({ codigo_Turno: "", nombre_Turno: "", hora_Inicio: "", hora_Final: "" });
    const [cantidad, setCantidad] = useState<number>(0);
    const [existingCampoId, setExistingCampoId] = useState<string | null>(null);

    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const formatTimeForApi = (timeStr: string) => {
        if (!timeStr) return "00:00:00";
        const parts = timeStr.split(':');
        const h = (parts[0] || "0").padStart(2, '0');
        const m = (parts[1] || "0").padStart(2, '0');
        const s = (parts[2] || "0").padStart(2, '0');
        return `${h}:${m}:${s}`;
    };

    const openCreate = () => {
        setEditing(null);
        setForm({
            codigo_Turno: generateNextId(turnos, "codigo_Turno", "T-00"),
            nombre_Turno: "",
            hora_Inicio: "",
            hora_Final: ""
        });
        setCantidad(0);
        setExistingCampoId(null);
        setModalOpen(true);
    };

    const openEdit = (t: TurnoDTO) => {
        setEditing(t);
        // Truncate to "HH:MM" for the HTML input just in case it comes as "HH:MM:SS"
        setForm({ 
            ...t, 
            hora_Inicio: t.hora_Inicio.substring(0, 5), 
            hora_Final: t.hora_Final.substring(0, 5) 
        });
        
        // Buscar el campo asociado a este turno
        const tc = turnoCampos.find(x => x.codigo_Turno === t.codigo_Turno);
        if (tc) {
            const c = campos.find(x => x.codigo_Campo === tc.codigo_Campo);
            setCantidad(c ? c.cantidad : 0);
            setExistingCampoId(tc.codigo_Campo);
        } else {
            setCantidad(0);
            setExistingCampoId(null);
        }
        
        setModalOpen(true);
    };

    const closeModal = () => { setModalOpen(false); setEditing(null); };

    const handleChange = (field: keyof TurnoDTO, value: string) =>
        setForm((f) => ({ ...f, [field]: value }));

    const handleSave = async () => {
        if (!form.codigo_Turno || !form.nombre_Turno) {
            showToast("Completa los campos obligatorios", "error");
            return;
        }
        setSaving(true);
        try {
            const turnoData = {
                ...form,
                hora_Inicio: formatTimeForApi(form.hora_Inicio),
                hora_Final: formatTimeForApi(form.hora_Final)
            };

            if (editing) {
                // 1. Update Turno
                await actualizarTurno(editing.codigo_Turno, turnoData);
                
                // 2. Update Campo if it exists, or create if it doesn't
                if (existingCampoId) {
                    await actualizarCampo(existingCampoId, { codigo_Campo: existingCampoId, cantidad });
                } else {
                    const newCampoId = generateNextId(campos, "codigo_Campo", "C-00");
                    await agregarCampo({ codigo_Campo: newCampoId, cantidad });
                    await agregarTurnoCampo({ codigo_Turno: turnoData.codigo_Turno, codigo_Campo: newCampoId });
                }
                showToast("Turno actualizado ✓", "success");
            } else {
                // 1. Create Turno
                const newTurnoId = turnoData.codigo_Turno.startsWith("T-00") ? turnoData.codigo_Turno : generateNextId(turnos, "codigo_Turno", "T-00");
                const turnoToSave = { ...turnoData, codigo_Turno: newTurnoId };
                await agregarTurno(turnoToSave);
                
                // 2. Create Campo
                const newCampoId = generateNextId(campos, "codigo_Campo", "C-00");
                await agregarCampo({ codigo_Campo: newCampoId, cantidad });
                
                // 3. Create Turno_Campo
                await agregarTurnoCampo({ codigo_Turno: newTurnoId, codigo_Campo: newCampoId });
                
                showToast("Turno y Campo creados ✓", "success");
            }
            fetchTurnos();
            fetchCampos();
            fetchTurnoCampos();
            closeModal();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al guardar", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item: TurnoDTO) => {
        const tc = turnoCampos.find((x) => x.codigo_Turno === item.codigo_Turno);
        const msg = tc
            ? `¿Eliminar el turno "${item.nombre_Turno}"? Se quitará primero la relación con el campo (${tc.codigo_Campo}), luego ese campo y por último el turno.`
            : `¿Eliminar el turno "${item.nombre_Turno}"?`;
        if (!confirm(msg)) return;
        try {
            if (tc) {
                await eliminarTurnoCampo(tc.codigo_Turno, tc.codigo_Campo);
                await eliminarCampo(tc.codigo_Campo);
            }
            await eliminarTurno(item.codigo_Turno);
            fetchTurnos();
            fetchCampos();
            fetchTurnoCampos();
            showToast("Turno eliminado", "success");
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al eliminar", "error");
        }
    };

    const filtered = turnos.filter((t) =>
        `${t.nombre_Turno} ${t.codigo_Turno}`.toLowerCase().includes(search.toLowerCase())
    );

    const getMetricStr = (array: any[], turnoId: string) => {
        if (!array) return null;
        const item = array.find(x => x.codigo_Turno === turnoId || x.turno === turnoId);
        return item ? JSON.stringify(item) : null;
    };

    const getCantidadOcupada = (nombreTurno: string) => {
        const item = metrics.conteo.find(x => x.turno.toLowerCase() === nombreTurno.toLowerCase());
        return item ? item.cantidadEnfermeras : 0;
    };

    const getCantidadDisponible = (turnoId: string) => {
        // Necesitamos encontrar el campo asociado a este turno para obtener su disponibilidad
        const tc = turnoCampos.find(x => x.codigo_Turno === turnoId);
        if (!tc) return "N/A";
        const disp = metrics.disponibilidad.find(x => x.codigoCampo === tc.codigo_Campo);
        return disp ? disp.disponible : "N/A";
    };

    return (
        <section id="section-turnos">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Turn<span>os</span></h1>
                    <p className="section-subtitle">{turnos.length} registros encontrados</p>
                </div>
                <div className="section-header__right">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar turno..." />
                    <Button id="btn-nuevo-turno" onClick={openCreate}>+ Nuevo Turno</Button>
                </div>
            </div>

            {error && <div className="error-banner"><AlertTriangle size={16} /> {error}</div>}
            {loading ? (
                <Spinner />
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state__icon"><Clock size={18} /></div>
                    <p className="empty-state__text">No se encontraron turnos</p>
                </div>
            ) : (
                <div className="card-grid">
                    {filtered.map((t) => {
                        const mExc = getMetricStr(metrics.exceso, t.codigo_Turno);
                        const mCob = getMetricStr(metrics.cobertura, t.codigo_Turno);
                        
                        // Local helper to replace getCantidad
                        const tc = turnoCampos.find(x => x.codigo_Turno === t.codigo_Turno);
                        const c = tc ? campos.find(x => x.codigo_Campo === tc.codigo_Campo) : null;
                        const cantidadBase = c ? c.cantidad : "Desconocido";

                        return (
                        <Card
                            key={t.codigo_Turno}
                            title={t.nombre_Turno}
                            subtitle={`${t.hora_Inicio} — ${t.hora_Final}`}
                            actions={
                                <>
                                    <IconButton variant="primary" label="Editar" onClick={() => openEdit(t)}><Edit size={16} /></IconButton>
                                    <IconButton variant="danger" label="Eliminar" onClick={() => handleDelete(t)}><Trash size={16} /></IconButton>
                                </>
                            }
                        >

                            <div className="card__row">
                                <span className="card__row-label">Cantidad</span>
                                <span className="card__row-value">{cantidadBase}</span>
                            </div>

                            <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed rgba(0,0,0,0.1)', fontSize: '0.75rem' }}>
                                
                                <div><strong>Cantidad Ocupada:</strong> {getCantidadOcupada(t.nombre_Turno)} enfermeras</div>
                                <div><strong>Cantidad Disponible:</strong> {getCantidadDisponible(t.codigo_Turno)}</div>
                                {mExc && <div style={{ color: 'var(--color-danger)' }}><strong>Exceso:</strong> {mExc}</div>}
                                {mCob && <div><strong>Cobertura:</strong> {mCob}</div>}
                            </div>
                        </Card>
                    )})}
                </div>
            )}

            <Modal
                open={modalOpen}
                title={editing ? "Editar Turno y Campo" : "Nuevo Turno y Campo"}
                onClose={closeModal}
                footer={
                    <>
                        <Button variant="secondary" onClick={closeModal}>Cancelar</Button>
                        <Button loading={saving} onClick={handleSave}>
                            {editing ? "Guardar cambios" : "Crear"}
                        </Button>
                    </>
                }
            >
                <Input label="Nombre del Turno" id="turno-nombre" value={form.nombre_Turno}
                    onChange={(e) => handleChange("nombre_Turno", e.target.value)} placeholder="Ej: Turno Mañana" />
                <Input label="Hora Inicio" id="turno-inicio" type="time" value={form.hora_Inicio}
                    onChange={(e) => handleChange("hora_Inicio", e.target.value)} />
                <Input label="Hora Final" id="turno-final" type="time" value={form.hora_Final}
                    onChange={(e) => handleChange("hora_Final", e.target.value)} />
                <div style={{ marginTop: "1rem", borderTop: "1px solid rgba(0,0,0,0.1)", paddingTop: "1rem" }}>
                    <Input label="Cantidad del Campo Asociado" id="campo-cantidad" type="number" min={0} value={String(cantidad)}
                        onChange={(e) => setCantidad(Number(e.target.value))} placeholder="0" />
                </div>
            </Modal>

            {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
        </section>
    );
}
