"use client";

import { useEffect, useRef, useCallback } from "react";
import type { WeatherTheme } from "@/lib/weather-theme";
import type { ParticleType } from "@/lib/weather-theme";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
  type: ParticleType;
}

interface WeatherBackgroundProps {
  theme: WeatherTheme;
  reducedMotion?: boolean;
}

function createParticle(
  width: number,
  height: number,
  type: ParticleType,
  speed: number,
  size: number,
): Particle {
  const maxLife = 300 + Math.random() * 400;

  switch (type) {
    case "drop":
      return {
        x: Math.random() * width,
        y: -10 - Math.random() * height * 0.3,
        vx: -0.5 + Math.random() * 0.3,
        vy: speed * (0.7 + Math.random() * 0.6),
        size: size * (0.5 + Math.random() * 0.5),
        opacity: 0.2 + Math.random() * 0.4,
        life: 0,
        maxLife,
        type,
      };
    case "flake":
      return {
        x: Math.random() * width,
        y: -10 - Math.random() * height * 0.2,
        vx: -0.3 + Math.random() * 0.6,
        vy: speed * (0.3 + Math.random() * 0.4),
        size: size * (0.5 + Math.random() * 1),
        opacity: 0.3 + Math.random() * 0.5,
        life: 0,
        maxLife: maxLife * 1.5,
        type,
      };
    case "ray":
      return {
        x: width * 0.6 + Math.random() * width * 0.4,
        y: -10,
        vx: -speed * 0.2,
        vy: speed * 0.5,
        size: size + Math.random() * 2,
        opacity: 0.05 + Math.random() * 0.1,
        life: 0,
        maxLife: maxLife * 2,
        type,
      };
    case "wisp":
      return {
        x: -size * 2 + Math.random() * (width + size * 4),
        y: Math.random() * height,
        vx: speed * (0.3 + Math.random() * 0.4),
        vy: -0.1 + Math.random() * 0.2,
        size: size * (0.6 + Math.random() * 0.8),
        opacity: 0.03 + Math.random() * 0.08,
        life: 0,
        maxLife: maxLife * 3,
        type,
      };
    case "orb":
    default:
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -0.2 + Math.random() * 0.4,
        vy: -speed * (0.2 + Math.random() * 0.3),
        size: size * (0.4 + Math.random() * 1.2),
        opacity: 0.05 + Math.random() * 0.15,
        life: 0,
        maxLife: maxLife * 2,
        type,
      };
  }
}

function updateParticle(
  p: Particle,
  width: number,
  height: number,
  dt: number,
): boolean {
  p.life += dt;
  if (p.life > p.maxLife) return false;

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  // Sine wave horizontal drift for orbs and flakes
  if (p.type === "orb" || p.type === "flake") {
    p.x += Math.sin(p.life * 0.01 + p.y * 0.005) * 0.3;
  }

  // Check bounds
  if (p.type === "drop" || p.type === "flake") {
    if (p.y > height + 10) return false;
  }
  if (p.type === "wisp" && p.x > width + p.size * 2) return false;
  if (p.type === "orb" && p.y < -p.size * 2) return false;
  if (p.type === "ray" && p.y > height + 10) return false;

  return true;
}

function drawParticle(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  color: string,
): void {
  const lifeRatio = p.life / p.maxLife;
  // Fade in at start, fade out at end
  const fadeIn = Math.min(lifeRatio * 5, 1);
  const fadeOut = Math.max(1 - (lifeRatio - 0.7) / 0.3, 0);
  const alpha = p.opacity * fadeIn * (lifeRatio > 0.7 ? fadeOut : 1);

  ctx.globalAlpha = alpha;

  switch (p.type) {
    case "drop": {
      ctx.strokeStyle = color;
      ctx.lineWidth = p.size * 0.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.vx * 3, p.y + p.vy * 3);
      ctx.stroke();
      break;
    }
    case "flake": {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "ray": {
      ctx.strokeStyle = color;
      ctx.lineWidth = p.size;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.vx * 80, p.y + p.vy * 80);
      ctx.stroke();
      break;
    }
    case "wisp": {
      const gradient = ctx.createRadialGradient(
        p.x, p.y, 0,
        p.x, p.y, p.size,
      );
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "transparent");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 1.5, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "orb":
    default: {
      const gradient = ctx.createRadialGradient(
        p.x, p.y, 0,
        p.x, p.y, p.size,
      );
      gradient.addColorStop(0, color);
      gradient.addColorStop(0.5, color);
      gradient.addColorStop(1, "transparent");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.globalAlpha = 1;
}

export function WeatherBackground({ theme, reducedMotion }: WeatherBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const themeRef = useRef(theme);

  // Keep themeRef in sync
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const animate = useCallback((timestamp: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dt = lastTimeRef.current ? Math.min((timestamp - lastTimeRef.current) / 16, 3) : 1;
    lastTimeRef.current = timestamp;

    const { width, height } = canvas;
    const currentTheme = themeRef.current;
    const { particle } = currentTheme;

    ctx.clearRect(0, 0, width, height);

    // Update existing particles
    particlesRef.current = particlesRef.current.filter((p) =>
      updateParticle(p, width, height, dt),
    );

    // Spawn new particles to maintain count
    const isMobile = width < 640;
    const targetCount = isMobile ? Math.floor(particle.count * 0.5) : particle.count;

    while (particlesRef.current.length < targetCount) {
      particlesRef.current.push(
        createParticle(width, height, particle.type, particle.speed, particle.size),
      );
    }

    // Draw all particles
    for (const p of particlesRef.current) {
      drawParticle(ctx, p, particle.color);
    }

    animFrameRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener("resize", resize);

    // Reset particles on theme change
    particlesRef.current = [];
    lastTimeRef.current = 0;
    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [reducedMotion, animate, theme.id]);

  const gradientStyle = {
    background: `linear-gradient(135deg, ${theme.gradient.from}, ${theme.gradient.via}, ${theme.gradient.to})`,
    transition: "background 2000ms ease",
  };

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <div className="absolute inset-0" style={gradientStyle} />
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none"
        />
      )}
    </div>
  );
}
