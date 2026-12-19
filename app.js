// 入力要素
const paceForm = document.getElementById('pace-form');
const bookTitleInput = document.getElementById('book-title');
const totalPagesInput = document.getElementById('total-pages');
const currentPageInput = document.getElementById('current-page');
const targetDateInput = document.getElementById('target-date');
const todayPagesInput = document.getElementById('today-pages');
const addPagesBtn = document.getElementById('add-pages-btn');
const resetBtn = document.getElementById('reset-btn');

// 結果表示要素
const remainingPagesEl = document.getElementById('remaining-pages');
const remainingDaysEl = document.getElementById('remaining-days');
const pagesPerDayEl = document.getElementById('pages-per-day');
const progressRateEl = document.getElementById('progress-rate');

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const STORAGE_KEY = 'reading-pace-data';

/**
 * 結果表示エリアを初期状態（--）にリセットする
 */
function resetResults() {
  remainingPagesEl.textContent = '--';
  remainingDaysEl.textContent = '--';
  pagesPerDayEl.textContent = '--';
  progressRateEl.textContent = '--';
}

/**
 * YYYY-MM-DD形式の文字列をローカル時間の0時0分0秒のDateに変換する
 * @param {string} dateString
 * @returns {Date}
 */
function parseLocalDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * 今日と目標日を両方含めた残り日数を計算する（目標日が今日なら1）
 * @param {string} targetDateString
 * @returns {number}
 */
function calculateRemainingDays(targetDateString) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = parseLocalDate(targetDateString);
  return Math.round((targetDate - today) / MS_PER_DAY) + 1;
}

/**
 * 入力値をもとに読書ペースを計算し、結果エリアを更新する
 */
function updateReadingPace() {
  const totalPagesRaw = totalPagesInput.value.trim();
  const totalPages = Number(totalPagesRaw);

  if (totalPagesRaw === '' || !Number.isFinite(totalPages) || totalPages <= 0) {
    resetResults();
    return;
  }

  const currentPageRaw = currentPageInput.value.trim();
  const currentPage = currentPageRaw === '' ? 0 : Number(currentPageRaw);

  if (!Number.isFinite(currentPage) || currentPage < 0) {
    resetResults();
    return;
  }

  if (currentPage > totalPages) {
    resetResults();
    remainingPagesEl.textContent = 'エラー: 総ページ数を超えています';
    return;
  }

  const remainingPages = totalPages - currentPage;
  const progressRate = (currentPage / totalPages) * 100;

  remainingPagesEl.textContent = `${remainingPages}ページ`;
  progressRateEl.textContent = `${progressRate.toFixed(1)}%`;

  if (!targetDateInput.value) {
    remainingDaysEl.textContent = '--';
    pagesPerDayEl.textContent = '--';
    return;
  }

  const remainingDays = calculateRemainingDays(targetDateInput.value);

  if (remainingDays <= 0) {
    remainingDaysEl.textContent = '目標日が過ぎています';
    pagesPerDayEl.textContent = '--';
    return;
  }

  const pagesPerDay = remainingPages === 0 ? 0 : Math.ceil(remainingPages / remainingDays);

  remainingDaysEl.textContent = `${remainingDays}日`;
  pagesPerDayEl.textContent = `${pagesPerDay}ページ`;
}

/**
 * 現在の入力内容をlocalStorageに保存する
 */
function saveToStorage() {
  const data = {
    bookTitle: bookTitleInput.value,
    totalPages: totalPagesInput.value,
    currentPage: currentPageInput.value,
    targetDate: targetDateInput.value,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    // ストレージ利用不可時は無視する
  }
}

/**
 * localStorageから保存済みの入力内容を復元する
 */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') {
      return;
    }
    bookTitleInput.value = typeof data.bookTitle === 'string' ? data.bookTitle : '';
    totalPagesInput.value = typeof data.totalPages === 'string' ? data.totalPages : '';
    currentPageInput.value = typeof data.currentPage === 'string' ? data.currentPage : '';
    targetDateInput.value = typeof data.targetDate === 'string' ? data.targetDate : '';
  } catch (error) {
    // 読み込み失敗時は初期状態のままにする
  }
}

/**
 * 今日読んだページ数を現在のページに加算し、再計算と保存を行う
 */
function addTodayPages() {
  const todayPagesRaw = todayPagesInput.value.trim();
  const todayPages = Number(todayPagesRaw);

  if (todayPagesRaw === '' || !Number.isFinite(todayPages) || todayPages <= 0) {
    return;
  }

  const currentPageRaw = currentPageInput.value.trim();
  const currentPage = currentPageRaw === '' ? 0 : Number(currentPageRaw);
  const basePage = Number.isFinite(currentPage) && currentPage >= 0 ? currentPage : 0;

  currentPageInput.value = String(basePage + todayPages);
  todayPagesInput.value = '';

  updateReadingPace();
  saveToStorage();
}

/**
 * 確認後にすべての入力と保存データを削除し、結果をリセットする
 */
function resetAll() {
  if (!window.confirm('入力内容と保存データをリセットしますか？')) {
    return;
  }

  bookTitleInput.value = '';
  totalPagesInput.value = '';
  currentPageInput.value = '';
  targetDateInput.value = '';
  todayPagesInput.value = '';

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // ストレージ利用不可時は無視する
  }

  resetResults();
}

function handleInputChange() {
  updateReadingPace();
  saveToStorage();
}

bookTitleInput.addEventListener('input', saveToStorage);
totalPagesInput.addEventListener('input', handleInputChange);
currentPageInput.addEventListener('input', handleInputChange);
targetDateInput.addEventListener('input', handleInputChange);
targetDateInput.addEventListener('change', handleInputChange);
addPagesBtn.addEventListener('click', addTodayPages);
resetBtn.addEventListener('click', resetAll);

loadFromStorage();
updateReadingPace();
