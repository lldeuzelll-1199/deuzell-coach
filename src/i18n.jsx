import { createContext, useContext, useEffect, useState } from "react";

// Petit dictionnaire i18n maison pour l'interface de l'app web coach (portée V1 :
// uniquement le "chrome" de l'app — nav, en-têtes, boutons principaux — pas le
// contenu que voient les clients, qui reste en français). Voir Paramètres Coach.
const DICT = {
  fr: {
    welcome: "Bienvenue",
    clients: "Clients",
    newClient: "Nouveau client",
    noClients: "Aucun client pour l'instant. Ajoute ton premier client.",
    mindsetGeneral: "Tuiles Mindset",
    nutritionGeneral: "Tuiles Nutrition",
    library: "Bibliothèque",
    exercises: "Exercices",
    settings: "Paramètres",
    coach: "Coach",
    general: "Général",
    logout: "Se déconnecter",
    clientSheet: "Fiche client",
    weekPlanning: "Planning de la semaine",
    programByCategory: "Programme par catégorie",
    messages: "Messages",
    sessionPhotos: "Photos séances",
    resetSheet: "Réinitialiser fiche",
    save: "Enregistrer",
    cancel: "Annuler",
    add: "Ajouter",
  },
  en: {
    welcome: "Welcome",
    clients: "Clients",
    newClient: "New client",
    noClients: "No clients yet. Add your first client.",
    mindsetGeneral: "Mindset tiles",
    nutritionGeneral: "Nutrition tiles",
    library: "Library",
    exercises: "Exercises",
    settings: "Settings",
    coach: "Coach",
    general: "General",
    logout: "Log out",
    clientSheet: "Client sheet",
    weekPlanning: "Week planning",
    programByCategory: "Program by category",
    messages: "Messages",
    sessionPhotos: "Session photos",
    resetSheet: "Reset sheet",
    save: "Save",
    cancel: "Cancel",
    add: "Add",
  },
};

const I18nContext = createContext({ lang: "fr", t: (key) => DICT.fr[key] || key });

export function I18nProvider({ coach, children }) {
  const [lang, setLang] = useState(coach?.langue_interface || "fr");
  useEffect(() => { if (coach?.langue_interface) setLang(coach.langue_interface); }, [coach?.langue_interface]);

  const t = (key) => DICT[lang]?.[key] || DICT.fr[key] || key;
  return <I18nContext.Provider value={{ lang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
