import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import * as api from "./lib/api";
import { C, font } from "./theme";
import { I18nProvider } from "./i18n";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ClientDetail from "./pages/ClientDetail";
import Bibliotheque from "./pages/Bibliotheque";
import Parametres from "./pages/Parametres";
import ContenuGeneral from "./pages/ContenuGeneral";

export default function CoachApp() {
  const [status, setStatus] = useState("loading"); // loading | anon | not-coach | ready
  const [coach, setCoach] = useState(null);

  const refreshCoach = async () => {
    try {
      const c = await api.getCurrentCoach();
      if (!c) {
        const session = await api.getSession();
        setStatus(session ? "not-coach" : "anon");
        setCoach(null);
        return;
      }
      setCoach(c);
      setStatus("ready");
    } catch (err) {
      console.error(err);
      setStatus("anon");
    }
  };

  useEffect(() => { refreshCoach(); }, []);

  if (status === "loading") {
    return <CenteredMessage>Chargement…</CenteredMessage>;
  }

  if (status === "anon") {
    return <Login onLoggedIn={refreshCoach} />;
  }

  if (status === "not-coach") {
    return (
      <CenteredMessage>
        Ce compte n'est pas configuré comme compte coach.
        <div style={{ marginTop: 14 }}>
          <button onClick={async () => { await api.signOut(); refreshCoach(); }} style={logoutBtnStyle}>
            Se déconnecter
          </button>
        </div>
      </CenteredMessage>
    );
  }

  return (
    <I18nProvider coach={coach}>
      <Routes>
        <Route path="/" element={<Dashboard coach={coach} onLogout={async () => { await api.signOut(); refreshCoach(); }} />} />
        <Route path="/clients/:userId" element={<ClientDetail coach={coach} />} />
        <Route path="/bibliotheque" element={<Bibliotheque />} />
        <Route path="/parametres" element={<Parametres coach={coach} onCoachUpdated={refreshCoach} />} />
        <Route path="/contenu-general/:type" element={<ContenuGeneral />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </I18nProvider>
  );
}

function CenteredMessage({ children }) {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, textAlign: "center", ...font.body, color: C.textMuted, fontSize: 14,
    }}>
      <div>{children}</div>
    </div>
  );
}

const logoutBtnStyle = {
  background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "9px 16px",
  color: C.text, cursor: "pointer", ...font.body, fontSize: 13,
};
