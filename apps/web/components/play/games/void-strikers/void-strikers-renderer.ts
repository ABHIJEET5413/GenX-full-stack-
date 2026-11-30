import type { VoidState } from './void-strikers-engine';

export function drawVoidScene(ctx: CanvasRenderingContext2D, st: VoidState): void {
  ctx.save();
  if (st.shake > 0.01) {
    ctx.translate((Math.random() - 0.5) * st.shake * 18, (Math.random() - 0.5) * st.shake * 18);
  }
  const bg = ctx.createRadialGradient(st.w * 0.5, st.h * 0.3, 40, st.w * 0.5, st.h * 0.5, st.w * 0.85);
  bg.addColorStop(0, '#17153b');
  bg.addColorStop(0.55, '#090d22');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, st.w, st.h);

  for (const s of st.stars) {
    ctx.fillStyle = `rgba(224,242,254,${s.alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of st.pickups) {
    ctx.fillStyle = p.kind === 'COIN' ? '#facc15' : p.kind === 'SHIELD' ? '#34d399' : '#a855f7';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.kind === 'COIN' ? '$' : p.kind === 'SHIELD' ? '+' : 'W', p.x, p.y + 4);
  }

  for (const b of st.bolts) {
    ctx.fillStyle = b.color;
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(b.x - 2.5, b.y - 9, 5, 18, 3);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  for (const e of st.enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);
    if (e.kind === 'BOSS') {
      ctx.fillStyle = '#312e81';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(54, -8);
      ctx.lineTo(38, 34);
      ctx.lineTo(-38, 34);
      ctx.lineTo(-54, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(0, 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(15,23,42,0.85)';
      ctx.fillRect(-46, -48, 92, 7);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-46, -48, 92 * Math.max(0, e.hp / e.maxHp), 7);
    } else {
      ctx.fillStyle = e.kind === 'INTERCEPTOR' ? '#7c3aed' : '#e11d48';
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, e.radius);
      ctx.lineTo(e.radius, -e.radius * 0.7);
      ctx.lineTo(0, -e.radius * 0.25);
      ctx.lineTo(-e.radius, -e.radius * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (st.invuln <= 0 || Math.floor(st.elapsedMs / 80) % 2 === 0) {
    ctx.save();
    ctx.translate(st.px, st.py);
    ctx.rotate(st.tilt);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-8, 18);
    ctx.lineTo(0, 32 + Math.random() * 10);
    ctx.lineTo(8, 18);
    ctx.closePath();
    ctx.fill();
    const shipGrad = ctx.createLinearGradient(0, -26, 0, 22);
    shipGrad.addColorStop(0, '#f8fafc');
    shipGrad.addColorStop(0.5, '#38bdf8');
    shipGrad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = shipGrad;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(26, 18);
    ctx.lineTo(10, 14);
    ctx.lineTo(0, 22);
    ctx.lineTo(-10, 14);
    ctx.lineTo(-26, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, -4, 5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const sp of st.sparks) {
    ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
