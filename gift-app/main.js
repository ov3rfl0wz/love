import "./style.css";
import { CONFIG } from "./config.js";

/* ---------- Имена ---------- */
document.getElementById("her-name").textContent = CONFIG.herName;
document.querySelectorAll(".her-name-2").forEach(el => el.textContent = CONFIG.herName);

/* ---------- Навигация между экранами ---------- */
document.querySelectorAll("[data-go]").forEach(btn => {
  btn.addEventListener("click", () => showScreen(btn.dataset.go));
});
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0, 0);
}

/* ---------- Печатающееся письмо ---------- */
const letterEl = document.getElementById("letter-text");
let typed = false;
const wishObserver = new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !typed) { typed = true; typeText(letterEl, CONFIG.letter); }
});
wishObserver.observe(document.getElementById("screen-wish"));

function typeText(el, text) {
  el.textContent = "";
  let i = 0;
  const t = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length) clearInterval(t);
  }, 35);
}

/* ---------- Галерея воспоминаний ---------- */
const gallery = document.getElementById("gallery");
const memCounter = document.getElementById("mem-counter");
let memIdx = 0;
function renderMemory() {
  const m = CONFIG.memories[memIdx];
  gallery.innerHTML = m.photo
    ? `<img src="${m.photo}" alt=""><div class="mem-text">${m.text}</div>`
    : `<div class="mem-emoji">${m.emoji}</div><div class="mem-text">${m.text}</div>`;
  memCounter.textContent = `${memIdx + 1} / ${CONFIG.memories.length}`;
}
document.getElementById("mem-prev").onclick = () => { memIdx = (memIdx - 1 + CONFIG.memories.length) % CONFIG.memories.length; renderMemory(); };
document.getElementById("mem-next").onclick = () => { memIdx = (memIdx + 1) % CONFIG.memories.length; renderMemory(); };
renderMemory();

/* ---------- Викторина ---------- */
const quizBox = document.getElementById("quiz-box");
const quizResult = document.getElementById("quiz-result");
const quizScoreText = document.getElementById("quiz-score-text");
let qIdx = 0, score = 0;

function renderQuestion() {
  const item = CONFIG.quiz[qIdx];
  quizBox.innerHTML = `<p class="quiz-q">${qIdx + 1}. ${item.q}</p>`;
  item.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "quiz-opt";
    b.textContent = opt;
    b.onclick = () => {
      if (i === item.answer) { score++; b.classList.add("correct"); }
      else { b.classList.add("wrong"); quizBox.children[item.options.length].classList.add("correct"); }
      [...quizBox.querySelectorAll(".quiz-opt")].forEach(x => x.disabled = true);
      setTimeout(() => {
        qIdx++;
        if (qIdx < CONFIG.quiz.length) renderQuestion();
        else finishQuiz();
      }, 900);
    };
    quizBox.appendChild(b);
  });
}
function finishQuiz() {
  quizBox.innerHTML = "";
  const n = CONFIG.quiz.length;
  quizScoreText.textContent = score === n
    ? `Идеально! ${n}/${n} — ты читаешь мои мысли 🥹`
    : `${score} из ${n} — но я всё равно тебя люблю 😌`;
  quizResult.classList.remove("hidden");
}
renderQuestion();

/* ---------- Подарок ---------- */
const giftBox = document.getElementById("gift-box");
const giftHint = document.getElementById("gift-hint");
const giftReveal = document.getElementById("gift-reveal");
let clicks = 0;
giftBox.onclick = () => {
  clicks++;
  giftBox.classList.remove("shake");
  void giftBox.offsetWidth; // рестарт анимации
  giftBox.classList.add("shake");
  if (clicks < 3) {
    giftHint.textContent = ["Стучит…", "Ещё разик!", "Открывается!"][clicks];
  } else {
    giftBox.textContent = "💝";
    giftHint.textContent = "";
    document.getElementById("gift-text").textContent = CONFIG.giftText;
    giftReveal.classList.remove("hidden");
    burstHearts();
  }
};

/* ---------- Обратный отсчёт ---------- */
const target = new Date(CONFIG.newYear).getTime();
function tick() {
  const diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24,
        m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
  cd_d.textContent = d; cd_h.textContent = h; cd_m.textContent = m; cd_s.textContent = s;
}
tick(); setInterval(tick, 1000);

/* ---------- Снег ---------- */
const snow = document.getElementById("snow");
const sctx = snow.getContext("2d");
let flakes = [];
function resizeSnow() {
  snow.width = innerWidth; snow.height = innerHeight;
  flakes = Array.from({ length: Math.min(160, innerWidth / 8) }, () => ({
    x: Math.random() * snow.width, y: Math.random() * snow.height,
    r: 1 + Math.random() * 3, v: .4 + Math.random() * 1.2, w: Math.random() * 2 * Math.PI,
  }));
}
addEventListener("resize", resizeSnow); resizeSnow();
(function snowLoop() {
  sctx.clearRect(0, 0, snow.width, snow.height);
  sctx.fillStyle = "rgba(255,255,255,.8)";
  for (const f of flakes) {
    f.y += f.v; f.w += 0.01; f.x += Math.sin(f.w) * .5;
    if (f.y > snow.height) { f.y = -5; f.x = Math.random() * snow.width; }
    sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 7); sctx.fill();
  }
  requestAnimationFrame(snowLoop);
})();

/* ---------- Сердечки и салют ---------- */
function burstHearts() { spawnParticles("❤️", 24); }
document.getElementById("fireworks-btn").onclick = () => {
  spawnParticles("✨", 40); spawnParticles("🎆", 12);
};
function spawnParticles(char, count) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.textContent = char;
    Object.assign(p.style, {
      position: "fixed", left: "50%", top: "55%", fontSize: 14 + Math.random() * 22 + "px",
      pointerEvents: "none", zIndex: 9, transition: "all " + (1 + Math.random()) + "s ease-out",
    });
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      const a = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 260;
      p.style.transform = `translate(${Math.cos(a) * dist}px, ${Math.sin(a) * dist - 120}px) rotate(${Math.random()*360}deg)`;
      p.style.opacity = "0";
    });
    setTimeout(() => p.remove(), 2200);
  }
}
