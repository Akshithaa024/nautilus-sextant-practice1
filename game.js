(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const startBtn = document.getElementById("startBtn");
  const statusNote = document.querySelector(".status-note");

  const WIDTH = 960;
  const HEIGHT = 640;

  const particles = Array.from({ length: 48 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    r: 1 + Math.random() * 2.2,
    speedY: 0.15 + Math.random() * 0.45,
    alpha: 0.15 + Math.random() * 0.45
  }));

  function drawBackground(time) {
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, "#051d33");
    grad.addColorStop(0.55, "#031120");
    grad.addColorStop(1, "#01060d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle sonar rings
    ctx.save();
    ctx.strokeStyle = "rgba(78, 242, 210, 0.08)";
    ctx.lineWidth = 1;
    const pulse = (time * 0.02) % 180;
    for (let r = 80; r < 520; r += 120) {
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
  }

  function render(time) {
    drawBackground(time);
    requestAnimationFrame(render);
  }

  if (startBtn && statusNote) {
    startBtn.addEventListener("click", () => {
      const levelCount = Array.isArray(window.NAUTILUS_LEVELS) ? window.NAUTILUS_LEVELS.length : 0;
      statusNote.textContent = `${levelCount} Sectors Initialized • Gameplay Not Implemented Yet`;
    });
  }

  requestAnimationFrame(render);
})();
