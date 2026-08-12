/* ==========================================================================
   IT QUIZZER - INTERACTIVE 3D UI & MOUSE TILT PARALLAX ENGINE
   ========================================================================== */

(function () {
  'use me';

  // 1. Dynamic 3D Mouse Parallax Tilt Handler
  function init3DTilt() {
    const tiltTargets = document.querySelectorAll('.glass-card, .solid-card, .stat-card, .registration-warning-box, .modal-container');

    tiltTargets.forEach((card) => {
      if (card.dataset.tiltInitialized) return;
      card.dataset.tiltInitialized = 'true';
      card.style.transition = 'transform 0.15s ease-out, box-shadow 0.15s ease-out';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // mouse x relative to card
        const y = e.clientY - rect.top;  // mouse y relative to card

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Calculate rotation angles (max 8 degrees)
        const rotateX = ((centerY - y) / centerY) * 6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px) translateZ(10px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.5s ease-out, box-shadow 0.5s ease-out';
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) translateZ(0px)';
      });
    });
  }

  // 2. Interactive Button Ripple Effect
  function initButtonRipples() {
    document.querySelectorAll('.btn').forEach((btn) => {
      if (btn.dataset.rippleInitialized) return;
      btn.dataset.rippleInitialized = 'true';

      btn.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const circle = document.createElement('span');
        const diameter = Math.max(rect.width, rect.height);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${e.clientX - rect.left - radius}px`;
        circle.style.top = `${e.clientY - rect.top - radius}px`;
        circle.classList.add('ui-3d-ripple');

        const existingRipple = this.querySelector('.ui-3d-ripple');
        if (existingRipple) existingRipple.remove();

        this.appendChild(circle);
      });
    });
  }

  // 3. Spawns Subtle Ambient Floating 3D Particles
  function create3DParticleCanvas() {
    if (document.getElementById('ui-3d-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'ui-3d-canvas';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '-1';
    canvas.style.opacity = '0.6';
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const numParticles = Math.min(Math.floor(window.innerWidth / 30), 45);
    const particles = [];

    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 3 + 0.5,
        radius: Math.random() * 2.5 + 1,
        color: i % 3 === 0 ? 'rgba(37, 99, 235, ' : i % 3 === 1 ? 'rgba(8, 145, 178, ' : 'rgba(245, 158, 11, ',
        opacity: Math.random() * 0.4 + 0.15,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        pulseSpeed: Math.random() * 0.02 + 0.005
      });
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        p.opacity += Math.sin(Date.now() * p.pulseSpeed) * 0.003;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * p.z, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.max(0.1, Math.min(0.6, p.opacity)) + ')';
        ctx.shadowBlur = 10 * p.z;
        ctx.shadowColor = p.color + '0.8)';
        ctx.fill();
      });

      requestAnimationFrame(animate);
    }

    animate();
  }

  // Initialize on DOM Ready & Dynamic Observer
  document.addEventListener('DOMContentLoaded', () => {
    init3DTilt();
    initButtonRipples();
    create3DParticleCanvas();

    // Re-initialize for dynamic DOM additions
    const observer = new MutationObserver(() => {
      init3DTilt();
      initButtonRipples();
    });

    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
