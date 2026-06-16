// backend/server.js
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(cors());

const readSparkJson = (folderName) => {
    const dirPath = path.join(__dirname, 'data', 'insights', folderName);
    if (!fs.existsSync(dirPath)) return [];
    const files = fs.readdirSync(dirPath);
    const dataFile = files.find(file => file.endsWith('.json') && !file.startsWith('.'));
    if (!dataFile) return [];
    const fileContent = fs.readFileSync(path.join(dirPath, dataFile), 'utf-8');
    return fileContent.trim().split('\n').map(line => JSON.parse(line));
};

// --- DOKŁADNIE 6 PUNKTÓW ANALIZY ---
app.get('/api/airlines', (req, res) => res.json(readSparkJson('airlines')));
app.get('/api/seasons', (req, res) => res.json(readSparkJson('seasons')));
app.get('/api/cancellations', (req, res) => res.json(readSparkJson('cancellations')));
app.get('/api/airports', (req, res) => res.json(readSparkJson('airports')));
app.get('/api/efficiency', (req, res) => res.json(readSparkJson('efficiency')));
app.get('/api/causes', (req, res) => res.json(readSparkJson('causes')));
app.get('/api/raw', (req, res) => res.json(readSparkJson('raw_data')));

// --- BONUS: SYSTEM REKOMENDACJI ---
app.get('/api/recommend', (req, res) => {
    const { origin, dest } = req.query;
    if (!origin || !dest) return res.status(400).json({ error: "Brak parametrów" });

    const routes = readSparkJson('recommendations');
    const options = routes.filter(r => r.ORIGIN_AIRPORT === origin.toUpperCase() && r.DESTINATION_AIRPORT === dest.toUpperCase());

    if (options.length === 0) return res.json({ message: "Nie znaleziono lotów na tej trasie." });

    options.sort((a, b) => a.avg_delay - b.avg_delay);
    res.json({ recommendedCarrier: options[0], alternatives: options.slice(1) });
});

app.listen(5000, () => console.log('Backend działa na http://localhost:5000'));