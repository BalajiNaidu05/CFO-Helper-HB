import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import path from 'path';
import fs from 'fs';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Types
const InputsSchema = z.object({
	monthlyBurn: z.number().nonnegative(),
	marketingExtra: z.number().nonnegative(),
	engineersToHire: z.number().nonnegative(),
	priceIncreasePct: z.number(),
	avgEngineerCost: z.number().nonnegative(),
	startingCash: z.number().nonnegative(),
	baseMonthlyRevenue: z.number().nonnegative(),
	ticketsPerDay: z.number().nonnegative().optional(),
	ticketPrice: z.number().nonnegative().optional(),
	mode: z.enum(['fest', 'small', 'large']).default('small'),
});

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}

function simulate(inputs: z.infer<typeof InputsSchema>, periods: number) {
	const isFest = inputs.mode === 'fest';
	const priceMultiplier = 1 + clamp(inputs.priceIncreasePct, -0.9, 10) / 100;
	const monthlyRevenue = isFest
		? (inputs.ticketsPerDay ?? 0) * (inputs.ticketPrice ?? 0) * 30 * priceMultiplier
		: inputs.baseMonthlyRevenue * priceMultiplier;
	const engineerCost = inputs.avgEngineerCost * inputs.engineersToHire;
	const monthlyExpenses = inputs.monthlyBurn + inputs.marketingExtra + engineerCost;

	let cash = inputs.startingCash;
	const points: { idx: number; cash: number; revenue: number; expenses: number }[] = [];

	for (let i = 0; i < periods; i++) {
		const revenue = isFest ? monthlyRevenue / 30 : monthlyRevenue;
		const expenses = isFest ? monthlyExpenses / 30 : monthlyExpenses;
		cash += revenue - expenses;
		points.push({ idx: i + 1, cash, revenue, expenses });
	}

	const last = points[points.length - 1] ?? { cash: inputs.startingCash, revenue: 0, expenses: 0 };
	return {
		points,
		runway: points.findIndex((p) => p.cash < 0) + 1 || points.length,
		profit: last.revenue - last.expenses,
	};
}

// In-memory usage counters and billing events
let scenariosRun = 0;
let reportsExported = 0;
const billing: { type: 'scenario' | 'report'; timestamp: number }[] = [];

app.post('/api/simulate', (req, res) => {
	const body = InputsSchema.extend({ periods: z.number().int().nonnegative().max(365) }).safeParse(req.body);
	if (!body.success) return res.status(400).json({ error: body.error.format() });
	const { periods, ...inputs } = body.data;
	const out = simulate(inputs, periods);
	scenariosRun += 1;
	billing.push({ type: 'scenario', timestamp: Date.now() });
	res.json(out);
});

app.post('/api/report', (req, res) => {
	const body = InputsSchema.extend({ periods: z.number().int().nonnegative().max(365) }).safeParse(req.body);
	if (!body.success) return res.status(400).json({ error: body.error.format() });
	const { periods, ...inputs } = body.data;
	const out = simulate(inputs, periods);
	reportsExported += 1;
	billing.push({ type: 'report', timestamp: Date.now() });
	const unit = inputs.mode === 'fest' ? 'days' : 'months';
	const summary = [
		'CFO Helper Report',
		`Horizon: ${periods} ${unit}`,
		`Runway: ${out.runway} ${unit}`,
		`${inputs.mode === 'fest' ? 'Daily' : 'Monthly'} profit: ₹${Math.round(out.profit).toLocaleString()}`,
	].join('\n');
	res.json({ summary });
});

app.get('/api/usage', (_req, res) => {
	res.json({ scenariosRun, reportsExported, billing });
});

app.get('/api/pathway/mock', (_req, res) => {
	// Simple random nudge
	const revenueDelta = Math.round((Math.random() - 0.5) * 20000);
	const burnDelta = Math.round((Math.random() - 0.5) * 15000);
	res.json({ revenueDelta, burnDelta, ts: Date.now() });
});

// Serve the built frontend (optional). Run `npm run build` in frontend first.
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    const indexPath = path.join(frontendDist, 'index.html');
    if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
    return res.status(404).send('Frontend not built. Run `npm run build` inside frontend.');
  });
}

app.listen(port, () => {
	console.log(`Backend listening on http://localhost:${port}`);
});
