// 5 catégories prédéfinies : chacune applique sa couleur de dégradé aux cartes.
export const CATEGORIES = [
  { key: "jeu",      label: "Jeu",      c1: "#ff9a3c", c2: "#e8590c" }, // orange
  { key: "web",      label: "Web",      c1: "#3ddc97", c2: "#12a36b" }, // vert
  { key: "bot",      label: "Bot Discord", c1: "#a66bff", c2: "#6d3fd9" }, // violet
  { key: "logiciel", label: "Logiciel", c1: "#4da3ff", c2: "#1f6fe0" }, // bleu
  { key: "video",    label: "Vidéo",    c1: "#ff5a6a", c2: "#d6213a" }, // rouge
];

const strip = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Retrouve la catégorie officielle, même à partir d'anciennes valeurs (« Jeux », « Discord », « Jeu vidéo »…). */
export function getCategory(value) {
  const v = strip(value);
  if (v.includes("discord") || v.includes("bot")) return CATEGORIES[2];
  if (v.includes("jeu") || v.includes("game")) return CATEGORIES[0];
  if (v.includes("logiciel") || v.includes("soft") || v.includes("app")) return CATEGORIES[3];
  if (v.includes("vid")) return CATEGORIES[4];
  return CATEGORIES[1]; // Web par défaut
}
