import { useState } from "react";
import * as api from "../lib/api";
import { C, font } from "../theme";
import { Logo, Button, TextInput } from "../components/ui";

export default function Login({ onLoggedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.signIn(email, password);
      onLoggedIn();
    } catch (err) {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <form onSubmit={handleSubmit} style={{
        width: "100%", maxWidth: 360, background: C.surface, border: `1px solid ${C.border}`,
        borderRadius: 22, padding: 28,
      }}>
        <div style={{ marginBottom: 24 }}><Logo size={26} /></div>
        <div style={{ ...font.display, fontSize: 18, fontWeight: 800, color: C.text, marginBottom: 4 }}>
          Espace coach
        </div>
        <div style={{ ...font.body, fontSize: 12.5, color: C.textMuted, marginBottom: 22 }}>
          Connecte-toi pour gérer tes clients.
        </div>

        <TextInput label="Email" type="email" value={email} onChange={setEmail} placeholder="coach@exemple.com" />
        <TextInput label="Mot de passe" type="password" value={password} onChange={setPassword} placeholder="••••••••" />

        {error && <div style={{ ...font.body, fontSize: 12, color: C.ember, marginTop: 4, marginBottom: 10 }}>{error}</div>}

        <div style={{ marginTop: 16 }}>
          <Button type="submit" disabled={loading || !email || !password} style={{ width: "100%" }}>
            {loading ? "Connexion…" : "Se connecter"}
          </Button>
        </div>
      </form>
    </div>
  );
}
