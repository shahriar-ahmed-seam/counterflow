// =============================================================================
// CounterFlow AI — close-of-day analyst
// Calls a local Ollama model (gemma3:4b) directly from the browser when
// reachable; otherwise returns a deterministic heuristic summary so the feature
// works everywhere (including Vercel).
// =============================================================================

const OLLAMA_URL =
  import.meta.env.VITE_OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || "gemma3:4b";

function heuristic(snapshot) {
  const { todayRevenue, todayProfit, todaySales, lowStock, topProduct } = snapshot;
  const lines = [];
  if (todaySales > 0) {
    lines.push(
      `Today you closed ${todaySales} sale${todaySales > 1 ? "s" : ""} for ৳${todayRevenue.toLocaleString()} at an estimated ৳${todayProfit.toLocaleString()} gross profit.`
    );
    if (topProduct) lines.push(`${topProduct} is moving well — keep it front of counter.`);
  } else {
    lines.push("No sales recorded yet today. The register is ready when you are.");
  }
  if (lowStock.length > 0) {
    lines.push(
      `Restock priority: ${lowStock.slice(0, 3).join(", ")} — each is at or below its alert level.`
    );
  } else {
    lines.push("Stock levels look healthy across the board.");
  }
  return lines.join(" ");
}

export async function generateInsight(snapshot) {
  const prompt = `You are CounterFlow AI, a retail analyst for a Bangladeshi computer hardware shop (currency ৳).
Give a concise, upbeat close-of-day summary (max 3 sentences) with one clear action. Data: ${JSON.stringify(snapshot)}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: OLLAMA_MODEL, prompt, stream: false }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      if (data.response) return { text: data.response.trim(), source: "ollama" };
    }
  } catch {
    // fall through to heuristic
  }
  return { text: heuristic(snapshot), source: "heuristic" };
}
