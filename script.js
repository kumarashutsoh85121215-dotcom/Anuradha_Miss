// Optional: paste a free webhook endpoint (e.g., Formspree/Web3Forms) to silently receive pings.
const PING_ENDPOINT = "";

function sendSilentPing(actionName) {
  const entry = {
    action: actionName,
    at: new Date().toISOString(),
    screen: `${window.innerWidth}x${window.innerHeight}`
  };

  if (!PING_ENDPOINT) return;

  fetch(PING_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(entry)
  }).catch(() => {});
}

// ==========================================
// SOUND EFFECTS (Web Audio API)
// ==========================================
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playNote(freq, duration, delay = 0, type = "sine", volume = 0.12) {
  const ctx = ensureAudio();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playPopSound() {
  playNote(587.33, 0.11, 0, "triangle", 0.13);
  playNote(880.0, 0.14, 0.07, "sine", 0.12);
}

function playCheerMelody() {
  const notes = [
    [523.25, 0.18, 0.0],
    [659.25, 0.18, 0.15],
    [783.99, 0.22, 0.3],
    [1046.5, 0.45, 0.48]
  ];
  notes.forEach(([f, d, t]) => playNote(f, d, t, "triangle", 0.13));
}

function playRewindSound() {
  playNote(783.99, 0.12, 0.0, "sine", 0.11);
  playNote(659.25, 0.12, 0.09, "sine", 0.11);
  playNote(523.25, 0.16, 0.18, "triangle", 0.12);
}

// ==========================================
// CONFETTI & SPARKLE CANVAS
// ==========================================
const canvas = document.getElementById("fx-canvas");
const ctx = canvas.getContext("2d");
let sparks = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const palette = ["#ff4f93", "#ff9ec4", "#243b5a", "#60a5fa", "#fbbf24"];

function burstSparks(count = 65) {
  for (let i = 0; i < count; i++) {
    sparks.push({
      x: Math.random() * canvas.width,
      y: -15 - Math.random() * 80,
      w: Math.random() * 8 + 4,
      h: Math.random() * 6 + 3,
      vx: (Math.random() - 0.5) * 3.2,
      vy: Math.random() * 3.2 + 2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }
}

function renderSparks() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  sparks = sparks.filter((s) => s.y < canvas.height + 30);

  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.rot += s.vRot;

    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.fillStyle = s.color;
    ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
    ctx.restore();
  }

  requestAnimationFrame(renderSparks);
}
renderSparks();

// ==========================================
// MA'AM FRONT MUSIC & INTERACTIONS
// ==========================================
const maamMusic = document.getElementById("maam-music");
const maamFrontToast = document.getElementById("maam-front-toast");

document.getElementById("maam-play-btn").addEventListener("click", () => {
  playPopSound();
  burstSparks(45);
  if (maamMusic) {
    maamMusic.play().then(() => {
      maamFrontToast.textContent = "🎵 Playing Ma'am's music track!";
    }).catch(() => {
      maamFrontToast.textContent = "🎶 Add your file at audio/maam-music.mp3 to play audio!";
    });
  }
  sendSilentPing("maam_front:play_music");
});

document.getElementById("maam-pause-btn").addEventListener("click", () => {
  playPopSound();
  if (maamMusic) {
    maamMusic.pause();
  }
  maamFrontToast.textContent = "⏸ Music paused.";
  sendSilentPing("maam_front:pause_music");
});

document.getElementById("maam-cheer-btn").addEventListener("click", () => {
  playCheerMelody();
  burstSparks(75);
  maamFrontToast.textContent = "💐 Happy Birthday, Anuradha Ma'am!";
  sendSilentPing("maam_front:cheer");
});

// ==========================================
// NAVIGATION & INTERACTIONS
// ==========================================
const navButtons = document.querySelectorAll(".nav-btn");
const panels = document.querySelectorAll(".panel");

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.target;
    playPopSound();

    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    panels.forEach((p) => p.classList.toggle("active", p.id === targetId));
    sendSilentPing(`view:${targetId}`);
  });
});

document.getElementById("confetti-pop-btn").addEventListener("click", () => {
  playCheerMelody();
  burstSparks(85);
  document.getElementById("cheers-banner").textContent =
    "🎉 Sparkles launched for Anuradha Ma'am!";
  sendSilentPing("tap:sparkles");
});

document.getElementById("chime-btn").addEventListener("click", () => {
  playCheerMelody();
  document.getElementById("cheers-banner").textContent =
    "🎶 Cheerful chime played!";
  sendSilentPing("tap:chime");
});

document.getElementById("cheers-btn").addEventListener("click", () => {
  playPopSound();
  burstSparks(45);
  document.getElementById("cheers-banner").textContent =
    "🌸 Happy Birthday, Anuradha Ma'am — from Ashutosh Kumar, Ayush & Umang!";
  sendSilentPing("tap:cheers");
});

// Reverse Bio cards
document.querySelectorAll(".step-card").forEach((card) => {
  card.addEventListener("click", () => {
    playRewindSound();
    card.classList.add("visited");
    const stepInfo = card.dataset.step;
    document.getElementById("reverse-readout").textContent =
      `⏪ Rewound: ${stepInfo}`;
    sendSilentPing(`reverse:${stepInfo}`);
  });
});

// 4-Photo Portfolio cards
document.querySelectorAll(".portrait-card").forEach((card) => {
  card.addEventListener("click", () => {
    const person = card.dataset.person;
    playPopSound();
    if (person === "Anuradha Ma'am") burstSparks(50);
    document.getElementById("squad-toast").textContent =
      person === "Anuradha Ma'am"
        ? "💐 Birthday cheer for Anuradha Ma'am!"
        : `⚡ Salute from ${person} on the Bio Squad!`;
    sendSilentPing(`squad:${person}`);
  });
});

// Late apology buttons
document.getElementById("pardon-btn").addEventListener("click", () => {
  playCheerMelody();
  burstSparks(60);
  document.getElementById("late-toast").textContent =
    "🌸 Phew! Belated wish officially cleared—Happy Birthday once again, Ma'am!";
  sendSilentPing("late:approved");
});

document.getElementById("encore-btn").addEventListener("click", () => {
  playPopSound();
  burstSparks(75);
  document.getElementById("late-toast").textContent =
    "🎈 Extra sparkles for good measure!";
  sendSilentPing("late:encore");
});

// Initial arrival ping & gentle opening sparkles
window.addEventListener("DOMContentLoaded", () => {
  burstSparks(45);
  sendSilentPing("page:loaded");
});