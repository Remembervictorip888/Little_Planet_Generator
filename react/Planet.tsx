import { useEffect, useRef } from 'react';
import { PlanetGen } from 'little-planet-generator';

export interface PlanetProps {
  type: string;
  size?: number;
  name?: string;
  state?: string;
  emotion?: 'smile' | 'happy' | 'laugh' | 'cry' | 'angry' | 'sleepy';
  motion?: 'float' | 'bob' | 'bounce' | 'sway' | 'pulse' | 'tremble' | 'sad' | 'none';
  speed?: number;
  face?: 'auto' | 'svg' | 'chibi' | 'emoji' | 'none' | false;
  colorMode?: 'multi' | 'mono';
  seed?: number;
  interactive?: boolean;
}

export function Planet({
  type,
  size = 104,
  name = '',
  state = '',
  emotion,
  motion,
  speed,
  face,
  colorMode,
  seed,
  interactive = true,
}: PlanetProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = PlanetGen.planetSVG(type, size, name, state, {
      emotion,
      motion,
      speed,
      face,
      colorMode,
      seed,
    });
  }, [type, size, name, state, emotion, motion, speed, face, colorMode, seed]);

  useEffect(() => {
    if (interactive) PlanetGen.attachInteractions();
  }, [interactive]);

  return <div ref={ref} />;
}

export default Planet;