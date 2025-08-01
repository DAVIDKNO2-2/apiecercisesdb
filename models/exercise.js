const axios = require('axios');

const API_BASE_URL = "https://exercisedb.p.rapidapi.com";
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = "exercisedb.p.rapidapi.com";

const apiRequest = async (endpoint) => {
    const options = {
        method: 'GET',
        url: `${API_BASE_URL}${endpoint}`,
        headers: {
            'X-RapidAPI-Key': RAPIDAPI_KEY,
            'X-RapidAPI-Host': RAPIDAPI_HOST
        }
    };

    try {
        const response = await axios.request(options);
        return response.data;
    } catch (error) {
        console.error("Error fetching from ExerciseDB API:", error.response ? error.response.data : error.message);
        throw new Error('Failed to fetch data from ExerciseDB');
    }
};

module.exports = {
    apiRequest
};
