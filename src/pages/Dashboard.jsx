import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Plus, Sparkles, Salad, Dumbbell, Settings, LogOut, ChevronRight, Copy, Check } from "lucide-react";
import * as api from "../lib/api";
import { C, font } from "../theme";
import { useI18n } from "../i18n";
import { Logo, Button, Card, Modal, TextInput, Toast, iconBtnStyle } from "../components/ui";

export default function Dashboard({ coach, onLogout }) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [clients, setClients] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState(null);

  const load = () => api.fetchClients().then(setClients).catch((err) => setToast(err.message));
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 28px", borderBottom: `1px solid ${C.border}`,
      }}>
        <div>
          <Logo />
          <div style={{ ...font.display, fontSize: 24, fontWeight: 800, color: C.text, marginTop: 14 }}>
            {t("welcome")} {coach.prenom}
          </div>
        </div>
        <button onClick={onLogout} style={iconBtnStyle} title={t("logout")}>
          <LogOut size={16} />
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", gap: 20, padding: 24, minHeight: 0 }}>
        {/* Liste des clients */}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ ...font.mono, fontSize: 11, letterSpacing: 1.3, color: C.textMuted, textTransform: "uppercase" }}>
              {t("clients")} ({clients?.length ?? "…"})
            </div>
            <Button icon={Plus} onClick={() => setShowAdd(true)}>{t("newClient")}</Button>
          </div>

          <div className="cad-scroll" style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
            {clients === null && <div style={{ ...font.body, color: C.textMuted, fontSize: 13 }}>…</div>}
            {clients?.length === 0 && (
              <div style={{ ...font.body, color: C.textMuted, fontSize: 13 }}>{t("noClients")}</div>
            )}
            {clients?.map((c) => (
              <Card key={c.userId} onClick={() => navigate(`/clients/${c.userId}`)} style={{
                display: "flex", alignItems: "center", gap: 14, padding: 14,
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 999, background: `${C.brass}22`, border: `1px solid ${C.brass}`,
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  ...font.display, fontWeight: 800, color: C.brassLight, fontSize: 15, overflow: "hidden",
                }}>
                  {c.profilePhoto ? <img src={c.profilePhoto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (c.prenom?.[0] || "?")}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...font.display, fontSize: 14, fontWeight: 700, color: C.text }}>
                    {c.prenom} {c.nom}
                  </div>
                  <div style={{ ...font.mono, fontSize: 11, color: C.textMuted, marginTop: 2 }}>
                    {c.duree}{c.offre ? ` · ${c.offre.nom}` : ""}
                  </div>
                </div>
                {c.offre && (
                  <div style={{ width: 10, height: 10, borderRadius: 999, background: c.offre.couleur, flexShrink: 0 }} title={c.offre.nom} />
                )}
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <Mail size={16} color={c.unread ? C.ember : C.textMuted} />
                  {c.unread > 0 && (
                    <div style={{
                      position: "absolute", top: -6, right: -8, background: C.ember, color: "#14181C",
                      borderRadius: 999, minWidth: 15, height: 15, fontSize: 9, fontWeight: 800,
                      display: "flex", alignItems: "center", justifyContent: "center", ...font.mono,
                    }}>
                      {c.unread}
                    </div>
                  )}
                </div>
                <ChevronRight size={16} color={C.textMuted} />
              </Card>
            ))}
          </div>
        </div>

        {/* Navigation coach */}
        <div style={{ width: 220, display: "flex", flexDirection: "column", gap: 12, flexShrink: 0 }}>
          <NavTile icon={Sparkles} label={t("mindsetGeneral")} sub={t("general")} accent={C.sage} onClick={() => navigate("/contenu-general/mindset")} />
          <NavTile icon={Salad} label={t("nutritionGeneral")} sub={t("general")} accent={C.ice} onClick={() => navigate("/contenu-general/nutrition")} />
          <NavTile icon={Dumbbell} label={t("library")} sub={t("exercises")} accent={C.brass} onClick={() => navigate("/bibliotheque")} />
          <NavTile icon={Settings} label={t("settings")} sub={t("coach")} accent={C.textMuted} onClick={() => navigate("/parametres")} />
        </div>
      </div>

      {showAdd && <AddClientModal onClose={() => setShowAdd(false)} onCreated={() => { setShowAdd(false); load(); }} />}
      <Toast message={toast} />
    </div>
  );
}

function NavTile({ icon: Icon, label, sub, accent, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8,
      padding: "22px 14px", borderRadius: 18, background: C.surface, border: `1px solid ${C.border}`,
      cursor: "pointer", textAlign: "center",
    }}>
      <div style={{
        width: 38, height: 38, borderRadius: 12, background: `${accent}22`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={18} color={accent} />
      </div>
      <div>
        <div style={{ ...font.display, fontSize: 12.5, fontWeight: 800, color: C.text }}>{label}</div>
        <div style={{ ...font.mono, fontSize: 9.5, letterSpacing: 1, color: C.textMuted, textTransform: "uppercase" }}>{sub}</div>
      </div>
    </button>
  );
}

function AddClientModal({ onClose, onCreated }) {
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.createClientAccount({ email, prenom, nom });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(`Email : ${result.email}\nMot de passe temporaire : ${result.tempPassword}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal title="Nouveau client" onClose={result ? onCreated : onClose}>
      {!result ? (
        <form onSubmit={submit}>
          <TextInput label="Prénom" value={prenom} onChange={setPrenom} placeholder="Faustine" />
          <TextInput label="Nom" value={nom} onChange={setNom} placeholder="Robert" />
          <TextInput label="Email" type="email" value={email} onChange={setEmail} placeholder="client@exemple.com" />
          {error && <div style={{ ...font.body, fontSize: 12, color: C.ember, marginBottom: 10 }}>{error}</div>}
          <Button type="submit" disabled={loading || !email || !prenom} style={{ width: "100%", marginTop: 6 }}>
            {loading ? "Création…" : "Créer le compte"}
          </Button>
        </form>
      ) : (
        <div>
          <div style={{ ...font.body, fontSize: 13, color: C.text, marginBottom: 14, lineHeight: 1.5 }}>
            Compte créé pour <strong>{prenom}</strong>. Communique-lui ces identifiants pour sa première connexion sur l'app mobile :
          </div>
          <div style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, marginBottom: 14 }}>
            <div style={{ ...font.mono, fontSize: 12, color: C.text, marginBottom: 6 }}>Email : {result.email}</div>
            <div style={{ ...font.mono, fontSize: 12, color: C.text }}>Mot de passe : {result.tempPassword}</div>
          </div>
          <Button icon={copied ? Check : Copy} variant="surface" onClick={copy} style={{ width: "100%", marginBottom: 10 }}>
            {copied ? "Copié" : "Copier"}
          </Button>
          <Button onClick={onCreated} style={{ width: "100%" }}>Terminer</Button>
        </div>
      )}
    </Modal>
  );
}
