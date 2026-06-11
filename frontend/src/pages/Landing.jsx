// ============================================================
// Landing.jsx — UrbanSignal Madagascar
// Landing page principale avec palette harmonisée, hero moderne,
// animations scroll, compteur animé, menu burger et newsletter.
// ============================================================

import { Link } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  AlertCircle,
  MapPin,
  Bell,
  BarChart2,
  Shield,
  Users,
  ChevronRight,
  CheckCircle,
  Zap,
  Droplets,
  Route,
  Trash2,
  Lightbulb,
  ArrowRight,
  Menu,
  X,
  Star,
  Quote,
  Mail,
} from "lucide-react";

// ─── Palette centralisée : cohérence visuelle globale ─────────

const COLORS = {
  primary: "#1a365d",
  primaryDark: "#102a43",
  secondary: "#3182ce",
  secondaryLight: "#63b3ed",
  accent: "#f59e0b",
  background: "#ffffff",
  soft: "#f7fafc",
  text: "#1f2937",
  muted: "#64748b",
  border: "#e2e8f0",
  footerText: "#cbd5e1",
};

// ─── Données ─────────────────────────────────────────────────

const FEATURES = [
  {
    icon: MapPin,
    title: "Signalement Géolocalisé",
    description:
      "Localisez précisément votre problème sur la carte grâce au GPS intégré",
    color: COLORS.secondary,
    bg: "#ebf8ff",
    border: "#90cdf4",
  },
  {
    icon: Bell,
    title: "Notifications en Temps Réel",
    description:
      "Suivez l'évolution de votre signalement avec des alertes instantanées",
    color: "#16a34a",
    bg: "#f0fdf4",
    border: "#86efac",
  },
  {
    icon: BarChart2,
    title: "Tableau de Bord Analytique",
    description:
      "Visualisez les statistiques et les zones les plus touchées de votre ville",
    color: "#7c3aed",
    bg: "#f5f3ff",
    border: "#c4b5fd",
  },
  {
    icon: Shield,
    title: "Gestion des Rôles",
    description:
      "Accès différencié pour citoyens, agents, services municipaux et administrateurs",
    color: COLORS.accent,
    bg: "#fffbeb",
    border: "#fcd34d",
  },
];

const CATEGORIES = [
  { icon: Route, label: "Routes", accent: COLORS.secondary },
  { icon: Lightbulb, label: "Éclairage", accent: COLORS.accent },
  { icon: Trash2, label: "Déchets", accent: "#10b981" },
  { icon: Droplets, label: "Eau", accent: "#06b6d4" },
  { icon: Zap, label: "Électricité", accent: "#8b5cf6" },
  { icon: Users, label: "Espaces publics", accent: "#ec4899" },
];

const STATS = [
  { val: 10000, display: "10K+", label: "Signalements traités" },
  { val: 95, display: "95%", label: "Taux de résolution" },
  { val: 48, display: "48h", label: "Temps moyen de réponse" },
  { val: 200, display: "200+", label: "Agents mobilisés" },
];

const TESTIMONIALS = [
  {
    initials: "RA",
    name: "Rakoto Andry",
    city: "Antananarivo",
    text: "J'ai signalé une route défoncée dans mon quartier un lundi matin. Dès le mercredi, une équipe était sur place. C'est exactement ce qu'il nous fallait.",
    stars: 5,
    color: COLORS.secondary,
  },
  {
    initials: "RM",
    name: "Rasoa Marie",
    city: "Toamasina",
    text: "Le suivi en temps réel est très rassurant. Je sais toujours où en est mon signalement. L'application est simple et vraiment efficace.",
    stars: 5,
    color: "#10b981",
  },
  {
    initials: "JR",
    name: "Jean Rivo",
    city: "Mahajanga",
    text: "En tant qu'agent municipal, UrbanSignal m'aide à prioriser mes interventions. Le tableau de bord est clair et les notifications instantanées.",
    stars: 4,
    color: "#8b5cf6",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Signalez",
    desc: "Prenez une photo, décrivez le problème et localisez-le sur la carte interactive.",
    icon: MapPin,
  },
  {
    n: "02",
    title: "Suivez",
    desc: "Recevez des notifications à chaque étape : réception, affectation, intervention, résolution.",
    icon: Bell,
  },
  {
    n: "03",
    title: "Résolu",
    desc: "Un agent terrain intervient et clôture le dossier. Votre ville s'améliore !",
    icon: CheckCircle,
  },
];

