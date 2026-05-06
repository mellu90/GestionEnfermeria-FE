import { useState, useEffect } from "react";
import { useSeguimientos } from "../../hooks/useSeguimiento";
import { useDetalleSeguimientos } from "../../hooks/useDetalleSeguimiento";
import { useConsultas } from "../../hooks/useConsultas";

import { useAgregarSeguimiento } from "../../hooks/useAgregarSeguimiento";
import { useActualizarSeguimiento } from "../../hooks/useActualizarSeguimiento";
import { useEliminarSeguimiento } from "../../hooks/useEliminarSeguimiento";

import { useAgregarDetalleSeguimiento } from "../../hooks/useAgregarDetalleSeguimiento";
import { useActualizarDetalleSeguimiento } from "../../hooks/useActualizarDetalleSeguimiento";
import { useEliminarDetalleSeguimiento } from "../../hooks/useEliminarDetalleSeguimiento";
import { useRecetaGet } from "../../hooks/useRecetaGet";
import { useRecetaPost } from "../../hooks/useRecetaPost";

import type { SeguimientoDTO } from "../../types/Seguimiento";
import type { Detalle_SeguimientoDTO } from "../../types/Detalle_Seguimiento";
import type { MedicinasPendientesDTO } from "../../types/MedicinasPendientes";
import type { NotasAnterioresDTO } from "../../types/NotasAnteriores";
import type { EnfermerasDisponiblesDTO } from "../../types/EnfermerasDisponibles";
import type { PacientesEgresadosDTO } from "../../types/PacientesEgresados";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Spinner } from "../atoms/Spinner";
import { Card } from "../molecules/Card";
import { Modal } from "../molecules/Modal";
import { SearchBar } from "../molecules/SearchBar";
import { Input } from "../atoms/Input";
import { generateNextId } from "../../utils/helpers";
import "./Section.css";

const toDateStr = (d: Date | string) => {
    if (!d) return "";
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? String(d) : dt.toISOString().substring(0, 10);
};

const toIsoDate = (d: Date | string) => {
    // Para enviar al backend, devolvemos formato DateOnly "YYYY-MM-DD"
    if (!d) return new Date().toISOString().substring(0, 10);
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? new Date().toISOString().substring(0, 10) : dt.toISOString().substring(0, 10);
};

const ESTADOS_SEGUIMIENTO = ["CRITICO", "ESTABLE", "PROCESO", "FINALIZADO", "PENDIENTE"];

