import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Braces,
  Check,
  Clapperboard,
  Code2,
  Compass,
  ExternalLink,
  Gamepad2,
  Globe2,
  Layers3,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Monitor,
  Send,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { discordUserId, profile, services, skills, socialLinks } from "./content.js";
import { CATEGORIES, getCategory, normalizeTags } from "./categories.js";
import { useDiscordProfile } from "./useDiscordProfile.js";
import { AdminLogin, AdminPanel } from "./admin/AdminPanel.jsx";
import { clearAdminSession, usePortfolioProjects } from "./admin/projectsStore.js";

function BrandMark({ discord }) {
  return (
    <span className={`brand-mark ${discord?.avatarUrl ? "has-avatar" : ""}`}>
      {discord?.avatarUrl ? <img src={discord.avatarUrl} alt="" /> : <>RG<span>.</span></>}
    </span>
  );
}

const navItems = [
  { id: "accueil", label: "Accueil" },
  { id: "apropos", label: "À propos" },
  { id: "competences", label: "Compétences" },
  { id: "projets", label: "Projets" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];

const icons = {
  web: Globe2,
  bot: Bot,
  code: Code2,
  video: Clapperboard,
  game: Gamepad2,
  support: Compass,
};

function SectionHeading({ eyebrow, title, description, index }) {
  return (
    <div className="section-heading">
      <div className="section-heading__copy">
        <span className="eyebrow"><span className="eyebrow__line" />{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <span className="section-index">{index}<span> / 06</span></span>
    </div>
  );
}

function IconBadge({ name, className = "" }) {
  const Icon = icons[name] || Sparkles;
  return <span className={`icon-badge ${className}`}><Icon size={20} strokeWidth={1.7} /></span>;
}

function App() {
  const [activeFilter, setActiveFilter] = useState("Tous");
  const [activeSection, setActiveSection] = useState("accueil");
  const [menuOpen, setMenuOpen] = useState(false);
  const [formState, setFormState] = useState("idle");
  const [copied, setCopied] = useState(false);
  const discord = useDiscordProfile(discordUserId);
  const { projects, tags: tagLibrary, mode: storageMode, saveProjects, resetProjects } = usePortfolioProjects();
  const tagColors = useMemo(() => new Map(tagLibrary.map((t) => [t.label.toLowerCase(), t.color])), [tagLibrary]);
  const [adminView, setAdminView] = useState("closed"); // "closed" | "login" | "panel"

  // L'icône de l'onglet suit la photo de profil Discord (rognée en rond)
  useEffect(() => {
    if (!discord?.avatarUrl) return undefined;
    const src = discord.avatarUrl.replace(".gif?", ".png?").replace("size=256", "size=64");
    const setIcon = (href) => {
      let link = document.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.type = "image/png";
      link.removeAttribute("sizes");
      link.href = href;
    };
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext("2d");
        ctx.beginPath();
        ctx.arc(32, 32, 32, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, 0, 0, 64, 64);
        setIcon(canvas.toDataURL("image/png"));
      } catch {
        setIcon(src);
      }
    };
    img.onerror = () => { if (!cancelled) setIcon(src); };
    img.src = src;
    return () => { cancelled = true; };
  }, [discord?.avatarUrl]);

  const filters = useMemo(() => ["Tous", ...CATEGORIES.filter((c) => projects.some((p) => getCategory(p.category).key === c.key)).map((c) => c.label)], [projects]);
  const currentFilter = filters.includes(activeFilter) ? activeFilter : "Tous";
  const visibleProjects = useMemo(
    () => currentFilter === "Tous" ? projects : projects.filter((project) => project.category === currentFilter),
    [currentFilter, projects],
  );

  useEffect(() => {
    const sections = navItems.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-28% 0px -58% 0px", threshold: [0, 0.2, 0.45, 0.7] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    if (!name || !email || !message) {
      setFormState("missing");
      return;
    }
    if (!profile.email) {
      setFormState("unconfigured");
      return;
    }
    const subject = encodeURIComponent(`Portfolio — message de ${name}`);
    const body = encodeURIComponent(`${message}\n\nRéponse à : ${email}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setFormState("sent");
  }

  async function copyEmail() {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#accueil" aria-label="Ruben Germain, accueil">
            <BrandMark discord={discord} />
            <span className="brand-name">Ruben<span>Germain</span></span>
          </a>
          <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Navigation principale">
            {navItems.map((item, index) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? "active" : ""}
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-number">0{index + 1}</span>{item.label}
              </a>
            ))}
            <a className="nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>Parlons de votre idée <ArrowUpRight size={15} /></a>
          </nav>
          <button className="menu-toggle" type="button" aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main id="contenu">
        <section className="hero section-shell" id="accueil">
          <div className="hero-grid-mark" aria-hidden="true" />
          <div className="hero-copy">
            <span className="availability"><span className="availability-dot" /> OUVERT AUX NOUVEAUX PROJETS</span>
            <p className="hero-intro">Salut, moi c’est</p>
            <h1>Ruben<br /><span>Germain</span><i><button type="button" className="admin-dot" onClick={() => setAdminView("login")} aria-label="Espace admin">.</button></i></h1>
            <p className="hero-role">Développeur <b>·</b> Créateur <b>·</b> Passionné</p>
            <p className="hero-description">Je transforme les idées en expériences numériques utiles — du site web au bot Discord, du logiciel aux univers de jeu.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projets">Découvrir mes projets <ArrowRight size={17} /></a>
              <a className="button button-quiet" href="#apropos"><span className="play-mark"><ArrowDownRight size={18} /></span> Mon univers</a>
            </div>
            <div className="hero-meta">
              <span><span className="meta-icon"><Compass size={15} /></span>{profile.location}</span>
              <span className="meta-separator" />
              <span>Français <b>·</b> English</span>
            </div>
          </div>

          <div className="hero-visual" aria-label="Emplacement réservé pour votre visuel personnel">
            <div className="visual-orbit visual-orbit--one" />
            <div className="visual-orbit visual-orbit--two" />
            <div className="visual-label"><span>ESPACE PERSONNEL</span><span>RG / 2026</span></div>
            {discord?.avatarUrl ? (
              <div className="visual-avatar">
                <img src={discord.avatarUrl} alt={`Photo de profil de ${profile.name}`} />
                <span className={`status-dot status-${discord.status}`} title={discord.status} />
              </div>
            ) : (
              <div className="visual-placeholder">
                <div className="placeholder-corners" aria-hidden="true"><span /><span /><span /><span /></div>
                <div className="placeholder-icon"><Layers3 size={27} strokeWidth={1.3} /></div>
                <span className="placeholder-title">Votre visuel, votre univers</span>
                <span className="placeholder-caption">EMPLACEMENT À PERSONNALISER</span>
              </div>
            )}
            <div className="visual-note visual-note--top"><span className="note-pip" /> Création numérique</div>
            <div className="visual-note visual-note--bottom"><span className="note-code">{`</>`}</span> Idée → projet</div>
            <div className="hero-vertical-label">DÉVELOPPER AVEC INTENTION — 01</div>
          </div>
          <a className="scroll-cue" href="#apropos"><span>FAIRE DÉFILER</span><ArrowDown size={15} /></a>
        </section>

        <section className="about-section section-shell" id="apropos">
          <SectionHeading eyebrow="Un peu de contexte" title="À propos" description="La curiosité en moteur. La création comme terrain de jeu." index="01" />
          <div className="about-layout">
            <div className="about-copy">
              <p className="about-lead">Je suis <span>Ruben Germain</span>, développeur et créateur passionné par les nouvelles technologies, les jeux vidéo et la création numérique.</p>
              <p className="about-body">J’aime explorer plusieurs disciplines, apprendre en construisant et rendre les idées concrètes. Chaque projet est l’occasion de mélanger technique, créativité et attention aux détails.</p>
              <a className="text-link" href="#contact">Vous avez une idée en tête ? <ArrowUpRight size={16} /></a>
            </div>
            <div className="about-side">
              <div className="about-photo-slot">
                <span className="slot-kicker">ZONE PHOTO / VISUEL</span>
                <span className="slot-plus">+</span>
                <span className="slot-hint">Ajoutez votre image ici</span>
              </div>
              <div className="about-motto"><span className="motto-mark">“</span><p>Construire, créer,<br /><span>innover. Ensemble.</span></p><span className="motto-index">RG / 01</span></div>
            </div>
          </div>
          <div className="about-pillars">
            <div><span className="pillar-number">A /</span><span>Curieux par nature</span></div>
            <div><span className="pillar-number">B /</span><span>Précis dans les détails</span></div>
            <div><span className="pillar-number">C /</span><span>Créatif dans l’approche</span></div>
          </div>
        </section>

        <section className="skills-section section-shell" id="competences">
          <SectionHeading eyebrow="Boîte à outils" title="Mes compétences" description="Un éventail de savoir-faire, au service des bonnes idées." index="02" />
          <div className="skills-grid">
            {skills.map((skill) => (
              <article className="skill-card" key={skill.number}>
                <div className="skill-card-top"><IconBadge name={skill.icon} /><span className="card-number">{skill.number}</span></div>
                <h3>{skill.name}</h3>
                <p>{skill.description}</p>
                <div className="tag-list">{skill.tools.map((tool) => <span className="tag" key={tool}>{tool}</span>)}</div>
                <span className="skill-card-line" />
              </article>
            ))}
          </div>
          <div className="skills-footnote"><span className="footnote-star"><Sparkles size={15} /></span> Mes outils évoluent avec les projets. <span>Le meilleur stack est celui qui sert l’idée.</span></div>
        </section>

        <section className="projects-section section-shell" id="projets">
          <SectionHeading eyebrow="Sélection personnelle" title="Projets réalisés" description="Des idées concrètes, des réalisations utiles — et encore de la place pour la suite." index="03" />
          <div className="projects-toolbar">
            <span className="projects-count"><span className="count-dot" /> {String(visibleProjects.length).padStart(2, "0")} projets présentés</span>
            <div className="filter-list" aria-label="Filtrer les projets">
              {filters.map((filter) => (
                <button key={filter} type="button" style={filter === "Tous" ? undefined : { "--c1": getCategory(filter).c1, "--c2": getCategory(filter).c2 }} className={(currentFilter === filter ? "filter-button active" : "filter-button") + (filter === "Tous" ? "" : " is-cat")} aria-pressed={currentFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>
              ))}
            </div>
          </div>
          <div className="projects-grid">
            {visibleProjects.map((project, index) => {
              const CardTag = project.url ? "a" : "article";
              const linkProps = project.url ? { href: project.url, target: "_blank", rel: "noreferrer", "aria-label": `${project.title} : ouvrir le site` } : {};
              return (
              <CardTag className={`project-card ${project.url ? "is-link" : ""}`} style={{ "--c1": getCategory(project.category).c1, "--c2": getCategory(project.category).c2 }} key={project.id || project.title} {...linkProps}>
                <div className={`project-visual project-visual--${index % 3}`}>
                  <div className="project-visual-top"><span>{getCategory(project.category).label.toUpperCase()}</span><span>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span></div>
                  {project.image ? (
                    <img className="project-image" src={project.image} alt={`Aperçu de ${project.title}`} />
                  ) : (
                    <>
                      <div className="project-image-slot"><span className="slot-plus">+</span><span>VOTRE VISUEL ICI</span></div>
                      <span className="project-visual-bottom">EMPLACEMENT IMAGE À REMPLACER</span>
                    </>
                  )}
                </div>
                <div className="project-content">
                  <div className="project-title-row"><div><span className="project-type">{project.type}</span><h3>{project.title}</h3></div>{project.url && <span className="project-arrow"><ArrowUpRight size={18} /></span>}</div>
                  <p>{project.description}</p>
                  <div className="project-tags">{normalizeTags(project.tags).map((tag) => <span key={tag.label} className="project-tag" style={{ "--tag": tagColors.get(tag.label.toLowerCase()) || tag.color }}>{tag.label}</span>)}</div>
                </div>
              </CardTag>
              );
            })}
          </div>
          <p className="project-note"><span className="note-star">✳</span> Les descriptions, visuels et liens de chaque projet se modifient dans <code>src/content.js</code>.</p>
        </section>

        <section className="services-section section-shell" id="services">
          <SectionHeading eyebrow="Ce que je peux faire" title="Mes services" description="Des solutions sur mesure, du premier croquis au dernier détail." index="04" />
          <div className="services-layout">
            <div className="services-list">
              {services.map((service) => (
                <article className="service-row" key={service.number}>
                  <span className="service-number">{service.number}</span>
                  <IconBadge name={service.icon} className="service-icon" />
                  <div className="service-copy"><h3>{service.title}</h3><p>{service.description}</p></div>
                  <ArrowUpRight className="service-arrow" size={18} />
                </article>
              ))}
            </div>
            <aside className="services-aside">
              <div className="aside-top"><span className="aside-label">UNE BONNE COLLABORATION</span><span className="aside-star"><Zap size={17} /></span></div>
              <p>On part de votre idée.<br /><span>On en fait quelque chose de réel.</span></p>
              <div className="aside-rule" />
              <div className="aside-steps"><span><b>01</b> On échange</span><span><b>02</b> On imagine</span><span><b>03</b> On construit</span></div>
              <a className="button button-outline" href="#contact">Parlons de votre projet <ArrowRight size={16} /></a>
              <span className="aside-corner" aria-hidden="true" />
            </aside>
          </div>
        </section>

        <section className="contact-section section-shell" id="contact">
          <div className="contact-frame">
            <div className="contact-grid-glow" aria-hidden="true" />
            <div className="contact-content">
              <SectionHeading eyebrow="À votre tour" title="Créons quelque chose." description="Une idée ? Un projet ? Parlons-en." index="05" />
              <p className="contact-invite">N’hésitez pas à me contacter pour échanger, poser une question ou simplement donner vie à une idée.</p>
              <div className="contact-details">
                <div className="contact-detail-icon"><Mail size={19} /></div>
                <div className="contact-detail-copy"><span>ÉCRIVEZ-MOI</span>{profile.email ? <button type="button" onClick={copyEmail} className="email-button">{copied ? "Adresse copiée !" : profile.email} {copied ? <Check size={14} /> : <ArrowUpRight size={14} />}</button> : <span className="email-placeholder">Ajoutez votre e-mail dans <code>src/content.js</code></span>}</div>
              </div>
              {socialLinks.filter((link) => ["Discord", "WhatsApp"].includes(link.label) && link.href).map((link) => (
                <div className="contact-details contact-details--next" key={link.label}>
                  <div className="contact-detail-icon">{link.label === "WhatsApp" ? <Phone size={19} /> : <MessageCircle size={19} />}</div>
                  <div className="contact-detail-copy"><span>{link.label.toUpperCase()}</span><a className="email-button" href={link.href} target="_blank" rel="noreferrer">{link.handle} <ArrowUpRight size={14} /></a></div>
                </div>
              ))}
              <div className="social-row" aria-label="Réseaux sociaux">
                {socialLinks.filter((link) => link.href).map((link) => <a key={link.label} href={link.href} aria-label={link.label} title={link.handle || link.label} target="_blank" rel="noreferrer"><span>{link.short}</span></a>)}
                {!socialLinks.some((link) => link.href) && <span className="social-placeholder">Vos réseaux sociaux apparaîtront ici après personnalisation.</span>}
              </div>
            </div>
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-header"><span>VOTRE MESSAGE</span><span>RG / 06</span></div>
              <label htmlFor="contact-name">Votre nom</label>
              <input id="contact-name" name="name" autoComplete="name" placeholder="Comment vous appeler ?" required />
              <label htmlFor="contact-email">Votre e-mail</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="vous@exemple.com" required />
              <label htmlFor="contact-message">Votre message</label>
              <textarea id="contact-message" name="message" rows="4" placeholder="Parlez-moi de votre idée…" required />
              {formState !== "idle" && <p className={`form-feedback ${formState === "unconfigured" ? "is-notice" : ""}`} role="status">
                {formState === "missing" && "Merci de compléter les trois champs."}
                {formState === "unconfigured" && "Ajoutez l’adresse de réception dans src/content.js pour activer l’envoi par e-mail."}
                {formState === "sent" && "Votre application e-mail va s’ouvrir avec le message préparé."}
              </p>}
              <button className="button button-primary form-submit" type="submit">Préparer mon message <Send size={15} /></button>
              <span className="form-privacy">Le formulaire ouvre votre application e-mail — aucun message n’est stocké sur ce site.</span>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer section-shell">
        <div className="footer-main">
          <a className="brand footer-brand" href="#accueil"><BrandMark discord={discord} /><span className="brand-name">Ruben<span>Germain</span></span></a>
          <p className="footer-tagline">Développeur · Créateur · Passionné<br /><span>Construire, créer, innover. Ensemble.</span></p>
          <div className="footer-links"><span>EXPLORER</span>{navItems.slice(1, 6).map((item) => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}</div>
          <div className="footer-info"><span>EN BREF</span><p>Disponible pour de nouveaux projets.</p><p>Basé au {profile.location}.</p><p>Français · English</p></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Ruben Germain. Tous droits réservés.</span><a href="#accueil">Retour en haut <ArrowUpRight size={13} /></a><span>Fait avec soin <span className="footer-heart">♥</span> et du code.</span></div>
      </footer>
      {adminView === "login" && (
        <AdminLogin mode={storageMode} onSuccess={() => setAdminView("panel")} onClose={() => setAdminView("closed")} />
      )}
      {adminView === "panel" && (
        <AdminPanel
          projects={projects}
          tags={tagLibrary}
          mode={storageMode}
          onSave={saveProjects}
          onReset={resetProjects}
          onLogout={() => { clearAdminSession(); setAdminView("closed"); }}
          onClose={() => setAdminView("closed")}
        />
      )}
    </>
  );
}

export default App;
