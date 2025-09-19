import React from 'react';
import { useCfoStore } from '../store';

export const Controls: React.FC = () => {
  const inputs = useCfoStore((s) => s.inputs);
  const setInput = useCfoStore((s) => s.setInput);
  const months = useCfoStore((s) => s.months);
  const setMonths = useCfoStore((s) => s.setMonths);
  const mode = useCfoStore((s) => s.mode);

  // Adapt ranges based on mode
  const ranges = {
    startingCash: { min: 0, max: mode === 'large' ? 100000000 : mode === 'small' ? 5000000 : 1000000, step: mode === 'large' ? 500000 : mode === 'small' ? 50000 : 5000 },
    baseMonthlyRevenue: { min: 0, max: mode === 'large' ? 10000000 : mode === 'small' ? 2000000 : 200000, step: mode === 'large' ? 50000 : mode === 'small' ? 25000 : 5000 },
    monthlyBurn: { min: 0, max: mode === 'large' ? 12000000 : mode === 'small' ? 3000000 : 300000, step: mode === 'large' ? 50000 : mode === 'small' ? 25000 : 5000 },
    marketingExtra: { min: 0, max: mode === 'large' ? 2000000 : mode === 'small' ? 1000000 : 100000, step: mode === 'large' ? 25000 : mode === 'small' ? 10000 : 5000 },
    engineersToHire: { min: 0, max: mode === 'large' ? 50 : 20, step: 1 },
    avgEngineerCost: { min: 0, max: mode === 'large' ? 800000 : 400000, step: mode === 'large' ? 10000 : 5000 },
    priceIncreasePct: { min: 0, max: 200, step: 1 },
  } as const;

  const showEngineering = mode !== 'fest';
  const showFestTickets = mode === 'fest';

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <h2>Scenario Controls</h2>

      <label>
        Starting cash: ₹{inputs.startingCash.toLocaleString()}
        <input
          type="range"
          min={ranges.startingCash.min}
          max={ranges.startingCash.max}
          step={ranges.startingCash.step}
          value={inputs.startingCash}
          onChange={(e) => setInput('startingCash', Number(e.target.value))}
        />
      </label>

      <label>
        Base monthly revenue: ₹{inputs.baseMonthlyRevenue.toLocaleString()}
        <input
          type="range"
          min={ranges.baseMonthlyRevenue.min}
          max={ranges.baseMonthlyRevenue.max}
          step={ranges.baseMonthlyRevenue.step}
          value={inputs.baseMonthlyRevenue}
          onChange={(e) => setInput('baseMonthlyRevenue', Number(e.target.value))}
        />
      </label>

      <label>
        Base monthly burn: ₹{inputs.monthlyBurn.toLocaleString()}
        <input
          type="range"
          min={ranges.monthlyBurn.min}
          max={ranges.monthlyBurn.max}
          step={ranges.monthlyBurn.step}
          value={inputs.monthlyBurn}
          onChange={(e) => setInput('monthlyBurn', Number(e.target.value))}
        />
      </label>

      <label>
        Extra marketing per month: ₹{inputs.marketingExtra.toLocaleString()}
        <input
          type="range"
          min={ranges.marketingExtra.min}
          max={ranges.marketingExtra.max}
          step={ranges.marketingExtra.step}
          value={inputs.marketingExtra}
          onChange={(e) => setInput('marketingExtra', Number(e.target.value))}
        />
      </label>

      {showEngineering && (
        <label>
          Engineers to hire: {inputs.engineersToHire}
          <input
            type="range"
            min={ranges.engineersToHire.min}
            max={ranges.engineersToHire.max}
            step={ranges.engineersToHire.step}
            value={inputs.engineersToHire}
            onChange={(e) => setInput('engineersToHire', Number(e.target.value))}
          />
        </label>
      )}

      {showEngineering && (
        <label>
          Avg engineer cost/month: ₹{inputs.avgEngineerCost.toLocaleString()}
          <input
            type="range"
            min={ranges.avgEngineerCost.min}
            max={ranges.avgEngineerCost.max}
            step={ranges.avgEngineerCost.step}
            value={inputs.avgEngineerCost}
            onChange={(e) => setInput('avgEngineerCost', Number(e.target.value))}
          />
        </label>
      )}

      {showFestTickets && (
        <label>
          Tickets per day: {inputs.ticketsPerDay ?? 0}
          <input
            type="range"
            min={0}
            max={50000}
            step={10}
            value={inputs.ticketsPerDay ?? 0}
            onChange={(e) => setInput('ticketsPerDay', Number(e.target.value))}
          />
        </label>
      )}

      {showFestTickets && (
        <label>
          Ticket price: ₹{(inputs.ticketPrice ?? 0).toLocaleString()}
          <input
            type="range"
            min={0}
            max={50000}
            step={10}
            value={inputs.ticketPrice ?? 0}
            onChange={(e) => setInput('ticketPrice', Number(e.target.value))}
          />
        </label>
      )}

      <label>
        Price increase: {inputs.priceIncreasePct}%
        <input
          type="range"
          min={-50}
          max={200}
          step={1}
          value={inputs.priceIncreasePct}
          onChange={(e) => setInput('priceIncreasePct', Number(e.target.value))}
        />
      </label>

      <label>
        Forecast horizon: {months} {mode === 'fest' ? 'days' : 'months'}
        <input
          type="range"
          min={0}
          max={mode === 'fest' ? 60 : 60}
          step={1}
          value={months}
          onChange={(e) => setMonths(Number(e.target.value))}
        />
      </label>
    </div>
  );
};


