import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Play, Upload } from "lucide-react";
import * as api from "../lib/api";
import { C, font, CATS, catById } from "../theme";
import { PageHeader, Button, Card, Modal, TextInput, TextArea, Select, Toast } from "../components/ui";

export default function Bibliotheque() {
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null); // exercice en édition, ou {} pour un nouveau
  const [playing, setPlaying] = useState(null);
  const [toast, setToast] = useState(null);

  const load = () => api.fetchExercices().then(setList).catch((err) => setToast(err.message));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm("Supprimer cet exercice de la bibliothèque ? Il restera affiché sur les programmes clients déjà existants sans la vidéo.")) return;
    await api.deleteExercice(id);
    load();
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <PageHeader
        title="Bibliothèque d'exercices" subtitle="Vidéos réutilisables"
        onBack={() => navigate("/")}
        right={<Button icon={Plus} onClick={() => setEditing({})}>Nouvel exercice</Button>}
      />

      <div style={{ flex: 1, padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
          {list === null && <div style={{ ...font.body, color: C.textMuted, fontSize: 13 }}>Chargement…</div>}
          {list?.length === 0 && <div style={{ ...font.body, color: C.textMuted, fontSize: 13 }}>Aucun exercice pour l'instant.</div>}
          {list?.map((ex) => (
            <Card key={ex.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ ...font.display, fontSize: 14, fontWeight: 700, color: C.text }}>{ex.nom}</div>
                  {ex.cat_id && (
                    <div style={{ ...font.mono, fontSize: 10, color: catById(ex.cat_id)?.accent || C.textMuted, marginTop: 3 }}>
                      {catById(ex.cat_id)?.label || ex.cat_id}
                    </div>
                  )}
                </div>
                <button onClick={() => remove(ex.id)} style={{ background: "transparent", border: "none", cursor: "pointer", flexShrink: 0 }}>
                  <Trash2 size={14} color={C.ember} />
                </button>
              </div>
              {ex.description && (
                <div style={{ ...font.body, fontSize: 11.5, color: C.textMuted, marginTop: 8, lineHeight: 1.4 }}>{ex.description}</div>
              )}
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                {ex.video_url ? (
                  <Button variant="surface" icon={Play} style={{ flex: 1 }} onClick={() => setPlaying(ex)}>Voir</Button>
                ) : (
                  <div style={{ flex: 1, ...font.body, fontSize: 11, color: C.textMuted, alignSelf: "center" }}>Pas de vidéo</div>
                )}
                <Button variant="ghost" onClick={() => setEditing(ex)}>Modifier</Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {editing && <ExerciceModal exercice={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}

      {playing && (
        <Modal title={playing.nom} onClose={() => setPlaying(null)} width={480}>
          <video src={playing.video_url} controls autoPlay style={{ width: "100%", borderRadius: 12, background: "#000" }} />
        </Modal>
      )}

      <Toast message={toast} />
    </div>
  );
}

function ExerciceModal({ exercice, onClose, onSaved }) {
  const isNew = !exercice.id;
  const [nom, setNom] = useState(exercice.nom || "");
  const [catId, setCatId] = useState(exercice.cat_id || "");
  const [description, setDescription] = useState(exercice.description || "");
  const [videoFile, setVideoFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (isNew) {
        await api.createExercice({ nom, catId, description, videoFile });
      } else {
        await api.updateExercice(exercice.id, { nom, cat_id: catId || null, description }, videoFile);
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={isNew ? "Nouvel exercice" : "Modifier l'exercice"} onClose={onClose} width={420}>
      <form onSubmit={submit}>
        <TextInput label="Nom" value={nom} onChange={setNom} placeholder="Squat gobelet" />
        <Select
          label="Catégorie (optionnel)" value={catId} onChange={setCatId}
          options={[{ value: "", label: "Aucune" }, ...CATS.map((c) => ({ value: c.id, label: c.label }))]}
        />
        <TextArea label="Description (optionnel)" value={description} onChange={setDescription} rows={2} />

        <label style={{ display: "block", marginBottom: 12 }}>
          <div style={{ ...font.mono, fontSize: 10, letterSpacing: 1.2, color: C.textMuted, textTransform: "uppercase", marginBottom: 6 }}>
            Vidéo de démonstration {exercice.video_url && "(remplacer)"}
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 10,
            background: C.surface2, border: `1px dashed ${C.border}`, cursor: "pointer", ...font.body, fontSize: 12.5, color: C.textMuted,
          }}>
            <Upload size={14} />
            {videoFile ? videoFile.name : "Choisir un fichier vidéo…"}
            <input type="file" accept="video/*" style={{ display: "none" }} onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
          </div>
        </label>

        {error && <div style={{ ...font.body, fontSize: 12, color: C.ember, marginBottom: 10 }}>{error}</div>}
        <Button type="submit" disabled={saving || !nom} style={{ width: "100%" }}>{saving ? "Enregistrement…" : "Enregistrer"}</Button>
      </form>
    </Modal>
  );
}
