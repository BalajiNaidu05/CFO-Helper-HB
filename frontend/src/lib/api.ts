const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export type SimulateBody = {
	monthlyBurn: number;
	marketingExtra: number;
	engineersToHire: number;
	priceIncreasePct: number;
	avgEngineerCost: number;
	startingCash: number;
	baseMonthlyRevenue: number;
	ticketsPerDay?: number;
	ticketPrice?: number;
	mode: 'fest' | 'small' | 'large';
	periods: number;
};

export async function apiSimulate(body: SimulateBody) {
	const res = await fetch(`${API_URL}/api/simulate`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
	});
	if (!res.ok) throw new Error(`simulate failed: ${res.status}`);
	return res.json();
}

export async function apiReport(body: SimulateBody) {
	const res = await fetch(`${API_URL}/api/report`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
	});
	if (!res.ok) throw new Error(`report failed: ${res.status}`);
	return res.json();
}

export async function apiUsage() {
	const res = await fetch(`${API_URL}/api/usage`);
	if (!res.ok) throw new Error(`usage failed: ${res.status}`);
	return res.json();
}
