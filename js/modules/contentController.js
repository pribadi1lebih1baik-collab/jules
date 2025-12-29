// js/modules/contentController.js

/**
 * contentController.js: Manages static and semi-dynamic content.
 *
 * Responsibilities:
 * - Provide curated content for various features (e.g., Brain Training, Learning Resources).
 * - Return content based on user context (e.g., recovery plans for failed streaks).
 * - Keep content separate from application logic.
 */

const brainTrainingCases = [
    {
        id: 'bt_01',
        title: 'Studi Kasus: Rencana Belajar Efektif',
        description: 'Anda memiliki tujuan untuk mempelajari skill baru dalam 3 bulan. Anda hanya memiliki waktu luang 1 jam setiap hari kerja dan 3 jam di akhir pekan. Bagaimana Anda akan menyusun rencana belajar yang realistis dan terukur?',
        question: 'Tuliskan poin-poin utama dari rencana belajar 7 hari pertama Anda.'
    },
    {
        id: 'bt_02',
        title: 'Studi Kasus: Kebocoran Anggaran',
        description: 'Setelah melacak keuangan selama sebulan, Anda menyadari bahwa 20% dari pemasukan Anda habis untuk kategori "Jajan & Hiburan", yang menghambat tujuan menabung Anda. Apa langkah-langkah konkret yang akan Anda ambil untuk mengurangi pengeluaran ini tanpa merasa terlalu terkekang?',
        question: 'Sebutkan 3 strategi spesifik untuk mengatasi kebocoran anggaran ini.'
    },
];

const emergencyActions = [
    { id: 'em_01', text: 'Lakukan 10 push-up sekarang juga.' },
    { id: 'em_02', text: 'Segera keluar ruangan dan hirup udara segar selama 5 menit.' },
    { id: 'em_03', text: 'Tulis 3 hal yang Anda syukuri hari ini di jurnal.' },
    { id: 'em_04', text: 'Minum segelas air putih dingin.' },
    { id: 'em_05', text: 'Dengarkan satu lagu favorit yang membangkitkan semangat.' }
];


function getBrainTrainingCaseById(caseId) {
    return brainTrainingCases.find(c => c.id === caseId) || null;
}

// For now, let's just rotate through the cases.
// A more advanced logic can be based on user's progress.
function getNextBrainTrainingCase(currentLevel = 1) {
    return brainTrainingCases[ (currentLevel - 1) % brainTrainingCases.length ];
}

function getRandomEmergencyAction() {
    const randomIndex = Math.floor(Math.random() * emergencyActions.length);
    return emergencyActions[randomIndex];
}

export const contentController = {
    getNextBrainTrainingCase,
    getRandomEmergencyAction,
};
