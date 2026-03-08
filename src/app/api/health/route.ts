import os from "node:os";

export async function GET() {
const total = os.totalmem();
const free = os.freemem();
const usedPct = Math.round(((total - free) / total) * 100);

return Response.json({
cpuLoad1m: Number(os.loadavg()[0].toFixed(2)),
memoryUsedPct: usedPct,
uptimeSec: Math.floor(os.uptime()),
platform: os.platform(),
});
}
