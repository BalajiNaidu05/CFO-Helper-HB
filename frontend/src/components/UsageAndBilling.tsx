import React from 'react';
import { useCfoStore } from '../store';

export const UsageAndBilling: React.FC = () => {
  const usage = useCfoStore((s) => s.usage);
  const billingEvents = useCfoStore((s) => s.billingEvents);

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <h3>Usage</h3>
      <div>Scenarios run: {usage.scenariosRun}</div>
      <div>Reports exported: {usage.reportsExported}</div>
      <h4 style={{ marginTop: 8 }}>Billing (Flexprice mock)</h4>
      <ul style={{ maxHeight: 120, overflow: 'auto', margin: 0, paddingLeft: 16 }}>
        {billingEvents.slice().reverse().map((e, i) => (
          <li key={i}>
            {new Date(e.timestamp).toLocaleTimeString()} - {e.type === 'scenario' ? 'Scenario billed' : 'Report billed'}
          </li>
        ))}
      </ul>
    </div>
  );
};


