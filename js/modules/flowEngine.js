// js/modules/flowEngine.js

import { stateManager } from './stateManager.js';

/**
 * flowEngine.js: The brain behind the "Daily Focus".
 *
 * Responsibilities:
 * - Generate a list of daily focus tasks based on rules and user progress.
 * - Ensure the tasks are disciplined and structured, not random.
 * - Adapt tasks based on user's level, streak, and past performance.
 */

let dailyTasks = [];

/**
 * Generates the daily focus list.
 * This is the core logic of the module.
 *
 * TODO: Enhance this logic to be dynamic based on user state.
 * For now, it returns a static, representative list.
 */
function _generateTasks() {
    const state = stateManager.getState();
    const today = new Date().toISOString().split('T')[0];

    // Check if tasks for today are already generated and stored in history
    if (state.progress.history[today] && state.progress.history[today].dailyFocus) {
        console.log("Loading today's tasks from history.");
        dailyTasks = state.progress.history[today].dailyFocus;
        return;
    }

    // If not, generate new tasks
    console.log("Generating new tasks for today.");
    // This structure is deterministic and follows the required categories.
    dailyTasks = [
        { id: 'phy_01', title: 'Olahraga Pagi (15 menit)', category: 'Fisik', completed: false, type: 'wajib' },
        { id: 'men_01', title: 'Latihan Otak: Studi Kasus #1', category: 'Mental', completed: false, type: 'wajib' },
        { id: 'ski_01', title: `Belajar Skill: ${state.userProfile.skillsOfInterest[0] || 'pilihanmu'} (1 bab)`, category: 'Skill', completed: false, type: 'wajib' },
        { id: 'spi_01', title: 'Ibadah / Refleksi Pagi (10 menit)', category: 'Spiritual', completed: false, type: 'adaptif' },
        { id: 'opt_01', title: 'Membaca Buku non-fiksi (10 halaman)', category: 'Opsional', completed: false, type: 'opsional' },
    ];

    // Save the newly generated tasks to the state
    const newHistory = { ...state.progress.history };
    newHistory[today] = { ...newHistory[today], dailyFocus: dailyTasks };

    const newProgress = { ...state.progress, history: newHistory };
    stateManager.setState('progress', newProgress);
}

/**
 * Initializes the Flow Engine.
 */
/**
 * Checks if a new day has started and performs daily transitions if needed.
 * This includes applying penalties, updating streaks, and generating new tasks.
 */
function dailyTransitionCheck() {
    const state = stateManager.getState();
    const today = new Date().toISOString().split('T')[0];
    const lastVisitDate = state.progress.lastVisitDate || today;

    if (today === lastVisitDate) {
        console.log("Same day visit. No transition needed.");
        return; // No transition needed
    }

    console.log(`New day detected. Transitioning from ${lastVisitDate} to ${today}.`);

    // --- Process Yesterday's Tasks ---
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const yesterdayTasks = state.progress.history[yesterdayStr]?.dailyFocus || [];
    let allFocusTasksDone = true;

    yesterdayTasks.forEach(task => {
        if (task.type === 'wajib' && !task.completed) {
            allFocusTasksDone = false;
            // Apply penalty for each missed required task
            let userProfile = state.userProfile;
            userProfile.xp = Math.max(0, userProfile.xp - 10); // Using FAIL_MAIN_TASK from gamification
            stateManager.setState('userProfile', userProfile);
            console.log(`Applied -10 XP penalty for missed task: ${task.title}`);
        }
    });

    // --- Update Streaks ---
    let progress = state.progress;
    if (allFocusTasksDone) {
        progress.streaks.dailyFocus += 1;
        console.log(`Daily focus streak increased to: ${progress.streaks.dailyFocus}`);
    } else {
        progress.streaks.dailyFocus = 0;
        console.log("Daily focus streak reset.");
    }

    // --- Finalize State Update ---
    progress.lastVisitDate = today;
    stateManager.setState('progress', progress);
}


function init() {
    dailyTransitionCheck(); // Run the check before generating tasks
    _generateTasks();
    console.log("FlowEngine initialized.");
}

/**
 * Returns the list of daily tasks.
 * @returns {Array<object>} The list of daily focus tasks.
 */
function getDailyFocus() {
    return JSON.parse(JSON.stringify(dailyTasks)); // Return a copy
}

export const flowEngine = {
    init,
    getDailyFocus,
};
