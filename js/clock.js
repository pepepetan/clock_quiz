/**
 * clock.js — SVGアナログ時計の描画
 *
 * 使い方:
 *   drawClock(hour, minute)  例: drawClock(3, 15)
 */

const ClockSVG = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const CX = 100, CY = 100, R = 90;

  function el(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  }

  /** 角度（度）→ 座標 */
  function polar(cx, cy, r, deg) {
    const rad = (deg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  /** 時計の静的部品（文字盤・目盛り）を描画 */
  function buildFace(svg) {
    svg.innerHTML = '';

    // 背景円
    svg.appendChild(el('circle', {
      cx: CX, cy: CY, r: R,
      fill: '#fffef5', stroke: '#2c2c2c', 'stroke-width': '4'
    }));

    // 目盛り（分：60本 / 時：12本）
    for (let i = 0; i < 60; i++) {
      const isHour = i % 5 === 0;
      const inner = polar(CX, CY, isHour ? R - 14 : R - 8, i * 6);
      const outer = polar(CX, CY, R - 2, i * 6);
      svg.appendChild(el('line', {
        x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y,
        stroke: isHour ? '#2c2c2c' : '#aaa',
        'stroke-width': isHour ? '3' : '1.2',
        'stroke-linecap': 'round'
      }));
    }

    // 数字（1〜12）
    for (let i = 1; i <= 12; i++) {
      const pos = polar(CX, CY, R - 24, i * 30);
      const text = el('text', {
        x: pos.x, y: pos.y,
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'font-size': '16',
        'font-weight': 'bold',
        'font-family': 'Arial, sans-serif',
        fill: '#2c2c2c'
      });
      text.textContent = String(i);
      svg.appendChild(text);
    }

    // 中心ピン（針の上に描くため後で再描画）
    return svg;
  }

  /** 針を描画 */
  function drawHands(svg, hour, minute) {
    // 既存の針を削除
    svg.querySelectorAll('.clock-hand, .clock-center').forEach(e => e.remove());

    // 時針角度：1時間 = 30度、1分 = 0.5度
    const hourDeg = (hour % 12) * 30 + minute * 0.5;
    // 分針角度：1分 = 6度
    const minuteDeg = minute * 6;

    // 時針（赤）
    const hTip = polar(CX, CY, R * 0.52, hourDeg);
    const hTail = polar(CX, CY, R * 0.12, hourDeg + 180);
    svg.appendChild(el('line', {
      x1: hTail.x, y1: hTail.y, x2: hTip.x, y2: hTip.y,
      stroke: '#e53935', 'stroke-width': '7',
      'stroke-linecap': 'round', class: 'clock-hand'
    }));

    // 分針
    const mTip = polar(CX, CY, R * 0.72, minuteDeg);
    const mTail = polar(CX, CY, R * 0.12, minuteDeg + 180);
    svg.appendChild(el('line', {
      x1: mTail.x, y1: mTail.y, x2: mTip.x, y2: mTip.y,
      stroke: '#2c2c2c', 'stroke-width': '4',
      'stroke-linecap': 'round', class: 'clock-hand'
    }));

    // 中心ピン
    svg.appendChild(el('circle', {
      cx: CX, cy: CY, r: '6',
      fill: '#2c2c2c', class: 'clock-center'
    }));
  }

  let facePrepared = false;

  /**
   * 公開API: SVG時計を描画する
   * @param {number} hour   時（0〜12）
   * @param {number} minute 分（0〜59）
   */
  function drawClock(hour, minute) {
    const svg = document.getElementById('clock-svg');
    if (!svg) return;

    if (!facePrepared) {
      buildFace(svg);
      facePrepared = true;
    }

    drawHands(svg, hour, minute);
  }

  /** 時計をリセット（次のゲームセッション用）*/
  function resetClock() {
    facePrepared = false;
  }

  return { drawClock, resetClock };
})();
