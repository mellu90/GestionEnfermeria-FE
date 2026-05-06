import { User, Edit, Trash, AlertTriangle, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { useEnfermeras } from "../../hooks/useEnfermera";
import { useTurnos } from "../../hooks/useTurno";
import { useAsignar } from "../../hooks/useAsignar";
import { useConsultas } from "../../hooks/useConsultas";

import { useAgregarEnfermera } from "../../hooks/useAgregarEnfermera";
import { useActualizarEnfermera } from "../../hooks/useActualizarEnfermera";
import { useEliminarEnfermera } from "../../hooks/useEliminarEnfermera";

import { useAgregarAsignar } from "../../hooks/useAgregarAsignar";
import { useEliminarAsignar } from "../../hooks/useEliminarAsignar";

import type { EnfermeraDTO } from "../../types/Enfermera";
import type { CargaLaboralDTO } from "../../types/CargaLaboral";
import type { TurnoDTO } from "../../types/Turno";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Spinner } from "../atoms/Spinner";
import { Card } from "../molecules/Card";
import { Modal } from "../molecules/Modal";
import { SearchBar } from "../molecules/SearchBar";
import { Input } from "../atoms/Input";
import { generateNextId, isOverlapping } from "../../utils/helpers";
import { normalizeCargaLaboralResponse } from "../../utils/normalizeCargaLaboral";
import "./Section.css";

