import { Building, Edit, Trash, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useCampos } from "../../hooks/useCampo";
import { useTurnoCampos } from "../../hooks/useTurnoCampo";
import { useEliminarTurnoCampo } from "../../hooks/useEliminarTurnoCampo";
import type { CampoDTO } from "../../types/Campo";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { Spinner } from "../atoms/Spinner";
import { Card } from "../molecules/Card";
import { Modal } from "../molecules/Modal";
import { SearchBar } from "../molecules/SearchBar";
import { Input } from "../atoms/Input";
import { generateNextId } from "../../utils/helpers";
import "./Section.css";

const EMPTY: CampoDTO = { codigo_Campo: "", cantidad: 0 };

export function CampoSection() {
    const { campos, loading, error, create, update, remove } = useCampos();
    const { turnoCampos, refresh: refreshTurnoCampos } = useTurnoCampos();
    const { eliminarTurnoCampo } = useEliminarTurnoCampo();
    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CampoDTO | null>(null);
    const [form, setForm] = useState<CampoDTO>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const openCreate = () => { 
        setEditing(null); 
        setForm({ codigo_Campo: generateNextId(campos, "codigo_Campo", "C-00"), cantidad: 0 }); 
        setModalOpen(true); 
    };
    const openEdit = (c: CampoDTO) => { setEditing(c); setForm({ ...c }); setModalOpen(true); };
    const closeModal = () => { setModalOpen(false); setEditing(null); };

    const handleSave = async () => {
        if (!form.codigo_Campo) return;
        setSaving(true);
        try {
            if (editing) {
                await update(editing.codigo_Campo, form);
                showToast("Campo actualizado ✓", "success");
            } else {
                const newId = form.codigo_Campo.startsWith("C-00") ? form.codigo_Campo : generateNextId(campos, "codigo_Campo", "C-00");
                await create({ ...form, codigo_Campo: newId });
                showToast("Campo creado ✓", "success");
            }
            closeModal();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al guardar", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item: CampoDTO) => {
        const enlaces = turnoCampos.filter((tc) => tc.codigo_Campo === item.codigo_Campo);
        const msg =
            enlaces.length > 0
                ? `Este campo está enlazado a ${enlaces.length} turno(s). Se eliminarán esas relaciones primero y luego el campo. ¿Continuar?`
                : `¿Eliminar el campo "${item.codigo_Campo}"?`;
        if (!confirm(msg)) return;
        try {
            for (const tc of enlaces) {
                await eliminarTurnoCampo(tc.codigo_Turno, tc.codigo_Campo);
            }
            await remove(item.codigo_Campo);
            refreshTurnoCampos();
            showToast("Campo eliminado", "success");
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : "Error al eliminar", "error");
        }
    };

    const filtered = campos.filter((c) =>
        c.codigo_Campo.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <section id="section-campos">
            <div className="section-header">
                <div className="section-header__left">
                    <h1 className="section-title">Camp<span>os</span></h1>
                    <p className="section-subtitle">{campos.length} registros encontrados</p>
                </div>
                <div className="section-header__right">
                    <SearchBar value={search} onChange={setSearch} placeholder="Buscar campo..." />
                    <Button id="btn-nuevo-campo" onClick={openCreate}>+ Nuevo</Button>
                </div>
            </div>

            {error && <div className="error-banner"><AlertTriangle size={16} /> {error}</div>}
            {loading ? (
                <Spinner />
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state__icon"><Building size={48} /></div>
                    <p className="empty-state__text">No se encontraron campos</p>
                </div>
            ) : (
                <div className="card-grid">
                    {filtered.map((c) => (
                        <Card
                            key={c.codigo_Campo}
                            title={c.codigo_Campo}
                            subtitle={`Capacidad: ${c.cantidad}`}
                            actions={
                                <>
                                    <IconButton variant="primary" label="Editar" onClick={() => openEdit(c)}><Edit size={16} /></IconButton>
                                    <IconButton variant="danger" label="Eliminar" onClick={() => handleDelete(c)}><Trash size={16} /></IconButton>
                                </>
                            }
                        >
                            <div className="card__row">
                                <span className="card__row-label">Código</span>
                                <span className="card__row-value">{c.codigo_Campo}</span>
                            </div>
                            <div className="card__row">
                                <span className="card__row-label">Cantidad</span>
                                <span className="card__row-value">{c.cantidad}</span>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <Modal
                open={modalOpen}
                title={editing ? "Editar Campo" : "Nuevo Campo"}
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
                <Input label="Código del Campo (Autogenerado)" id="campo-codigo" value={form.codigo_Campo}
                    onChange={(e) => setForm((f) => ({ ...f, codigo_Campo: e.target.value }))}
                    disabled={true} />
                <Input label="Cantidad" id="campo-cantidad" type="number" value={String(form.cantidad)}
                    onChange={(e) => setForm((f) => ({ ...f, cantidad: Number(e.target.value) }))}
                    placeholder="0" min={0} />
            </Modal>

            {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
        </section>
    );
}
