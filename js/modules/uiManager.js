// js/modules/uiManager.js

import { contentController } from './contentController.js';
import { stateManager } from './stateManager.js';
import { gamificationEngine } from './gamificationEngine.js';
import { flowEngine } from './flowEngine.js';

const appContainer = document.getElementById('app');

/**
 * Renders the onboarding form for new users.
 */
function _renderOnboarding() {
    const onboardingHTML = `
        <div class="onboarding-container">
            <h1>Selamat Datang, Calon Pria 1%</h1>
            <p style="text-align: center; margin-bottom: 30px;">Mari kita mulai dengan mengenal Anda lebih baik.</p>
            <form id="onboarding-form">
                <div class="form-group">
                    <label for="name">Nama Panggilan</label>
                    <input type="text" id="name" name="name" required>
                </div>
                <div class="form-group">
                    <label for="birthDate">Tanggal Lahir</label>
                    <input type="date" id="birthDate" name="birthDate" required>
                </div>
                <div class="form-group">
                    <label for="birthPlace">Tempat Lahir</label>
                    <input type="text" id="birthPlace" name="birthPlace" required>
                </div>
                <div class="form-group">
                    <label for="religion">Agama</label>
                    <select id="religion" name="religion" required>
                        <option value="">Pilih Agama</option>
                        <option value="Islam">Islam</option>
                        <option value="Kristen">Kristen</option>
                        <option value="Katolik">Katolik</option>
                        <option value="Hindu">Hindu</option>
                        <option value="Buddha">Buddha</option>
                        <option value="Konghucu">Konghucu</option>
                        <option value="Lainnya">Lainnya</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="skills">Minat Skill (pisahkan dengan koma)</label>
                    <input type="text" id="skills" name="skills" placeholder="cth: coding, marketing, public speaking">
                </div>
                <button type="submit" class="btn">Mulai Perjalanan</button>
            </form>
        </div>
    `;
    appContainer.innerHTML = onboardingHTML;
    _addOnboardingSubmitListener();
}

/**
 * Handles the completion of a task from the UI.
 * @param {Event} event The click event from the checkbox.
 */
function _handleTaskCompletion(event) {
    if (event.target.type === 'checkbox') {
        const taskItem = event.target.closest('.task-item');
        const taskId = taskItem.dataset.taskId;

        if (event.target.checked) {
            gamificationEngine.completeTask(taskId);
            // Re-render the entire UI to reflect the state change (XP, level, etc.)
            init();
        } else {
            // TODO: Implement logic for un-completing a task (might involve XP penalty)
            // For now, we prevent unchecking to keep logic simple.
            event.target.checked = true;
        }
    }
}

/**
 * Adds an event listener to the task list for handling task completions.
 */
function _addTaskCompletionListener() {
    const taskList = document.querySelector('.task-list');
    if (taskList) {
        taskList.addEventListener('click', _handleTaskCompletion);
    }
}

/**
/**
 * Renders the list of financial transactions.
 * @param {Array<object>} transactions - The list of transactions.
 */
function _renderTransactionList(transactions) {
    const list = document.getElementById('transaction-list');
    if (!list) return;

    // Render last 5 transactions for brevity
    const recentTransactions = transactions.slice(-5).reverse();

    if (recentTransactions.length === 0) {
        list.innerHTML = '<li class="transaction-item empty">Belum ada transaksi.</li>';
        return;
    }

    const transactionsHTML = recentTransactions.map(t => `
        <li class="transaction-item ${t.type}">
            <span class="desc">${t.description}</span>
            <span class="amount">${t.type === 'income' ? '+' : '-'} Rp ${t.amount.toLocaleString('id-ID')}</span>
        </li>
    `).join('');
    list.innerHTML = transactionsHTML;
}

/**
 * Renders the main application dashboard.
 * @param {object} userProfile - The user's profile data.
 * @param {Array<object>} dailyFocus - The list of daily tasks.
 * @param {object} finance - The user's finance data.
 * @param {object} weatherData - The fetched weather data.
 * @param {object} prayerTimes - The fetched prayer times.
 */
