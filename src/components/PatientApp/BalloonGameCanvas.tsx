import React, { useEffect, useRef } from 'react';

interface BalloonGameCanvasProps {
  realtimePressure: number;
  phase: 'inhale' | 'hold' | 'exhale' | 'rest';
  targetPressure: number;
}

export const BalloonGameCanvas: React.FC<BalloonGameCanvasProps> = ({
  realtimePressure,
  phase,
  targetPressure,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const altitudeRef = useRef<number>(180); // Y position (lower Y = higher altitude)

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sky Background (Soft Cyan/Sky Blue)
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#e0f2fe'); // sky-100
      grad.addColorStop(0.6, '#f0f9ff'); // sky-50
      grad.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Optimal Green Target Altitude Zone (Y: 80 to 140)
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fillRect(0, 80, canvas.width, 60);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(0, 80, canvas.width, 60);
      ctx.setLineDash([]);

      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.fillStyle = '#059669';
      ctx.fillText('☁️ 最佳呼吸高能航行带 (目标区)', 15, 95);

      // Smooth altitude movement based on pressure
      // Inhale lifts balloon up; Exhale gently descends
      let targetY = 220;
      if (phase === 'inhale') {
        const factor = Math.min(1.2, realtimePressure / Math.max(1, targetPressure));
        targetY = 220 - factor * 120; // Lifts into 100 zone
      } else if (phase === 'hold') {
        targetY = 110; // Holds steadily in target zone
      } else if (phase === 'exhale') {
        const factor = Math.min(1.2, realtimePressure / Math.max(1, targetPressure));
        targetY = 110 + (1 - factor) * 80;
      }

      altitudeRef.current += (targetY - altitudeRef.current) * 0.08;
      const balloonY = altitudeRef.current;

      // Draw Clouds in background
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(80, 160, 25, 0, Math.PI * 2);
      ctx.arc(110, 150, 35, 0, Math.PI * 2);
      ctx.arc(140, 160, 25, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(480, 200, 30, 0, Math.PI * 2);
      ctx.arc(510, 190, 40, 0, Math.PI * 2);
      ctx.arc(540, 200, 30, 0, Math.PI * 2);
      ctx.fill();

      // Draw Hot Air Balloon
      const balloonX = canvas.width / 2;

      // Balloon Envelope (Vibrant Coral/Cyan Stripes)
      ctx.save();
      ctx.translate(balloonX, balloonY);

      // Envelope shadow/glow
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fillStyle = '#38904a';
      ctx.fill();

      // Inner stripes
      ctx.beginPath();
      ctx.arc(-10, 0, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#6ebb7a';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(10, 0, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#38904a';
      ctx.fill();

      // Basket Ropes
      ctx.beginPath();
      ctx.moveTo(-15, 30);
      ctx.lineTo(-10, 52);
      ctx.moveTo(15, 30);
      ctx.lineTo(10, 52);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Basket
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-14, 52, 28, 18);
      ctx.strokeStyle = '#78350f';
      ctx.strokeRect(-14, 52, 28, 18);

      // Flame glow when inhaling
      if (phase === 'inhale' && realtimePressure > 3) {
        ctx.beginPath();
        ctx.arc(0, 38, 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(249, 115, 22, 0.8)';
        ctx.fill();
      }

      ctx.restore();

      // Altitude readout text
      const isTargetHit = balloonY >= 80 && balloonY <= 140;
      ctx.font = 'bold 15px "PingFang SC", sans-serif';
      ctx.fillStyle = isTargetHit ? '#059669' : '#0369a1';
      ctx.textAlign = 'center';
      ctx.fillText(
        isTargetHit ? '✨ 完美！热气球平稳航行在黄金肺扩张区' : '控感呼吸，使热气球维持在绿色带内',
        canvas.width / 2,
        40
      );

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [realtimePressure, phase, targetPressure]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-sky-200 shadow-inner bg-sky-50">
      <canvas
        ref={canvasRef}
        width={600}
        height={320}
        className="w-full h-[320px] object-cover"
      />
    </div>
  );
};
