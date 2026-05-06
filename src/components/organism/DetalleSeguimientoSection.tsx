import { Edit, Trash, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useDetalleSeguimientos } from "../../hooks/useDetalleSeguimiento";
import type { Detalle_SeguimientoDTO } from "../../types/Detalle_Seguimiento";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Spinner } from "../atoms/Spinner";
import { Card } from "../molecules/Card";
import { Modal } from "../molecules/Modal";
import { SearchBar } from "../molecules/SearchBar";
import { Input } from "../atoms/Input";
import "./Section.css";

const toDateStr = (d: Date | string) => {
    if (!d) return "";
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? String(d) : dt.toISOString().substring(0, 10);
};

const EMPTY: Detalle_SeguimientoDTO = {
    codigo_Seguimiento: "",
    codigo_Enfermera: "",
    codigo_Receta: "",
    observacion: "",
    fecha_Inicio: new Date(),
    fecha_Final: new Date(),
};

export function DetalleSeguimientoSection() {
    const { detalles, loading, error, create, update, remove } = useDetalleSeguimientos();
    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Detalle_SeguimientoDTO | null>(null);
    const [form, setForm] = useState<Detalle_SeguimientoDTO>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type }); setTimeout(() => setToast(null), 3000);
    };
    const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
    const openEdit = (d: Detalle_SeguimientoDTO) => { setEditing(d); setForm({ ...d }); setModalOpen(true); };
    const closeModal = () => { setModalOpen(false); setEditing(null); };

    const handleSave = async () => {
        if (!form.codigo_Seguimiento || !form.codigo_Enfermera) return;
        setSaving(true);
        try {
            if (editing) {
                await update(editing.codigo_Enfermera, editing.codigo_Seguimiento, form);
                showToast("Actualizado ✓", "success");
            } else {
                await create(form);
                showToast("Creado ✓", "success");
            }
            closeModal();
        } catch (err: unknown) { showToast(err instanceof Error ? err.message : "Error", "error"); }
        finally { setSaving(false); }
    };

    const handleDelete = async (d: Detalle_SeguimientoDTO) => {
        if (!confirm("¿Eliminar detalle?")) return;
        try { await remove(d.codigo_Enfermera, d.codigo_Seguimiento); showToast("Eliminado", "success"); }
        catch (err: unknown) { showToast(err instanceof Error ? err.message : "Error", "error"); }
    };

    const filtered = detalles.filter((d) =>
        `${d.codigo_Seguimiento} ${d.codigo_Enfermera} ${d.codigo_Receta} ${d.observacion}`
            .toLowerCase().includes(search.toLowerCase())
    );

    return (
        <section id="section-detalle-seguimiento">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Detalle <span>Seguimiento</span></h1>
                    <p className="section-subtitle">{detalles.length} detalles</p>
                </div>
                <div className="section-header__right">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar detalle..." />
                    <Button id="btn-nuevo-detalle" onClick={openCreate}>+ Nuevo</Button>
                </div>
            </div>
            {error && <div className="error-banner"><AlertTriangle size={16} /> {error}</div>}
            {loading ? <Spinner /> : filtered.length === 0 ? (
                <div className="empty-state"><div className="empty-state__icon">🗒️</div><p className="empty-state__text">Sin detalles</p></div>
            ) : (
                <div className="card-grid">
                    {filtered.map((d, i) => (
                        <Card key={`${d.codigo_Seguimiento}-${d.codigo_Enfermera}-${i}`}
                            title={`Seg: ${d.codigo_Seguimiento}`}
                            subtitle={d.observacion?.substring(0, 50) || "Sin observación"}
                            actions={<>
                                <IconButton variant="primary" label="Editar" onClick={() => openEdit(d)}><Edit size={16} /></IconButton>
                                <IconButton variant="danger" label="Eliminar" onClick={() => handleDelete(d)}><Trash size={16} /></IconButton>
                            </>}>
                            <div className="card__row"><span className="card__row-label">Enfermera</span><span className="card__row-value">{d.codigo_Enfermera}</span></div>
                            <div className="card__row"><span className="card__row-label">Receta</span><span className="card__row-value">{d.codigo_Receta}</span></div>
                            <div className="card__row"><span className="card__row-label">Inicio</span><span className="card__row-value">{toDateStr(d.fecha_Inicio)}</span></div>
                            <div className="card__row"><span className="card__row-label">Final</span><span className="card__row-value">{toDateStr(d.fecha_Final)}</span></div>
                        </Card>
                    ))}
                </div>
            )}
            <Modal open={modalOpen} title={editing ? "Editar Detalle" : "Nuevo Detalle"} onClose={closeModal}
                footer={<><Button variant="secondary" onClick={closeModal}>Cancelar</Button><Button loading={saving} onClick={handleSave}>{editing ? "Guardar" : "Crear"}</Button></>}>
                <Input label="Código Seguimiento" id="det-seg" value={form.codigo_Seguimiento}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Seguimiento: e.target.value }))} disabled={!!editing} placeholder="SEG-001" />
                <Input label="Código Enfermera" id="det-enf" value={form.codigo_Enfermera}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Enfermera: e.target.value }))} disabled={!!editing} placeholder="ENF-001" />
                <Input label="Código Receta" id="det-rec" value={form.codigo_Receta}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Receta: e.target.value }))} disabled={!!editing} placeholder="REC-001" />
                <Input label="Observación" id="det-obs" value={form.observacion}
                    onChange={(e) => setForm((f) => ({ ...f, observacion: e.target.value }))} placeholder="Observación..." />
                <Input label="Fecha Inicio" id="det-inicio" type="date" value={toDateStr(form.fecha_Inicio)}
                    onChange={(e) => setForm((f) => ({ ...f, fecha_Inicio: new Date(e.target.value) }))} />
                <Input label="Fecha Final" id="det-final" type="date" value={toDateStr(form.fecha_Final)}
                    onChange={(e) => setForm((f) => ({ ...f, fecha_Final: new Date(e.target.value) }))} />
            </Modal>
            {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
        </section>
    );
}
