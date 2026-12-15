import React, { useEffect, useState } from 'react';

interface Petal {
  id: number;
  left: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
}

export const PetalShower: React.FC<{ active: boolean }> = ({ active }) => {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    if (!active) {
      setPetals([]);
      return;
    }

    const colors = [
      '#e65100', // Marigold orange
      '#ff9800', // Amber
      '#ffeb3b', // Bright yellow
      '#d32f2f', // Rose red
      '#c2185b', // Festive magenta
      '#ffd54f'  // Warm gold
    ];

    // Spawn 24 initial petals with staggered delays
    const initialPetals: Petal[] = Array.from({ length: 26 }, (_, i) => ({
      id: i,
      left: Math.random() * 98,
      size: Math.random() * 12 + 10,
      color: colors[Math.floor(Math.random() * colors.length)],
      duration: Math.random() * 4 + 5,
      delay: Math.random() * 4
    }));

    setPetals(initialPetals);
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden" aria-hidden="true">
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="petal-particle"
          style={{
            left: `${petal.left}vw`,
            width: `${petal.size}px`,
            height: `${petal.size * 1.2}px`,
            backgroundColor: petal.color,
            animationDuration: `${petal.duration}s`,
            animationDelay: `${petal.delay}s`,
            animationIterationCount: 'infinite'
          }}
        />
      ))}
    </div>
  );
};
