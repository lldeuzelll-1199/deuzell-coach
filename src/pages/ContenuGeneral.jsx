import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as api from "../lib/api";
import { C, font, MINDSET_TOPICS, NUTRITION_TOPICS } from "../theme";
import { PageHeader, Button, Card, TextArea, Toast } from "../components/ui";

export default function ContenuGeneral() {
  const { type } = useParams(); // "mindset" | "nutrition"
  const navigate = useNavigate();
  const isMindset = type === "mindset";
  const topics = isMindset ? MINDSET_TOPICS : NUTRITION_TOPICS;

  const [drafts, setDrafts] = useState(null);
  const [toast, setToast] = useState(null);

  const load = async () => {
    const content = isMindset ? await api.fetchMindsetDefault() : await api.fetchNutritionDefault();
    const d = {};
    for (const t of topics) d[t.id] = (content[t.id] || []).join("\n\n");
    setDrafts(d);
  };
  useEffect(() => { load(); }, [type]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  if (!drafts) return <PageHeader title="Chargement…" onBack={() => navigate("/")} />;

  const save = async (topicId) => {
    const paragraphs = drafts[topicId].split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    try {
      if (isMindset) await api.upsertMindsetDefault(topicId, paragraphs);
      else await api.upsertNutritionDefault(topicId, paragraphs);
      setToast("Enregistré — visible par tous les clients sans surcharge individuelle.");
    } catch (err) {
      setToast(err.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <PageHeader
        title={isMindset ? "Tuiles Mindset — Général" : "Tuiles Nutrition — Général"}
        subtitle="Contenu par défaut, pour tous les clients"
        onBack={() => navigate("/")}
      />
      <div style={{ flex: 1, padding: 24, maxWidth: 640, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ ...font.body, fontSize: 12, color: C.textMuted }}>
          Ce contenu s'affiche pour tout client qui n'a pas de surcharge individuelle (réglable depuis sa fiche).
          Un paragraphe par ligne vide.
        </div>
        {topics.map((t) => (
          <Card key={t.id}>
            <div style={{ ...font.mono, fontSize: 10.5, letterSpacing: 1.3, color: C.textMuted, textTransform: "uppercase", marginBottom: 8 }}>
              {t.label}
            </div>
            <TextArea value={drafts[t.id]} onChange={(v) => setDrafts((d) => ({ ...d, [t.id]: v }))} rows={4} />
            <Button variant="surface" onClick={() => save(t.id)}>Enregistrer</Button>
          </Card>
        ))}
      </div>
      <Toast message={toast} />
    </div>
  );
}
