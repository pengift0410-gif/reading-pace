// 入力要素
const paceForm = document.getElementById('pace-form');
const bookTitleInput = document.getElementById('book-title');
const totalPagesInput = document.getElementById('total-pages');
const currentPageInput = document.getElementById('current-page');
const targetDateInput = document.getElementById('target-date');

// 結果表示要素
const remainingPagesEl = document.getElementById('remaining-pages');
const remainingDaysEl = document.getElementById('remaining-days');
const pagesPerDayEl = document.getElementById('pages-per-day');
const progressRateEl = document.getElementById('progress-rate');

const MS_PER_DAY = 1000 * 60 * 60 * 24;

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

totalPagesInput.addEventListener('input', updateReadingPace);
currentPageInput.addEventListener('input', updateReadingPace);
targetDateInput.addEventListener('input', updateReadingPace);
targetDateInput.addEventListener('change', updateReadingPace);

updateReadingPace();
