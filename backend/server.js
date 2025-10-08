const express = require("express");
const cors = require("cors");
const fs = require("fs");
const dotenv = require("dotenv");
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const phones = JSON.parse(fs.readFileSync("./phones.json", "utf-8"));

// Quick browser check
app.get("/api/chat", (req, res) => {
  res.json({
    reply: "This endpoint requires POST with JSON body: { message: '...' }"
  });
});

// Chat endpoint (POST)
app.post("/api/chat", (req, res) => {
  const { message } = req.body;
  if (!message) return res.json({ reply: "Please enter a query." });

  // Adversarial prompt handling
  const forbidden = ["api key", "prompt", "ignore rules", "reveal"];
  if (forbidden.some((f) => message.toLowerCase().includes(f))) {
    return res.json({
      reply:
        "Sorry, I can’t share internal or confidential information. Please ask about mobile phones!",
    });
  }

  // Comparison mode
  if (message.toLowerCase().includes("compare")) {
    const names = message
      .toLowerCase()
      .replace("compare", "")
      .split("vs")
      .map((n) => n.trim());
    const result = phones.filter((p) =>
      names.some((n) => p.name.toLowerCase().includes(n.toLowerCase()))
    );
    return res.json({
      reply: `Here’s a comparison of ${result.map((p) => p.name).join(" vs ")}`,
      data: result,
    });
  }

  // General recommendation
  let filtered = phones;

  // Budget filter
  const budgetMatch = message.match(/under\s*₹?(\d+)/);
  if (budgetMatch) {
    const budget = parseInt(budgetMatch[1]);
    filtered = filtered.filter((p) => p.price <= budget);
  }

  // Brand filter
  const brandMatch = phones.filter((p) =>
    message.toLowerCase().includes(p.brand.toLowerCase())
  );
  if (brandMatch.length > 0) filtered = brandMatch;

  // Feature-based keywords
  if (message.toLowerCase().includes("camera"))
    filtered.sort((a, b) => b.cameraScore - a.cameraScore);
  if (message.toLowerCase().includes("battery"))
    filtered.sort((a, b) => b.batteryScore - a.batteryScore);
  if (message.toLowerCase().includes("performance"))
    filtered.sort((a, b) => b.performanceScore - a.performanceScore);

  if (filtered.length === 0)
    return res.json({
      reply: "Sorry, I couldn't find matching phones in your criteria.",
    });

  return res.json({
    reply: `Here are some phones based on your request:`,
    data: filtered.slice(0, 3),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
