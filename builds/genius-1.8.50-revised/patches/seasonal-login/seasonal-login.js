(() => {
  "use strict";

  const ROOT = "/seasonal-login";
  const BACKGROUNDS = {
    winter: {
      day: `${ROOT}/backgrounds/winter-day.webp`,
      evening: `${ROOT}/backgrounds/winter-evening.webp`,
    },
    spring: {
      day: `${ROOT}/backgrounds/spring-day.webp`,
      evening: `${ROOT}/backgrounds/spring-evening.webp`,
    },
    summer: {
      day: `${ROOT}/backgrounds/summer-day.webp`,
      evening: `${ROOT}/backgrounds/summer-evening.webp`,
    },
    autumn: {
      day: `${ROOT}/backgrounds/autumn-day.webp`,
      evening: `${ROOT}/backgrounds/autumn-evening.webp`,
    },
  };

  const EFFECTS = {
    winter: {
      desktop: 126,
      mobile: 54,
      minSize: 1.2,
      maxSize: 5.2,
      minSpeed: 14,
      maxSpeed: 38,
      wind: 7,
    },
    spring: {
      desktop: 30,
      mobile: 14,
      minSize: 2.8,
      maxSize: 7.5,
      minSpeed: 10,
      maxSpeed: 25,
      wind: 12,
    },
    summer: {
      desktop: 20,
      mobile: 9,
      minSize: 1.2,
      maxSize: 3.4,
      minSpeed: 3,
      maxSpeed: 10,
      wind: 5,
    },
    autumn: {
      desktop: 34,
      mobile: 15,
      minSize: 3.5,
      maxSize: 9.5,
      minSpeed: 12,
      maxSpeed: 30,
      wind: 18,
    },
  };

  const seasonForMonth = (month) => {
    if (month === 11 || month <= 1) return "winter";
    if (month <= 4) return "spring";
    if (month <= 7) return "summer";
    return "autumn";
  };

  const environmentNow = () => {
    const now = new Date();
    return {
      season: seasonForMonth(now.getMonth()),
      period: now.getHours() >= 6 && now.getHours() < 18 ? "day" : "evening",
    };
  };

  const random = (min, max) => min + Math.random() * (max - min);

  class SeasonalEnvironment {
    constructor(host) {
      this.host = host;
      this.environment = environmentNow();
      this.layers = [];
      this.activeLayer = 0;
      this.particles = [];
      this.frame = 0;
      this.lastFrame = performance.now();
      this.visible = !document.hidden;
      this.reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      this.createLayers();
      this.resize = this.resize.bind(this);
      this.animate = this.animate.bind(this);
      this.onVisibility = this.onVisibility.bind(this);
      this.resize();
      this.apply(this.environment, true);
      window.addEventListener("resize", this.resize, { passive: true });
      document.addEventListener("visibilitychange", this.onVisibility);
      this.minuteTimer = window.setInterval(
        () => this.checkEnvironment(),
        30_000,
      );
      if (!this.reducedMotion) this.frame = requestAnimationFrame(this.animate);
    }

    createLayers() {
      const backgrounds = document.createElement("div");
      backgrounds.className = "seasonal-login-backgrounds";
      for (let index = 0; index < 2; index += 1) {
        const layer = document.createElement("div");
        layer.className = "seasonal-login-bg";
        backgrounds.append(layer);
        this.layers.push(layer);
      }
      const shade = document.createElement("div");
      shade.className = "seasonal-login-shade";
      this.canvas = document.createElement("canvas");
      this.canvas.className = "seasonal-login-canvas";
      this.canvas.setAttribute("aria-hidden", "true");
      this.context = this.canvas.getContext("2d", { alpha: true });
      this.host.prepend(backgrounds, shade, this.canvas);
    }

    apply(next, immediate = false) {
      this.environment = next;
      const url = BACKGROUNDS[next.season][next.period];
      const incomingIndex = immediate ? this.activeLayer : 1 - this.activeLayer;
      const incoming = this.layers[incomingIndex];
      const reveal = () => {
        incoming.style.backgroundImage = `url("${url}")`;
        incoming.classList.add("is-visible");
        this.layers[1 - incomingIndex].classList.remove("is-visible");
        this.activeLayer = incomingIndex;
      };
      if (immediate) reveal();
      else {
        const image = new Image();
        image.onload = reveal;
        image.onerror = reveal;
        image.src = url;
      }
      this.host.dataset.season = next.season;
      this.host.dataset.period = next.period;
      this.resetParticles();
      const opposite = next.period === "day" ? "evening" : "day";
      window.setTimeout(() => {
        const image = new Image();
        image.src = BACKGROUNDS[next.season][opposite];
      }, 1800);
    }

    checkEnvironment() {
      const next = environmentNow();
      if (
        next.season !== this.environment.season ||
        next.period !== this.environment.period
      )
        this.apply(next);
    }

    onVisibility() {
      this.visible = !document.hidden;
      if (this.visible && !this.reducedMotion && !this.frame) {
        this.lastFrame = performance.now();
        this.frame = requestAnimationFrame(this.animate);
      }
    }

    resize() {
      if (!this.canvas || !this.context) return;
      const mobile = window.innerWidth < 700;
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        mobile ? 1.25 : 1.75,
      );
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.round(this.width * ratio);
      this.canvas.height = Math.round(this.height * ratio);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.resetParticles();
    }

    resetParticles() {
      if (!this.width || !this.height) return;
      const config = EFFECTS[this.environment.season];
      const count = this.width < 700 ? config.mobile : config.desktop;
      this.particles = Array.from({ length: count }, () =>
        this.createParticle(true),
      );
    }

    createParticle(initial = false) {
      const config = EFFECTS[this.environment.season];
      const fullWidth = this.environment.season === "winter";
      return {
        x: random(fullWidth ? -20 : this.width * 0.43, this.width * 1.03),
        y: initial
          ? random(-this.height * 0.15, this.height * 0.74)
          : random(-80, -12),
        size: random(config.minSize, config.maxSize),
        speed: random(config.minSpeed, config.maxSpeed),
        drift: random(-config.wind, config.wind),
        phase: random(0, Math.PI * 2),
        rotation: random(0, Math.PI * 2),
        spin: random(-0.9, 0.9),
        alpha: random(0.28, 0.82),
        tone: Math.random(),
      };
    }

    drawParticle(particle, elapsed) {
      const { season, period } = this.environment;
      const ctx = this.context;
      ctx.save();
      ctx.globalAlpha = particle.alpha * (period === "evening" ? 0.78 : 1);
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      if (season === "winter") {
        ctx.fillStyle = period === "evening" ? "#d8ecff" : "#ffffff";
        ctx.shadowColor = period === "evening" ? "#8ccfff" : "transparent";
        ctx.shadowBlur = period === "evening" ? particle.size * 1.4 : 0;
        ctx.beginPath();
        ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (season === "spring") {
        ctx.fillStyle =
          period === "evening"
            ? "#e8b6c7"
            : particle.tone > 0.45
              ? "#ffe8ef"
              : "#ffd0df";
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          particle.size * 1.45,
          particle.size * 0.65,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      } else if (season === "autumn") {
        const colors =
          period === "evening"
            ? ["#a9512e", "#c27035", "#8b4b2d"]
            : ["#f0a12f", "#d7672b", "#e0b139", "#b9502d"];
        ctx.fillStyle =
          colors[Math.floor(particle.tone * colors.length) % colors.length];
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          particle.size * 1.5,
          particle.size * 0.72,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.strokeStyle = "rgba(82, 42, 18, .45)";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(-particle.size, 0);
        ctx.lineTo(particle.size, 0);
        ctx.stroke();
      } else if (period === "evening") {
        const pulse =
          0.35 +
          0.65 * (0.5 + 0.5 * Math.sin(elapsed * 0.0015 + particle.phase));
        ctx.globalAlpha *= pulse;
        ctx.fillStyle = "#ffe477";
        ctx.shadowColor = "#ffd75a";
        ctx.shadowBlur = particle.size * 5;
        ctx.beginPath();
        ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#f6edbf";
        ctx.beginPath();
        ctx.arc(0, 0, particle.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    animate(now) {
      this.frame = 0;
      if (!this.visible) return;
      const delta = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      const { season, period } = this.environment;
      this.context.clearRect(0, 0, this.width, this.height);
      for (let index = 0; index < this.particles.length; index += 1) {
        let particle = this.particles[index];
        particle.phase += delta * 0.7;
        particle.rotation += particle.spin * delta;
        particle.x +=
          (particle.drift +
            Math.sin(particle.phase) * (season === "summer" ? 3 : 7)) *
          delta;
        particle.y += particle.speed * delta;
        if (season === "summer" && period === "evening")
          particle.y += Math.sin(particle.phase * 1.7) * 4 * delta;
        if (
          particle.y > this.height * 0.78 ||
          particle.x <
            (season === "winter" ? -this.width * 0.08 : this.width * 0.38) ||
          particle.x > this.width * 1.08
        ) {
          particle = this.createParticle(false);
          this.particles[index] = particle;
        }
        this.drawParticle(particle, now);
      }
      this.frame = requestAnimationFrame(this.animate);
    }

    destroy() {
      cancelAnimationFrame(this.frame);
      clearInterval(this.minuteTimer);
      window.removeEventListener("resize", this.resize);
      document.removeEventListener("visibilitychange", this.onVisibility);
    }
  }

  const addTagline = (host) => {
    const header = host.querySelector(".genius-room-header");
    if (!header || header.querySelector(".seasonal-brand-tagline")) return;
    const tagline = document.createElement("p");
    tagline.className = "seasonal-brand-tagline";
    tagline.innerHTML = "Изучай. Исследуй. <strong>Понимай.</strong>";
    header.append(tagline);
  };

  const addRoleTabs = (host) => {
    const panel = host.querySelector(".local-login-panel");
    if (!panel || panel.querySelector(".seasonal-role-tabs")) return;
    const tabs = document.createElement("div");
    tabs.className = "seasonal-role-tabs";
    tabs.dataset.role = "student";
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Тип входа");
    tabs.innerHTML = `
      <span class="seasonal-role-indicator" aria-hidden="true"></span>
      <button class="seasonal-role-tab" type="button" role="tab" data-role="student" aria-selected="true">Ученик</button>
      <button class="seasonal-role-tab" type="button" role="tab" data-role="teacher" aria-selected="false">Учитель</button>
    `;
    tabs.addEventListener("click", (event) => {
      const button = event.target.closest(".seasonal-role-tab");
      if (!button) return;
      const role = button.dataset.role;
      tabs.dataset.role = role;
      tabs
        .querySelectorAll(".seasonal-role-tab")
        .forEach((tab) =>
          tab.setAttribute("aria-selected", String(tab === button)),
        );
      panel.dataset.loginRole = role;
    });
    panel.prepend(tabs);
  };

  let environment = null;
  const enhance = () => {
    const host = document.querySelector(".genius-room-landing.standalone-room");
    if (!host) {
      document.body.classList.remove("seasonal-login-active");
      if (environment) {
        environment.destroy();
        environment = null;
      }
      return;
    }
    document.body.classList.add("seasonal-login-active");
    addTagline(host);
    addRoleTabs(host);
    const layersMissing = !host.querySelector(".seasonal-login-backgrounds");
    if (!environment || environment.host !== host || layersMissing) {
      if (environment) environment.destroy();
      environment = new SeasonalEnvironment(host);
    }
  };

  const observer = new MutationObserver(enhance);
  const start = () => {
    observer.observe(document.body, { childList: true, subtree: true });
    enhance();
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
