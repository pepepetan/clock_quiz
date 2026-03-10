/**
 * storage.js — localStorageの読み書き
 */

const Storage = (() => {
  const KEY = 'denshaClock';

  const DEFAULT = {
    bestScores: {
      modeA: { '5q': 0, '10q': 0, '15q': 0 },
      modeB: { '1m': 0, '3m': 0, '5m': 0 }
    },
    unlockedTitles: [],
    currentTitle: '',
    stamps: [],
    totalCorrect: 0,
    totalPlayed: 0,
    soundEnabled: true,
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(DEFAULT);
      const merged = Object.assign(structuredClone(DEFAULT), JSON.parse(raw));
      merged.bestScores.modeA = Object.assign(
        structuredClone(DEFAULT.bestScores.modeA), merged.bestScores.modeA ?? {});
      merged.bestScores.modeB = Object.assign(
        structuredClone(DEFAULT.bestScores.modeB), merged.bestScores.modeB ?? {});
      return merged;
    } catch {
      return structuredClone(DEFAULT);
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // ストレージ容量超過などは無視
    }
  }

  /** ベストスコアを更新（高い方を保持）*/
  function updateBestScore(mode, key, score) {
    const data = load();
    const prev = data.bestScores[mode][key] ?? 0;
    if (score > prev) {
      data.bestScores[mode][key] = score;
      save(data);
    }
  }

  /** 累計正解数・プレイ数を加算 */
  function addStats(correct, played) {
    const data = load();
    data.totalCorrect = (data.totalCorrect || 0) + correct;
    data.totalPlayed = (data.totalPlayed || 0) + played;
    save(data);
    return data;
  }

  /** 称号を解放する */
  function unlockTitle(titleName) {
    const data = load();
    if (!data.unlockedTitles.includes(titleName)) {
      data.unlockedTitles.push(titleName);
      save(data);
      return true; // 新規解放
    }
    return false;
  }

  /** 現在の称号を設定 */
  function setCurrentTitle(titleName) {
    const data = load();
    data.currentTitle = titleName;
    save(data);
  }

  /** スタンプを追加 */
  function addStamp(stampName) {
    const data = load();
    if (!data.stamps.includes(stampName)) {
      data.stamps.push(stampName);
      save(data);
      return true; // 新規取得
    }
    return false;
  }

  function getSoundEnabled() {
    return load().soundEnabled ?? true;
  }

  function setSoundEnabled(enabled) {
    const data = load();
    data.soundEnabled = enabled;
    save(data);
  }

  return {
    load,
    save,
    updateBestScore,
    addStats,
    unlockTitle,
    setCurrentTitle,
    addStamp,
    getSoundEnabled,
    setSoundEnabled,
  };
})();
