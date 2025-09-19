import React, { useEffect, useState } from 'react';
import { useCfoStore } from '../store';

// Mock Pathway data feed that periodically nudges revenue or expenses
export const PathwayMock: React.FC = () => {
  const [live, setLive] = useState(false);
  const inputs = useCfoStore((s) => s.inputs);
  const setInput = useCfoStore((s) => s.setInput);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      const rDelta = Math.round((Math.random() - 0.5) * 20000);
      const eDelta = Math.round((Math.random() - 0.5) * 15000);
      setInput('baseMonthlyRevenue', Math.max(0, inputs.baseMonthlyRevenue + rDelta));
      setInput('monthlyBurn', Math.max(0, inputs.monthlyBurn + eDelta));
    }, 5000);
    return () => clearInterval(id);
  }, [live, inputs.baseMonthlyRevenue, inputs.monthlyBurn, setInput]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} />
        Live data updates (Pathway mock)
      </label>
    </div>
  );
};