// ─── Hook : Scroll Reveal (Intersection Observer) ─────────────

function useScrollReveal(options = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, ...options }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [options]);

  return [ref, visible];
}

// ─── Hook : Compteur animé ─────────────────────────────────────

function useCountUp(target, duration = 1800, active = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    let start = null;

    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [active, target, duration]);

  return count;
}

// ─── Composant : Carte statistique avec compteur ──────────────

function StatCard({ val, display, label, active }) {
  const count = useCountUp(val, 1600, active);
  const suffix = display.replace(/\d+/g, "");

  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          fontSize: "2rem",
          fontWeight: 800,
          color: "#fff",
        }}
      >
        {count.toLocaleString()}
        {suffix}
      </div>
      <div style={{ color: COLORS.footerText, fontSize: "0.8rem", marginTop: 4 }}>
        {label}
      </div>
    </div>
  );
}

// ─── Composant : Étoiles ──────────────────────────────────────

function Stars({ n }) {
  return (
    <div style={{ display: "flex", gap: 2, marginBottom: 12 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={16}
          fill={i < n ? COLORS.accent : "none"}
          color={i < n ? COLORS.accent : "#d1d5db"}
        />
      ))}
    </div>
  );
}

// ─── Composant principal ──────────────────────────────────────

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroOffset, setHeroOffset] = useState(0);

  // Modification majeure : navbar sombre + parallaxe léger sur Hero.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      setHeroOffset(window.scrollY * 0.12);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = useCallback(
    (e) => {
      e.preventDefault();
      if (email.includes("@")) {
        setSubscribed(true);
        setEmail("");
      }
    },
    [email]
  );

  const [heroStatsRef, heroStatsVisible] = useScrollReveal();
  const [categoriesRef, categoriesVisible] = useScrollReveal();
  const [featuresRef, featuresVisible] = useScrollReveal();
  const [stepsRef, stepsVisible] = useScrollReveal();
  const [testimonialsRef, testimonialsVisible] = useScrollReveal();
  const [ctaRef, ctaVisible] = useScrollReveal();

  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const revealStyle = (visible, delay = 0) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(32px)",
    transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
  });

  const primaryButtonStyle = {
    background: COLORS.secondary,
    color: "#fff",
    fontWeight: 700,
    textDecoration: "none",
    borderRadius: 12,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    boxShadow: "0 10px 24px rgba(49,130,206,0.28)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.background,
        color: COLORS.text,
        fontFamily:
          "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        WebkitFontSmoothing: "antialiased",
      }}
    >
      {/* Modification majeure : Navbar bleu profond, texte blanc, CTA bleu clair */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          width: "100%",
          background: scrolled ? "rgba(26,54,93,0.98)" : COLORS.primary,
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(203,213,225,0.16)",
          zIndex: 100,
          boxShadow: scrolled ? "0 10px 30px rgba(15,23,42,0.18)" : "none",
          transition: "box-shadow 0.3s ease, background 0.3s ease, padding 0.3s ease",
          padding: scrolled ? "8px 0" : "12px 0",
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                background: COLORS.secondary,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 18px rgba(49,130,206,0.32)",
              }}
            >
              <AlertCircle size={18} color="#fff" />
            </div>
            <span style={{ fontWeight: 800, color: "#fff", fontSize: "1.1rem" }}>
              UrbanSignal
            </span>
            <span
              style={{
                fontSize: "0.65rem",
                background: "rgba(245,158,11,0.16)",
                color: "#fde68a",
                padding: "2px 8px",
                borderRadius: 20,
                fontWeight: 700,
              }}
            >
              Madagascar
            </span>
          </div>

          <div
            style={{ display: "flex", alignItems: "center", gap: 24 }}
            className="desktop-nav"
          >
            <Link
              to="/connexion"
              style={{
                color: COLORS.footerText,
                fontWeight: 600,
                fontSize: "0.9rem",
                textDecoration: "none",
                padding: "4px 0",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = COLORS.footerText;
              }}
            >
              Connexion
            </Link>
            <Link
              to="/inscription"
              style={{
                ...primaryButtonStyle,
                fontSize: "0.875rem",
                padding: "9px 20px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.background = COLORS.secondaryLight;
                e.currentTarget.style.boxShadow =
                  "0 14px 30px rgba(49,130,206,0.38)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.background = COLORS.secondary;
                e.currentTarget.style.boxShadow =
                  "0 10px 24px rgba(49,130,206,0.28)";
              }}
            >
              Commencer <ArrowRight size={15} />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
            style={{
              display: "none",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#fff",
              padding: 4,
            }}
            className="burger-btn"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div
          style={{
            maxHeight: menuOpen ? 220 : 0,
            overflow: "hidden",
            transition: "max-height 0.35s ease",
            background: COLORS.primary,
            borderTop: menuOpen ? "1px solid rgba(203,213,225,0.18)" : "none",
          }}
          className="mobile-menu"
        >
          <div
            style={{
              padding: "16px 24px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <Link
              to="/connexion"
              onClick={() => setMenuOpen(false)}
              style={{
                color: COLORS.footerText,
                fontWeight: 600,
                fontSize: "0.95rem",
                textDecoration: "none",
              }}
            >
              Connexion
            </Link>
            <Link
              to="/inscription"
              onClick={() => setMenuOpen(false)}
              style={{
                ...primaryButtonStyle,
                fontSize: "0.875rem",
                padding: "10px 20px",
                width: "fit-content",
              }}
            >
              Commencer <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Modification majeure : Hero avec photo en fond et voile bleu lisible */}
      <section
        style={{
          paddingTop: 150,
          paddingBottom: 96,
          background: COLORS.primary,
          color: "#fff",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animation de fond : parallaxe léger + zoom lent de la photo */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            transform: `translateY(${heroOffset}px)`,
            transition: "transform 0.08s linear",
          }}
        >
          <div
            className="hero-bg"
            style={{
              position: "absolute",
              inset: "-6%",
              backgroundImage: "url('/city.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(26, 54, 93, 0.2), rgba(17,24,39,0.34))",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: -110,
              left: -90,
              width: 380,
              height: 380,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(99,179,237,0.28) 0%, transparent 68%)",
              animation: "floatA 8s ease-in-out infinite",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -120,
              bottom: -100,
              width: 500,
              height: 500,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(245,158,11,0.18) 0%, transparent 70%)",
              animation: "floatB 10s ease-in-out infinite",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(26,54,93,0.08), rgba(17,24,39,0.24))",
            }}
          />
        </div>

        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "0 24px",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div style={{ maxWidth: 780, margin: "0 auto", textAlign: "center" }}>
            <div
              className="hero-badge"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.20)",
                borderRadius: 40,
                padding: "8px 18px",
                marginBottom: 28,
                boxShadow: "0 10px 28px rgba(15,23,42,0.12)",
              }}
            >
              <span
                className="hero-badge-dot"
                style={{
                  width: 8,
                  height: 8,
                  background: COLORS.accent,
                  borderRadius: "50%",
                  display: "inline-block",
                  animation: "pulseAccent 2s ease-in-out infinite",
                }}
              />
              <span
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  color: "#e0f2fe",
                }}
              >
                Plateforme officielle de signalement urbain
              </span>
            </div>

            <h1
              className="hero-title"
              style={{
                fontSize: "clamp(2.3rem, 5vw, 4rem)",
                fontWeight: 900,
                lineHeight: 1.08,
                marginBottom: 20,
              }}
            >
              {["Signalez", "les", "problèmes"].map((word, index) => (
                <span
                  key={word}
                  className="hero-title-word"
                  style={{ animationDelay: `${0.28 + index * 0.12}s` }}
                >
                  {word}
                </span>
              ))}
              <span className="hero-title-line">
                {["de", "votre", "ville"].map((word, index) => (
                  <span
                    key={word}
                    className="hero-title-word hero-gradient-word"
                    style={{ animationDelay: `${0.72 + index * 0.12}s` }}
                  >
                    {word}
                  </span>
                ))}
              </span>
            </h1>

            <p
              className="hero-subtitle"
              style={{
                fontSize: "1.12rem",
                color: "#e2e8f0",
                lineHeight: 1.75,
                maxWidth: 600,
                margin: "0 auto 36px",
              }}
            >
              UrbanSignal connecte les citoyens aux autorités municipales pour
              un suivi transparent et efficace des problèmes urbains à
              Madagascar.
            </p>

            <div
              className="hero-actions"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                justifyContent: "center",
                marginBottom: 58,
              }}
            >
              <Link
                to="/inscription"
                className="hero-button hero-button-primary"
                style={{
                  ...primaryButtonStyle,
                  fontSize: "0.95rem",
                  padding: "13px 26px",
                }}
              >
                <MapPin size={18} />
                Signaler un problème
              </Link>
              <Link
                to="/connexion"
                className="hero-button hero-button-secondary"
                style={{
                  border: "2px solid rgba(255,255,255,0.46)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  padding: "13px 26px",
                  borderRadius: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  textDecoration: "none",
                  background: "rgba(255,255,255,0.08)",
                  transition: "background 0.2s ease, border-color 0.2s ease, transform 0.2s ease",
                }}
              >
                Tableau de bord <ChevronRight size={16} />
              </Link>
            </div>

            <div
              ref={heroStatsRef}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 16,
              }}
            >
              {STATS.map(({ val, display, label }, index) => (
                <div
                  key={label}
                  className={`hero-stat-card ${
                    heroStatsVisible ? "is-visible" : ""
                  }`}
                  style={{
                    background: "rgba(255,255,255,0.10)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    borderRadius: 14,
                    padding: "20px 16px",
                    boxShadow: "0 16px 36px rgba(15,23,42,0.14)",
                    backdropFilter: "blur(8px)",
                    transitionDelay: `${index * 0.2}s`,
                  }}
                >
                  <StatCard
                    val={val}
                    display={display}
                    label={label}
                    active={heroStatsVisible}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modification majeure : Catégories en fond gris clair avec bordures colorées au survol */}
      <section style={{ padding: "72px 0", background: COLORS.soft }}>
        <div
          style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px" }}
          ref={categoriesRef}
        >
          <div
            style={{
              textAlign: "center",
              marginBottom: 40,
              ...revealStyle(categoriesVisible),
            }}
          >
            <h2
              style={{
                fontSize: "1.6rem",
                fontWeight: 800,
                color: COLORS.primary,
                marginBottom: 8,
              }}
            >
              Catégories de signalement
            </h2>
            <p style={{ color: COLORS.muted, fontSize: "0.95rem" }}>
              Signalez tout type de problème urbain rapidement
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 16,
            }}
          >
            {CATEGORIES.map(({ icon: Icon, label, accent }, i) => (
              <div
                key={label}
                onMouseEnter={() => setHoveredCategory(label)}
                onMouseLeave={() => setHoveredCategory(null)}
                style={{
                  background: COLORS.background,
                  borderRadius: 16,
                  padding: "24px 16px",
                  textAlign: "center",
                  cursor: "pointer",
                  border: `2px solid ${
                    hoveredCategory === label ? accent : COLORS.border
                  }`,
                  boxShadow:
                    hoveredCategory === label
                      ? `0 16px 34px ${accent}24`
                      : "0 4px 14px rgba(15,23,42,0.05)",
                  transform:
                    hoveredCategory === label
                      ? "translateY(-5px)"
                      : "translateY(0)",
                  transition:
                    "border 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease",
                  ...revealStyle(categoriesVisible, 80 + i * 50),
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    background:
                      hoveredCategory === label ? `${accent}18` : "#edf2f7",
                    borderRadius: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 12px",
                    transition: "background 0.25s ease",
                  }}
                >
                  <Icon
                    size={22}
                    color={hoveredCategory === label ? accent : COLORS.muted}
                  />
                </div>
                <span
                  style={{
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    color:
                      hoveredCategory === label ? accent : COLORS.text,
                    transition: "color 0.25s ease",
                  }}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modification majeure : Fonctionnalités, icônes colorées et lift doux */}
      <section style={{ padding: "80px 0", background: COLORS.background }}>
        <div
          style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px" }}
          ref={featuresRef}
        >
          <div
            style={{
              textAlign: "center",
              marginBottom: 56,
              ...revealStyle(featuresVisible),
            }}
          >
            <h2
              style={{
                fontSize: "1.9rem",
                fontWeight: 800,
                color: COLORS.primary,
                marginBottom: 12,
              }}
            >
              Une plateforme complète et moderne
            </h2>
            <p
              style={{
                color: COLORS.muted,
                maxWidth: 520,
                margin: "0 auto",
                lineHeight: 1.6,
              }}
            >
              Conçue pour faciliter la communication entre citoyens et autorités
              locales
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: 20,
            }}
          >
            {FEATURES.map(({ icon: Icon, title, description, color, bg, border }, i) => (
              <div
                key={title}
                onMouseEnter={() => setHoveredFeature(title)}
                onMouseLeave={() => setHoveredFeature(null)}
                style={{
                  background: COLORS.background,
                  borderRadius: 18,
                  padding: "28px 24px",
                  border: `1.5px solid ${
                    hoveredFeature === title ? border : "#edf2f7"
                  }`,
                  boxShadow:
                    hoveredFeature === title
                      ? `0 18px 42px ${color}24`
                      : "0 6px 20px rgba(15,23,42,0.06)",
                  transform:
                    hoveredFeature === title
                      ? "translateY(-7px)"
                      : "translateY(0)",
                  transition:
                    "border 0.25s ease, box-shadow 0.3s ease, transform 0.25s ease",
                  cursor: "default",
                  ...revealStyle(featuresVisible, 100 + i * 80),
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    background: hoveredFeature === title ? bg : COLORS.soft,
                    borderRadius: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 18,
                    transition: "background 0.25s ease",
                  }}
                >
                  <Icon size={24} color={color} />
                </div>
                <h3
                  style={{
                    fontWeight: 800,
                    color: COLORS.primary,
                    marginBottom: 8,
                    fontSize: "1rem",
                  }}
                >
                  {title}
                </h3>
                <p
                  style={{
                    color: COLORS.muted,
                    fontSize: "0.88rem",
                    lineHeight: 1.65,
                  }}
                >
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modification majeure : Section sombre avec numéros bleu clair */}
      <section
        style={{
          padding: "80px 0",
          background: COLORS.primary,
          color: "#fff",
        }}
      >
        <div
          style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px" }}
          ref={stepsRef}
        >
          <h2
            style={{
              fontSize: "1.9rem",
              fontWeight: 800,
              textAlign: "center",
              marginBottom: 56,
              ...revealStyle(stepsVisible),
            }}
          >
            Comment ça marche ?
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 32,
            }}
          >
            {STEPS.map(({ n, title, desc, icon: Icon }, i) => (
              <div
                key={n}
                style={{
                  textAlign: "center",
                  ...revealStyle(stepsVisible, 120 + i * 100),
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    background: "rgba(255,255,255,0.08)",
                    border: "2px solid rgba(49,130,206,0.45)",
                    borderRadius: 20,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 20px",
                    position: "relative",
                  }}
                >
                  <Icon size={28} color={COLORS.secondaryLight} />
                  <span
                    style={{
                      position: "absolute",
                      top: -10,
                      right: -10,
                      background: COLORS.secondary,
                      borderRadius: "50%",
                      width: 26,
                      height: 26,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.65rem",
                      fontWeight: 800,
                      color: "#fff",
                    }}
                  >
                    {n}
                  </span>
                </div>
                <h3
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 800,
                    color: "#fff",
                    marginBottom: 10,
                  }}
                >
                  {title}
                </h3>
                <p
                  style={{
                    color: COLORS.footerText,
                    lineHeight: 1.65,
                    fontSize: "0.9rem",
                  }}
                >
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modification majeure : Témoignages en cards élégantes avec quote et étoiles orange */}
      <section style={{ padding: "80px 0", background: COLORS.soft }}>
        <div
          style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px" }}
          ref={testimonialsRef}
        >
          <div
            style={{
              textAlign: "center",
              marginBottom: 52,
              ...revealStyle(testimonialsVisible),
            }}
          >
            <h2
              style={{
                fontSize: "1.9rem",
                fontWeight: 800,
                color: COLORS.primary,
                marginBottom: 10,
              }}
            >
              Ce que disent nos utilisateurs
            </h2>
            <p style={{ color: COLORS.muted }}>
              Des citoyens et agents qui font confiance à UrbanSignal
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 24,
            }}
          >
            {TESTIMONIALS.map(({ initials, name, city, text, stars, color }, i) => (
              <div
                key={name}
                style={{
                  background: COLORS.background,
                  borderRadius: 20,
                  padding: "28px",
                  boxShadow: "0 12px 34px rgba(15,23,42,0.08)",
                  border: "1.5px solid #edf2f7",
                  position: "relative",
                  transition:
                    "box-shadow 0.3s ease, transform 0.25s ease, border-color 0.25s ease",
                  ...revealStyle(testimonialsVisible, 100 + i * 90),
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = `0 22px 48px ${color}24`;
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.borderColor = `${color}55`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 12px 34px rgba(15,23,42,0.08)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "#edf2f7";
                }}
              >
                <Quote
                  size={34}
                  color={`${color}40`}
                  fill={`${color}18`}
                  style={{ marginBottom: 16 }}
                />

                <Stars n={stars} />

                <p
                  style={{
                    color: COLORS.text,
                    fontSize: "0.92rem",
                    lineHeight: 1.7,
                    marginBottom: 24,
                    fontStyle: "italic",
                  }}
                >
                  « {text} »
                </p>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${color}, ${COLORS.primary})`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: "0.85rem",
                      flexShrink: 0,
                    }}
                  >
                    {initials}
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 800,
                        color: COLORS.primary,
                        fontSize: "0.9rem",
                      }}
                    >
                      {name}
                    </div>
                    <div
                      style={{
                        color: COLORS.muted,
                        fontSize: "0.8rem",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <MapPin size={11} />
                      {city}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modification majeure : CTA final aligné avec boutons bleus clairs */}
      <section style={{ padding: "80px 0", background: COLORS.background }}>
        <div
          style={{
            maxWidth: 600,
            margin: "0 auto",
            padding: "0 24px",
            textAlign: "center",
          }}
          ref={ctaRef}
        >
          <div style={revealStyle(ctaVisible)}>
            <div
              style={{
                width: 72,
                height: 72,
                background: "#ebf8ff",
                borderRadius: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
              }}
            >
              <CheckCircle size={36} color={COLORS.secondary} />
            </div>
            <h2
              style={{
                fontSize: "2rem",
                fontWeight: 800,
                color: COLORS.primary,
                marginBottom: 12,
              }}
            >
              Prêt à améliorer votre ville ?
            </h2>
            <p
              style={{
                color: COLORS.muted,
                fontSize: "1.05rem",
                marginBottom: 32,
                lineHeight: 1.6,
              }}
            >
              Créez votre compte gratuit et commencez à signaler en 2 minutes.
            </p>
            <Link
              to="/inscription"
              style={{
                ...primaryButtonStyle,
                fontSize: "1rem",
                padding: "14px 30px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.background = COLORS.secondaryLight;
                e.currentTarget.style.boxShadow =
                  "0 16px 34px rgba(49,130,206,0.42)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.background = COLORS.secondary;
                e.currentTarget.style.boxShadow =
                  "0 10px 24px rgba(49,130,206,0.28)";
              }}
            >
              Créer mon compte gratuitement <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Modification majeure : Footer bleu profond + newsletter plus attractive */}
      <footer
        style={{
          background: COLORS.primary,
          color: COLORS.footerText,
          padding: "56px 0 32px",
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px" }}>
          <div
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04))",
              border: "1px solid rgba(203,213,225,0.16)",
              borderRadius: 20,
              padding: "36px 32px",
              marginBottom: 40,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
              boxShadow: "0 18px 44px rgba(15,23,42,0.18)",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 6,
                }}
              >
                <Mail size={20} color={COLORS.secondaryLight} />
                <span
                  style={{
                    fontWeight: 800,
                    color: "#fff",
                    fontSize: "1.05rem",
                  }}
                >
                  Restez informé
                </span>
              </div>
              <p style={{ fontSize: "0.875rem", color: COLORS.footerText }}>
                Recevez les actualités et mises à jour de la plateforme.
              </p>
            </div>

            {subscribed ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: "#86efac",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                }}
              >
                <CheckCircle size={18} />
                Merci ! Vous êtes inscrit.
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubscribe(e)}
                  placeholder="votre@email.com"
                  style={{
                    background: "rgba(255,255,255,0.10)",
                    border: "1px solid rgba(203,213,225,0.20)",
                    borderRadius: 12,
                    padding: "12px 16px",
                    color: "#fff",
                    fontSize: "0.9rem",
                    outline: "none",
                    width: 240,
                    transition: "border 0.2s ease, background 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = COLORS.secondaryLight;
                    e.currentTarget.style.background = "rgba(255,255,255,0.14)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(203,213,225,0.20)";
                    e.currentTarget.style.background = "rgba(255,255,255,0.10)";
                  }}
                />
                <button
                  onClick={handleSubscribe}
                  style={{
                    background: COLORS.secondary,
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    padding: "12px 20px",
                    borderRadius: 12,
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    transition: "background 0.2s ease, transform 0.2s ease",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = COLORS.secondaryLight;
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = COLORS.secondary;
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  S'abonner <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              borderTop: "1px solid rgba(203,213,225,0.14)",
              paddingTop: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  background: COLORS.secondary,
                  borderRadius: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AlertCircle size={16} color="#fff" />
              </div>
              <span style={{ fontWeight: 800, color: "#fff", fontSize: "0.95rem" }}>
                UrbanSignal Madagascar
              </span>
            </div>
            <p style={{ fontSize: "0.8rem", color: COLORS.footerText }}>
              © 2024 UrbanSignal. Plateforme de signalement des problèmes
              urbains.
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes floatA {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(20px, -30px) scale(1.05); }
          66% { transform: translate(-15px, 20px) scale(0.97); }
        }
        @keyframes floatB {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-25px, -20px) scale(1.04); }
        }
        @keyframes pulseAccent {
          0%, 100% { box-shadow: 0 0 0 0 rgba(245,158,11,0.45); }
          50% { box-shadow: 0 0 0 8px rgba(245,158,11,0); }
        }
        @keyframes heroSlowZoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
        @keyframes heroBadgeIn {
          0% { opacity: 0; transform: translateY(16px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes heroWordIn {
          0% { opacity: 0; transform: translateY(26px); filter: blur(8px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes heroGradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes heroFadeUp {
          0% { opacity: 0; transform: translateY(22px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes heroButtonsIn {
          0% { opacity: 0; transform: translateY(18px) scale(0.94); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes heroButtonPulse {
          0%, 100% { transform: translateY(-2px) scale(1); }
          50% { transform: translateY(-4px) scale(1.035); }
        }
        .hero-bg {
          animation: heroSlowZoom 20s ease-in-out infinite alternate;
          transform-origin: center center;
        }
        .hero-badge {
          opacity: 0;
          animation: heroBadgeIn 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
        .hero-badge-dot {
          animation: pulseAccent 2s ease-in-out infinite;
        }
        .hero-title-word {
          display: inline-block;
          margin-right: 0.26em;
          opacity: 0;
          animation: heroWordIn 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
        .hero-title-line {
          display: block;
        }
        .hero-gradient-word {
          background: linear-gradient(90deg, #dbeafe, #63b3ed, #22d3ee, #dbeafe);
          background-size: 240% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation-name: heroWordIn, heroGradientMove;
          animation-duration: 0.7s, 4s;
          animation-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1), ease-in-out;
          animation-fill-mode: forwards, none;
          animation-iteration-count: 1, infinite;
        }
        .hero-subtitle {
          opacity: 0;
          animation: heroFadeUp 0.75s cubic-bezier(0.2, 0.8, 0.2, 1) 1.18s forwards;
        }
        .hero-actions {
          opacity: 0;
          animation: heroButtonsIn 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) 1.55s forwards;
        }
        .hero-button:hover {
          animation: heroButtonPulse 0.75s ease-in-out infinite;
        }
        .hero-button-primary:hover {
          background: #63b3ed !important;
          box-shadow: 0 16px 34px rgba(49,130,206,0.42) !important;
        }
        .hero-button-secondary:hover {
          background: rgba(255,255,255,0.16) !important;
          border-color: rgba(255,255,255,0.72) !important;
        }
        .hero-stat-card {
          opacity: 0;
          transform: translateY(28px);
          transition-property: opacity, transform;
          transition-duration: 0.65s;
          transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .hero-stat-card.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { overflow-x: hidden; }
        .desktop-nav { display: flex !important; }
        .burger-btn { display: none !important; }
        .mobile-menu { display: none !important; }

        @media (max-width: 640px) {
          .desktop-nav { display: none !important; }
          .burger-btn { display: flex !important; }
          .mobile-menu { display: block !important; }
        }
      `}</style>
    </div>
  );
}
