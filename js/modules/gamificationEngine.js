// js/modules/gamificationEngine.js

import { stateManager } from './stateManager.js';
import { flowEngine } from './flowEngine.js';

/**
 * gamificationEngine.js: Handles all logic related to XP, levels, streaks, and badges.
 *
 * Responsibilities:
 * - Calculate and award XP for completed tasks.
 * - Apply penalties for failures.
 * - Manage and update user streaks.
 * - Check for and process level-ups.
 * - Award badges for achievements.
 */

const XP_CONFIG = {
    COMPLETE_TASK: 10,
    COMPLETE_ALL_FOCUS: 20, // Bonus
    FAIL_ANTI_PORN: -30,
    FAIL_MAIN_TASK: -10,
};

// Level progression: XP required to reach the NEXT level (e.g., to reach Lvl 2, you need 100 XP total).
const LEVEL_THRESHOLDS = {
    1: 100,
    2: 250,
    3: 500,
    4: 1000,
    5: 2000,
    // etc. Can be generated programmatically later
};

/**
 * Processes the completion of a single task.
 * @param {string} taskId The ID of the task that was completed.
 */
function completeTask(taskId) {
    const state = stateManager.getState();
    const today = new Date().toISOString().split('T')[0];
    const dailyTasks = state.progress.history[today]?.dailyFocus || [];

    // Find the task and mark it as completed
    let taskCompleted = false;
    const updatedTasks = dailyTasks.map(task => {
        if (task.id === taskId) {
            task.completed = true;
            taskCompleted = true;
        }
        return task;
    });

    if (!taskCompleted) {
        console.error(`Task with ID ${taskId} not found for today.`);
        return;
    }

    // --- Start Gamification Logic ---
    let userProfile = state.userProfile;
    let progress = state.progress;

    // 1. Award XP for the single task
    userProfile.xp += XP_CONFIG.COMPLETE_TASK;
    console.log(`+${XP_CONFIG.COMPLETE_TASK} XP for completing task: ${taskId}`);

    // 2. Check for "All Focus Tasks Completed" bonus
    const allFocusTasksDone = updatedTasks
        .filter(t => t.type === 'wajib')
        .every(t => t.completed);

    if (allFocusTasksDone) {
        userProfile.xp += XP_CONFIG.COMPLETE_ALL_FOCUS;
        console.log(`+${XP_CONFIG.COMPLETE_ALL_FOCUS} XP bonus for completing all focus tasks!`);
    }

    // 3. Check for Level Up
    const currentLevel = userProfile.level;
    const xpForNextLevel = LEVEL_THRESHOLDS[currentLevel];
    if (userProfile.xp >= xpForNextLevel) {
        userProfile.level += 1;
        // XP doesn't reset, it's cumulative.
        console.log(`LEVEL UP! Reached Level ${userProfile.level}`);
        // TODO: Award a badge or show a special notification.
    }

    // --- End Gamification Logic ---


    // --- Update State ---
    // Update the history with the completed task
    progress.history[today].dailyFocus = updatedTasks;

    stateManager.setState('userProfile', userProfile);
    stateManager.setState('progress', progress);
}


/**
 * Processes a self-reported success for the anti-porn commitment.
 */
function reportSuccess() {
    const state = stateManager.getState();
    const today = new Date().toISOString().split('T')[0];
    let progress = state.progress;

    // Increment streak
    progress.streaks.antiPorn += 1;
    console.log(`Anti-porn streak increased to: ${progress.streaks.antiPorn}`);

    // Mark report as done for the day
    if (!progress.history[today]) {
        progress.history[today] = {};
    }
    progress.history[today].selfReportDone = true;

    stateManager.setState('progress', progress);
}

/**
 * Processes a self-reported failure.
 */
function reportFailure() {
    const state = stateManager.getState();
    const today = new Date().toISOString().split('T')[0];
    let userProfile = state.userProfile;
    let progress = state.progress;

    // Apply XP penalty
    userProfile.xp = Math.max(0, userProfile.xp + XP_CONFIG.FAIL_ANTI_PORN); // Ensure XP doesn't go below 0
    console.log(`${XP_CONFIG.FAIL_ANTI_PORN} XP penalty for reported failure.`);

    // Reset anti-porn streak
    progress.streaks.antiPorn = 0;
    console.log("Anti-porn streak has been reset.");

    // Mark report as done for the day
    if (!progress.history[today]) {
        progress.history[today] = {};
    }
    progress.history[today].selfReportDone = true;

    stateManager.setState('userProfile', userProfile);
    stateManager.setState('progress', progress);
}

/**
 * Processes the completion of a brain training exercise.
 * @param {string} answer The user's answer to the problem.
 */
function completeBrainTraining(answer) {
    const state = stateManager.getState();
    let userProfile = state.userProfile;

    // For now, just award XP. In the future, this could be saved.
    userProfile.xp += 15; // Custom XP for brain training
    console.log("+15 XP for completing brain training.");

    // Check for level up after gaining XP
    const currentLevel = userProfile.level;
    const xpForNextLevel = LEVEL_THRESHOLDS[currentLevel];
    if (userProfile.xp >= xpForNextLevel) {
        userProfile.level += 1;
        console.log(`LEVEL UP! Reached Level ${userProfile.level}`);
    }

    stateManager.setState('userProfile', userProfile);
}


function init() {
    console.log("GamificationEngine initialized.");
}

export const gamificationEngine = {
    init,
    completeTask,
    reportFailure,
    completeBrainTraining,
    reportSuccess,
};
