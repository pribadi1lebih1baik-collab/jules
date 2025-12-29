// js/main.js

import { stateManager } from './modules/stateManager.js';
import { uiManager } from './modules/uiManager.js';
import { flowEngine } from './modules/flowEngine.js';
import { gamificationEngine } from './modules/gamificationEngine.js';
import { apiController } from './modules/apiController.js';

/**
 * AppInitializer
 *
 * This is the main entry point for the web application.
 * Its primary responsibility is to initialize all the core modules
 * in the correct order.
 */
class AppInitializer {
    constructor() {
        this.init();
    }

    /**
     * Initializes the application.
     */
    async init() {
        console.log("Aplikasi dimulai...");

        // 1. Initialize core modules.
        stateManager.init();
        flowEngine.init();
        gamificationEngine.init();
        apiController.init();

        console.log("Initial state loaded:", stateManager.getState());

        // 2. Fetch external data.
        // We run these in parallel to speed up loading time.
        const [weatherData, prayerTimes] = await Promise.all([
            apiController.getWeatherData(),
            apiController.getPrayerTimes()
        ]);

        // 3. Initialize the UI manager with all necessary data.
        uiManager.init(weatherData, prayerTimes);
    }
}

// Instantiate the initializer to start the application.
new AppInitializer();
