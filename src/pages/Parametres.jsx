import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Camera, ArrowUp, ArrowDown } from "lucide-react";
import * as api from "../lib/api";
import { C, font } from "../theme";
import { PageHeader, Button, Card, TextInput, Select, Toast } from "../components/ui";

export default function Parametres({ coach, onCoachUpdated }) {
  const navigate = useNavigate();
  const [prenom, setPrenom] = useState(coach.prenom || "");
  const [sexe, setSexe] = useState(coach.sexe || "");
  const [unitesDefaut, setUnitesDefaut] = useState(coach.unites_defaut || "metric");
  const [langue, setLangue] = useState(coach.langue_interface || "fr");
  const [offres, setOffres] = useState(null);
  const [toast, setToast] = useState(null);

  const loadOffres = () => api.fetchOffres().then(setOffres).catch((err) => setToast(err.message));
  useEffect(() => { loadOffres(); }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const saveCoach = async (fields) => {
    try {
      await api.upsertCoachProfile(coach.userId, fields);
      onCoachUpdated();
      setToast("Enregistré.");
    } catch (err) {
      setToast(err.message);
    }
  };

  const addOffre = async () => {
    await api.createOffre({ nom: "Nouvelle offre", couleur: "#C9A44C", position: offres?.length || 0 });
    loadOffres();
  };
  const patchOffre = async (id, fields) => { await api.updateOffre(id, fields); loadOffres(); };
  const removeOffre = async (id) => {
    if (!confirm("Supprimer cette offre ? Les clients qui l'utilisent n'auront plus d'offre associée.")) return;
    await api.deleteOffre(id); loadOffres();
  };
  const moveOffre = async (idx, dir) => {
    const target = offres[idx + dir];
    if (!target) return;
    await Promise.all([
      api.updateOffre(offres[idx].id, { position: target.position }),
      api.updateOffre(target.id, { position: offres[idx].position }),
    ]);
    loadOffres();
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <PageHeader title="Paramètres coach" onBack={() => navigate("/")} />

      <div style={{ flex: 1, padding: 24, display: "flex", flexDirection: "column", gap: 18, maxWidth: 560 }}>
        <Card>
          <SectionLabel>Identité</SectionLabel>
          <div style={{ display: "flex", gap: 16, marginTop: 12, alignItems: "flex-start" }}>
            <div style={{
              width: 64, height: 64, borderRadius: 999, background: C.surface2, border: `1px solid ${C.border}`,
              overflow: "hidden", flexShrink: 0, position: "relative",
            }}>
              {coach.photo_url && <img src={coach.photo_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
              <label style={{ position: "absolute", bottom: 2, right: 2, background: C.ink, borderRadius: 999, padding: 4, cursor: "pointer", border: `1px solid ${C.border}` }}>
                <Camera size={10} color={C.text} />
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={async (e) => {
                  const file = e.target.files?.[0]; if (!file) return;
                  await api.uploadCoachPhoto(coach.userId, file); onCoachUpdated();
                }} />
              </label>
            </div>
            <div style={{ flex: 1 }}>
              <TextInput label="Prénom" value={prenom} onChange={setPrenom} onBlur={() => saveCoach({ prenom })} />
              <div style={{ ...font.mono, fontSize: 10, letterSpacing: 1.2, color: C.textMuted, textTransform: "uppercase", marginBottom: 6 }}>
                Accord grammatical (ta/ton coach)
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {[{ v: "F", label: "Ta coach" }, { v: "H", label: "Ton coach" }].map((o) => (
                  <button key={o.v} onClick={() => { setSexe(o.v); saveCoach({ sexe: o.v }); }} style={{
                    flex: 1, padding: "9px 10px", borderRadius: 10, cursor: "pointer",
                    background: sexe === o.v ? `${C.brass}22` : C.surface2,
                    border: `1px solid ${sexe === o.v ? C.brass : C.border}`,
                    color: sexe === o.v ? C.brassLight : C.textMuted, ...font.body, fontSize: 12.5,
                  }}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <SectionLabel>Général</SectionLabel>
          <div style={{ marginTop: 12 }}>
            <Select
              label="Unité par défaut pour les nouveaux clients" value={unitesDefaut}
              onChange={(v) => { setUnitesDefaut(v); saveCoach({ unites_defaut: v }); }}
              options={[{ value: "metric", label: "Métrique · kg / cm" }, { value: "imperial", label: "Impérial · lb / in" }]}
            />
            <Select
              label="Langue de l'interface coach" value={langue}
              onChange={(v) => { setLangue(v); saveCoach({ langue_interface: v }); }}
              options={[{ value: "fr", label: "Français" }, { value: "en", label: "English" }]}
            />
            <div style={{ ...font.body, fontSize: 11, color: C.textMuted, marginTop: -4 }}>
              Ne change que l'interface de cette app (menus, en-têtes) — le contenu vu par tes clients reste en français.
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <SectionLabel>Offres</SectionLabel>
            <Button icon={Plus} variant="surface" onClick={addOffre}>Nouvelle offre</Button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
            {offres?.length === 0 && <div style={{ ...font.body, fontSize: 12, color: C.textMuted }}>Aucune offre.</div>}
            {offres?.map((o, idx) => (
              <div key={o.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="color" value={o.couleur} onChange={(e) => patchOffre(o.id, { couleur: e.target.value })}
                  style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${C.border}`, background: "none", cursor: "pointer", padding: 0 }} />
                <input
                  defaultValue={o.nom} onBlur={(e) => patchOffre(o.id, { nom: e.target.value })}
                  style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: C.surface2, border: `1px solid ${C.border}`, color: C.text, ...font.body, fontSize: 13, outline: "none" }}
                />
                <button onClick={() => moveOffre(idx, -1)} disabled={idx === 0} style={{ background: "transparent", border: "none", cursor: idx === 0 ? "default" : "pointer", opacity: idx === 0 ? 0.3 : 1 }}><ArrowUp size={14} color={C.textMuted} /></button>
                <button onClick={() => moveOffre(idx, 1)} disabled={idx === offres.length - 1} style={{ background: "transparent", border: "none", cursor: idx === offres.length - 1 ? "default" : "pointer", opacity: idx === offres.length - 1 ? 0.3 : 1 }}><ArrowDown size={14} color={C.textMuted} /></button>
                <button onClick={() => removeOffre(o.id)} style={{ background: "transparent", border: "none", cursor: "pointer" }}><Trash2 size={14} color={C.ember} /></button>
              </div>
            ))}
          </div>
        </Card>
      </div>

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
