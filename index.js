import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import fs from "fs";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const GAS_ENDPOINT = process.env.APPS_SCRIPT_WEB_APP_URL; // use this consistently

// --- Load words from a local JSON file ---
const words = JSON.parse(fs.readFileSync("words.json", "utf8"));

// --- GET /api/words → return 10 random words ---
app.get("/api/words", (req, res) => {
  const shuffled = [...words].sort(() => 0.5 - Math.random());
  res.json({ words: shuffled.slice(0, 10) });
});

// --- POST /api/save → forward *full* payload to Google Apps Script ---
app.post("/api/save", async (req, res) => {
  try {
    // ✅ Send entire payload instead of only participantId + responses
    const payload = req.body;

    console.log("📤 Sending data to Apps Script:", JSON.stringify(payload, null, 2));

    const response = await fetch(GAS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    console.log("📩 Response from Apps Script:", text);

    res.json({ result: "success", response: text });
  } catch (err) {
    console.error("❌ Error sending data:", err);
    res.status(500).json({ result: "error", message: err.message });
  }
});

// --- Start the server ---
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
