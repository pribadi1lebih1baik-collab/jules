// js/modules/apiController.js

import { stateManager } from './stateManager.js';

/**
 * apiController.js: Manages all external API communications.
 *
 * Responsibilities:
 * - Fetch data from external services (Weather, Prayer Times, AI).
 * - Handle API errors gracefully.
 * - Implement client-side rate limiting for AI requests.
 */

const AI_DAILY_LIMIT = 20;

/**
 * Gets the user's current latitude and longitude using the browser's Geolocation API.
 * @returns {Promise<object>} A promise that resolves with { latitude, longitude }.
 */
function _getUserLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            return reject(new Error('Geolocation is not supported by your browser.'));
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });
            },
            (error) => {
                // TODO: Use birthplace as a fallback.
                console.error("Geolocation error:", error);
                reject(new Error('Could not get user location.'));
            }
        );
    });
}


/**
 * Fetches current weather data from the Open-Meteo API.
 * @returns {Promise<object|null>} A promise that resolves with weather data or null on error.
 */
async function getWeatherData() {
    try {
        const { latitude, longitude } = await _getUserLocation();
        const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}`);
        }

        const data = await response.json();

        // Return a simplified weather object
        return {
            temperature: Math.round(data.current.temperature_2m),
            weatherCode: data.current.weather_code,
        };

    } catch (error) {
        console.error("Weather data fetch failed:", error);
        return null; // Return null to indicate failure
    }
}

/**
 * Fetches prayer times from the Aladhan API.
 * Returns null if the user is not Muslim or if the fetch fails.
 * @returns {Promise<object|null>} A promise that resolves with prayer times or null.
 */
async function getPrayerTimes() {
    const state = stateManager.getState();
    if (state.userProfile.religion !== 'Islam') {
        return null; // Don't fetch if not relevant
    }

    try {
        const { latitude, longitude } = await _getUserLocation();
        const today = new Date();
        const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
        // Method 2 is for the Egyptian General Authority of Survey, a common standard.
        const apiUrl = `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${latitude}&longitude=${longitude}&method=2`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}`);
        }

        const data = await response.json();
        const timings = data.data.timings;

        // Return a clean object with relevant times
        return {
            Fajr: timings.Fajr,
            Dhuhr: timings.Dhuhr,
            Asr: timings.Asr,
            Maghrib: timings.Maghrib,
            Isha: timings.Isha,
        };

    } catch (error) {
        console.error("Prayer times fetch failed:", error);
        return null;
    }
}


/**
 * Sends a prompt to the OpenRouter AI model and returns the response.
 * Implements strict client-side rate limiting.
 * @param {string} prompt The user's prompt for the AI.
 * @returns {Promise<string>} A promise that resolves with the AI's text response.
 */
async function getAiResponse(prompt) {
    const state = stateManager.getState();
    const today = new Date().toISOString().split('T')[0];

    // --- Rate Limiting Logic ---
    if (state.aiUsage.lastRequestDate !== today) {
        // First request of the day, reset the counter.
        state.aiUsage.lastRequestDate = today;
        state.aiUsage.requestCount = 0;
    }

    if (state.aiUsage.requestCount >= AI_DAILY_LIMIT) {
        console.warn("AI rate limit exceeded for today.");
        throw new Error("Kuota AI harian Anda telah habis.");
    }

    // --- API Call Logic ---
    try {
        const apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Title': 'Pria 1% App', // Recommended for anonymous requests
            },
            body: JSON.stringify({
                model: 'deepseek/deepseek-chat-v3.1:free',
                messages: [{ role: 'user', content: prompt }],
            }),
        });

        if (!response.ok) {
            throw new Error(`OpenRouter API request failed with status ${response.status}`);
        }

        const data = await response.json();
        const aiText = data.choices[0]?.message?.content?.trim();

        if (!aiText) {
            throw new Error("Could not extract AI response from the data.");
        }

        // --- Update State on Success ---
        state.aiUsage.requestCount += 1;
        stateManager.setState('aiUsage', state.aiUsage);
        console.log(`AI request successful. Count for today: ${state.aiUsage.requestCount}`);

        return aiText;

    } catch (error) {
        console.error("AI response fetch failed:", error);
        throw new Error("Gagal mendapatkan respons dari AI. Coba lagi nanti.");
    }
}


function init() {
    console.log("APIController initialized.");
}

export const apiController = {
    init,
    getWeatherData,
    getPrayerTimes,
    getAiResponse,
};
