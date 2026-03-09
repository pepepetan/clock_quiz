/**
 * quiz.js - question generation and answer parsing
 */

const Quiz = (() => {

  /**
   * @param {'easy'|'normal'|'hard'|'random'} difficulty
   * @returns {{ hour: number, minute: number }}
   */
  function generateQuestion(difficulty) {
    const level = difficulty === 'random'
      ? ['easy', 'normal', 'hard'][Math.floor(Math.random() * 3)]
      : difficulty;

    const hour = Math.floor(Math.random() * 12) + 1;
    let minute;

    switch (level) {
      case 'easy':
        minute = Math.random() < 0.5 ? 0 : 30;
        break;
      case 'normal':
        minute = Math.floor(Math.random() * 12) * 5;
        break;
      case 'hard':
        minute = Math.floor(Math.random() * 60);
        break;
      default:
        minute = 0;
    }

    return { hour, minute };
  }

  /**
   * @param {'easy'|'normal'|'hard'|'random'} difficulty
   * @param {number} count
   * @returns {Array<{ hour: number, minute: number }>}
   */
  function generateQuestionList(difficulty, count) {
    const list = [];
    const seen = new Set();
    let attempts = 0;
    const maxAttempts = count * 20;

    while (list.length < count && attempts < maxAttempts) {
      attempts++;
      const q = generateQuestion(difficulty);
      const key = `${q.hour}:${q.minute}`;
      const lastKey = list.length > 0
        ? `${list[list.length - 1].hour}:${list[list.length - 1].minute}`
        : '';

      if (key !== lastKey && (!seen.has(key) || seen.size >= getPossibleCount(difficulty))) {
        list.push(q);
        seen.add(key);
      }
    }

    return list;
  }

  function getPossibleCount(difficulty) {
    switch (difficulty) {
      case 'easy': return 12 * 2;
      case 'normal': return 12 * 12;
      case 'hard': return 12 * 60;
      case 'random': return 12 * 60;
      default: return 12 * 60;
    }
  }

  /**
   * Parses compact time input.
   * 3 digits => HMM, 4 digits => HHMM
   *
   * @param {string} raw
   * @returns {{ hour: number, minute: number } | null}
   */
  function parseInput(raw) {
    if (!raw || raw.length < 3 || raw.length > 4) return null;

    let hour;
    let minute;

    if (raw.length === 3) {
      hour = parseInt(raw[0], 10);
      minute = parseInt(raw.slice(1), 10);
    } else {
      hour = parseInt(raw.slice(0, 2), 10);
      minute = parseInt(raw.slice(2), 10);
    }

    if (Number.isNaN(hour) || Number.isNaN(minute)) return null;
    if (hour < 1 || hour > 12) return null;
    if (minute < 0 || minute > 59) return null;

    return { hour, minute };
  }

  /**
   * @param {string} digits
   * @returns {string}
   */
  function formatInputDisplay(digits) {
    const blank = '<span class="answer-blank">□</span>';

    function digit(ch) {
      return `<span class="answer-digit">${ch}</span>`;
    }

    let hourPart;
    let minPart;
    const parsed = digits.length >= 3 ? parseInput(digits) : null;

    if (parsed) {
      const hourDigits = String(parsed.hour);
      const minuteDigits = String(parsed.minute).padStart(2, '0');
      hourPart = hourDigits.length === 1
        ? blank + digit(hourDigits)
        : digit(hourDigits[0]) + digit(hourDigits[1]);
      minPart = digit(minuteDigits[0]) + digit(minuteDigits[1]);
    } else if (digits.length === 0) {
      hourPart = blank + blank;
      minPart = blank + blank;
    } else if (digits.length === 1) {
      hourPart = blank + digit(digits[0]);
      minPart = blank + blank;
    } else {
      hourPart = blank + digit(digits[0]);
      minPart = digit(digits[1]) + blank;
    }

    return `<span class="answer-group">${hourPart}<span class="answer-label">じ</span></span>`
         + `<span class="answer-group">${minPart}<span class="answer-label">ふん</span></span>`;
  }

  /**
   * @param {string} digits
   * @returns {boolean}
   */
  function isInputComplete(digits) {
    return parseInput(digits) !== null;
  }

  /**
   * @param {{ hour: number, minute: number }} question
   * @param {string} inputDigits
   * @returns {boolean}
   */
  function checkAnswer(question, inputDigits) {
    const parsed = parseInput(inputDigits);
    if (!parsed) return false;
    return parsed.hour === question.hour && parsed.minute === question.minute;
  }

  /**
   * @param {{ hour: number, minute: number }} q
   * @returns {string}
   */
  function formatAnswer(q) {
    const min = String(q.minute).padStart(2, '0');
    return `${q.hour}じ${min}ふん`;
  }

  /**
   * Reject only digits that can never lead to a valid HMM/HHMM input.
   *
   * @param {string} digits
   * @param {string} newDigit
   * @returns {boolean}
   */
  function canAddDigit(digits, newDigit) {
    const pos = digits.length;
    if (pos >= 4) return false;

    if (pos === 0) {
      return newDigit !== '0';
    }

    if (pos === 1) {
      if (digits[0] === '1') {
        return '012345'.includes(newDigit);
      }
      return '012345'.includes(newDigit);
    }

    if (pos === 2) {
      const isTwoDigitHour = digits[0] === '1' && '012'.includes(digits[1]);
      if (isTwoDigitHour) {
        return '012345'.includes(newDigit);
      }
      return true;
    }

    return digits[0] === '1' && '012'.includes(digits[1]);
  }

  return {
    generateQuestionList,
    formatInputDisplay,
    isInputComplete,
    canAddDigit,
    checkAnswer,
    formatAnswer,
  };
})();