export function EnfermeraSection() {
    const { enfermeras, loading: l1, error: e1, refresh: fetchEnfermeras } = useEnfermeras();
    const { turnos, loading: l2, error: e2 } = useTurnos();
    const { asignaciones, loading: l3, error: e3, refresh: fetchAsignar } = useAsignar();
    
    const { agregarEnfermera } = useAgregarEnfermera();
    const { actualizarEnfermera } = useActualizarEnfermera();
    const { eliminarEnfermera } = useEliminarEnfermera();

    const { agregarAsignar } = useAgregarAsignar();
    const { eliminarAsignar } = useEliminarAsignar();
    
    const consultas = useConsultas();

    const [cargaLaboral, setCargaLaboral] = useState<CargaLaboralDTO[]>([]);

    const loadCargaLaboral = () => {
        consultas.getCargaLaboral().then((res) => {
            setCargaLaboral(normalizeCargaLaboralResponse(res));
        });
    };

    useEffect(() => {
        loadCargaLaboral();
        // Solo al montar: `useConsultas` devuelve referencia nueva cada render y repetirías la petición sin fin.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loading = l1 || l2 || l3;
    const error = e1 || e2 || e3;

    const [search, setSearch] = useState("");
    
    // Modal de Crear/Editar Enfermera
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<EnfermeraDTO | null>(null);
    const [form, setForm] = useState<EnfermeraDTO>({ codigo_Enfermera: "", nombre: "", apellido_Paterno: "", apellido_Materno: "" });
    const [saving, setSaving] = useState(false);
    
    // Modal de Asignar Turno
    const [asigModalOpen, setAsigModalOpen] = useState(false);
    const [selectedEnf, setSelectedEnf] = useState<EnfermeraDTO | null>(null);
    const [selectedTurnoId, setSelectedTurnoId] = useState<string>("");
    const [savingAsig, setSavingAsig] = useState(false);

    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    // ----- Acciones Enfermera -----
    const openCreate = () => { 
        setEditing(null); 
        setForm({
            codigo_Enfermera: generateNextId(enfermeras, "codigo_Enfermera", "ENF-"),
            nombre: "",
            apellido_Paterno: "",
            apellido_Materno: ""
        }); 
        setModalOpen(true); 
    };
    
    const openEdit = (e: EnfermeraDTO) => { 
        setEditing(e); 
        setForm({ ...e }); 
        setModalOpen(true); 
    };
    
    const closeModal = () => { setModalOpen(false); setEditing(null); };

    const handleSave = async () => {
        if (!form.codigo_Enfermera || !form.nombre) return;
        setSaving(true);
        try {
            if (editing) {
                await actualizarEnfermera(editing.codigo_Enfermera, form);
                showToast("Enfermera actualizada ✓", "success");
            } else {
                const newId = form.codigo_Enfermera.startsWith("ENF-") ? form.codigo_Enfermera : generateNextId(enfermeras, "codigo_Enfermera", "ENF-");
                await agregarEnfermera({ ...form, codigo_Enfermera: newId });
                showToast("Enfermera creada ✓", "success");
            }
            fetchEnfermeras();
            loadCargaLaboral();
            closeModal();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al guardar", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item: EnfermeraDTO) => {
        if (!confirm(`¿Eliminar a ${item.nombre}?`)) return;
        try {
            await eliminarEnfermera(item.codigo_Enfermera);
            fetchEnfermeras();
            loadCargaLaboral();
            showToast("Enfermera eliminada", "success");
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al eliminar", "error");
        }
    };

    // ----- Acciones Asignación -----
    const openAsignar = (e: EnfermeraDTO) => {
        setSelectedEnf(e);
        setSelectedTurnoId("");
        setAsigModalOpen(true);
    };

    const closeAsignar = () => {
        setAsigModalOpen(false);
        setSelectedEnf(null);
        setSelectedTurnoId("");
    };

    const handleSaveAsignacion = async () => {
        if (!selectedEnf || !selectedTurnoId) return;
        
        // Obtener el turno que se quiere asignar
        const turnoNuevo = turnos.find(t => t.codigo_Turno === selectedTurnoId);
        if (!turnoNuevo) return;

        // Verificar solapamiento con turnos actuales
        const turnosActualesIds = asignaciones.filter(a => a.codigo_Enfermera === selectedEnf.codigo_Enfermera).map(a => a.codigo_Turno);
        const turnosActuales = turnos.filter(t => turnosActualesIds.includes(t.codigo_Turno));

        for (const t of turnosActuales) {
            if (isOverlapping(t.hora_Inicio, t.hora_Final, turnoNuevo.hora_Inicio, turnoNuevo.hora_Final)) {
                showToast(`Choque de horario con ${t.nombre_Turno} (${t.hora_Inicio}-${t.hora_Final})`, "error");
                return; // Bloqueamos la asignación
            }
        }

        setSavingAsig(true);
        try {
            await agregarAsignar({ codigo_Enfermera: selectedEnf.codigo_Enfermera, codigo_Turno: selectedTurnoId });
            fetchAsignar();
            loadCargaLaboral();
            showToast("Turno asignado ✓", "success");
            closeAsignar();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al asignar", "error");
        } finally {
            setSavingAsig(false);
        }
    };

    const handleRemoveAsignacion = async (enfId: string, turnoId: string) => {
        if (!confirm("¿Quitar este turno de la enfermera?")) return;
        try {
            await eliminarAsignar(enfId, turnoId);
            fetchAsignar();
            loadCargaLaboral();
            showToast("Turno quitado", "success");
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error", "error");
        }
    };

    const filtered = enfermeras.filter((e) =>
        `${e.nombre} ${e.apellido_Paterno} ${e.apellido_Materno} ${e.codigo_Enfermera}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const getTurnosEnfermera = (enfId: string): TurnoDTO[] => {
        const asig = asignaciones.filter(a => a.codigo_Enfermera === enfId);
        return asig.map(a => turnos.find(t => t.codigo_Turno === a.codigo_Turno)).filter(Boolean) as TurnoDTO[];
    };

    const getCarga = (codigo_Enfermera: string): number => {
        const codigoEnf = codigo_Enfermera.trim();
        const c = cargaLaboral.find((row) => {
            const id = (row.codigo_Enfermera ?? row.codigo ?? "").trim();
            return id === codigoEnf;
        });
        if (!c) return 0;
        const raw = c.cantidadTareas ?? c.tareasAsignadas ?? c.cantidad;
        if (typeof raw === "number" && !Number.isNaN(raw)) return raw;
        if (typeof raw === "string") {
            const n = Number.parseInt(raw, 10);
            return Number.isNaN(n) ? 0 : n;
        }
        return 0;
    };

    return (
        <section id="section-enfermeras">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Enfermer<span>as</span></h1>
                    <p className="section-subtitle">{enfermeras.length} registros encontrados</p>
                </div>
                <div className="section-header__right">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar enfermera..." />
                    <Button id="btn-nueva-enfermera" onClick={openCreate}>+ Nueva Enfermera</Button>
                </div>
            </div>

            {error && <div className="error-banner"><AlertTriangle size={16} /> {error}</div>}
            {loading ? (
                <Spinner />
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state__icon"><User size={18} /></div>
                    <p className="empty-state__text">No se encontraron enfermeras</p>
                </div>
            ) : (
                <div className="card-grid">
                    {filtered.map((enf) => {
                        const misTurnos = getTurnosEnfermera(enf.codigo_Enfermera);
                        return (
                        <Card
                            key={enf.codigo_Enfermera}
                            title={`${enf.nombre} ${enf.apellido_Paterno} ${enf.apellido_Materno || ""}`}
                            subtitle={"Enfermera"}
                            actions={
                                <>
                                    <IconButton variant="primary" label="Asignar Turno" onClick={() => openAsignar(enf)}><Plus size={16} /></IconButton>
                                    <IconButton variant="primary" label="Editar" onClick={() => openEdit(enf)}><Edit size={16} /></IconButton>
                                    <IconButton variant="danger" label="Eliminar" onClick={() => handleDelete(enf)}><Trash size={16} /></IconButton>
                                </>
                            }
                        >
                            <div className="card__row" style={{ fontSize: '0.75rem' }}>
                                <span className="card__row-label">Tareas Asignadas:</span>
                                <span className="card__row-value">{getCarga(enf.codigo_Enfermera)}</span>
                            </div>

                            <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed rgba(0,0,0,0.1)' }}>
                                <span className="card__row-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Turnos Asignados:</span>
                                {misTurnos.length === 0 ? (
                                    <span style={{ fontSize: '0.75rem', color: 'gray' }}>No tiene turnos asignados.</span>
                                ) : (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {misTurnos.map(t => (
                                            <li key={t.codigo_Turno} style={{ fontSize: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(59, 224, 195, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                                                <span>{t.nombre_Turno} ({t.hora_Inicio}-{t.hora_Final})</span>
                                                <button 
                                                    onClick={() => handleRemoveAsignacion(enf.codigo_Enfermera, t.codigo_Turno)}
                                                    style={{ background: 'transparent', border: 'none', color: 'red', cursor: 'pointer', fontSize: '0.7rem' }}
                                                    title="Quitar turno"
                                                >
                                                    ✖
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </Card>
                    )})}
                </div>
            )}

            {/* Modal Editar Enfermera */}
            <Modal open={modalOpen} title={editing ? "Editar Enfermera" : "Nueva Enfermera"} onClose={closeModal}
                footer={<><Button variant="secondary" onClick={closeModal}>Cancelar</Button><Button loading={saving} onClick={handleSave}>{editing ? "Guardar" : "Crear"}</Button></>}>
                <Input label="Nombre" id="enf-nombre" value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Nombre" />
                <Input label="Apellido Paterno" id="enf-ap" value={form.apellido_Paterno}
                    onChange={(e) => setForm({ ...form, apellido_Paterno: e.target.value })} placeholder="Paterno" />
                <Input label="Apellido Materno" id="enf-am" value={form.apellido_Materno}
                    onChange={(e) => setForm({ ...form, apellido_Materno: e.target.value })} placeholder="Materno" />
            </Modal>

            {/* Modal Asignar Turno */}
            <Modal open={asigModalOpen} title={`Asignar Turno a ${selectedEnf?.nombre}`} onClose={closeAsignar}
                footer={<><Button variant="secondary" onClick={closeAsignar}>Cancelar</Button><Button loading={savingAsig} onClick={handleSaveAsignacion}>Asignar</Button></>}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label className="input-label">Seleccionar Turno</label>
                    <select 
                        value={selectedTurnoId} 
                        onChange={(e) => setSelectedTurnoId(e.target.value)}
                        className="input-field"
                    >
                        <option value="">-- Elige un turno --</option>
                        {turnos.map(t => (
                            <option key={t.codigo_Turno} value={t.codigo_Turno}>
                                {t.nombre_Turno} ({t.hora_Inicio} - {t.hora_Final})
                            </option>
                        ))}
                    </select>
                </div>
            </Modal>

            {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
        </section>
    );
}
