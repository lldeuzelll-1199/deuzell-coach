import {
  Flame, Zap, HeartPulse, Wind, PersonStanding, Footprints, Target,
} from "lucide-react";

/* ---------- Design tokens — mêmes valeurs que l'app mobile (DeuzellApp.jsx) ---------- */
export const C = {
  ink: "#14181C",
  surface: "#1B2128",
  surface2: "#242C34",
  border: "#333C45",
  brass: "#C9A44C",
  brassLight: "#E3C57C",
  ember: "#E2603E",
  sage: "#7FA88F",
  ice: "#6E9FC1",
  text: "#F3EFE6",
  textMuted: "#8E98A1",
  locked: "#4B535B",
};

export const font = {
  display: { fontFamily: "'Archivo', sans-serif" },
  body: { fontFamily: "'Inter', sans-serif" },
  mono: { fontFamily: "'JetBrains Mono', monospace" },
};

// Identique à CATS dans deuzell-app/src/DeuzellApp.jsx — garder synchronisé :
// les deux apps doivent proposer exactement les mêmes 8 catégories.
export const CATS = [
  { id: "METAB", label: "Métab", icon: Flame, accent: C.ember, desc: "Circuits courts, intensité haute" },
  { id: "CIRCUIT", label: "Circuit Training", icon: Zap, accent: C.ember, desc: "Ateliers enchaînés sans temps mort" },
  { id: "CARDIO", label: "Cardio", icon: HeartPulse, accent: C.ice, desc: "Endurance et capacité respiratoire" },
  { id: "MOBILITE", label: "Mobilité", icon: Wind, accent: C.sage, desc: "Amplitude, souplesse, récupération" },
  { id: "RENFO_FULL", label: "Renfo Full Body", icon: PersonStanding, accent: C.brass, desc: "Corps entier, charges modérées" },
  { id: "RENFO_LOWER", label: "Renfo Lower", icon: Footprints, accent: C.brass, desc: "Bas du corps, force et volume" },
  { id: "RENFO_UPPER", label: "Renfo Upper", icon: PersonStanding, accent: C.brass, desc: "Haut du corps, force et volume" },
  { id: "RENFO_CORE", label: "Renfo Core", icon: Target, accent: C.brass, desc: "Gainage et stabilité du tronc" },
];
export const catById = (id) => CATS.find((c) => c.id === id);

export const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
export const DAY_SHORT = ["L", "M", "M", "J", "V", "S", "D"];

export const MINDSET_TOPICS = [
  { id: "MEDITATION", label: "Méditation" },
  { id: "ACTIVITE_QUOTIDIENNE", label: "Activité physique" },
  { id: "ORGANISATION", label: "Organisation" },
];

export const NUTRITION_TOPICS = [
  { id: "TIMING", label: "Nutri timing" },
  { id: "NUTRIMENTS", label: "Nutriments" },
  { id: "HORMONES", label: "Hormones" },
];
