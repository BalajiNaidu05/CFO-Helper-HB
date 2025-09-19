import React, { useEffect, useMemo } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { simulateScenario, useCfoStore } from '../store';
import { apiSimulate } from '../lib/api';

export const ForecastChart: React.FC = () => {
  const inputs = useCfoStore((s) => s.inputs);
  const months = useCfoStore((s) => s.months);
  const incrementScenario = useCfoStore((s) => s.incrementScenario);
  const mode = useCfoStore((s) => s.mode);

  const data = useMemo(() => {
    // Local compute fallback if API is unreachable
    try {
      const res = simulateScenario(inputs, months, { mode });
      return res.points.map((p) => ({
        month: mode === 'fest' ? `D${p.monthIndex}` : `M${p.monthIndex}`,
        cash: Math.round(p.cash),
        revenue: Math.round(p.revenue),
        expenses: Math.round(p.expenses),
      }));
    } catch (e) {
      return [] as any[];
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs, months, mode]);

  // Increment scenario usage when inputs/months change (outside of render)
  useEffect(() => {
    incrementScenario();
    // Fire-and-forget API simulate to persist usage server-side
    apiSimulate({
      monthlyBurn: inputs.monthlyBurn,
      marketingExtra: inputs.marketingExtra,
      engineersToHire: inputs.engineersToHire,
      priceIncreasePct: inputs.priceIncreasePct,
      avgEngineerCost: inputs.avgEngineerCost,
      startingCash: inputs.startingCash,
      baseMonthlyRevenue: inputs.baseMonthlyRevenue,
      ticketsPerDay: inputs.ticketsPerDay,
      ticketPrice: inputs.ticketPrice,
      mode,
      periods: months,
    }).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs, months]);

  return (
    <div style={{ width: '100%', height: 320 }}>
      <h2>Forecast</h2>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data && data.length > 0 ? data : [{ month: 'M1', cash: 0, revenue: 0, expenses: 0 }]} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <XAxis dataKey="month" />
          <YAxis tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
          <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString()}`} />
          <Legend />
          <Line type="monotone" dataKey="cash" stroke="#3b82f6" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};


