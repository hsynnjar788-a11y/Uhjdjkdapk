import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isPlaying: boolean;
  isClimax: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ isPlaying, isClimax }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let phase = 0;
    const barCount = 36;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const barWidth = (width / barCount) * 0.65;
      const gap = (width / barCount) * 0.35;

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + gap) + gap / 2;
        let barHeight = 4;

        if (isPlaying) {
          // Creepy organic wave synthesis
          const sin1 = Math.sin(phase + i * 0.28);
          const sin2 = Math.cos(phase * 0.7 + i * 0.15);
          const mult = isClimax ? 0.9 : 0.55;
          const noise = Math.abs(sin1 * 0.6 + sin2 * 0.4);
          barHeight = Math.max(4, noise * height * mult);
        }

        const y = (height - barHeight) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isClimax) {
          gradient.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
          gradient.addColorStop(1, 'rgba(153, 27, 27, 0.4)');
        } else if (isPlaying) {
          gradient.addColorStop(0, 'rgba(220, 38, 38, 0.7)');
          gradient.addColorStop(1, 'rgba(80, 20, 20, 0.3)');
        } else {
          gradient.addColorStop(0, 'rgba(82, 82, 91, 0.4)');
          gradient.addColorStop(1, 'rgba(39, 39, 42, 0.2)');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      phase += isClimax ? 0.08 : 0.04;
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying, isClimax]);

  return (
    <div className="w-full flex items-center justify-center py-2 select-none">
      <canvas
        ref={canvasRef}
        width={320}
        height={38}
        className="w-full max-w-sm h-10 opacity-80"
      />
    </div>
  );
};
