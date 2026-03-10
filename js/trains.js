/**
 * trains.js — 称号・スタンプのデータと解放条件チェック
 */

const Trains = (() => {

  // ===== 称号データ =====
  // condition(result, saveData) → boolean
  // result: { mode, option, difficulty, score, total, accuracy, isAllCorrect }
  const TITLES = [
    {
      name: 'チンチンでんしゃ',
      icon: 'assets/titles/title_tram.png',
      motif: '路面電車（都電荒川線）',
      condText: { A: 'はじめてクリア', B: 'はじめてクリア' },
      condition: () => true, // 初回クリアで必ず解放
    },
    {
      name: 'かくえきていしゃ',
      icon: 'assets/titles/title_local.png',
      motif: '各駅停車（山手線）',
      condText: { A: 'せいかいりつ50%いじょう', B: '3ふんで5もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? r.accuracy >= 50 :
          (r.option === '3m' && r.score >= 5),
    },
    {
      name: 'かいそく',
      icon: 'assets/titles/title_rapid.png',
      motif: '快速（中央快速線）',
      condText: { A: 'せいかいりつ65%いじょう', B: '3ふんで10もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? r.accuracy >= 65 :
          (r.option === '3m' && r.score >= 10),
    },
    {
      name: 'きゅうこう',
      icon: 'assets/titles/title_express.png',
      motif: '急行（小田急線）',
      condText: { A: 'せいかいりつ75%いじょう', B: '3ふんで15もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? r.accuracy >= 75 :
          (r.option === '3m' && r.score >= 15),
    },
    {
      name: 'とっきゅう サンダーバード',
      icon: 'assets/titles/title_thunderbird.png',
      motif: '特急（北陸本線）',
      condText: { A: 'せいかいりつ85%いじょう', B: '3ふんで20もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? r.accuracy >= 85 :
          (r.option === '3m' && r.score >= 20),
    },
    {
      name: 'とっきゅう ひかりレールスター',
      icon: 'assets/titles/title_railstar.png',
      motif: '特急（山陽新幹線系）',
      condText: { A: '20もんでぜんもんせいかい', B: '5ふんで30もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? (r.option === '20q' && r.isAllCorrect) :
          (r.option === '5m' && r.score >= 30),
    },
    {
      name: 'しんかんせん こだま',
      icon: 'assets/titles/title_kodama.png',
      motif: '東海道新幹線（各停）',
      condText: { A: '★★★でせいかいりつ85%いじょう', B: '5ふんで35もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? (r.difficulty === 'hard' && r.accuracy >= 85) :
          (r.option === '5m' && r.score >= 35),
    },
    {
      name: 'しんかんせん ひかり',
      icon: 'assets/titles/title_hikari.png',
      motif: '東海道新幹線',
      condText: { A: '★★★でせいかいりつ90%いじょう', B: '5ふんで40もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? (r.difficulty === 'hard' && r.accuracy >= 90) :
          (r.option === '5m' && r.score >= 40),
    },
    {
      name: 'しんかんせん のぞみ',
      icon: 'assets/titles/title_nozomi.png',
      motif: '東海道新幹線（最速）',
      condText: { A: '★★★で20もんぜんもんせいかい', B: '5ふんで50もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? (r.difficulty === 'hard' && r.option === '20q' && r.isAllCorrect) :
          (r.option === '5m' && r.score >= 50),
    },
    // シークレット称号
    {
      name: 'ドクターイエロー',
      icon: 'assets/titles/title_doctoryellow.png',
      motif: '新幹線電気軌道総合試験車',
      condText: { A: '★★★で30もんぜんもんせいかい', B: '5ふんで60もんいじょうせいかい' },
      condition: (r) =>
        r.mode === 'A' ? (r.difficulty === 'hard' && r.option === '30q' && r.isAllCorrect) :
          (r.option === '5m' && r.score >= 60),
      secret: true,
    },
    {
      name: 'リニアモーターカー',
      icon: 'assets/titles/title_maglev.png',
      motif: '超電導リニア（L0系）',
      condText: { A: 'るいけい1000もんせいかい', B: 'るいけい1000もんせいかい' },
      condition: (_, data) => data.totalCorrect >= 1000,
      secret: true,
    },
  ];

  // ===== スタンプデータ =====
  const STAMPS = [
    {
      name: '東京駅', icon: 'assets/stamps/stamp_tokyo.png',
      condText: 'はじめてクリア（チュートリアルかんりょう）',
      condition: () => true,
    },
    {
      name: '新宿駅', icon: 'assets/stamps/stamp_shinjuku.png',
      condText: 'るいけい50もんせいかい',
      condition: (_, data) => data.totalCorrect >= 50,
    },
    {
      name: '渋谷駅', icon: 'assets/stamps/stamp_shibuya.png',
      condText: 'モードBをはじめてプレイ',
      condition: (r) => r.mode === 'B',
    },
    {
      name: '大阪駅', icon: 'assets/stamps/stamp_osaka.png',
      condText: 'るいけい100もんせいかい',
      condition: (_, data) => data.totalCorrect >= 100,
    },
    {
      name: '京都駅', icon: 'assets/stamps/stamp_kyoto.png',
      condText: '★★☆ふつうでぜんもんせいかい',
      condition: (r) => r.mode === 'A' && r.difficulty === 'normal' && r.isAllCorrect,
    },
    {
      name: '名古屋駅', icon: 'assets/stamps/stamp_nagoya.png',
      condText: 'モードAを30もんクリア',
      condition: (r) => r.mode === 'A' && r.option === '30q',
    },
    {
      name: '博多駅', icon: 'assets/stamps/stamp_hakata.png',
      condText: '★★★むずかしいではじめてクリア',
      condition: (r) => r.difficulty === 'hard',
    },
    {
      name: '札幌駅', icon: 'assets/stamps/stamp_sapporo.png',
      condText: 'るいけい200もんせいかい',
      condition: (_, data) => data.totalCorrect >= 200,
    },
    {
      name: '函館駅', icon: 'assets/stamps/stamp_hakodate.png',
      condText: 'モードBで5ふんプレイ',
      condition: (r) => r.mode === 'B' && r.option === '5m',
    },
    {
      name: '金沢駅', icon: 'assets/stamps/stamp_kanazawa.png',
      condText: 'せいかいりつ100%をはじめてたっせい',
      condition: (r) => r.isAllCorrect && r.mode === 'A',
    },
    // シークレットスタンプ
    {
      name: '大宮駅', icon: 'assets/stamps/stamp_omiya.png',
      condText: 'るいけい300もんせいかい',
      condition: (_, data) => data.totalCorrect >= 300,
      secret: true,
    },
    {
      name: 'さいたま新都心駅', icon: 'assets/stamps/stamp_saitama.png',
      condText: 'おまかせでモードBをプレイ',
      condition: (r) => r.mode === 'B' && r.difficulty === 'random',
      secret: true,
    },
    {
      name: '東鷲宮駅', icon: 'assets/stamps/stamp_washinomiya.png',
      condText: 'おまかせでぜんもんせいかい',
      condition: (r) => r.mode === 'A' && r.difficulty === 'random' && r.isAllCorrect,
      secret: true,
    },
  ];

  /**
   * ゲーム終了後に解放すべき称号・スタンプを計算し、実際に保存する
   * @param {object} result  ゲーム結果
   * @returns {{ newTitles: string[], newStamps: string[], highestTitle: string }}
   */
  function processUnlocks(result) {
    // 保存前のデータを取得し、統計を先に更新
    const data = Storage.addStats(result.score, result.total);

    const newTitles = [];
    const newStamps = [];

    // 称号チェック
    for (const t of TITLES) {
      if (t.secret) continue;
      if (t.condition(result, data)) {
        const isNew = Storage.unlockTitle(t.name);
        if (isNew) newTitles.push(t.name);
      }
    }

    // スタンプチェック
    for (const s of STAMPS) {
      if (s.secret) continue;
      if (s.condition(result, data)) {
        const isNew = Storage.addStamp(s.name);
        if (isNew) newStamps.push(s.name);
      }
    }

    // 解放済み称号の中で最上位のものを現在称号として設定
    const latestData = Storage.load();
    const highestTitle = getHighestUnlockedTitle(latestData.unlockedTitles);
    if (highestTitle) Storage.setCurrentTitle(highestTitle);

    // ベストスコア更新
    const scoreKey = result.mode === 'A' ? result.option : result.option;
    Storage.updateBestScore(`mode${result.mode}`, scoreKey, result.score);

    return { newTitles, newStamps, highestTitle };
  }

  /** 解放済み称号の中で最上位（配列後ろほど上位）を返す */
  function getHighestUnlockedTitle(unlockedList) {
    const nonSecretTitles = TITLES.filter(t => !t.secret).map(t => t.name);
    let highest = '';
    for (const name of nonSecretTitles) {
      if (unlockedList.includes(name)) highest = name;
    }
    return highest;
  }

  function getTitles() { return TITLES; }
  function getStamps() { return STAMPS; }

  return { processUnlocks, getTitles, getStamps, getHighestUnlockedTitle };
})();
