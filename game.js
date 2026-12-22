(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const WIDTH = 960;
  const HEIGHT = 640;

  // Screen elements
  const screens = {
    main: document.getElementById("mainMenu"),
    levels: document.getElementById("levelSelectScreen"),
    howTo: document.getElementById("howToPlayScreen"),
    briefing: document.getElementById("sectorReadyScreen")
  };

  // Controls
  const playBtn = document.getElementById("playBtn");
  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const backFromLevelsBtn = document.getElementById("backFromLevelsBtn");
  const backFromHowToBtn = document.getElementById("backFromHowToBtn");
  const backToMenuBtn = document.getElementById("backToMenuBtn");
  const changeSectorBtn = document.getElementById("changeSectorBtn");

  const levelsGrid = document.getElementById("levelsGrid");
  const selectedSectorNote = document.getElementById("selectedSectorNote");
  const briefingCode = document.getElementById("briefingCode");
  const briefingTitle = document.getElementById("briefingTitle");
  const briefingDepth = document.getElementById("briefingDepth");
  const briefingDesc = document.getElementById("briefingDesc");

  const levels = Array.isArray(window.NAUTILUS_LEVELS) ? window.NAUTILUS_LEVELS : [];
  let selectedLevel = levels[0] || {
    id: 1,
    code: "G1006-01",
    name: "Twilight Shelf",
    depthMeters: 250,
    description: "Basic sextant bearing calibration in shallow abyssal currents."
  };

  // Animated bioluminescent particles
  const particles = Array.from({ length: 42 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    r: 1 + Math.random() * 2,
    speedY: 0.15 + Math.random() * 0.4,
    alpha: 0.15 + Math.random() * 0.45
  }));

  // Animated rising bubbles
  const bubbles = Array.from({ length: 28 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    r: 3 + Math.random() * 7,
    speedY: 0.45 + Math.random() * 0.9,
    swayOffset: Math.random() * Math.PI * 2,
    swayAmp: 0.25 + Math.random() * 0.45
  }));

  function showScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      if (!el) return;
      el.hidden = key !== targetKey;
    });
  }

  function updateSelectedNote() {
    if (!selectedSectorNote) return;
    const num = String(selectedLevel.id).padStart(2, "0");
    selectedSectorNote.textContent = `Selected: Sector ${num} • ${selectedLevel.name}`;
  }

  function openBriefing(level) {
    selectedLevel = level;
    updateSelectedNote();
    if (briefingCode) briefingCode.textContent = level.code;
    if (briefingTitle) briefingTitle.textContent = level.name;
    if (briefingDepth) briefingDepth.textContent = `Depth: ${level.depthMeters}m`;
    if (briefingDesc) briefingDesc.textContent = level.description;
    showScreen("briefing");
  }

  function renderLevelCards() {
    if (!levelsGrid) return;
    levelsGrid.innerHTML = "";
    levels.forEach((level) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" + (level.id === selectedLevel.id ? " selected" : "");
      card.setAttribute("role", "listitem");
      card.innerHTML = `
        <div class="level-meta">
          <span>${level.code}</span>
          <span>${level.depthMeters}m</span>
        </div>
        <div class="level-name">${level.name}</div>
        <div class="level-desc">${level.description}</div>
      `;
      card.addEventListener("click", () => {
        openBriefing(level);
      });
      levelsGrid.appendChild(card);
    });
  }

  function drawUnderwaterScene(time) {
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, "#06233d");
    grad.addColorStop(0.55, "#031222");
    grad.addColorStop(1, "#01060d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle surface light rays
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const x = 160 + i * 210 + Math.sin(time * 0.0004 + i) * 20;
      const rayGrad = ctx.createLinearGradient(x, 0, x + 70, HEIGHT * 0.75);
      rayGrad.addColorStop(0, "rgba(78, 242, 210, 0.06)");
      rayGrad.addColorStop(1, "rgba(78, 242, 210, 0)");
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(x - 35, 0);
      ctx.lineTo(x + 45, 0);
      ctx.lineTo(x + 150, HEIGHT * 0.78);
      ctx.lineTo(x - 95, HEIGHT * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Pulsing sonar rings
    ctx.save();
    ctx.strokeStyle = "rgba(78, 242, 210, 0.09)";
    ctx.lineWidth = 1.2;
    const pulse = (time * 0.025) % 180;
    for (let r = 80; r < 540; r += 120) {
      ctx.beginPath();
      ctx.arc(WIDTH / 2, HEIGHT / 2, r + pulse * 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Bioluminescent particles
    for (const p of particles) {
      p.y -= p.speedY;
      if (p.y < -4) {
        p.y = HEIGHT + 4;
        p.x = Math.random() * WIDTH;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(78, 242, 210, ${p.alpha})`;
      ctx.fill();
    }

    // Animated rising bubbles
    for (const b of bubbles) {
      b.y -= b.speedY;
      b.x += Math.sin(time * 0.002 + b.swayOffset) * b.swayAmp;
      if (b.y < -b.r * 2) {
        b.y = HEIGHT + b.r * 2;
        b.x = Math.random() * WIDTH;
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(160, 248, 236, 0.38)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "rgba(78, 242, 210, 0.06)";
      ctx.fill();

      // Specular highlight
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, Math.max(1, b.r * 0.24), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(228, 243, 248, 0.55)";
      ctx.fill();
      ctx.restore();
    }
  }

  function render(time) {
    drawUnderwaterScene(time);
    requestAnimationFrame(render);
  }

  // Menu event listeners
  if (playBtn) {
    playBtn.addEventListener("click", () => openBriefing(selectedLevel));
  }
  if (levelSelectBtn) {
    levelSelectBtn.addEventListener("click", () => {
      renderLevelCards();
      showScreen("levels");
    });
  }
  if (howToPlayBtn) {
    howToPlayBtn.addEventListener("click", () => showScreen("howTo"));
  }
  if (backFromLevelsBtn) {
    backFromLevelsBtn.addEventListener("click", () => showScreen("main"));
  }
  if (backFromHowToBtn) {
    backFromHowToBtn.addEventListener("click", () => showScreen("main"));
  }
  if (backToMenuBtn) {
    backToMenuBtn.addEventListener("click", () => showScreen("main"));
  }
  if (changeSectorBtn) {
    changeSectorBtn.addEventListener("click", () => {
      renderLevelCards();
      showScreen("levels");
    });
  }

  updateSelectedNote();
  showScreen("main");
  requestAnimationFrame(render);
})();
