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

## ✅ CODEX Review 対応済みバグ（2026-03-11）

| # | 深刻度 | 内容 | 対応ファイル |
|---|--------|------|------------|
| CR-1 | High | `processUnlocks()` がシークレット称号・スタンプをスキップ → `if (t.secret) continue` 削除 | `trains.js` |
| CR-2 | Medium | `getHighestUnlockedTitle()` がシークレット称号を除外 → フィルタ削除 | `trains.js` |
| CR-3 | Medium | `Storage.load()` の浅いマージで `bestScores` ネスト欠損時クラッシュ → ディープマージ実装 | `storage.js` |
| CR-4 | Medium | `onCorrect()` の `currentIndex++` が700ms遅延 → 同期処理に移動してレース条件解消 | `app.js` |

---

## ✅ フェーズ5 — 仕上げ（完了）

### 5-1. ベストスコア表示 ✅

オプション選択画面の各ボタンに `さいこう：N / Nもん` の副テキストを実装済み（`app.js:buildOptionScreen`）。

### 5-2. 効果音の改善 ✅

- 正解時5音ファンファーレ、不正解時ブザー2音を Web Audio API で生成（`app.js:playSound`）
- 称号解放時の上昇ジングル（7音）を実装済み
- BGM（`assets/sounds/2_23_AM.mp3`）をループ再生。タイトル画面に🔊/🔇トグルボタンを追加し、設定を localStorage に保存

### 5-3. ランドスケープ（横向き）対応 ✅

`style.css` に `@media (orientation: landscape)` で「たてにしてね」オーバーレイを実装済み。

### 5-4. スマートフォン UX の追加設定 ✅

`touch-action: manipulation`・`-webkit-touch-callout: none`・`overscroll-behavior: none` を `style.css` に追加済み。

### 5-5. PWA化 ✅

- `manifest.json`（アイコン・テーマカラー・display: standalone）実装済み
- `sw.js`（assets/css/js のオフラインキャッシュ）実装済み
- `index.html` に `<link rel="manifest">` および favicon `<link rel="icon">` 追加済み
- `apple-mobile-web-app-capable` → `mobile-web-app-capable` に更新（iOS互換のため両方記載）

### 5-6. 最終UIレビューチェックリスト

- [x] フォントサイズが全要素で最小24px以上か
- [x] ボタンが全て最小48×48pxか
- [x] タイトル画面の称号・累計正解数表示が正しくリフレッシュされるか
- [x] 効果音が初回タップ時に発音されるか（iOS Safari 対策：ユーザー操作後に AudioContext 生成）
- [x] シークレット称号・スタンプが条件達成で解放されるか（CODEX Review #1 対応済み）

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

## 残課題・改善候補

| 優先度 | 内容 | 工数目安 |
|--------|------|---------|
| 🟠 中 | Issue-01: 2桁入力時の表示曖昧さ改善 | 中 |
| 🟠 中 | Issue-03: 「やめる」で途中結果を表示するか仕様確定 | 小〜中 |
| 🟢 低 | Bug-03: `canAddDigit` のデッドコード削除 | 小 |
| 🟢 低 | Bug-04: `assets/sounds/2_23_AM.mp3`（BGM）が `app.js` で参照済みのため整理不要と確定 | — |
| 🟢 低 | のぞみ・ドクターイエローのモードA条件が同一（両方 hard + 15q 全問正解）→ 差別化を検討 | 中 |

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
    "modeA": { "5q": 0, "10q": 0, "15q": 0 },
    "modeB": { "1m": 0, "3m": 0, "5m": 0 }
  },
  "unlockedTitles": [],
  "currentTitle": "",
  "stamps": [],
  "totalCorrect": 0,
  "totalPlayed": 0,
  "soundEnabled": true
}
```

**注意**: 旧データ（`"10q"/"20q"/"30q"` キー）が残っていても `storage.js:load()` のディープマージで吸収される。ただし旧キーのベストスコアは新キーには引き継がれない（データリセットは不要）。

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
