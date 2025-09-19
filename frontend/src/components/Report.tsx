import React, { useMemo } from 'react';
import { saveAs } from 'file-saver';
import { simulateScenario, useCfoStore } from '../store';
import { apiReport } from '../lib/api';

export const Report: React.FC = () => {
  const inputs = useCfoStore((s) => s.inputs);
  const months = useCfoStore((s) => s.months);
  const mode = useCfoStore((s) => s.mode);
  const incrementReport = useCfoStore((s) => s.incrementReport);

  const summary = useMemo(() => {
    const res = simulateScenario(inputs, months, { mode });
    const last = res.points[res.points.length - 1];
    const lines = [
      `CFO Helper Report`,
      `Horizon: ${months} ${mode === 'fest' ? 'days' : 'months'}`,
      `Runway: ${res.runwayMonths} ${mode === 'fest' ? 'days' : 'months'}`,
      `${mode === 'fest' ? 'Daily' : 'Monthly'} profit (latest): ₹${(res.monthlyProfit).toLocaleString()}`,
      last ? `Cash after ${months} ${mode === 'fest' ? 'days' : 'months'}: ₹${Math.round(last.cash).toLocaleString()}` : 'No data',
      `Inputs: ${JSON.stringify(inputs)}`,
    ];
    return lines.join('\n');
  }, [inputs, months, mode]);

  const download = () => {
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, 'cfo-helper-report.txt');
    incrementReport();
    // Send to backend for billing/usage
    apiReport({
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
  };

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <h3>Report</h3>
      <textarea readOnly value={summary} style={{ width: '100%', height: 160 }} />
      <div>
        <button onClick={download}>Export report</button>
      </div>
    </div>
  );
};


