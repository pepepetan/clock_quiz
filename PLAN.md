# でんしゃとけいクイズ — 実装計画書

## 実装状況サマリー

| フェーズ | 内容 | 状態 |
|---------|------|------|
| フェーズ1 | 基盤構築（ファイル骨格・SVG時計・問題生成） | ✅ 完了 |
| フェーズ2 | クイズUI完成（演出・効果音・UX強化） | ✅ 完了 |
| フェーズ3 | ゲームモード完成（A/B両モードの動作保証） | ✅ 完了 |
| フェーズ4 | ゲーミフィケーション（称号・スタンプ演出） | ✅ 完了 |
| フェーズ5 | 仕上げ（localStorage永続化・UI磨き・PWA化） | ✅ 完了 |

---

## ✅ 修正済みバグ

### Bug-01: アセットパス不一致（最重要）✅ 修正済み

**影響範囲**: 称号・スタンプの全アイコン表示不可

`trains.js` のアイコンパスが実際のファイル名と一致しない。

| trains.js の参照パス | 実際のファイル名 |
|--------------------|----------------|
| `assets/titles/title_tram.png` | `assets/titles/title_tram_1773069918687.png` |
| `assets/titles/title_local.png` | `assets/titles/title_local_1773069931783.png` |
| `assets/titles/title_rapid.png` | `assets/titles/title_rapid_1773069948376.png` |
| `assets/titles/title_express.png` | `assets/titles/title_express_1773069964038.png` |
| `assets/titles/title_thunderbird.png` | `assets/titles/title_thunderbird_1773069977256.png` |
| `assets/titles/title_railstar.png` | `assets/titles/title_railstar_1773069988395.png` |
| `assets/titles/title_kodama.png` | `assets/titles/title_kodama_1773070000983.png` |
| `assets/titles/title_hikari.png` | `assets/titles/title_hikari_1773070012175.png` |
| `assets/titles/title_nozomi.png` | `assets/titles/title_nozomi_1773070024908.png` |
| `assets/titles/title_secret.png` | `assets/titles/title_secret_1773070037783.png` |
| `assets/stamps/stamp_tokyo.png` | `assets/stamps/stamp_tokyo_1773070062694.png` |
| `assets/stamps/stamp_shinjuku.png` | `assets/stamps/stamp_shinjuku_1773070078823.png` |
| `assets/stamps/stamp_shibuya.png` | `assets/stamps/stamp_shibuya_1773070092178.png` |
| `assets/stamps/stamp_osaka.png` | `assets/stamps/stamp_osaka_1773070110446.png` |
| `assets/stamps/stamp_kyoto.png` | `assets/stamps/stamp_kyoto_1773070125651.png` |
| `assets/stamps/stamp_nagoya.png` | `assets/stamps/stamp_nagoya_1773070137893.png` |
| `assets/stamps/stamp_hakata.png` | `assets/stamps/stamp_hakata_1773070152052.png` |
| `assets/stamps/stamp_sapporo.png` | `assets/stamps/stamp_sapporo.png` （タイムスタンプなし・OK） |
| `assets/stamps/stamp_hakodate.png` | `assets/stamps/stamp_hakodate.png` （タイムスタンプなし・OK） |
| `assets/stamps/stamp_kanazawa.png` | `assets/stamps/stamp_kanazawa.png` （タイムスタンプなし・OK） |
| `assets/stamps/stamp_secret.png` | `assets/stamps/stamp_secret.png` （タイムスタンプなし・OK） |

**修正方針**（2択のどちらか選択）:
- A: ファイルをリネームして `trains.js` のパスと一致させる（ファイル管理がシンプル）
- B: `trains.js` のパスをタイムスタンプ付きのファイル名に修正する

---

### Bug-02: CSS セレクタの不一致（スタンプ丸枠デザイン未表示）✅ 修正済み

**影響範囲**: 図鑑画面のスタンプアイコンに丸枠デザインが適用されない

