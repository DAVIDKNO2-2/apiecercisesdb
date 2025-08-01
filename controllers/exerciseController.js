const exerciseModel = require('../models/exercise');

const getExercises = async (req, res) => {
    try {
        // The original project limited to 100, which is wise for performance.
        const exercises = await exerciseModel.apiRequest('/exercises?limit=100');
        res.json(exercises);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching exercises' });
    }
};

const getBodyParts = async (req, res) => {
    try {
        const bodyParts = await exerciseModel.apiRequest('/exercises/bodyPartList');
        res.json(bodyParts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching body parts' });
    }
};

const getEquipment = async (req, res) => {
    try {
        const equipment = await exerciseModel.apiRequest('/exercises/equipmentList');
        res.json(equipment);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching equipment' });
    }
};

const getTargets = async (req, res) => {
    try {
        const targets = await exerciseModel.apiRequest('/exercises/targetList');
        res.json(targets);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching targets' });
    }
};

module.exports = {
    getExercises,
    getBodyParts,
    getEquipment,
    getTargets
};
