import React from 'react';
import type { Mode } from '../store';
import { useCfoStore } from '../store';

const modeLabels: Record<Mode, string> = {
  fest: 'Fest organizer',
  small: 'Small business',
  large: 'Large business',
};

export const ModeSelector: React.FC = () => {
  const mode = useCfoStore((s) => s.mode);
  const setMode = useCfoStore((s) => s.setMode);

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <strong>Mode:</strong>
      {(Object.keys(modeLabels) as Mode[]).map((m) => (
        <label key={m} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="radio"
            name="mode"
            checked={mode === m}
            onChange={() => setMode(m)}
          />
          {modeLabels[m]}
        </label>
      ))}
    </div>
  );
};