`style.css` のセレクタ:
```css
.zukan-item-stamp .zukan-item-icon { /* 子孫セレクタ */
  border-radius: 50%;
  border: 3px solid var(--color-secondary);
  background: #e3f2fd;
}
```

`app.js` の実際のHTML:
```html
<div class="zukan-item-icon zukan-item-stamp"> <!-- 同一要素に両クラス -->
```

`.zukan-item-stamp .zukan-item-icon` は「`.zukan-item-stamp` の**子孫**に`.zukan-item-icon`」を意味するため、
同一要素への複数クラス付与には一致しない。

**修正**: CSSセレクタを `.zukan-item-icon.zukan-item-stamp`（スペースなし）に変更する。

---

### Bug-03: `canAddDigit` のデッドコード（軽微）

`quiz.js` の `canAddDigit` pos=1 の処理で、`if` の両ブランチが同一の式を返す:
```js
if (digits[0] === '1') {
  return '012345'.includes(newDigit);  // 同一
}
return '012345'.includes(newDigit);    // 同一
```
動作への影響はないが、コードの意図が不明瞭。元々は `'012'.includes(newDigit)` と分けるつもりだったか確認する。

---

### Bug-04: 未使用アセット

`assets/sounds/2_23_AM.mp3` が存在するが、効果音は Web Audio API で生成しているためコード上から参照されていない。削除または整理を検討。

---

## ⚠️ 軽微バグ・UX課題

### Issue-01: 2桁入力時の表示の曖昧さ

`formatInputDisplay` で digits.length === 2 の場合:
- 表示: `_1じ0_ふん`（例: '1', '0' と入力した場合）
- '10' は 10時（HHMM形式の開始）かもしれないが、`_じ0_ふん`（1時0_分のHMM）として表示
- ユーザーが10時を入力しようとしているときに混乱する可能性がある

**修正案**: 先頭が '1' で2桁目が '0', '1', '2' の場合は `10じ__ふん`（HHMM形式）として表示を切り替える。

---

### Issue-02: モードBタイムアップ時のスコア精度

`endQuizB` で `total = State.currentIndex`（出題数）としているが、
`onCorrect` の `setTimeout` 内（700ms後）で `currentIndex++` される。
タイムアップがこの700ms待ち中に発生した場合、`gameEnded` フラグで次問への遷移は防ぐが
`currentIndex` はインクリメントされていないため、出題数が1少なくカウントされる可能性がある。

**修正案**: `State.score` で正解数を管理し、出題数は `answered` カウンタを別途持つ。
または仕様として許容する（実用上の影響は軽微）。

---

### Issue-03: 「やめる」で結果が出ない

クイズ中断時は `showScreen('screen-option')` でオプション選択へ戻るだけ。
途中結果を見たいユーザーの需要がある場合は結果画面への誘導を検討。
（仕様として「途中でやめた場合は結果なし」と確定しているなら問題なし）

---

## 🔲 フェーズ5 — 仕上げ（未着手）

### 5-1. ベストスコア表示

- **場所**: オプション選択画面のボタン内、または結果画面に「さいこうきろく」として表示
- **実装**: `Storage.load().bestScores` からデータを取得
- 例: `10もん ボタン → さいこう：9もん` という副テキストを追加

### 5-2. 効果音の改善（優先度：中）

- 称号解放時の特別ジングル（現状は称号解放アニメーション中に無音）
- 音量 ON/OFF トグル（タイトル画面に🔊アイコン、設定を localStorage に保存）

### 5-3. ランドスケープ（横向き）対応

CSS に以下を追加:
```css
@media (orientation: landscape) {
  body::after {
    content: 'たてにしてね 📱';
    position: fixed;
    inset: 0;
    background: var(--color-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    font-weight: bold;
    z-index: 9999;
  }
}
```

### 5-4. スマートフォン UX の追加設定

`style.css` または `index.html` に追加:
```css
* {
  touch-action: manipulation;          /* ダブルタップズーム防止 */
  -webkit-touch-callout: none;         /* 長押しコンテキストメニュー抑制 */
}
html {
  overscroll-behavior: none;           /* スクロールバウンス抑制 */
}
```

