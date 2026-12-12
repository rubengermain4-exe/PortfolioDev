// Personnalisez ici les informations du portfolio (textes, technologies et projets).
// Laissez une valeur vide pour masquer une coordonnée ou un lien social.
// ID numérique de votre compte Discord (Paramètres > Avancés > Mode développeur,
// puis clic droit sur votre profil > "Copier l'identifiant").
// Vous devez aussi être membre du serveur https://discord.gg/lanyard pour que la synchro fonctionne.
export const discordUserId = "1485258475700228108";

export const profile = {
  name: "Ruben Germain",
  role: "Développeur · Créateur · Passionné",
  location: "Gabon",
  email: "Rubengermain4@gmail.com",
  bio: "Je développe des sites web, des bots Discord, des logiciels et des mods de jeux. J’aime transformer une idée en une expérience numérique claire, utile et mémorable.",
};

export const socialLinks = [
  { label: "Discord", handle: "PrinceRuben404", href: "https://discord.com/users/1485258475700228108", short: "DC" },
  { label: "WhatsApp", handle: "+241 074176583", href: "https://wa.me/241074176583", short: "WA" },
  { label: "GitHub", handle: "Votre compte GitHub", href: "", short: "GH" },
  { label: "YouTube", handle: "Votre chaîne YouTube", href: "", short: "YT" },
  { label: "TikTok", handle: "Votre compte TikTok", href: "", short: "TT" },
];

export const skills = [
  {
    number: "01",
    name: "Développement web",
    description: "Des interfaces rapides, accessibles et adaptées à chaque écran.",
    tools: ["HTML", "CSS", "JavaScript", "React"],
    icon: "web",
  },
  {
    number: "02",
    name: "Bots Discord",
    description: "Des outils utiles pour animer et organiser une communauté.",
    tools: ["Node.js", "Python", "Automatisation"],
    icon: "bot",
  },
  {
    number: "03",
    name: "Logiciels",
    description: "Des applications pensées autour d’un besoin concret.",
    tools: ["Rust", "Tauri", "C++"],
    icon: "code",
  },
  {
    number: "04",
    name: "Montage vidéo",
    description: "Du rythme, une narration claire et des formats adaptés.",
    tools: ["After Effects", "Premiere Pro"],
    icon: "video",
  },
  {
    number: "05",
    name: "Mods & jeux",
    description: "Des univers, fonctionnalités et expériences de jeu sur mesure.",
    tools: ["Minecraft", "Hytale"],
    icon: "game",
  },
];

export const projects = [
  {
    title: "ESJEC",
    category: "Web",
    type: "Plateforme éducative",
    description: "Un espace numérique pour faciliter l’accès aux ressources et accompagner les étudiants.",
    tags: ["Éducation", "Interface web"],
    status: "Projet à personnaliser",
    url: "", // adresse du site ESJEC : toute la carte devient cliquable
    image: "", // optionnel : capture d'écran du site (ex. "/esjec.png" dans le dossier public)
  },
  {
    title: "NovaChat",
    category: "Bot Discord",
    type: "Expérience communautaire",
    description: "Une expérience de discussion alternative, pensée pour rapprocher les communautés.",
    tags: ["Communauté", "Chat"],
    status: "Projet à personnaliser",
  },
  {
    title: "MythicWorld",
    category: "Jeu",
    type: "Serveur Minecraft",
    description: "Un univers de jeu et une expérience communautaire autour de Minecraft.",
    tags: ["Minecraft", "Jeu"],
    status: "Projet à personnaliser",
  },
  {
    title: "Nexora Galerie",
    category: "Logiciel",
    type: "Visionneuse d’images",
    description: "Une galerie desktop pour parcourir et apprécier ses images en toute simplicité.",
    tags: ["Desktop", "Galerie"],
    status: "Projet à personnaliser",
  },
  {
    title: "Chaîne TikTok",
    category: "Vidéo",
    type: "Contenus tech & gaming",
    description: "Des formats courts qui partagent découvertes, astuces et moments de jeu.",
    tags: ["Vidéo", "Gaming"],
    status: "Projet à personnaliser",
  },
];

export const services = [
  {
    number: "01",
    title: "Développement web",
    description: "Sites modernes, rapides et adaptés à vos besoins.",
    icon: "web",
  },
  {
    number: "02",
    title: "Bots Discord",
    description: "Bots et fonctionnalités personnalisées pour votre serveur.",
    icon: "bot",
  },
  {
    number: "03",
    title: "Logiciels desktop",
    description: "Applications pratiques, soignées et simples à utiliser.",
    icon: "code",
  },
  {
    number: "04",
    title: "Mods & jeux",
    description: "Modifications, mécaniques et ressources pour vos univers de jeu.",
    icon: "game",
  },
  {
    number: "05",
    title: "Montage vidéo",
    description: "Montage pour YouTube, TikTok et autres formats numériques.",
    icon: "video",
  },
  {
    number: "06",
    title: "Conseil & assistance",
    description: "Un coup de main pour cadrer, améliorer ou débloquer votre projet.",
    icon: "support",
  },
];
