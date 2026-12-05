
/**
 * retrograde-detector.js
 *
 * 8天体共通・逆行期間検出モジュール
 *
 * 依存:
 * - Astronomy Engine
 * - PositionCalculator
 *
 * 対象:
 * Mercury, Venus, Mars, Jupiter,
 * Saturn, Uranus, Neptune, Pluto
 *
 * 機能:
 * - 逆行・順行の判定
 * - 逆行開始時刻の検出
 * - 逆行終了時刻の検出
 * - 切り替わり時刻の精密化
 * - 指定期間の逆行期間一覧
 */

(function (global) {
  "use strict";

  // ==========================================
  // 1. 設定
  // ==========================================

  const PLANETS = [
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto"
  ];

  // 逆行・順行の切り替わりを探す間隔
  const SCAN_INTERVAL_HOURS = 6;

  // 速度計算に使用する前後の時間
  const SPEED_INTERVAL_HOURS = 1;

  // 切り替わり時刻の探索精度
  const TIME_TOLERANCE_MS = 1000;

  // ==========================================
  // 2. 入力日時の正規化
  // ==========================================

  function normalizeDate(date) {
    const result =
      date instanceof Date
        ? new Date(date.getTime())
        : new Date(date);

    if (Number.isNaN(result.getTime())) {
      throw new Error("有効な日時を指定してください。");
    }

    return result;
  }

  // ==========================================
  // 3. 黄経差を -180〜180度に正規化
  // ==========================================

  function getAngleDifference(from, to) {
    return ((to - from + 540) % 360) - 180;
  }

  // ==========================================
  // 4. 天体の黄経を取得
  // ==========================================

  function getLongitude(planet, date) {
  if (!PLANETS.includes(planet)) {
    throw new Error(
      `未対応の天体です: ${planet}`
    );
  }

  if (!global.PositionCalculator) {
    throw new Error(
      "PositionCalculatorが読み込まれていません。"
    );
  }

  const position =
    global.PositionCalculator.getEclipticCoordinates(
      planet,
      date
    );

  if (
    !position ||
    !Number.isFinite(position.longitude)
  ) {
    throw new Error(
      `${planet}の黄経を取得できませんでした。`
    );
  }

  return position.longitude;
}

  // ==========================================
  // 5. 天体の黄経移動速度を計算
  // ==========================================

  function calculateLongitudeSpeed(
    planet,
    date
  ) {
    const targetDate = normalizeDate(date);

    const interval =
      SPEED_INTERVAL_HOURS * 60 * 60 * 1000;

    const beforeDate = new Date(
      targetDate.getTime() - interval
    );

    const afterDate = new Date(
      targetDate.getTime() + interval
    );

    const beforeLongitude = getLongitude(
      planet,
      beforeDate
    );

    const afterLongitude = getLongitude(
      planet,
      afterDate
    );

    const difference = getAngleDifference(
      beforeLongitude,
      afterLongitude
    );

    // 1日あたりの黄経移動量（度）
    return difference / (
      SPEED_INTERVAL_HOURS * 2 / 24
    );
  }

  // ==========================================
  // 6. 逆行・順行状態を判定
  // ==========================================

  function getDirection(planet, date) {
    const speed = calculateLongitudeSpeed(
      planet,
      date
    );

    return {
      direction:
        speed < 0 ? "retrograde" : "direct",

      speed_degrees_per_day: speed
    };
  }

  // ==========================================
  // 7. 速度の符号が変わる時刻を精密化
  // ==========================================
  
  function refineStationTime(
    planet,
    startDate,
    endDate
  ) {
    let low = normalizeDate(startDate).getTime();
    let high = normalizeDate(endDate).getTime();
    let zeroHitCount = 0;
  
    let lowSpeed = calculateLongitudeSpeed(
      planet,
      new Date(low)
    );
  
    let highSpeed = calculateLongitudeSpeed(
      planet,
      new Date(high)
    );
  
    if (
      lowSpeed === 0 ||
      highSpeed === 0 ||
      Math.sign(lowSpeed) === Math.sign(highSpeed)
    ) {
      throw new Error(
        "逆行・順行の切り替わりを挟む区間ではありません。"
      );
    }
  
    // 速度の符号が変わる時刻を1秒以内まで絞り込む
    while (high - low > TIME_TOLERANCE_MS) {
      const middle = Math.floor((low + high) / 2);
  
      const middleSpeed = calculateLongitudeSpeed(
        planet,
        new Date(middle)
      );
  
      if (middleSpeed === 0) {
        zeroHitCount++;
        low = middle;
        high = middle;
        break;
      }
  
      if (Math.sign(middleSpeed) === Math.sign(lowSpeed)) {
        low = middle;
        lowSpeed = middleSpeed;
      } else {
        high = middle;
        highSpeed = middleSpeed;
      }
    }
  
    const estimatedTime = Math.floor((low + high) / 2);
  
    // 切り替わり時刻の前後24時間で方向を判定する
    const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
  
    const before = getDirection(
      planet,
      new Date(estimatedTime - CHECK_INTERVAL_MS)
    );
  
    const after = getDirection(
      planet,
      new Date(estimatedTime + CHECK_INTERVAL_MS)
    );
  
    // 実際に方向が変わっていなければイベントにしない
    if (before.direction === after.direction) {
      throw new Error(
        `${planet}の方向転換を確認できませんでした。`
      );
    }

    console.log(
      `${planet} ゼロ判定回数:`,
      zeroHitCount
    );
  
    return {
      time_utc: new Date(estimatedTime).toISOString(),
  
      bracket_start_utc: new Date(low).toISOString(),
  
      bracket_end_utc: new Date(high).toISOString(),
  
      from: before.direction,
      to: after.direction
    };
  }


  // ==========================================
  // 8. 指定期間の逆行・順行切り替わりを検出
  // ==========================================

  function findStationEvents(
    planet,
    startDate,
    endDate
  ) {
    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);

    if (start >= end) {
      throw new Error(
        "開始日時は終了日時より前にしてください。"
      );
    }

    const step =
      SCAN_INTERVAL_HOURS * 60 * 60 * 1000;

    const events = [];

    let previousTime = start.getTime();

    let previousSpeed =
      calculateLongitudeSpeed(
        planet,
        new Date(previousTime)
      );

    while (previousTime < end.getTime()) {
      const currentTime = Math.min(
        previousTime + step,
        end.getTime()
      );

      const currentSpeed =
        calculateLongitudeSpeed(
          planet,
          new Date(currentTime)
        );

      const directionChanged =
        Math.sign(previousSpeed) !==
        Math.sign(currentSpeed);

      if (directionChanged) {
        const event = refineStationTime(
          planet,
          new Date(previousTime),
          new Date(currentTime)
        );

        events.push({
          ...event,
          type:
            event.to === "retrograde"
              ? "retrograde_start"
              : "retrograde_end"
        });
      }

      previousTime = currentTime;
      previousSpeed = currentSpeed;
    }

    return events;
  }

  // ==========================================
  // 9. 逆行期間を組み立てる
  // ==========================================

  function buildRetrogradePeriods(
    planet,
    startDate,
    endDate,
    events
  ) {
    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);

    const startState = getDirection(
      planet,
      start
    );

    let isRetrograde =
      startState.direction === "retrograde";

    let periodStart = isRetrograde
      ? start.toISOString()
      : null;

    const periods = [];

    for (const event of events) {
      if (event.type === "retrograde_start") {
        if (!isRetrograde) {
          isRetrograde = true;
          periodStart = event.time_utc;
        }
      } else if (
        event.type === "retrograde_end"
      ) {
        if (isRetrograde) {
          periods.push({
            planet,
            start_utc: periodStart,
            end_utc: event.time_utc,
            start_type:
              periodStart === start.toISOString()
                ? "already_in_progress"
                : "detected",
            end_type: "detected"
          });

          isRetrograde = false;
          periodStart = null;
        }
      }
    }

    if (isRetrograde) {
      periods.push({
        planet,
        start_utc: periodStart,
        end_utc: end.toISOString(),
        start_type:
          periodStart === start.toISOString()
            ? "already_in_progress"
            : "detected",
        end_type: "continues_after_period"
      });
    }

    return periods;
  }

  // ==========================================
  // 10. 1天体の逆行情報を取得
  // ==========================================

  function detectPlanet(
    planet,
    startDate,
    endDate
  ) {
    if (!PLANETS.includes(planet)) {
      throw new Error(
        `未対応の天体です: ${planet}`
      );
    }

    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);

    if (start >= end) {
      throw new Error(
        "開始日時は終了日時より前にしてください。"
      );
    }

    const events = findStationEvents(
      planet,
      start,
      end
    );

    const periods = buildRetrogradePeriods(
      planet,
      start,
      end,
      events
    );

    const currentState = getDirection(
      planet,
      new Date()
    );

    return {
      planet,

      current_direction:
        currentState.direction,

      current_speed_degrees_per_day:
        currentState.speed_degrees_per_day,

      retrograde_periods: periods,

      direction_changes: events
    };
  }

  // ==========================================
  // 11. 8天体すべてを検出
  // ==========================================

  function detectAll(
    startDate,
    endDate
  ) {
    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);

    if (start >= end) {
      throw new Error(
        "開始日時は終了日時より前にしてください。"
      );
    }

    const results = {};

    for (const planet of PLANETS) {
      results[planet] = detectPlanet(
        planet,
        start,
        end
      );
    }

    return {
      start_utc: start.toISOString(),
      end_utc: end.toISOString(),

      planets: results
    };
  }

  // ==========================================
  // 12. 外部公開API
  // ==========================================

  global.RetrogradeDetector = Object.freeze({
    detectAll,
    detectPlanet,
    getDirection,
    calculateLongitudeSpeed,

    planets: Object.freeze(
      PLANETS.slice()
    )
  });

})(window);
