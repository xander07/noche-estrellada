class StarfieldCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext("2d");
    this.stars = [];
    this.shootingStar = null;

    this.resize();
    this.createStars();
    window.addEventListener("resize", () => {
      this.resize();
      this.createStars();
    });

    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createStars() {
    const count = Math.min(Math.floor((this.canvas.width * this.canvas.height) / 9000), 160);
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      radius: Math.random() * 1.5 + 0.4,
      alpha: Math.random(),
      speed: Math.random() * 0.015 + 0.004,
      direction: Math.random() > 0.5 ? 1 : -1
    }));
  }

  maybeSpawnShootingStar() {
    if (this.shootingStar || Math.random() > 0.004) return;
    this.shootingStar = {
      x: Math.random() * this.canvas.width * 0.8,
      y: Math.random() * this.canvas.height * 0.4,
      length: Math.random() * 70 + 50,
      speed: Math.random() * 6 + 6,
      alpha: 1
    };
  }

  drawShootingStar() {
    if (!this.shootingStar) return;
    const s = this.shootingStar;

    this.ctx.save();
    this.ctx.strokeStyle = `rgba(245, 215, 142, ${s.alpha})`;
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(s.x, s.y);
    this.ctx.lineTo(s.x - s.length, s.y - s.length * 0.5);
    this.ctx.stroke();
    this.ctx.restore();

    s.x += s.speed;
    s.y += s.speed * 0.5;
    s.alpha -= 0.025;

    if (s.alpha <= 0) {
      this.shootingStar = null;
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const star of this.stars) {
      star.alpha += star.speed * star.direction;
      if (star.alpha >= 1 || star.alpha <= 0.15) {
        star.direction *= -1;
      }

      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(250, 238, 200, ${star.alpha})`;
      this.ctx.fill();
    }

    this.maybeSpawnShootingStar();
    this.drawShootingStar();
    requestAnimationFrame(() => this.animate());
  }
}

class ScrollReveal {
  constructor(selector) {
    this.elements = document.querySelectorAll(selector);
    if (!this.elements.length) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            this.observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    this.elements.forEach((el) => this.observer.observe(el));
  }
}

class FlipCardManager {
  constructor(selector) {
    const cards = document.querySelectorAll(selector);
    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
      });
    });
  }
}

class CountdownTimer {
  constructor(targetDateString) {
    this.targetTime = new Date(targetDateString).getTime();
    this.daysEl = document.getElementById("days");
    this.hoursEl = document.getElementById("hours");
    this.minutesEl = document.getElementById("minutes");
    this.secondsEl = document.getElementById("seconds");

    if (!this.daysEl) return;

    this.update();
    this.interval = setInterval(() => this.update(), 1000);
  }

  pad(value) {
    return String(value).padStart(2, "0");
  }

  update() {
    const now = Date.now();
    const diff = this.targetTime - now;

    if (diff <= 0) {
      this.daysEl.textContent = "00";
      this.hoursEl.textContent = "00";
      this.minutesEl.textContent = "00";
      this.secondsEl.textContent = "00";
      clearInterval(this.interval);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    this.daysEl.textContent = this.pad(days);
    this.hoursEl.textContent = this.pad(hours);
    this.minutesEl.textContent = this.pad(minutes);
    this.secondsEl.textContent = this.pad(seconds);
  }
}

class EasterEggModal {
  constructor(triggerId, modalId) {
    this.trigger = document.getElementById(triggerId);
    this.modal = document.getElementById(modalId);
    if (!this.trigger || !this.modal) return;

    this.trigger.addEventListener("click", () => this.open());
    this.modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => this.close());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !this.modal.hidden) {
        this.close();
      }
    });
  }

  open() {
    this.modal.hidden = false;
  }

  close() {
    this.modal.hidden = true;
  }
}

class YouTubeMusicPlayer {
  constructor({ videoId, containerId, buttonId, labelId, playerFrameId, idleText, playingText }) {
    this.videoId = videoId;
    this.container = document.getElementById(containerId);
    this.button = document.getElementById(buttonId);
    this.label = document.getElementById(labelId);
    this.playerFrameId = playerFrameId;
    this.idleText = idleText || "Escuchar canción";
    this.playingText = playingText || "Sonando...";
    this.player = null;
    this.isPlaying = false;

    if (!this.container || !this.button) return;

    this.button.addEventListener("click", () => this.toggle());
    this.loadAPI();
  }

  loadAPI() {
    if (window.YT && window.YT.Player) {
      this.initPlayer();
      return;
    }

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === "function") previousCallback();
      this.initPlayer();
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  }

  initPlayer() {
    this.player = new window.YT.Player(this.playerFrameId, {
      height: "1",
      width: "1",
      videoId: this.videoId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: this.videoId,
        playsinline: 1
      },
      events: {
        onReady: () => this.onReady(),
        onStateChange: (event) => this.onStateChange(event)
      }
    });
  }

  onReady() {
    this.button.disabled = false;
    this.label.textContent = this.idleText;
  }

  onStateChange(event) {
    const YTState = window.YT.PlayerState;
    if (event.data === YTState.PLAYING) {
      this.setPlayingState(true);
    } else if (event.data === YTState.PAUSED || event.data === YTState.ENDED) {
      this.setPlayingState(false);
    }
  }

  toggle() {
    if (!this.player) return;
    if (this.isPlaying) {
      this.player.pauseVideo();
    } else {
      this.player.playVideo();
    }
  }

  setPlayingState(playing) {
    this.isPlaying = playing;
    this.container.classList.toggle("is-playing", playing);
    this.button.setAttribute("aria-pressed", String(playing));
    this.label.textContent = playing ? this.playingText : this.idleText;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new StarfieldCanvas("starfield");
  new ScrollReveal(".reveal");
  new FlipCardManager(".flip-card");
  new YouTubeMusicPlayer({
    videoId: "EGYwQSsW0wE",
    containerId: "music-player",
    buttonId: "music-toggle",
    labelId: "music-label",
    playerFrameId: "yt-player-frame",
    idleText: "Escuchar canción",
    playingText: "Pausar música"
  });
  new CountdownTimer("2026-12-06T14:00:00-05:00");
  new EasterEggModal("easter-egg-btn", "secret-modal");
});