function _renderDashboard(userProfile, dailyFocus, finance, weatherData, prayerTimes) {
    const state = stateManager.getState();
    const tasksHTML = dailyFocus.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
            <input type="checkbox" id="task-${task.id}" ${task.completed ? 'checked' : ''} ${task.completed ? 'disabled' : ''}>
            <label for="task-${task.id}">${task.title} <span class="task-category">[${task.category}]</span></label>
        </li>
    `).join('');

    const weatherHTML = weatherData
        ? `<div class="weather-info">${_getWeatherEmoji(weatherData.weatherCode)} ${weatherData.temperature}°C</div>`
        : '';

    const prayerTimeHTML = prayerTimes
        ? `<div class="prayer-time">Subuh: ${prayerTimes.Fajr}</div>`
        : '';

    const dashboardHTML = `
        <div class="dashboard-container">
            <header class="dashboard-header">
                <div class="profile-summary">
                    <h2>${userProfile.name}</h2>
                    <p>Level ${userProfile.level} | ${userProfile.xp} XP</p>
                </div>
                <div class="streaks-info">
                    <span>🔥 Fokus: ${state.progress.streaks.dailyFocus} hari</span>
                    <span>🛡️ Komitmen: ${state.progress.streaks.antiPorn} hari</span>
                </div>
                <div class="contextual-info">
                    ${weatherHTML}
                    ${prayerTimeHTML}
                </div>
            </header>

            <section class="daily-focus">
                <h3>Fokus Harian</h3>
                <ul class="task-list">
                    ${tasksHTML}
                </ul>
            </section>

            <section class="finance-tracker">
                <h3>Manajemen Keuangan</h3>
                <div class="finance-overview">
                    <canvas id="finance-chart" height="120"></canvas>
                    <ul id="transaction-list"></ul>
                </div>
                <form id="finance-form">
                    <div class="form-group-inline">
                        <select name="type" required><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select>
                        <input type="text" name="description" placeholder="Deskripsi" required>
                        <input type="number" name="amount" placeholder="Jumlah (Rp)" required>
                        <button type="submit" class="btn-small">+</button>
                    </div>
                </form>
            </section>

            <section class="brain-training">
                <h3>Latihan Otak</h3>
                <div class="case-study">
                    <h4>${contentController.getNextBrainTrainingCase(userProfile.level).title}</h4>
                    <p>${contentController.getNextBrainTrainingCase(userProfile.level).description}</p>
                    <textarea id="brain-training-answer" rows="4" placeholder="Tulis jawaban Anda..."></textarea>
                    <button id="submit-brain-training" class="btn">Selesaikan (+15 XP)</button>
                </div>
            </section>

            <section class="self-report">
                <h3>Laporan Harian</h3>
                <p>Jaga komitmen Anda untuk menjadi lebih baik.</p>
                <div class="report-actions">
                    <button id="report-success" class="btn">Hari Ini Bersih</button>
                    <button id="report-fail" class="btn btn-danger">Saya Gagal Hari Ini</button>
                </div>
                <button id="emergency-btn" class="btn btn-warning">Mode Darurat</button>
            </section>
        </div>
    `;
    appContainer.innerHTML = dashboardHTML;

    // Attach listeners and render dynamic content
    _addTaskCompletionListener();
    _addFinanceFormListener();
    _renderFinanceChart(finance.transactions);
    _renderTransactionList(finance.transactions);
    // Add listeners for new sections
    _addBrainTrainingListener();
    _addSelfReportListeners();
}

/**
 * Renders the finance chart using real transaction data.
 * @param {Array<object>} transactions - The list of transactions.
 */
let financeChart = null; // To hold the chart instance
function _renderFinanceChart(transactions) {
    const ctx = document.getElementById('finance-chart')?.getContext('2d');
    if (!ctx) return;

    // Destroy the old chart instance if it exists
    if (financeChart) {
        financeChart.destroy();
    }

    const totals = transactions.reduce((acc, t) => {
        if (t.type === 'income') {
            acc.income += t.amount;
        } else {
            acc.expense += t.amount;
        }
        return acc;
    }, { income: 0, expense: 0 });

    // Use a placeholder if data is zero to avoid chart collapsing
    const incomeData = totals.income || (totals.expense === 0 ? 1 : 0);
    const expenseData = totals.expense || 0;

    financeChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Pemasukan', 'Pengeluaran'],
            datasets: [{
                data: [incomeData, expenseData],
                backgroundColor: ['#4CAF50', '#F44336'],
                borderColor: '#1E1E1E',
                borderWidth: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    display: (incomeData === 1 && expenseData === 0) ? false : true, // Hide legend if it's placeholder
                    position: 'bottom',
                    labels: {
                        color: '#E0E0E0',
                        padding: 15,
                    }
                }
            }
        }
    });
}


/**
/**
 * Handles the submission of the new transaction form.
 * @param {Event} event The submit event.
 */
function _handleFinanceFormSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    const newTransaction = {
        id: `trans_${new Date().getTime()}`,
        type: formData.get('type'),
        description: formData.get('description'),
        amount: parseFloat(formData.get('amount')),
        date: new Date().toISOString(),
    };

    const state = stateManager.getState();
    const updatedFinance = { ...state.finance };
    updatedFinance.transactions.push(newTransaction);

    stateManager.setState('finance', updatedFinance);
    form.reset();
    init(); // Re-render the UI
}

/**
 * Adds an event listener to the finance form.
 */
function _addFinanceFormListener() {
    const form = document.getElementById('finance-form');
    if (form) {
        form.addEventListener('submit', _handleFinanceFormSubmit);
    }
}

/**
 * Adds event listeners for the self-report section.
 */
function _addSelfReportListeners() {
    const state = stateManager.getState();
    const today = new Date().toISOString().split('T')[0];
    const reportDoneToday = state.progress.history[today]?.selfReportDone;

    const successBtn = document.getElementById('report-success');
    const failBtn = document.getElementById('report-fail');

    if (reportDoneToday) {
        successBtn.disabled = true;
        failBtn.disabled = true;
        successBtn.textContent = "Laporan Tercatat";
    }

    successBtn?.addEventListener('click', () => {
        gamificationEngine.reportSuccess();
        init(); // Re-render
    });
    failBtn?.addEventListener('click', () => {
        if (confirm('Ini akan mereset streak anti-porn Anda dan memberikan penalti XP. Yakin?')) {
            gamificationEngine.reportFailure();
            init(); // Re-render
        }
    });
    document.getElementById('emergency-btn')?.addEventListener('click', () => {
        const action = contentController.getRandomEmergencyAction();
        alert(`Mode Darurat!\n\nAksi Cepat:\n${action.text}`);
    });
}

/**
 * Adds event listener for the brain training section.
 */
function _addBrainTrainingListener() {
    document.getElementById('submit-brain-training')?.addEventListener('click', () => {
        const answer = document.getElementById('brain-training-answer').value;
        if (answer.length < 10) {
            alert('Mohon berikan jawaban yang lebih lengkap.');
            return;
        }
        gamificationEngine.completeBrainTraining(answer);
        init(); // Re-render
    });
}

/**
 * Handles the submission of the onboarding form.
 */
function _handleOnboardingSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    const userProfile = {
        name: formData.get('name'),
        birthDate: formData.get('birthDate'),
        birthPlace: formData.get('birthPlace'),
        religion: formData.get('religion'),
        skillsOfInterest: formData.get('skills').split(',').map(skill => skill.trim()),
        level: 1,
        xp: 0,
        createdAt: new Date().toISOString(),
    };

    // Update state via stateManager
    stateManager.setState('userProfile', userProfile);
    stateManager.setState('appSettings', { ...stateManager.getState().appSettings, onboardingComplete: true });

    // Re-render the UI
    init();
}

/**
 * Adds the event listener to the onboarding form.
 */
function _addOnboardingSubmitListener() {
    const form = document.getElementById('onboarding-form');
    if (form) {
        form.addEventListener('submit', _handleOnboardingSubmit);
    }
}

/**
 * A simple utility to map WMO weather codes to emojis.
 * @param {number} code The WMO weather code.
 * @returns {string} An emoji representing the weather.
 */
function _getWeatherEmoji(code) {
    if (code === 0) return '☀️'; // Clear sky
    if (code <= 3) return '⛅️'; // Mainly clear, partly cloudy
    if (code <= 48) return '☁️'; // Fog
    if (code <= 57) return '🌧️'; // Drizzle
    if (code <= 67) return '🌧️'; // Rain
    if (code <= 77) return '❄️'; // Snow
    if (code <= 86) return '🌨️'; // Showers
    if (code >= 95) return '⛈️'; // Thunderstorm
    return '🌬️'; // Default
}

/**
 * Initializes the UI Manager.
 * Decides whether to show the onboarding screen or the main dashboard.
 * @param {object} weatherData - The fetched weather data.
 * @param {object} prayerTimes - The fetched prayer times.
 */
function init(weatherData, prayerTimes) {
    const state = stateManager.getState();
    if (state.appSettings.onboardingComplete) {
        const dailyFocus = flowEngine.getDailyFocus();
        _renderDashboard(state.userProfile, dailyFocus, state.finance, weatherData, prayerTimes);
    } else {
        _renderOnboarding();
    }
    console.log("UIManager initialized.");
}

export const uiManager = {
    init,
};