export function SeguimientoSection() {
    const { seguimientos, loading: l1, error: e1, refresh: fetchSeguimientos } = useSeguimientos();
    const { detalles, loading: l2, error: e2, refresh: fetchDetalles } = useDetalleSeguimientos();
    
    const { agregarSeguimiento } = useAgregarSeguimiento();
    const { actualizarSeguimiento } = useActualizarSeguimiento();
    const { eliminarSeguimiento } = useEliminarSeguimiento();
    
    const { agregarDetalleSeguimiento } = useAgregarDetalleSeguimiento();
    const { actualizarDetalleSeguimiento } = useActualizarDetalleSeguimiento();
    const { eliminarDetalleSeguimiento } = useEliminarDetalleSeguimiento();

    const consultas = useConsultas();
    const { recetas, loading: recetasLoading } = useRecetaGet();
    const { postReceta } = useRecetaPost();

    const [medicinas, setMedicinas] = useState<MedicinasPendientesDTO[]>([]);
    const [notas, setNotas] = useState<NotasAnterioresDTO[]>([]);
    const [enfermerasDisp, setEnfermerasDisp] = useState<EnfermerasDisponiblesDTO[]>([]);
    const [egresados, setEgresados] = useState<PacientesEgresadosDTO[]>([]);

    useEffect(() => {
        let m = true;
        Promise.all([
            consultas.getMedicinasPendientes(),
            consultas.getNotasAnteriores(),
            consultas.getEnfermerasDisponibles(),
            consultas.getPacientesEgresados()
        ]).then(([mP, nA, eD, pE]) => {
            if (m) {
                setMedicinas(mP || []);
                setNotas(nA || []);
                setEnfermerasDisp(eD || []);
                setEgresados(pE || []);
            }
        });
        return () => { m = false; };
    }, []);

    const loading = l1 || l2;
    const error = e1 || e2;

    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState<"proceso" | "finalizados">("proceso");
    
    // Modal de Seguimiento
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<SeguimientoDTO | null>(null);
    const [form, setForm] = useState<SeguimientoDTO>({
        codigo_Seguro: "",
        codigo_Seguimiento: "",
        estado_Seguimiento: "PROCESO",
        fecha_Inicio: new Date(),
        fecha_Final: new Date(),
    });
    const [saving, setSaving] = useState(false);
    
    // Modal de Detalle (alta/edición sobre el mismo card: codigo_Seguimiento del card + enfermera del select)
    const [detModalOpen, setDetModalOpen] = useState(false);
    const [selectedSegId, setSelectedSegId] = useState<string>("");
    const [detEditing, setDetEditing] = useState<Detalle_SeguimientoDTO | null>(null);
    const [detForm, setDetForm] = useState<Partial<Detalle_SeguimientoDTO>>({
        codigo_Enfermera: "",
        codigo_Receta: "",
        observacion: "",
        fecha_Inicio: new Date(),
        fecha_Final: new Date(),
    });
    const [savingDet, setSavingDet] = useState(false);

    // Modal Notas Anteriores
    const [notasModalOpen, setNotasModalOpen] = useState(false);
    const [notasActivas, setNotasActivas] = useState<NotasAnterioresDTO[]>([]);

    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
    };

    // ----- Seguimiento -----
    const openCreate = () => { 
        setEditing(null); 
        setForm({
            codigo_Seguro: "",
            codigo_Seguimiento: generateNextId(seguimientos, "codigo_Seguimiento", "S-00"),
            estado_Seguimiento: "PROCESO",
            fecha_Inicio: new Date(),
            fecha_Final: new Date(),
        }); 
        setModalOpen(true); 
    };
    const openEdit = (s: SeguimientoDTO) => { setEditing(s); setForm({ ...s }); setModalOpen(true); };
    const closeModal = () => { setModalOpen(false); setEditing(null); };

    const handleSave = async () => {
        if (!form.codigo_Seguro) return;
        setSaving(true);
        try {
            const dataToSave = {
                ...form,
                fecha_Inicio: toIsoDate(form.fecha_Inicio) as unknown as Date,
                fecha_Final: toIsoDate(form.fecha_Final) as unknown as Date
            };

            if (editing) { 
                await actualizarSeguimiento(editing.codigo_Seguimiento, dataToSave); 
                showToast("Actualizado ✓", "success"); 
            } else { 
                const newId = dataToSave.codigo_Seguimiento.startsWith("S-00") ? dataToSave.codigo_Seguimiento : generateNextId(seguimientos, "codigo_Seguimiento", "S-00");
                await agregarSeguimiento({ ...dataToSave, codigo_Seguimiento: newId }); 
                showToast("Creado ✓", "success"); 
            }
            fetchSeguimientos();
            closeModal();
        } catch (err: unknown) { showToast(err instanceof Error ? err.message : "Error", "error"); }
        finally { setSaving(false); }
    };

    const handleDelete = async (s: SeguimientoDTO) => {
        if (!confirm("¿Eliminar seguimiento?")) return;
        try { 
            await eliminarSeguimiento(s.codigo_Seguimiento); 
            fetchSeguimientos();
            showToast("Eliminado", "success"); 
        }
        catch (err: unknown) { showToast(err instanceof Error ? err.message : "Error al eliminar", "error"); }
    };

    // ----- Detalles -----
    const openAddDetalle = (segId: string) => {
        setDetEditing(null);
        setSelectedSegId(segId);
        setDetForm({
            codigo_Enfermera: enfermerasDisp.length > 0 ? enfermerasDisp[0].codigo_Enfermera : "",
            codigo_Receta: recetas[0]?.codigo ?? "",
            observacion: "",
            fecha_Inicio: new Date(),
            fecha_Final: new Date(),
        });
        setDetModalOpen(true);
    };

    const openEditDetalle = (d: Detalle_SeguimientoDTO) => {
        setDetEditing(d);
        setSelectedSegId(d.codigo_Seguimiento);
        setDetForm({
            codigo_Enfermera: d.codigo_Enfermera,
            codigo_Receta: d.codigo_Receta,
            observacion: d.observacion,
            fecha_Inicio: d.fecha_Inicio instanceof Date ? d.fecha_Inicio : new Date(d.fecha_Inicio),
            fecha_Final: d.fecha_Final instanceof Date ? d.fecha_Final : new Date(d.fecha_Final),
        });
        setDetModalOpen(true);
    };

    const closeDetModal = () => { setDetModalOpen(false); setSelectedSegId(""); setDetEditing(null); };

    const handleSaveDetalle = async () => {
        const segParaBody = selectedSegId;
        if (!segParaBody) {
            showToast("Falta el código de seguimiento.", "error");
            return;
        }
        if (detEditing) {
            const body: Detalle_SeguimientoDTO = {
                codigo_Seguimiento: detEditing.codigo_Seguimiento,
                codigo_Enfermera: detEditing.codigo_Enfermera,
                codigo_Receta: detEditing.codigo_Receta,
                observacion: detForm.observacion ?? "",
                fecha_Inicio: toIsoDate(detForm.fecha_Inicio!) as unknown as Date,
                fecha_Final: toIsoDate(detForm.fecha_Final!) as unknown as Date,
            };
            setSavingDet(true);
            try {
                await actualizarDetalleSeguimiento(detEditing.codigo_Enfermera, detEditing.codigo_Seguimiento, body);
                await fetchDetalles();
                showToast("Detalle actualizado ✓", "success");
                closeDetModal();
            } catch (err: unknown) {
                showToast(err instanceof Error ? err.message : "Error al actualizar detalle", "error");
            } finally {
                setSavingDet(false);
            }
            return;
        }

        if (!detForm.codigo_Enfermera || !detForm.codigo_Receta) {
            showToast("Completa la enfermera y la receta", "error");
            return;
        }
        setSavingDet(true);
        try {

            await agregarDetalleSeguimiento({
                codigo_Seguimiento: segParaBody,
                codigo_Enfermera: detForm.codigo_Enfermera,
                codigo_Receta: detForm.codigo_Receta,
                observacion: detForm.observacion ?? "",
                fecha_Inicio: toIsoDate(detForm.fecha_Inicio!) as unknown as Date,
                fecha_Final: toIsoDate(detForm.fecha_Final!) as unknown as Date,
            } as Detalle_SeguimientoDTO);
            await fetchDetalles();
            showToast("Detalle añadido ✓", "success");
            closeDetModal();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al añadir detalle", "error");
        } finally {
            setSavingDet(false);
        }
    };

    const handleDeleteDetalle = async (d: Detalle_SeguimientoDTO) => {
        if (!confirm("¿Eliminar este detalle?")) return;
        try {
            await eliminarDetalleSeguimiento(d.codigo_Enfermera, d.codigo_Seguimiento);
            await fetchDetalles();
            showToast("Detalle eliminado", "success");
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al eliminar", "error");
        }
    };

    // Notas Anteriores Modal
    const openNotas = (codigo: string) => {
        const misNotas = notas.filter(n => n.codigo === codigo);
        setNotasActivas(misNotas);
        setNotasModalOpen(true);
    };

    // ----- Filtrado Principal -----
    const seguimientosEnProceso = seguimientos.filter(s => s.estado_Seguimiento !== "FINALIZADO");
    
    const filteredProceso = seguimientosEnProceso.filter((s) =>
        `${s.codigo_Seguimiento} ${s.codigo_Seguro} ${s.estado_Seguimiento}`
            .toLowerCase().includes(search.toLowerCase())
    );

    const filteredEgresados = egresados.filter((e) =>
        `${e.codigoPaciente} ${e.motivo}`.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <section id="section-seguimiento">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Seguimien<span>tos</span></h1>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button 
                            className={`btn ${activeTab === 'proceso' ? 'btn--primary' : 'btn--secondary'}`}
                            onClick={() => setActiveTab('proceso')}
                        >
                            En Proceso
                        </button>
                        <button 
                            className={`btn ${activeTab === 'finalizados' ? 'btn--primary' : 'btn--secondary'}`}
                            onClick={() => setActiveTab('finalizados')}
                        >
                            Pacientes Egresados
                        </button>
                    </div>
                </div>
                <div className="section-header__right" style={{ alignItems: 'flex-end' }}>
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar..." />
                    {activeTab === 'proceso' && <Button id="btn-nuevo-seguimiento" onClick={openCreate}>+ Nuevo</Button>}
                </div>
            </div>

            {error && <div className="error-banner">⚠️ {error}</div>}

            {loading ? <Spinner /> : activeTab === 'proceso' ? (
                // TAB EN PROCESO
                filteredProceso.length === 0 ? (
                    <div className="empty-state"><div className="empty-state__icon">📊</div><p className="empty-state__text">Sin seguimientos activos</p></div>
                ) : (
                    <div className="card-grid">
                        {filteredProceso.map((s) => {
                            const misDetalles = detalles.filter(d => d.codigo_Seguimiento === s.codigo_Seguimiento);
                            const misMedicinas = medicinas.filter(m => m.codigo === s.codigo_Seguimiento);
                            
                            return (
                            <Card key={s.codigo_Seguimiento}
                                title={`Seguimiento Paciente`}
                                subtitle={`Seguro: ${s.codigo_Seguro}`}
                                actions={<>
                                    <IconButton variant="primary" label="Editar" onClick={() => openEdit(s)}>✏️</IconButton>
                                    <IconButton variant="danger" label="Eliminar" onClick={() => handleDelete(s)}>🗑️</IconButton>
                                </>}>
                                <div className="card__row"><span className="card__row-label">Código seguimiento</span><span className="card__row-value">{s.codigo_Seguimiento}</span></div>
                                <div className="card__row"><span className="card__row-label">Estado</span><span className="card__row-value">{s.estado_Seguimiento}</span></div>
                                <div className="card__row"><span className="card__row-label">Fechas</span><span className="card__row-value">{toDateStr(s.fecha_Inicio)} — {toDateStr(s.fecha_Final)}</span></div>


                                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed rgba(0,0,0,0.1)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                        <span className="card__row-label" style={{ margin: 0 }}>Detalles de Seguimiento:</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <IconButton variant="primary" label="Ver Anotaciones" onClick={() => openNotas(s.codigo_Seguimiento)}>📖</IconButton>
                                            <IconButton variant="primary" label="Añadir Detalle" onClick={() => openAddDetalle(s.codigo_Seguimiento)}>➕</IconButton>
                                        </div>
                                    </div>
                                    {misDetalles.length === 0 ? (
                                        <span style={{ fontSize: '0.75rem', color: 'gray' }}>No hay detalles registrados.</span>
                                    ) : (
                                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            {misDetalles.map(d => (
                                                <li key={`${d.codigo_Seguimiento}-${d.codigo_Enfermera}`} style={{ fontSize: '0.75rem', background: 'rgba(56, 100, 107, 0.08)', padding: '4px 6px', borderRadius: '4px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                                                        <strong>ENF: {d.codigo_Enfermera} | REC: {d.codigo_Receta}</strong>
                                                        <span style={{ display: 'flex', gap: '4px' }}>
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditDetalle(d)}
                                                                style={{ background: 'transparent', border: 'none', color: 'var(--color-teal)', cursor: 'pointer', fontSize: '0.7rem' }}
                                                                title="Editar detalle"
                                                            >✏️</button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeleteDetalle(d)}
                                                                style={{ background: 'transparent', border: 'none', color: 'red', cursor: 'pointer', fontSize: '0.7rem' }}
                                                                title="Eliminar detalle"
                                                            >✖</button>
                                                        </span>
                                                    </div>
                                                    <div style={{ fontStyle: 'italic', color: 'rgba(56, 100, 107, 0.8)' }}>
                                                        {d.observacion || "Sin observación"}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </Card>
                        )})}
                    </div>
                )
            ) : (
                // TAB PACIENTES EGRESADOS
                filteredEgresados.length === 0 ? (
                    <div className="empty-state"><div className="empty-state__icon">🛏️</div><p className="empty-state__text">No hay pacientes egresados</p></div>
                ) : (
                    <div className="card-grid">
                        {filteredEgresados.map((e, idx) => (
                            <Card key={idx}
                                title={`Paciente Egresado`}
                                subtitle={`ID: ${e.codigoPaciente}`}
                                actions={<></>}
                            >
                                <div className="card__row"><span className="card__row-label">Último Seguimiento</span><span className="card__row-value">{e.ultimoSeguimiento}</span></div>
                                <div className="card__row"><span className="card__row-label">Motivo</span><span className="card__row-value">{e.motivo}</span></div>
                            </Card>
                        ))}
                    </div>
                )
            )}

            {/* Modal Crear/Editar Seguimiento */}
            <Modal open={modalOpen} title={editing ? "Editar Seguimiento" : "Nuevo Seguimiento"} onClose={closeModal}
                footer={<><Button variant="secondary" onClick={closeModal}>Cancelar</Button><Button loading={saving} onClick={handleSave}>{editing ? "Guardar" : "Crear"}</Button></>}>
                <Input label="Código Seguro" id="seg-seguro" value={form.codigo_Seguro}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Seguro: e.target.value }))} placeholder="Ej: SEG-001" />
                
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label className="input-label">Estado del Seguimiento</label>
                    <select 
                        value={form.estado_Seguimiento} 
                        onChange={(e) => setForm(f => ({ ...f, estado_Seguimiento: e.target.value }))}
                        className="input-field"
                    >
                        {ESTADOS_SEGUIMIENTO.map(est => (
                            <option key={est} value={est}>{est}</option>
                        ))}
                    </select>
                </div>

                <Input label="Fecha Inicio" id="seg-inicio" type="date" value={toDateStr(form.fecha_Inicio)}
                    onChange={(e) => setForm((f) => ({ ...f, fecha_Inicio: new Date(e.target.value) }))} />
                <Input label="Fecha Final" id="seg-final" type="date" value={toDateStr(form.fecha_Final)}
                    onChange={(e) => setForm((f) => ({ ...f, fecha_Final: new Date(e.target.value) }))} />
            </Modal>

            {/* Modal Añadir Detalle */}
            <Modal open={detModalOpen} title={detEditing ? "Editar detalle de seguimiento" : "Añadir detalle al seguimiento"} onClose={closeDetModal}
                footer={<><Button variant="secondary" onClick={closeDetModal}>Cancelar</Button><Button loading={savingDet} onClick={handleSaveDetalle}>{detEditing ? "Guardar cambios" : "Guardar detalle"}</Button></>}>
                <div className="card__row" style={{ marginBottom: "0.75rem", fontSize: "0.9rem" }}>
                    <span className="card__row-label">Código seguimiento (este card)</span>
                    <span className="card__row-value">{selectedSegId || "—"}</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label className="input-label">Enfermera (se envía su código al guardar)</label>
                    <select 
                        value={detForm.codigo_Enfermera} 
                        onChange={(e) => setDetForm(f => ({ ...f, codigo_Enfermera: e.target.value }))}
                        className="input-field"
                        disabled={!!detEditing}
                    >
                        {enfermerasDisp.length === 0 && <option value="">-- Sin enfermeras disponibles --</option>}
                        {detEditing && detForm.codigo_Enfermera &&
                            !enfermerasDisp.some((e) => e.codigo_Enfermera === detForm.codigo_Enfermera) && (
                            <option value={detForm.codigo_Enfermera}>{detForm.codigo_Enfermera} (asignada)</option>
                        )}
                        {enfermerasDisp.map((enf) => (
                            <option key={enf.codigo_Enfermera} value={enf.codigo_Enfermera}>
                                {enf.nombreCompleto}
                            </option>
                        ))}
                    </select>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label className="input-label">Receta Pendiente (Paciente · Medicamento)</label>
                    <select
                        id="det-rec-select"
                        className="input-field"
                        value={detForm.codigo_Receta}
                        onChange={(e) => setDetForm((f) => ({ ...f, codigo_Receta: e.target.value }))}
                        disabled={!!detEditing || recetasLoading}
                    >
                        {recetasLoading && <option value="">Cargando recetas…</option>}
                        {!recetasLoading && recetas.length === 0 && <option value="">— Sin recetas pendientes —</option>}
                        {!recetasLoading && recetas.length > 0 && !detEditing && (
                            <option value="">— Selecciona —</option>
                        )}
                        {detEditing &&
                            detForm.codigo_Receta &&
                            !recetas.some((x) => x.codigo === detForm.codigo_Receta) && (
                                <option value={detForm.codigo_Receta}>{detForm.codigo_Receta} (actual)</option>
                            )}
                        {recetas.map((r) => {
                            const medicamentos = r.detalles?.map(d => d.medicamentoNombre).join(", ") || "Sin medicamentos";
                            return (
                                <option key={r.codigo} value={r.codigo}>
                                    {r.pacienteNombre} · {medicamentos}
                                </option>
                            );
                        })}
                    </select>
                    <span style={{ fontSize: "0.75rem", color: "gray" }}>
                        Valor enviado: <code>{detForm.codigo_Receta || "—"}</code> junto al código de la enfermera (POST interno antes de guardar el detalle).
                    </span>
                </div>
                <Input label="Observación" id="det-obs" value={detForm.observacion}
                    onChange={(e) => setDetForm((f) => ({ ...f, observacion: e.target.value }))} placeholder="Nota del paciente..." />
                <Input label="Fecha Inicio" id="det-inicio" type="date" value={toDateStr(detForm.fecha_Inicio || new Date())}
                    onChange={(e) => setDetForm((f) => ({ ...f, fecha_Inicio: new Date(e.target.value) }))} />
                <Input label="Fecha Final" id="det-final" type="date" value={toDateStr(detForm.fecha_Final || new Date())}
                    onChange={(e) => setDetForm((f) => ({ ...f, fecha_Final: new Date(e.target.value) }))} />
            </Modal>

            {/* Modal de Notas Anteriores */}
            <Modal open={notasModalOpen} title="Anotaciones Anteriores" onClose={() => setNotasModalOpen(false)}
                footer={<Button onClick={() => setNotasModalOpen(false)}>Cerrar</Button>}>
                {notasActivas.length === 0 ? (
                    <p style={{ color: 'gray', textAlign: 'center' }}>No hay anotaciones para este seguimiento.</p>
                ) : (
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {notasActivas.map((n, i) => (
                            <li key={i} style={{ borderBottom: '1px solid #ddd', paddingBottom: '10px', marginBottom: '10px' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-teal)', fontWeight: 'bold' }}>{n.nombreEnfermera}</div>
                                <div style={{ fontSize: '0.75rem', color: 'gray' }}>{n.fechaInicio} — {n.fechaFinal}</div>
                                <div style={{ marginTop: '5px', fontSize: '0.9rem' }}>{n.nota || <span style={{ color: 'gray', fontStyle: 'italic' }}>Sin detalles</span>}</div>
                            </li>
                        ))}
                    </ul>
                )}
            </Modal>

            {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
        </section>
    );
}
