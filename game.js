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

  // HUD elements
  const hudLevel = document.getElementById("hudLevel");
  const hudBallast = document.getElementById("hudBallast");
  const hudTemp = document.getElementById("hudTemp");
  const hudPressure = document.getElementById("hudPressure");
  const hudMirror = document.getElementById("hudMirror");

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

  // Glowing thermal vents along the trench floor
  const thermalVents = [
    { x: 155, y: HEIGHT - 58, width: 34, height: 64, phase: 0.2 },
    { x: 465, y: HEIGHT - 48, width: 44, height: 76, phase: 1.7 },
    { x: 785, y: HEIGHT - 62, width: 38, height: 68, phase: 3.1 }
  ];

  // Rising thermal plume embers
  const ventPlumes = Array.from({ length: 36 }, (_, idx) => {
    const vent = thermalVents[idx % thermalVents.length];
    return {
      vent,
      x: vent.x + (Math.random() - 0.5) * 18,
      y: vent.y - Math.random() * 140,
      r: 1.4 + Math.random() * 2.6,
      speedY: 0.55 + Math.random() * 0.85,
      alpha: 0.25 + Math.random() * 0.55
    };
  });

  // Moving shoals of bioluminescent fish
  const shoals = [
    { x: 120, y: 210, speedX: 0.45, count: 9, dir: 1, phase: 0 },
    { x: 780, y: 340, speedX: -0.38, count: 7, dir: -1, phase: 2.1 }
  ];

  function updateHud() {
    const num = String(selectedLevel.id).padStart(2, "0");
    const pressureMPa = (selectedLevel.depthMeters * 0.01).toFixed(1);
    const tempC = Math.max(1.4, 5.2 - selectedLevel.depthMeters * 0.0008).toFixed(1);
    if (hudLevel) hudLevel.textContent = `${num} • ${selectedLevel.name}`;
    if (hudBallast) hudBallast.textContent = "50%";
    if (hudTemp) hudTemp.textContent = `${tempC}°C`;
    if (hudPressure) hudPressure.textContent = `${pressureMPa} MPa`;
    if (hudMirror) hudMirror.textContent = "0° / 45°";
  }

  function showScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      if (!el) return;
      el.hidden = key !== targetKey;
    });
  }

  function updateSelectedNote() {
    if (selectedSectorNote) {
      const num = String(selectedLevel.id).padStart(2, "0");
      selectedSectorNote.textContent = `Selected: Sector ${num} • ${selectedLevel.name}`;
    }
    updateHud();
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

    // Moving shoals of bioluminescent fish
    for (const shoal of shoals) {
      shoal.x += shoal.speedX;
      if (shoal.dir > 0 && shoal.x > WIDTH + 110) shoal.x = -110;
      if (shoal.dir < 0 && shoal.x < -110) shoal.x = WIDTH + 110;

      for (let i = 0; i < shoal.count; i++) {
        const fx = shoal.x - shoal.dir * (i * 14 + (i % 3) * 6);
        const fy = shoal.y + Math.sin(time * 0.003 + shoal.phase + i * 0.7) * 14 + ((i % 3) - 1) * 9;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(shoal.dir, 1);
        ctx.fillStyle = "rgba(78, 242, 210, 0.35)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-10, -3);
        ctx.lineTo(-10, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Underwater trench silhouettes & seafloor rocks
    ctx.save();
    ctx.fillStyle = "#020b15";
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);
    ctx.lineTo(0, HEIGHT - 95);
    ctx.lineTo(85, HEIGHT - 72);
    ctx.lineTo(155, HEIGHT - 58);
    ctx.lineTo(250, HEIGHT - 84);
    ctx.lineTo(360, HEIGHT - 52);
    ctx.lineTo(465, HEIGHT - 48);
    ctx.lineTo(590, HEIGHT - 78);
    ctx.lineTo(705, HEIGHT - 54);
    ctx.lineTo(785, HEIGHT - 62);
    ctx.lineTo(890, HEIGHT - 88);
    ctx.lineTo(WIDTH, HEIGHT - 70);
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Glowing thermal vents
    for (const vent of thermalVents) {
      const glowPulse = 0.55 + 0.45 * Math.sin(time * 0.003 + vent.phase);
      const glowGrad = ctx.createRadialGradient(vent.x, vent.y, 4, vent.x, vent.y - 12, 85);
      glowGrad.addColorStop(0, `rgba(255, 140, 66, ${0.42 * glowPulse})`);
      glowGrad.addColorStop(0.5, `rgba(212, 168, 83, ${0.16 * glowPulse})`);
      glowGrad.addColorStop(1, "rgba(255, 140, 66, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(vent.x, vent.y - 10, 85, 0, Math.PI * 2);
      ctx.fill();

      // Vent chimney rock
      ctx.fillStyle = "#081826";
      ctx.beginPath();
      ctx.moveTo(vent.x - vent.width * 0.5, vent.y + vent.height * 0.6);
      ctx.lineTo(vent.x - vent.width * 0.28, vent.y);
      ctx.lineTo(vent.x + vent.width * 0.28, vent.y);
      ctx.lineTo(vent.x + vent.width * 0.5, vent.y + vent.height * 0.6);
      ctx.closePath();
      ctx.fill();

      // Glowing vent rim
      ctx.strokeStyle = `rgba(255, 165, 80, ${0.65 * glowPulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vent.x - vent.width * 0.26, vent.y);
      ctx.lineTo(vent.x + vent.width * 0.26, vent.y);
      ctx.stroke();
    }

    // Rising thermal plume embers
    for (const ember of ventPlumes) {
      ember.y -= ember.speedY;
      ember.x += Math.sin(time * 0.004 + ember.y * 0.05) * 0.35;
      if (ember.y < ember.vent.y - 150) {
        ember.y = ember.vent.y - 2;
        ember.x = ember.vent.x + (Math.random() - 0.5) * 16;
      }
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 170, 90, ${ember.alpha})`;
      ctx.fill();
    }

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
