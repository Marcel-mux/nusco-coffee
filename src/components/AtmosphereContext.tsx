'use client';

import { createContext, useContext, useState } from 'react';

export type AtmosphereMood = 'citrus' | 'berry' | 'blanc';

export interface MoodPalette {
  id: AtmosphereMood;
  label: string;
  darkRgb: [number, number, number];
  lightRgb: [number, number, number];
  accentHexDark: string;
  accentHexLight: string;
}

export const MOOD_PALETTES: Record<AtmosphereMood, MoodPalette> = {
  citrus: {
    id: 'citrus',
    label: 'Citrus Amber',
    darkRgb: [229, 154, 56],
    lightRgb: [196, 122, 27],
    accentHexDark: '#E59A38',
    accentHexLight: '#C47A1B',
  },
  berry: {
    id: 'berry',
    label: 'Berry Crimson',
    darkRgb: [224, 90, 122],
    lightRgb: [185, 59, 90],
    accentHexDark: '#E05A7A',
    accentHexLight: '#B93B5A',
  },
  blanc: {
    id: 'blanc',
    label: 'Cream Ivory',
    darkRgb: [235, 212, 174],
    lightRgb: [168, 131, 75],
    accentHexDark: '#EBD4AE',
    accentHexLight: '#A8834B',
  },
};

interface AtmosphereContextValue {
  mood: AtmosphereMood;
  palette: MoodPalette;
  setMood: (mood: AtmosphereMood) => void;
}

const AtmosphereContext = createContext<AtmosphereContextValue>({
  mood: 'citrus',
  palette: MOOD_PALETTES.citrus,
  setMood: () => {},
});

export function AtmosphereProvider({ children }: { children: React.ReactNode }) {
  const [mood, setMood] = useState<AtmosphereMood>('citrus');

  return (
    <AtmosphereContext.Provider
      value={{
        mood,
        palette: MOOD_PALETTES[mood],
        setMood,
      }}
    >
      {children}
    </AtmosphereContext.Provider>
  );
}

export function useAtmosphere() {
  return useContext(AtmosphereContext);
}
