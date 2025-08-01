const express = require('express');
const path = require('path');
require('dotenv').config();
const exerciseController = require('./controllers/exerciseController');

const app = express();
const PORT = process.env.PORT || 3000;

// API routes
app.get('/api/exercises', exerciseController.getExercises);
app.get('/api/bodyparts', exerciseController.getBodyParts);
app.get('/api/equipment', exerciseController.getEquipment);
app.get('/api/targets', exerciseController.getTargets);

// Static file routes
app.get('/css/style.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'css', 'style.css'));
});
app.get('/js/main.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'js', 'main.js'));
});
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
