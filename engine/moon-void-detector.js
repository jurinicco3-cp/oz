
/**
 * moon-void-detector.js
 *
 * 月のボイドタイム検出モジュール
 *
 * 依存ライブラリ:
 * 1. astronomy/astronomy.browser.min.js
 * 2. engine/position-calculator.js
 * 3. engine/aspect-detector.js
 *
 * 読み込み順:
 * PositionCalculator と AspectDetector の後
 */

(function (global) {
  "use strict";

  // ==========================================
  // 1. 設定
  // ==========================================

  const TARGET_PLANETS = [
    "sun",
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto"
  ];

  const ASPECT_TYPES = [
    "conjunction",
    "sextile",
    "square",
    "trine",
    "opposition"
  ];

  const SCAN_INTERVAL_HOURS = 6;
  const TIME_TOLERANCE_MS = 1000;

  // ==========================================
  // 2. 依存モジュール確認
  // ==========================================

  function getDependencies() {
    if (
      !global.PositionCalculator ||
      typeof global.PositionCalculator.getEclipticLongitude !== "function"
    ) {
      throw new Error(
        "PositionCalculatorが読み込まれていません。"
      );
    }

    if (
      !global.PositionCalculator.calculatePositions ||
      !global.AspectDetector ||
      typeof global.AspectDetector.findExactAspectTime !== "function"
    ) {
      throw new Error(
        "AspectDetectorが読み込まれていません。"
      );
    }

    return {
      position: global.PositionCalculator,
      aspect: global.AspectDetector
    };
  }

  // ==========================================
  // 3. 日時の正規化
  // ==========================================

  function normalizeDate(date) {
    const result =
      date instanceof Date
        ? new Date(date.getTime())
        : new Date(date);

    if (!Number.isFinite(result.getTime())) {
      throw new Error("有効な日時を指定してください。");
    }

    return result;
  }

  // ==========================================
  // 4. 月の黄経取得
  // ==========================================

  function getMoonLongitude(timestamp, position) {
    return position.getEclipticLongitude(
      "moon",
      new Date(timestamp)
    );
  }

  // ==========================================
  // 5. 次の星座境界を探索
  // ==========================================

  function findNextSignIngress(startDate, position) {
    const start = startDate.getTime();

    const startLongitude = getMoonLongitude(
      start,
      position
    );

    const startSign = position.getSignPosition(
      startLongitude
    );

    const targetLongitude =
      ((startSign.sign_index + 1) % 12) * 30;

    let left = start;
    let right = start + SCAN_INTERVAL_HOURS * 3600000;

    // 月は順行するため、黄経を連続的に増加させる
    // 0度をまたぐ場合は360度を加えて扱う

    let previousLongitude = startLongitude;
    let crossed = false;

    while (right - start < 5 * 24 * 3600000) {
      const longitude = getMoonLongitude(
        right,
        position
      );

      let adjustedLongitude = longitude;

      if (adjustedLongitude < previousLongitude - 180) {
        adjustedLongitude += 360;
      }

      let adjustedTarget = targetLongitude;

      while (adjustedTarget <= previousLongitude) {
        adjustedTarget += 360;
      }

      if (adjustedLongitude >= adjustedTarget) {
        crossed = true;
        break;
      }

      previousLongitude = adjustedLongitude;
      left = right;
      right += SCAN_INTERVAL_HOURS * 3600000;
    }

    if (!crossed) {
      throw new Error(
        "月の次の星座移動時刻を見つけられませんでした。"
      );
    }

    // 二分探索で境界時刻を絞り込む

    const leftLongitude = getMoonLongitude(
      left,
      position
    );

    let boundary = targetLongitude;

    if (boundary <= leftLongitude) {
      boundary += 360;
    }

    while (right - left > TIME_TOLERANCE_MS) {
      const middle = Math.floor(
        (left + right) / 2
      );

      let longitude = getMoonLongitude(
        middle,
        position
      );

      if (longitude < boundary - 180) {
        longitude += 360;
      }

      if (longitude < boundary) {
        left = middle;
      } else {
        right = middle;
      }
    }

    return new Date(right);
  }

  
  // ==========================================
  // 月が現在の星座に入った時刻を探索
  // ==========================================

  function findPreviousSignIngress(startDate, position) {
    const start = startDate.getTime();

    const currentLongitude = getMoonLongitude(
      start,
      position
    );

    const currentSign = position.getSignPosition(
      currentLongitude
    );

    let inside = start;
    let outside = start - SCAN_INTERVAL_HOURS * 3600000;

    // 現在とは異なる星座になるまで過去へ探索
    let found = false;

    while (start - outside < 5 * 24 * 3600000) {
      const longitude = getMoonLongitude(
        outside,
        position
      );

      const sign = position.getSignPosition(longitude);

      if (sign.sign_index !== currentSign.sign_index) {
        found = true;
        break;
      }

      inside = outside;
      outside -= SCAN_INTERVAL_HOURS * 3600000;
    }

    if (!found) {
      throw new Error(
        "月が現在の星座に入った時刻を見つけられませんでした。"
      );
    }

    // 二分探索で星座移動時刻を絞り込む
    while (inside - outside > TIME_TOLERANCE_MS) {
      const middle = Math.floor(
        (outside + inside) / 2
      );

      const longitude = getMoonLongitude(
        middle,
        position
      );

      const sign = position.getSignPosition(longitude);

      if (sign.sign_index === currentSign.sign_index) {
        inside = middle;
      } else {
        outside = middle;
      }
    }

    return new Date(inside);
  }


  // ==========================================
  // 6. 最後の正確なアスペクトを取得
  // ==========================================

  function findLastAspect(
    startDate,
    endDate,
    position,
    aspectDetector
  ) {
    const calculatePositions = date =>
      position.calculatePositions(date);

    const events = [];

    for (const planet of TARGET_PLANETS) {
      for (const aspectType of ASPECT_TYPES) {
        const result = aspectDetector.findExactAspectTime(
          startDate,
          endDate,
          "moon",
          planet,
          aspectType,
          calculatePositions,
          30
        );

        if (result && Array.isArray(result.events)) {
          for (const event of result.events) {
            if (event.exactTime) {
              events.push({
                planet,
                aspect: aspectType,
                exact_time: event.exactTime,
                orb: event.orb
              });
            }
          }
        }
      }
    }

    events.sort(
      (a, b) =>
        new Date(a.exact_time).getTime() -
        new Date(b.exact_time).getTime()
    );

    return events.length > 0
      ? events[events.length - 1]
      : null;
  }

  // ==========================================
  // 7. ボイドタイムを1件検出
  // ==========================================

  function detectVoidOfCourse(date) {
    const dependencies = getDependencies();

    const position = dependencies.position;
    const aspectDetector = dependencies.aspect;

    const startDate = normalizeDate(date);

    const moonLongitude = getMoonLongitude(
      startDate.getTime(),
      position
    );

    const currentSign = position.getSignPosition(
      moonLongitude
    );

    const endDate = findNextSignIngress(
      startDate,
      position
    );

    const nextSignIndex =
  (currentSign.sign_index + 1) % 12;

const nextSign = {
  sign: position.signs[nextSignIndex],
  sign_index: nextSignIndex
};

    const signIngressDate = findPreviousSignIngress(
  startDate,
  position
);

const lastAspect = findLastAspect(
  signIngressDate,
  endDate,
  position,
  aspectDetector
);

    const voidStart = lastAspect
  ? lastAspect.exact_time
  : signIngressDate.toISOString();

return {
  found: true,

  start_utc: voidStart,

      end_utc: endDate.toISOString(),

      start_sign: currentSign.sign,

      next_sign: nextSign.sign,

      last_aspect: lastAspect,

      definition: {
        planets: TARGET_PLANETS.slice(),
        aspects: ASPECT_TYPES.slice()
      }
    };
  }

  // ==========================================
  // 8. 指定期間のボイドタイムを取得
  // ==========================================

function detectRange(startDate, endDate) {
  const start = normalizeDate(startDate);
  const end = normalizeDate(endDate);

  if (end <= start) {
    throw new Error(
      "終了日時は開始日時より後にしてください。"
    );
  }

  const results = [];
  let cursor = start;
  let safetyCount = 0;

  while (cursor < end) {
    safetyCount++;

    if (safetyCount > 20) {
      throw new Error(
        "探索回数が上限を超えました。"
      );
    }

    const result = detectVoidOfCourse(cursor);

    if (
      result.start_utc &&
      result.end_utc &&
      new Date(result.end_utc) > start &&
      new Date(result.start_utc) < end
    ) {
      results.push(result);
    }

    if (!result.end_utc) {
      throw new Error(
        "ボイド終了時刻を取得できませんでした。"
      );
    }

    const next = new Date(result.end_utc);

    if (next <= cursor) {
      throw new Error(
        "探索が次の期間に進みませんでした。"
      );
    }

    cursor = next;
  }

  return results;
}

  // ==========================================
  // 9. 外部公開API
  // ==========================================

  global.MoonVoidDetector = Object.freeze({
    detectVoidOfCourse,
    detectRange
  });

})(window);
