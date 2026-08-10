import { supabase } from "./supabaseClient";

/* =========================================================================
   Couche d'accès aux données — app web coach DEUZELL.
   Même projet Supabase que l'app mobile athlète. Les policies RLS
   (migration 003_coach_rls.sql) donnent au compte coach un accès complet
   à toutes les lignes "par athlète", en plus des tables propres au coach
   (coach_profile, offres, exercices, mindset/nutrition _content_default).
   ========================================================================= */

/* ---------- Authentification ---------- */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// Vérifie que l'utilisateur connecté a bien une ligne coach_profile (sinon,
// il ne doit pas accéder à l'app web même s'il a un compte Supabase valide —
// par ex. un compte client qui se serait trompé d'app).
export async function getCurrentCoach() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("coach_profile").select("*").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { userId: user.id, email: user.email, ...data };
}

/* ---------- Upload de fichier ---------- */
async function uploadFile(bucket, path, file) {
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

function formatMessageTime(isoString) {
  return new Date(isoString).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

// "3 sem. 5 j" depuis une date de début de programme.
export function formatDuree(startDate) {
  if (!startDate) return "—";
  const days = Math.max(0, Math.floor((Date.now() - new Date(startDate).getTime()) / 86400000));
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  if (weeks === 0) return `${rest} j`;
  return `${weeks} sem. ${rest} j`;
}

/* =========================================================================
   TABLEAU DE BORD — liste des clients
   ========================================================================= */
export async function fetchClients() {
  const [profilesRes, unreadRes] = await Promise.all([
    supabase.from("profiles").select("*, offres(nom, couleur)").order("created_at", { ascending: false }),
    supabase.from("messages").select("user_id").eq("from_role", "athlete").eq("read_by_coach", false),
  ]);
  if (profilesRes.error) throw profilesRes.error;
  if (unreadRes.error) throw unreadRes.error;

  const unreadCounts = {};
  for (const row of unreadRes.data) unreadCounts[row.user_id] = (unreadCounts[row.user_id] || 0) + 1;

  return profilesRes.data.map((p) => ({
    userId: p.user_id,
    prenom: p.prenom,
    nom: p.nom,
    email: p.email,
    offre: p.offres ? { nom: p.offres.nom, couleur: p.offres.couleur } : null,
    duree: formatDuree(p.programme_start_date),
    unread: unreadCounts[p.user_id] || 0,
    profilePhoto: p.profile_photo_url,
  }));
}

/* =========================================================================
   FICHE CLIENT
   ========================================================================= */
export async function fetchClientDetail(userId) {
  const [
    profileRes, planningRes, programmeRes, poidsRes, messagesRes,
    mindsetRes, nutritionRes, seancesRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*, offres(nom, couleur)").eq("user_id", userId).single(),
    supabase.from("planning").select("*").eq("user_id", userId).order("day_index"),
    supabase.from("programme_exercices").select("*, exercices(nom, video_url)").eq("user_id", userId).order("cat_id").order("position"),
    supabase.from("poids_history").select("*").eq("user_id", userId).order("entry_date"),
    supabase.from("messages").select("*").eq("user_id", userId).order("created_at"),
    supabase.from("mindset_content").select("*").eq("user_id", userId),
    supabase.from("nutrition_content").select("*").eq("user_id", userId),
    supabase.from("seance_validations").select("*").eq("user_id", userId).order("validated_at", { ascending: false }),
  ]);
  const errors = [profileRes, planningRes, programmeRes, poidsRes, messagesRes, mindsetRes, nutritionRes, seancesRes].map((r) => r.error).filter(Boolean);
  if (errors.length) throw errors[0];

  const programme = {};
  for (const row of programmeRes.data) {
    if (!programme[row.cat_id]) programme[row.cat_id] = [];
    programme[row.cat_id].push({
      id: row.id, position: row.position, nom: row.nom, series: row.series, reps: row.reps, repos: row.repos,
      exerciceId: row.exercice_id, videoUrl: row.video_url || row.exercices?.video_url || null,
    });
  }

  const poidsHistory = poidsRes.data.map((r) => ({
    date: r.entry_date, poids: r.poids, mg: r.masse_grasse, mm: r.masse_musculaire, gv: r.graisse_viscerale, eau: r.eau,
  }));

  const mindsetIndiv = {};
  for (const row of mindsetRes.data) mindsetIndiv[row.topic_id] = row.paragraphs;
  const nutritionIndiv = {};
  for (const row of nutritionRes.data) nutritionIndiv[row.topic_id] = row.paragraphs;

  return {
    profile: {
      userId,
      prenom: profileRes.data.prenom,
      nom: profileRes.data.nom,
      age: profileRes.data.age,
      email: profileRes.data.email,
      profilePhoto: profileRes.data.profile_photo_url,
      offreId: profileRes.data.offre_id,
      offre: profileRes.data.offres ? { nom: profileRes.data.offres.nom, couleur: profileRes.data.offres.couleur } : null,
      programmeStartDate: profileRes.data.programme_start_date,
      duree: formatDuree(profileRes.data.programme_start_date),
      poidsObjectif: profileRes.data.poids_objectif,
      poidsActuel: poidsHistory.length ? poidsHistory[poidsHistory.length - 1].poids : null,
      units: profileRes.data.units,
    },
    planning: planningRes.data.sort((a, b) => a.day_index - b.day_index)
      .map((r) => ({ id: r.id, dayIndex: r.day_index, catId: r.cat_id, status: r.status })),
    programme,
    poidsHistory,
    messages: messagesRes.data.map((r) => ({
      id: r.id, from: r.from_role, text: r.text, image: r.image_url, time: formatMessageTime(r.created_at), read: r.read_by_coach,
    })),
    mindsetIndiv,
    nutritionIndiv,
    photosSeances: seancesRes.data.map((r) => ({ id: r.id, url: r.photo_url, date: r.validated_at, dayIndex: r.day_index })),
  };
}

export async function updateProfileFields(userId, fields) {
  const { error } = await supabase.from("profiles").update(fields).eq("user_id", userId);
  if (error) throw error;
}

export async function uploadClientProfilePhoto(userId, file) {
  const path = `${userId}/avatar-${Date.now()}.jpg`;
  const url = await uploadFile("profile-photos", path, file);
  await updateProfileFields(userId, { profile_photo_url: url });
  return url;
}

export async function addPoidsEntry(userId, entry) {
  const { error } = await supabase.from("poids_history").insert({
    user_id: userId, poids: entry.poids, masse_grasse: entry.mg, masse_musculaire: entry.mm,
    graisse_viscerale: entry.gv, eau: entry.eau,
  });
  if (error) throw error;
}

/* ---------- Planning (grille L → D) ---------- */
// Recalcule les statuts de toute la semaine après une modification de catégories :
// le premier jour non "done" avec une catégorie devient "next", les suivants "locked",
// les jours "done" restent "done", les jours sans catégorie passent "repos".
export function recomputeWeekStatuses(planningRows) {
  let nextAssigned = false;
  return planningRows
    .slice()
    .sort((a, b) => a.dayIndex - b.dayIndex)
    .map((row) => {
      if (!row.catId) return { ...row, status: "repos" };
      if (row.status === "done") return row;
      if (!nextAssigned) { nextAssigned = true; return { ...row, status: "next" }; }
      return { ...row, status: "locked" };
    });
}

export async function savePlanningWeek(planningRows) {
  const recomputed = recomputeWeekStatuses(planningRows);
  await Promise.all(recomputed.map((row) =>
    supabase.from("planning").update({ cat_id: row.catId, status: row.status }).eq("id", row.id)
  ));
  return recomputed;
}

/* ---------- Programme (exercices par catégorie, pour un client) ---------- */
export async function addProgrammeExercice(userId, catId, { exerciceId, nom, series, reps, repos, position }) {
  const { data, error } = await supabase.from("programme_exercices").insert({
    user_id: userId, cat_id: catId, exercice_id: exerciceId || null,
    nom, series, reps, repos, position,
  }).select().single();
  if (error) throw error;
  return data;
}

export async function updateProgrammeExercice(id, fields) {
  const { error } = await supabase.from("programme_exercices").update(fields).eq("id", id);
  if (error) throw error;
}

export async function deleteProgrammeExercice(id) {
  const { error } = await supabase.from("programme_exercices").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- Réinitialiser fiche (planning + programme de la semaine) ---------- */
export async function resetFiche(userId, planningIds) {
  await Promise.all([
    supabase.from("programme_exercices").delete().eq("user_id", userId),
    ...planningIds.map((id) => supabase.from("planning").update({ cat_id: null, status: "repos" }).eq("id", id)),
    supabase.from("profiles").update({ programme_start_date: new Date().toISOString().slice(0, 10) }).eq("user_id", userId),
  ]);
}

/* ---------- Mindset / Nutrition — contenu individuel (surcharge par client) ---------- */
export async function upsertMindsetIndiv(userId, topicId, paragraphs) {
  const { error } = await supabase.from("mindset_content").upsert({ user_id: userId, topic_id: topicId, paragraphs }, { onConflict: "user_id,topic_id" });
  if (error) throw error;
}
export async function upsertNutritionIndiv(userId, topicId, paragraphs) {
  const { error } = await supabase.from("nutrition_content").upsert({ user_id: userId, topic_id: topicId, paragraphs }, { onConflict: "user_id,topic_id" });
  if (error) throw error;
}
// Supprime la surcharge individuelle : le client retombe sur le contenu général.
export async function clearMindsetIndiv(userId, topicId) {
  const { error } = await supabase.from("mindset_content").delete().eq("user_id", userId).eq("topic_id", topicId);
  if (error) throw error;
}
export async function clearNutritionIndiv(userId, topicId) {
  const { error } = await supabase.from("nutrition_content").delete().eq("user_id", userId).eq("topic_id", topicId);
  if (error) throw error;
}

/* ---------- Mindset / Nutrition — contenu général (défaut pour tous) ---------- */
export async function fetchMindsetDefault() {
  const { data, error } = await supabase.from("mindset_content_default").select("*");
  if (error) throw error;
  const out = {}; for (const row of data) out[row.topic_id] = row.paragraphs; return out;
}
export async function fetchNutritionDefault() {
  const { data, error } = await supabase.from("nutrition_content_default").select("*");
  if (error) throw error;
  const out = {}; for (const row of data) out[row.topic_id] = row.paragraphs; return out;
}
export async function upsertMindsetDefault(topicId, paragraphs) {
  const { error } = await supabase.from("mindset_content_default").upsert({ topic_id: topicId, paragraphs });
  if (error) throw error;
}
export async function upsertNutritionDefault(topicId, paragraphs) {
  const { error } = await supabase.from("nutrition_content_default").upsert({ topic_id: topicId, paragraphs });
  if (error) throw error;
}

/* =========================================================================
   MESSAGERIE
   ========================================================================= */
export async function sendCoachMessage(userId, text) {
  const { data, error } = await supabase.from("messages").insert({ user_id: userId, from_role: "coach", text }).select().single();
  if (error) throw error;
  return data;
}

export async function sendCoachImageMessage(userId, file) {
  const path = `${userId}/${Date.now()}.jpg`;
  const imageUrl = await uploadFile("chat-photos", path, file);
  const { data, error } = await supabase.from("messages").insert({ user_id: userId, from_role: "coach", image_url: imageUrl }).select().single();
  if (error) throw error;
  return data;
}

export async function markMessagesRead(userId) {
  const { error } = await supabase.from("messages").update({ read_by_coach: true }).eq("user_id", userId).eq("from_role", "athlete").eq("read_by_coach", false);
  if (error) throw error;
}

/* =========================================================================
   BIBLIOTHÈQUE D'EXERCICES (globale)
   ========================================================================= */
export async function fetchExercices() {
  const { data, error } = await supabase.from("exercices").select("*").order("nom");
  if (error) throw error;
  return data;
}

export async function createExercice({ nom, catId, description, videoFile }) {
  let videoUrl = null;
  if (videoFile) videoUrl = await uploadFile("exercise-videos", `${Date.now()}-${videoFile.name}`, videoFile);
  const { data, error } = await supabase.from("exercices").insert({ nom, cat_id: catId || null, description, video_url: videoUrl }).select().single();
  if (error) throw error;
  return data;
}

export async function updateExercice(id, fields, videoFile) {
  const patch = { ...fields };
  if (videoFile) patch.video_url = await uploadFile("exercise-videos", `${Date.now()}-${videoFile.name}`, videoFile);
  const { error } = await supabase.from("exercices").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteExercice(id) {
  const { error } = await supabase.from("exercices").delete().eq("id", id);
  if (error) throw error;
}

/* =========================================================================
   OFFRES
   ========================================================================= */
export async function fetchOffres() {
  const { data, error } = await supabase.from("offres").select("*").order("position");
  if (error) throw error;
  return data;
}
export async function createOffre({ nom, couleur, position }) {
  const { data, error } = await supabase.from("offres").insert({ nom, couleur, position }).select().single();
  if (error) throw error;
  return data;
}
export async function updateOffre(id, fields) {
  const { error } = await supabase.from("offres").update(fields).eq("id", id);
  if (error) throw error;
}
export async function deleteOffre(id) {
  const { error } = await supabase.from("offres").delete().eq("id", id);
  if (error) throw error;
}

/* =========================================================================
   PARAMÈTRES COACH
   ========================================================================= */
export async function upsertCoachProfile(userId, fields) {
  const { error } = await supabase.from("coach_profile").upsert({ user_id: userId, ...fields });
  if (error) throw error;
}

export async function uploadCoachPhoto(userId, file) {
  const path = `${userId}/coach-${Date.now()}.jpg`;
  const url = await uploadFile("profile-photos", path, file);
  await upsertCoachProfile(userId, { photo_url: url });
  return url;
}

/* =========================================================================
   CRÉATION D'UN COMPTE CLIENT (Edge Function — seul endroit qui touche
   auth.admin.createUser, via la service role key côté serveur)
   ========================================================================= */
export async function createClientAccount({ email, prenom, nom }) {
  const { data, error } = await supabase.functions.invoke("create-client", { body: { email, prenom, nom } });
  if (error) {
    // supabase-js n'expose pas toujours le message JSON renvoyé par la fonction sur les erreurs HTTP.
    const msg = data?.error || error.message || "Échec de la création du compte.";
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  return data; // { userId, email, tempPassword }
}