### 5-5. PWA化（任意・優先度：低）

追加ファイル:
- `manifest.json` — アイコン・テーマカラー・display: standalone
- `sw.js` — オフラインキャッシュ（assets, css, js を全てキャッシュ）
- `index.html` に `<link rel="manifest" href="manifest.json">` を追加

### 5-6. 最終UIレビューチェックリスト

- [x] フォントサイズが全要素で最小24px以上か
- [x] ボタンが全て最小48×48pxか（`btn-quit` を36px→48pxに修正済み）
- [ ] タイトル画面の称号・累計正解数表示が正しくリフレッシュされるか
- [ ] 図鑑を開いた後にタイトルに戻り、再度図鑑を開いたときにリセットが正しいか
- [ ] 効果音が初回タップ時に発音されるか（iOS Safari は最初のユーザー操作後に AudioContext が動作）

---

## 実装済み機能の詳細確認

### 確認済み・正常動作

| 機能 | 実装箇所 | 状態 |
|------|---------|------|
| SVGアナログ時計 | `clock.js` | ✅ |
| 難易度別問題生成 | `quiz.js:generateQuestionList` | ✅ |
| 重複排除ロジック | `quiz.js:generateQuestionList` | ✅ |
| 入力バリデーション | `quiz.js:canAddDigit` | ✅（デッドコードのみ） |
| 入力完了判定 | `quiz.js:isInputComplete` | ✅ |
| 正誤判定 | `quiz.js:checkAnswer` | ✅ |
| テンキーUI | `app.js` + `style.css` | ✅ |
| 「こたえる」非活性制御 | `app.js:updateAnswerDisplay` | ✅ |
| 自動送信タイマー（0.5秒） | `app.js:updateAnswerDisplay` | ✅ |
| 二重送信防止 | `State.submitting` フラグ | ✅ |
| 紙吹雪アニメーション | `app.js:showCorrectOverlay` | ✅ |
| 「ちがうよ！」オーバーレイ | `app.js:showWrongOverlay` | ✅ |
| 正解効果音（5音ファンファーレ） | `app.js:playSound` | ✅ |
| 不正解効果音（ブザー2音） | `app.js:playSound` | ✅ |
| モードA（問題数制限） | `app.js:startQuizA/endQuizA` | ✅ |
| モードB（時間制限） | `app.js:startQuizB/endQuizB` | ✅ |
| タイマーリーク防止 | `cleanupQuiz` + `showScreen` | ✅ |
| タイムアップ二重呼び出し防止 | `State.gameEnded` フラグ | ✅ |
| 「やめる」ボタン | `app.js` | ✅ |
| 称号データ定義 | `trains.js:TITLES` | ✅ |
| スタンプデータ定義 | `trains.js:STAMPS` | ✅ |
| 称号・スタンプ解放ロジック | `trains.js:processUnlocks` | ✅ |
| 最上位称号の自動設定 | `trains.js:getHighestUnlockedTitle` | ✅ |
| 称号解放アニメーション | `app.js:showTitleUnlockAnimation` | ✅ |
| スタンプ順次ポップイン | `app.js:showResult` | ✅ |
| 図鑑画面（称号タブ） | `app.js:renderZukan` | ✅ |
| 図鑑画面（スタンプタブ） | `app.js:renderZukan` | ✅ |
| スタンプ進捗バー | `app.js:renderZukan` | ✅ |
| シークレット称号・スタンプ表示 | `app.js:renderZukan` | ✅ |
| localStorage 読み書き | `storage.js` | ✅ |
| 起動時データ復元 | `app.js:refreshTitleScreen` | ✅ |
| ベストスコア保存 | `storage.js:updateBestScore` | ✅ |
| タイトル画面に称号・累計表示 | `app.js:refreshTitleScreen` | ✅ |
| 結果画面にスコア・称号表示 | `app.js:showResult` | ✅ |
| 「もういちど」リスタート | `app.js` | ✅ |

