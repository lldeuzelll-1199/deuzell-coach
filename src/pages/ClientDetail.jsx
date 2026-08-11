import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Camera, Trash2, Plus, Send, RotateCcw, Play, Mail as MailIcon } from "lucide-react";
import * as api from "../lib/api";
import { C, font, CATS, catById, DAY_SHORT, MINDSET_TOPICS, NUTRITION_TOPICS } from "../theme";
import { PageHeader, Button, Card, Modal, TextInput, TextArea, Select, Toast, iconBtnStyle } from "../components/ui";

export default function ClientDetail({ coach }) {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [library, setLibrary] = useState([]);
  const [offres, setOffres] = useState([]);
  const [activeCat, setActiveCat] = useState(null);
  const [activeContentType, setActiveContentType] = useState(null);
  const [showReset, setShowReset] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [toast, setToast] = useState(null);

  const load = () => api.fetchClientDetail(userId).then(setData).catch((err) => setToast(err.message));

  useEffect(() => {
    load();
    api.fetchExercices().then(setLibrary).catch(() => {});
    api.fetchOffres().then(setOffres).catch(() => {});
    api.markMessagesRead(userId).catch(() => {});
  }, [userId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!data) return <PageHeader title="Chargement…" onBack={() => navigate("/")} />;

  const { profile, planning, programme, poidsHistory, messages, mindsetIndiv, nutritionIndiv, photosSeances } = data;

  const handleDayChange = async (dayIndex, catId) => {
    const updated = planning.map((p) => (p.dayIndex === dayIndex ? { ...p, catId: catId || null } : p));
    setData((prev) => ({ ...prev, planning: updated }));
    try {
      const recomputed = await api.savePlanningWeek(updated);
      setData((prev) => ({ ...prev, planning: recomputed }));
    } catch (err) {
      setToast(err.message);
    }
  };

  const handleReset = async () => {
    try {
      await api.resetFiche(userId, planning.map((p) => p.id));
      setShowReset(false);
      load();
      setToast("Fiche réinitialisée.");
    } catch (err) {
      setToast(err.message);
    }
  };

  const sendMessage = async () => {
    if (!chatInput.trim()) return;
    const text = chatInput;
    setChatInput("");
    try {
      await api.sendCoachMessage(userId, text);
      load();
    } catch (err) {
      setToast(err.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <PageHeader
        title={`${profile.prenom || ""} ${profile.nom || ""}`.trim() || "Client"}
        subtitle="Fiche client"
        onBack={() => navigate("/")}
      />

      <div style={{ flex: 1, display: "flex", gap: 20, padding: 24, minHeight: 0, flexWrap: "wrap" }}>
        {/* Colonne principale */}
        <div style={{ flex: "2 1 480px", minWidth: 320, display: "flex", flexDirection: "column", gap: 18 }}>
          <ProfileCard profile={profile} offres={offres} userId={userId} onChanged={load} />

          <Card>
            <SectionLabel>Planning de la semaine</SectionLabel>
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              {planning.map((p) => (
                <DayCell key={p.dayIndex} day={p} onChange={(catId) => handleDayChange(p.dayIndex, catId)} />
              ))}
            </div>
          </Card>

          <Card>
            <SectionLabel>Programme par catégorie</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
              {CATS.map((cat) => (
                <button key={cat.id} onClick={() => setActiveCat(cat.id)} style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 12,
                  background: C.surface2, border: `1px solid ${C.border}`, cursor: "pointer", textAlign: "left",
                }}>
                  <cat.icon size={16} color={cat.accent} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ ...font.display, fontSize: 12.5, fontWeight: 700, color: C.text }}>{cat.label}</div>
                    <div style={{ ...font.mono, fontSize: 10, color: C.textMuted }}>{(programme[cat.id] || []).length} exercice(s)</div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="surface" style={{ flex: 1 }} onClick={() => setActiveContentType("mindset")}>Tuiles indiv. Mindset</Button>
            <Button variant="surface" style={{ flex: 1 }} onClick={() => setActiveContentType("nutrition")}>Tuiles indiv. Nutrition</Button>
          </div>

          <Button variant="danger" icon={RotateCcw} onClick={() => setShowReset(true)}>Réinitialiser fiche</Button>
        </div>

        {/* Colonne latérale : messages + photos */}
        <div style={{ flex: "1 1 300px", minWidth: 280, display: "flex", flexDirection: "column", gap: 18 }}>
          <Card style={{ display: "flex", flexDirection: "column", height: 380 }}>
            <SectionLabel>Messages</SectionLabel>
            <div className="cad-scroll" style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, margin: "10px 0" }}>
              {messages.length === 0 && <div style={{ ...font.body, fontSize: 12, color: C.textMuted }}>Aucun message.</div>}
              {messages.map((m) => (
                <div key={m.id} style={{ display: "flex", justifyContent: m.from === "coach" ? "flex-end" : "flex-start" }}>
                  <div style={{
                    maxWidth: "80%", padding: m.image ? 5 : "8px 11px",
                    borderRadius: m.from === "coach" ? "14px 14px 3px 14px" : "14px 14px 14px 3px",
                    background: m.from === "coach" ? C.brass : C.surface2,
                    border: `1px solid ${m.from === "coach" ? C.brass : C.border}`,
                  }}>
                    {m.image ? (
                      <img src={m.image} alt="" style={{ width: "100%", maxWidth: 180, borderRadius: 10, display: "block" }} />
                    ) : (
                      <div style={{ ...font.body, fontSize: 12.5, color: m.from === "coach" ? "#14181C" : C.text }}>{m.text}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                placeholder="Écrire un message…"
                style={{ flex: 1, padding: "9px 12px", borderRadius: 10, background: C.surface2, border: `1px solid ${C.border}`, color: C.text, ...font.body, fontSize: 12.5, outline: "none" }}
              />
              <button onClick={sendMessage} style={{ ...iconBtnStyle, background: C.ember, border: "none" }}>
                <Send size={14} color="#14181C" />
              </button>
            </div>
          </Card>

          <Card>
            <SectionLabel>Photos séances</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
              {photosSeances.length === 0 && <div style={{ ...font.body, fontSize: 12, color: C.textMuted, gridColumn: "1 / -1" }}>Aucune photo.</div>}
              {photosSeances.map((p) => (
                <a key={p.id} href={p.url} target="_blank" rel="noreferrer">
                  <img src={p.url} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 8, border: `1px solid ${C.border}` }} />
                </a>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {activeCat && (
        <ExerciseEditorModal
          catId={activeCat} userId={userId} exercises={programme[activeCat] || []}
          library={library} onClose={() => setActiveCat(null)} onChanged={load}
        />
      )}

      {activeContentType && (
        <IndivContentModal
          type={activeContentType} userId={userId}
          content={activeContentType === "mindset" ? mindsetIndiv : nutritionIndiv}
          onClose={() => setActiveContentType(null)} onChanged={load}
        />
      )}

      {showReset && (
        <Modal title="Réinitialiser la fiche ?" onClose={() => setShowReset(false)} width={380}>
          <div style={{ ...font.body, fontSize: 13, color: C.textMuted, marginBottom: 18, lineHeight: 1.5 }}>
            Le planning de la semaine et le programme d'exercices seront vidés et la durée repartira de zéro.
            L'historique de poids, les messages et les photos ne sont pas touchés. Cette action est irréversible.
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="ghost" style={{ flex: 1 }} onClick={() => setShowReset(false)}>Annuler</Button>
            <Button variant="danger" style={{ flex: 1 }} onClick={handleReset}>Réinitialiser</Button>
          </div>
        </Modal>
      )}

      <Toast message={toast} />
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{ ...font.mono, fontSize: 10.5, letterSpacing: 1.3, color: C.textMuted, textTransform: "uppercase" }}>
      {children}
    </div>
  );
}

function DayCell({ day, onChange }) {
  const cat = catById(day.catId);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: 1, minWidth: 62 }}>
      <div style={{ ...font.mono, fontSize: 10, color: C.textMuted }}>{DAY_SHORT[day.dayIndex]}</div>
      <select
        value={day.catId || ""} onChange={(e) => onChange(e.target.value || null)}
        style={{
          width: "100%", padding: "8px 4px", borderRadius: 10, fontSize: 10.5, textAlign: "center",
          background: cat ? `${cat.accent}22` : C.surface2, border: `1px solid ${cat ? cat.accent : C.border}`,
          color: cat ? C.text : C.textMuted, ...font.body, outline: "none", cursor: "pointer",
        }}
      >
        <option value="">Repos</option>
        {CATS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
      <div style={{ ...font.mono, fontSize: 8.5, color: C.textMuted, textTransform: "uppercase" }}>{day.status}</div>
    </div>
  );
}

function ProfileCard({ profile, offres, userId, onChanged }) {
  const [showPoids, setShowPoids] = useState(false);
  // Buffer local : évite un appel API à chaque frappe (et les courses entre
  // requêtes concurrentes) ; on ne sauvegarde qu'à la perte de focus (onBlur).
  const [local, setLocal] = useState({ prenom: profile.prenom, nom: profile.nom, age: profile.age });
  useEffect(() => { setLocal({ prenom: profile.prenom, nom: profile.nom, age: profile.age }); }, [profile.prenom, profile.nom, profile.age]);

  const save = async (fields) => {
    await api.updateProfileFields(userId, fields); onChanged();
  };

  const ecart = profile.poidsObjectif != null && profile.poidsActuel != null
    ? Math.round((profile.poidsObjectif - profile.poidsActuel) * 10) / 10 : null;

  return (
    <Card>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{
          width: 72, height: 72, borderRadius: 16, background: C.surface2, border: `1px solid ${C.border}`,
          overflow: "hidden", flexShrink: 0, position: "relative",
        }}>
          {profile.profilePhoto && <img src={profile.profilePhoto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
          <label style={{ position: "absolute", bottom: 3, right: 3, background: C.ink, borderRadius: 999, padding: 5, cursor: "pointer", border: `1px solid ${C.border}` }}>
            <Camera size={11} color={C.text} />
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={async (e) => {
              const file = e.target.files?.[0]; if (!file) return;
              await api.uploadClientProfilePhoto(userId, file); onChanged();
            }} />
          </label>
        </div>

        <div style={{ flex: 1, minWidth: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <TextInput label="Prénom" value={local.prenom} onChange={(v) => setLocal((l) => ({ ...l, prenom: v }))} onBlur={(v) => save({ prenom: v })} />
          <TextInput label="Nom" value={local.nom} onChange={(v) => setLocal((l) => ({ ...l, nom: v }))} onBlur={(v) => save({ nom: v })} />
          <TextInput label="Âge" type="number" value={local.age ?? ""} onChange={(v) => setLocal((l) => ({ ...l, age: v }))} onBlur={(v) => save({ age: v ? parseInt(v, 10) : null })} />
          <Select
            label="Offre" value={profile.offreId || ""}
            onChange={(v) => save({ offre_id: v || null })}
            options={[{ value: "", label: "Aucune" }, ...offres.map((o) => ({ value: o.id, label: o.nom }))]}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
        <MiniStat label="Poids actuel" value={profile.poidsActuel != null ? `${profile.poidsActuel} kg` : "—"} onClick={() => setShowPoids(true)} />
        <MiniStat label="Objectif" value={ecart != null ? `${ecart > 0 ? "+" : ""}${ecart} kg` : "—"} />
        <MiniStat label="Durée" value={profile.duree} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, ...font.body, fontSize: 12, color: C.textMuted }}>
        <MailIcon size={13} /> {profile.email || "—"}
      </div>

      {showPoids && (
        <Modal title="Poids & objectif" onClose={() => setShowPoids(false)} width={340}>
          <BufferedField label="Poids objectif (kg)" type="number" value={profile.poidsObjectif}
            onCommit={(v) => save({ poids_objectif: v ? parseFloat(v) : null })} />
          <BufferedField label="Date de début de programme" type="date" value={profile.programmeStartDate}
            onCommit={(v) => save({ programme_start_date: v || null })} />
          <NewPoidsEntry userId={userId} onSaved={() => { onChanged(); setShowPoids(false); }} />
        </Modal>
      )}
    </Card>
  );
}

// Champ texte/nombre avec buffer local, sauvegardé seulement à la perte de
// focus — évite un appel API par frappe et les courses entre requêtes.
function BufferedField({ label, value, onCommit, type = "text" }) {
  const [local, setLocal] = useState(value ?? "");
  useEffect(() => { setLocal(value ?? ""); }, [value]);
  return <TextInput label={label} type={type} value={local} onChange={setLocal} onBlur={onCommit} />;
}

function NewPoidsEntry({ userId, onSaved }) {
  const [poids, setPoids] = useState("");
  return (
    <div style={{ marginTop: 8 }}>
      <TextInput label="Ajouter une pesée (kg)" type="number" value={poids} onChange={setPoids} placeholder="78" />
      <Button disabled={!poids} onClick={async () => { await api.addPoidsEntry(userId, { poids: parseFloat(poids) }); onSaved(); }} style={{ width: "100%" }}>
        Enregistrer
      </Button>
    </div>
  );
}

function MiniStat({ label, value, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12, padding: "10px 12px",
      cursor: onClick ? "pointer" : "default",
    }}>
      <div style={{ ...font.mono, fontSize: 9, letterSpacing: 1, color: C.textMuted, textTransform: "uppercase" }}>{label}</div>
      <div style={{ ...font.display, fontSize: 14, fontWeight: 800, color: C.text, marginTop: 3 }}>{value}</div>
    </div>
  );
}

function ExerciseEditorModal({ catId, userId, exercises, library, onClose, onChanged }) {
  const cat = catById(catId);
  const [busy, setBusy] = useState(false);

  const addRow = async () => {
    setBusy(true);
    try {
      await api.addProgrammeExercice(userId, catId, { nom: "Nouvel exercice", series: 3, reps: "12", repos: "45 s", position: exercises.length });
      onChanged();
    } finally { setBusy(false); }
  };

  const patch = async (id, fields) => { await api.updateProgrammeExercice(id, fields); onChanged(); };
  const remove = async (id) => { await api.deleteProgrammeExercice(id); onChanged(); };

  const pickFromLibrary = async (id, exerciceId) => {
    const ex = library.find((l) => l.id === exerciceId);
    await patch(id, { exercice_id: exerciceId || null, nom: ex ? ex.nom : undefined });
  };

  return (
    <Modal title={`Programme — ${cat.label}`} onClose={onClose} width={560}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {exercises.map((ex) => (
          <ExerciseRow key={ex.id} ex={ex} library={library} onPatch={(fields) => patch(ex.id, fields)}
            onPickLibrary={(exerciceId) => pickFromLibrary(ex.id, exerciceId)} onRemove={() => remove(ex.id)} />
        ))}
        <Button icon={Plus} variant="surface" disabled={busy} onClick={addRow}>Ajouter un exercice</Button>
      </div>
    </Modal>
  );
}

// Ligne d'exercice avec buffer local sur nom/séries/reps/repos : ne sauvegarde
// qu'à la perte de focus, pour éviter un appel API (et un rechargement complet
// de la fiche) à chaque frappe.
function ExerciseRow({ ex, library, onPatch, onPickLibrary, onRemove }) {
  const [local, setLocal] = useState({ nom: ex.nom, series: ex.series, reps: ex.reps, repos: ex.repos });
  useEffect(() => { setLocal({ nom: ex.nom, series: ex.series, reps: ex.reps, repos: ex.repos }); }, [ex.id, ex.nom, ex.series, ex.reps, ex.repos]);

  return (
    <div style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12, padding: 12 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <input
          value={local.nom} placeholder="Nom de l'exercice"
          onChange={(e) => setLocal((l) => ({ ...l, nom: e.target.value }))}
          onBlur={(e) => onPatch({ nom: e.target.value })}
          style={{ flex: 1, padding: "7px 10px", borderRadius: 8, background: C.surface, border: `1px solid ${C.border}`, color: C.text, ...font.body, fontSize: 12.5, outline: "none" }}
        />
        <button onClick={onRemove} style={{ ...iconBtnStyle, width: 30, height: 30 }}><Trash2 size={13} color={C.ember} /></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <input type="number" value={local.series} placeholder="Séries"
          onChange={(e) => setLocal((l) => ({ ...l, series: e.target.value }))}
          onBlur={(e) => onPatch({ series: parseInt(e.target.value, 10) || 0 })} style={miniInputStyle} />
        <input value={local.reps} placeholder="Reps"
          onChange={(e) => setLocal((l) => ({ ...l, reps: e.target.value }))}
          onBlur={(e) => onPatch({ reps: e.target.value })} style={miniInputStyle} />
        <input value={local.repos} placeholder="Repos"
          onChange={(e) => setLocal((l) => ({ ...l, repos: e.target.value }))}
          onBlur={(e) => onPatch({ repos: e.target.value })} style={miniInputStyle} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <select value={ex.exerciceId || ""} onChange={(e) => onPickLibrary(e.target.value)} style={{ ...miniInputStyle, flex: 1 }}>
          <option value="">Vidéo : aucune (bibliothèque)</option>
          {library.map((l) => <option key={l.id} value={l.id}>{l.nom}</option>)}
        </select>
        {ex.videoUrl && <Play size={14} color={C.ice} />}
      </div>
    </div>
  );
}

const miniInputStyle = {
  // width: "100%" + minWidth: 0 sont nécessaires : un <input>/<select> a une largeur
  // intrinsèque par défaut (~170px) qui ne se limite pas à sa colonne de grille sans ça,
  // ce qui le faisait déborder du cadre de la fiche exercice sur repos/reps/séries.
  width: "100%", minWidth: 0, boxSizing: "border-box",
  padding: "7px 8px", borderRadius: 8, background: C.surface, border: `1px solid ${C.border}`,
  color: C.text, fontSize: 12, outline: "none", fontFamily: "'Inter', sans-serif",
};

function IndivContentModal({ type, userId, content, onClose, onChanged }) {
  const topics = type === "mindset" ? MINDSET_TOPICS : NUTRITION_TOPICS;
  const [drafts, setDrafts] = useState(() => {
    const d = {};
    for (const t of topics) d[t.id] = (content[t.id] || []).join("\n\n");
    return d;
  });

  // Resynchronise les brouillons quand `content` est rechargé (après save/clear,
  // le parent refait un fetch et passe un nouvel objet `content`). Sans ça,
  // "revenir au général" supprimait bien la surcharge en base mais le texte
  // restait affiché dans le textarea — au risque qu'un "Enregistrer" ultérieur
  // recrée aussitôt la surcharge qu'on venait d'effacer.
  useEffect(() => {
    const d = {};
    for (const t of topics) d[t.id] = (content[t.id] || []).join("\n\n");
    setDrafts(d);
  }, [content]);

  const save = async (topicId) => {
    const paragraphs = drafts[topicId].split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    // Un textarea vidé puis "Enregistrer" doit se comporter comme "revenir au
    // général" (c'est ce que dit le texte d'aide juste au-dessus) plutôt que
    // de créer une surcharge fantôme avec paragraphs=[] : sinon la tuile
    // s'affiche vide côté mobile au lieu de retomber sur le contenu général.
    if (paragraphs.length === 0) return clear(topicId);
    if (type === "mindset") await api.upsertMindsetIndiv(userId, topicId, paragraphs);
    else await api.upsertNutritionIndiv(userId, topicId, paragraphs);
    onChanged();
  };

  const clear = async (topicId) => {
    if (type === "mindset") await api.clearMindsetIndiv(userId, topicId);
    else await api.clearNutritionIndiv(userId, topicId);
    onChanged();
  };

  return (
    <Modal title={`Contenu individuel — ${type === "mindset" ? "Mindset" : "Nutrition"}`} onClose={onClose} width={520}>
      <div style={{ ...font.body, fontSize: 11.5, color: C.textMuted, marginBottom: 14 }}>
        Un paragraphe par ligne vide. Laisse vide pour utiliser le contenu général.
      </div>
      {topics.map((t) => (
        <div key={t.id} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <SectionLabel>{t.label}</SectionLabel>
            <button onClick={() => clear(t.id)} style={{ background: "transparent", border: "none", color: C.textMuted, cursor: "pointer", ...font.mono, fontSize: 10, textDecoration: "underline" }}>
              revenir au général
            </button>
          </div>
          <TextArea value={drafts[t.id]} onChange={(v) => setDrafts((d) => ({ ...d, [t.id]: v }))} rows={3} />
          <Button variant="surface" onClick={() => save(t.id)}>Enregistrer</Button>
        </div>
      ))}
    </Modal>
  );
}
