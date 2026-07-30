import React, { useEffect, useRef } from 'react';

interface DandelionGameCanvasProps {
  realtimePressure: number; // cmH2O
  phase: 'inhale' | 'hold' | 'exhale' | 'rest';
  targetPressure: number;
}

interface Seed {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
}

export const DandelionGameCanvas: React.FC<DandelionGameCanvasProps> = ({
  realtimePressure,
  phase,
  targetPressure,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seedsRef = useRef<Seed[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    // Initialize seeds on dandelion head if empty
    if (seedsRef.current.length === 0) {
      for (let i = 0; i < 40; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 25;
        seedsRef.current.push({
          x: 180 + Math.cos(angle) * dist,
          y: 200 + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
          size: 2 + Math.random() * 2,
          alpha: 0.9,
          rotation: Math.random() * Math.PI * 2,
        });
      }
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background Soft Field Gradient (Calm Teal/Green)
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#f0fdfa'); // teal-50
      grad.addColorStop(1, '#ccfbf1'); // teal-100
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Dandelion Stem
      ctx.beginPath();
      ctx.moveTo(180, 200);
      ctx.quadraticCurveTo(175, 280, 170, 360);
      ctx.strokeStyle = '#0d9488'; // teal-600
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Draw Dandelion Central Receptacle
      ctx.beginPath();
      ctx.arc(180, 200, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#0f766e';
      ctx.fill();

      // If user is exhaling with sufficient pressure, propel seeds!
      const isBlowing = phase === 'exhale' && realtimePressure > 4;
      const windForce = isBlowing ? Math.min(12, (realtimePressure / Math.max(1, targetPressure)) * 8) : 0;

      // Update & Draw Seeds
      seedsRef.current.forEach((seed, idx) => {
        if (isBlowing && seed.vx === 0 && seed.vy === 0) {
          // Detach seed!
          seed.vx = 2 + Math.random() * windForce;
          seed.vy = -1 - Math.random() * 2;
        }

        if (seed.vx !== 0 || seed.vy !== 0) {
          seed.x += seed.vx;
          seed.y += seed.vy + Math.sin(Date.now() * 0.005 + idx) * 0.5;
          seed.alpha = Math.max(0, seed.alpha - 0.002);

          // Recycle seed if blown away
          if (seed.x > canvas.width + 20 || seed.alpha <= 0) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * 25;
            seed.x = 180 + Math.cos(angle) * dist;
            seed.y = 200 + Math.sin(angle) * dist;
            seed.vx = 0;
            seed.vy = 0;
            seed.alpha = 0.9;
          }
        }

        // Render Individual Seed & Fluff
        ctx.save();
        ctx.globalAlpha = seed.alpha;
        ctx.translate(seed.x, seed.y);

        // Seed Stalk
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, 6);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Fluff Parachute
        ctx.beginPath();
        for (let a = 0; a < 8; a++) {
          const rad = (a / 8) * Math.PI * 2;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(rad) * 10, Math.sin(rad) * 10);
        }
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
      });

      // Air flow visual rays when blowing
      if (isBlowing) {
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const startY = 170 + i * 15;
          ctx.moveTo(120, startY);
          ctx.lineTo(120 + windForce * 30, startY + Math.sin(Date.now() * 0.01 + i) * 10);
        }
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.4)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Instruction Text Banner
      ctx.font = 'bold 16px "PingFang SC", sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.textAlign = 'center';

      if (phase === 'exhale') {
        ctx.fillText(`匀速长呼气，吹飞蒲公英 (当前压强: ${realtimePressure} cmH₂O)`, canvas.width / 2, 40);
      } else if (phase === 'inhale') {
        ctx.fillText(`深吸气准备... 为下一次呼气充盈肺容积`, canvas.width / 2, 40);
      } else {
        ctx.fillText(`保持平稳呼吸... 准备开始游戏`, canvas.width / 2, 40);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [realtimePressure, phase, targetPressure]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-teal-200 shadow-inner bg-teal-50">
      <canvas
        ref={canvasRef}
        width={600}
        height={380}
        className="w-full h-[320px] object-cover"
      />
      
      {/* Target Pressure Visual Corridor Overlay */}
      <div className="absolute bottom-3 left-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl border border-teal-100 flex items-center justify-between text-xs">
        <span className="text-teal-800 font-medium">呼气风力:</span>
        <div className="flex-1 mx-4 h-3 bg-teal-100 rounded-full overflow-hidden relative">
          {/* Target Zone */}
          <div 
            className="absolute h-full bg-teal-300/60 border-x border-teal-500"
            style={{
              left: `${Math.min(90, (targetPressure / 60) * 100 - 10)}%`,
              width: '20%',
            }}
          />
          {/* Current Bar */}
          <div 
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-100"
            style={{ width: `${Math.min(100, (realtimePressure / 60) * 100)}%` }}
          />
        </div>
        <span className="font-mono font-bold text-teal-700">
          {realtimePressure} / {targetPressure} cmH₂O
        </span>
      </div>
    </div>
  );
};