---

## 修正優先順位

| 優先度 | 内容 | 工数目安 |
|--------|------|---------|
| 🔴 最高 | Bug-01: アセットパス不一致 | 小（リネームorパス修正） |
| 🔴 最高 | Bug-02: CSSセレクタ不一致 | 小（1文字修正） |
| 🟡 高 | 5-1: ベストスコア表示 | 中 |
| 🟡 高 | 5-3: ランドスケープ対応 | 小 |
| 🟡 高 | 5-4: スマートフォンUX追加 | 小 |
| 🟠 中 | Issue-01: 2桁表示の曖昧さ改善 | 中 |
| 🟠 中 | 5-2: 効果音改善（称号解放音・ON/OFF） | 中 |
| 🟢 低 | Bug-03: デッドコード削除 | 小 |
| 🟢 低 | Bug-04: 未使用アセット削除 | 小 |
| 🟢 低 | 5-5: PWA化 | 大 |

---

## 技術的注意事項（引き継ぎ）

### `canAddDigit` と `parseInput` の整合性

両関数は同じ解釈ルール（先頭が`1`で2桁目が`0/1/2`なら2桁時）に基づく。
どちらか一方を修正した場合は必ず両方を確認すること。

### モードBのタイマー管理

`State.timerHandle` に `setTimeout` のIDを保持。
クイズ画面を離れる処理には必ず `clearTimeout(State.timerHandle)` を呼ぶこと。
`showScreen()` が `cleanupQuiz()` を自動呼び出しするため、`showScreen` 経由の遷移は安全。

### `Trains.processUnlocks` の副作用

この関数内で `Storage.addStats()` が呼ばれ、累計カウントが増える。
**テスト時に複数回呼ぶと累計が増え続ける**ことに注意。

### `ClockSVG.resetClock()`

`facePrepared` フラグをリセットする。新しいゲームセッション開始時（`startQuizA`/`startQuizB`）に呼ぶこと。

### localStorage スキーマ

```json
{
  "bestScores": {
    "modeA": { "10q": 0, "20q": 0, "30q": 0 },
    "modeB": { "1m": 0, "3m": 0, "5m": 0 }
  },
  "unlockedTitles": [],
  "currentTitle": "",
  "stamps": [],
  "totalCorrect": 0,
  "totalPlayed": 0
}
```

---

## テストマトリクス（未実施分）

### Bug-01 修正後に確認すべきこと

| # | 確認内容 | 期待結果 |
|---|---------|---------|
| T-B01-1 | 図鑑の称号タブ表示 | 称号アイコン画像が表示される |
| T-B01-2 | 図鑑のスタンプタブ表示 | スタンプ画像が表示される |
| T-B01-3 | 称号解放アニメーション | バッジ内に電車画像が表示される |
| T-B01-4 | タイトル画面の称号表示 | 電車アイコンが表示される |
| T-B01-5 | 結果画面の称号表示 | 電車アイコンが表示される |

### Bug-02 修正後に確認すべきこと

| # | 確認内容 | 期待結果 |
|---|---------|---------|
| T-B02-1 | 図鑑のスタンプタブ（未解放） | アイコンが円形グレーで表示 |
| T-B02-2 | 図鑑のスタンプタブ（解放済み） | アイコンが青い円枠付きで表示 |

### フェーズ5 テストケース

| # | 条件 | 期待結果 |
|---|------|---------|
| T5-01 | ゲームクリア後にページリロード | 称号・スタンプ・ベストスコアが復元される |
| T5-02 | 初回起動 | localStorage が空でもクラッシュしない |
| T5-03 | ランドスケープで開く | 「たてにしてね」メッセージが表示される |
| T5-04 | スマートフォンでダブルタップ | ズームが発生しない |
| T5-05 | 連打テスト（「こたえる」を素早く複数回タップ） | 問題が二重に進まない |
| T5-06 | ベストスコア確認 | 各モード・オプションのベストスコアが正しく表示される |
