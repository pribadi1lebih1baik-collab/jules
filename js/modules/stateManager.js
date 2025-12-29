// js/modules/stateManager.js

/**
 * stateManager.js: Single Source of Truth for the application's state.
 *
 * Responsibilities:
 * - Hold the entire application state.
 * - Initialize state from localStorage or default values.
 * - Provide getters and setters for state manipulation.
 * - Persist state to localStorage.
 * - NO business logic should reside here.
 */

const DB_NAME = '1_percent_man_app_state';

// The default structure of the application's state.
const defaultState = {
    userProfile: {
        name: null,
        birthDate: null,
        birthPlace: null,
        religion: null,
        skillsOfInterest: [],
        level: 1,
        xp: 0,
        createdAt: null,
    },
    appSettings: {
        theme: 'dark',
        onboardingComplete: false,
    },
    progress: {
        streaks: {
            dailyFocus: 0,
            antiPorn: 0,
        },
        badges: [],
        history: {}, // Keyed by 'YYYY-MM-DD'
        lastVisitDate: null,
    },
    finance: {
        transactions: [],
        budgets: {},
        goals: [],
    },
    aiUsage: {
        lastRequestDate: null,
        requestCount: 0,
    },
};

let currentState = {};

/**
 * Saves the current state to localStorage.
 * This is a private function within the module.
 */
function _saveState() {
    try {
        const serializedState = JSON.stringify(currentState);
        localStorage.setItem(DB_NAME, serializedState);
    } catch (error) {
        console.error("Could not save state to localStorage:", error);
    }
}

/**
 * Loads the state from localStorage.
 * If no state is found, it initializes with the default state.
 * This is a private function within the module.
 */
function _loadState() {
    try {
        const serializedState = localStorage.getItem(DB_NAME);
        if (serializedState === null) {
            console.log("No saved state found. Initializing with default state.");
            return JSON.parse(JSON.stringify(defaultState)); // Deep copy
        }
        // TODO: Add a migration mechanism here in the future if state shape changes.
        return JSON.parse(serializedState);
    } catch (error) {
        console.error("Could not load state from localStorage. Using default state:", error);
        return JSON.parse(JSON.stringify(defaultState)); // Deep copy
    }
}

/**
 * Initializes the state manager.
 * Must be called once when the application starts.
 */
function init() {
    currentState = _loadState();
    console.log("StateManager initialized.");
}

/**
 * Returns a deep copy of the current state.
 * @returns {object} The current application state.
 */
function getState() {
    // Return a deep copy to prevent direct mutation of the state.
    return JSON.parse(JSON.stringify(currentState));
}

/**
 * Updates a part of the state and saves it.
 * @param {string} key - The top-level key of the state to update (e.g., 'userProfile').
 * @param {object} value - The new value for that key.
 */
function setState(key, value) {
    if (currentState.hasOwnProperty(key)) {
        currentState[key] = value;
        _saveState();
        console.log(`State updated for key: ${key}`, value);
    } else {
        console.error(`Error: Attempted to set state for an unknown key: ${key}`);
    }
}

// Export the public API for the stateManager.
export const stateManager = {
    init,
    getState,
    setState,
};
