import React, { useEffect, useRef } from 'react';

interface ParticleSphereProps {
  className?: string;
  size?: number;
}

export const ParticleSphere: React.FC<ParticleSphereProps> = ({ 
  className = '', 
  size = 480 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = size);
    let height = (canvas.height = size);
    const radius = size * 0.38;
    const count = 900;

    // Create 3D spherical particle points
    const particles: { x: number; y: number; z: number; origX: number; origY: number; origZ: number; color: string; size: number }[] = [];

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;

      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      // Color distribution: mostly teal-cyan (#00827c, #cbfffc), subtle white (#ffffff), and edge lavender-pink (#fde9ff)
      const rand = Math.random();
      let color = 'rgba(0, 130, 124, 0.7)';
      let ptSize = 1.2;

      if (rand > 0.85) {
        color = 'rgba(253, 233, 255, 0.85)'; // Lavender Phosphor
        ptSize = 1.6;
      } else if (rand > 0.55) {
        color = 'rgba(203, 255, 252, 0.75)'; // Aurora Aqua
        ptSize = 1.3;
      } else if (rand > 0.35) {
        color = 'rgba(255, 255, 255, 0.6)'; // Platinum White
        ptSize = 1.0;
      }

      particles.push({
        x,
        y,
        z,
        origX: x,
        origY: y,
        origZ: z,
        color,
        size: ptSize
      });
    }

    let angleX = 0.002;
    let angleY = 0.003;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const fov = size * 0.75;

      // Rotate and draw
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Rotate Y
        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;

        // Rotate X
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        p.x = x1;
        p.y = y2;
        p.z = z2;

        // Perspective projection
        const scale = fov / (fov + z2);
        const projX = p.x * scale + centerX;
        const projY = p.y * scale + centerY;

        // Alpha based on depth
        const alpha = Math.max(0.15, Math.min(1, (z2 + radius) / (2 * radius)));

        ctx.beginPath();
        ctx.arc(projX, projY, Math.max(0.5, p.size * scale), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1.0;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [size]);

  return (
    <div className={`relative flex items-center justify-center pointer-events-none select-none ${className}`}>
      <canvas 
        ref={canvasRef} 
        width={size} 
        height={size} 
        className="max-w-full h-auto"
      />
    </div>
  );
};
