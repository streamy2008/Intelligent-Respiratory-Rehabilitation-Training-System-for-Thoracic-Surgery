import React, { useEffect, useRef } from 'react';

interface KoiGameCanvasProps {
  realtimePressure: number;
  phase: 'inhale' | 'hold' | 'exhale' | 'rest';
  targetPressure: number;
}

export const KoiGameCanvas: React.FC<KoiGameCanvasProps> = ({
  realtimePressure,
  phase,
  targetPressure,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const koiYRef = useRef<number>(180);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Water Stream Gradient (Deep Oceanic Turquoise)
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#ecfeff'); // cyan-50
      grad.addColorStop(0.5, '#cffafe'); // cyan-100
      grad.addColorStop(1, '#a5f3fc');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Target Depth Stream Channel (Y: 100 to 160)
      ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.fillRect(0, 100, canvas.width, 60);
      ctx.strokeStyle = 'rgba(8, 145, 178, 0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, 100, canvas.width, 60);

      // Update Koi Y based on respiratory pressure
      let targetY = 180;
      if (phase === 'inhale') {
        targetY = 220 - Math.min(1.2, realtimePressure / Math.max(1, targetPressure)) * 100;
      } else if (phase === 'exhale' || phase === 'hold') {
        targetY = 130 + Math.sin(Date.now() * 0.003) * 10;
      }

      koiYRef.current += (targetY - koiYRef.current) * 0.07;
      const koiY = koiYRef.current;

      // Draw Swimming Koi
      const koiX = canvas.width / 2;

      ctx.save();
      ctx.translate(koiX, koiY);

      // Body (Golden Orange)
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();

      // Head
      ctx.beginPath();
      ctx.arc(22, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#ea580c';
      ctx.fill();

      // Tail
      ctx.beginPath();
      const tailWiggle = Math.sin(Date.now() * 0.01) * 8;
      ctx.moveTo(-32, 0);
      ctx.lineTo(-50, -12 + tailWiggle);
      ctx.lineTo(-44, 0);
      ctx.lineTo(-50, 12 + tailWiggle);
      ctx.fillStyle = '#fdba74';
      ctx.fill();

      // Eye
      ctx.beginPath();
      ctx.arc(24, -4, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();

      ctx.restore();

      // Water Ripple Ring Effect
      if (realtimePressure > 5) {
        ctx.beginPath();
        ctx.arc(koiX, koiY, 40 + (Date.now() % 500) * 0.1, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Title Banner
      ctx.font = 'bold 15px "PingFang SC", sans-serif';
      ctx.fillStyle = '#0e7490';
      ctx.textAlign = 'center';
      ctx.fillText('🐠 匀速呼吸引导锦鲤畅游于最佳恢复水域', canvas.width / 2, 38);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [realtimePressure, phase, targetPressure]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-cyan-200 shadow-inner bg-cyan-50">
      <canvas
        ref={canvasRef}
        width={600}
        height={320}
        className="w-full h-[320px] object-cover"
      />
    </div>
  );
};
