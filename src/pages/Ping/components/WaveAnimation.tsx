import React, { useRef, useEffect } from 'react';
import anime from 'animejs';

interface WaveAnimationProps {
  isConnected: boolean;
  isRunning: boolean;
  currentPing: number;
}

const WaveAnimation: React.FC<WaveAnimationProps> = ({ isConnected, isRunning, currentPing }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<{ phase: number; amplitude: number; speed: number }>({
    phase: 0,
    amplitude: 0,
    speed: 0.02,
  });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const anim = animationRef.current;
    if (isRunning) {
      anime({
        targets: anim,
        amplitude: isConnected ? [0, 1] : [0, 0.5],
        speed: isConnected ? 0.02 : 0.035,
        duration: 1000,
        easing: 'easeOutCubic',
      });
    } else {
      anime({
        targets: anim,
        amplitude: 0,
        speed: 0.01,
        duration: 800,
        easing: 'easeOutCubic',
      });
    }

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (anim.amplitude < 0.01) {
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      anim.phase += anim.speed;

      const connectedColors = [
        'rgba(6, 182, 212, 0.5)',
        'rgba(59, 130, 246, 0.25)',
        'rgba(139, 92, 246, 0.15)',
      ];
      const disconnectedColors = [
        'rgba(244, 63, 94, 0.5)',
        'rgba(239, 68, 68, 0.25)',
        'rgba(190, 24, 93, 0.15)',
      ];

      const colors = isConnected ? connectedColors : disconnectedColors;

      // Draw 3 layered waves (smoother, more organic)
      for (let layer = 0; layer < 3; layer++) {
        const layerAmplitude = anim.amplitude * (18 - layer * 4);
        const layerPhase = anim.phase + layer * 0.7;
        const freq = 2 + layer * 0.4;
        const yOffset = h * 0.52 + layer * 6;

        ctx.beginPath();
        ctx.moveTo(0, yOffset);

        for (let x = 0; x <= w; x += 2) {
          const normalizedX = x / w;
          const y = yOffset
            + Math.sin(normalizedX * Math.PI * freq + layerPhase) * layerAmplitude
            + Math.sin(normalizedX * Math.PI * (freq * 1.6) + layerPhase * 1.2) * layerAmplitude * 0.25
            + Math.cos(normalizedX * Math.PI * (freq * 0.5) + layerPhase * 0.7) * layerAmplitude * 0.15;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, yOffset - 30, 0, h);
        gradient.addColorStop(0, colors[layer]);
        gradient.addColorStop(0.7, 'rgba(0,0,0,0.02)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      // Glowing line on top wave
      const glowAmplitude = anim.amplitude * 18;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const normalizedX = x / w;
        const y = h * 0.52
          + Math.sin(normalizedX * Math.PI * 2 + anim.phase) * glowAmplitude
          + Math.sin(normalizedX * Math.PI * 3.2 + anim.phase * 1.2) * glowAmplitude * 0.25
          + Math.cos(normalizedX * Math.PI * 1 + anim.phase * 0.7) * glowAmplitude * 0.15;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isConnected ? 'rgba(6, 182, 212, 0.7)' : 'rgba(244, 63, 94, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = isConnected ? '#06b6d4' : '#f43f5e';
      ctx.shadowBlur = 15;
      ctx.stroke();
      ctx.shadowBlur = 0;

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [isRunning, isConnected]);

  // React to ping changes with subtle amplitude pulse
  useEffect(() => {
    if (!isRunning || !isConnected || currentPing <= 0) return;
    const anim = animationRef.current;
    const pulseSize = Math.min(currentPing / 120, 1.2);
    anime({
      targets: anim,
      amplitude: [1 + pulseSize * 0.25, 1],
      duration: 500,
      easing: 'easeOutElastic(1, 0.5)',
    });
  }, [currentPing, isRunning, isConnected]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: isRunning ? 0.9 : 0, transition: 'opacity 0.8s ease' }}
    />
  );
};

export default WaveAnimation;
