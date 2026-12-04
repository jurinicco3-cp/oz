
/**
 * retrograde-detector.js
 *
 * 8天体共通・逆行期間検出モジュール
 *
 * 依存:
 * - PositionCalculator
 *
 * 対象:
 * Mercury, Venus, Mars, Jupiter,
 * Saturn, Uranus, Neptune, Pluto
 */

(function (global) {
  "use strict";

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

  // 黄経の変化量を計算（-180〜180度に正規化）
  function getAngleDifference(from, to) {
    return ((to - from + 540) % 360) - 180;
  }

  // 指定日時の天体の黄経を取得
  function getLongitude(planet, date) {
    const position =
      PositionCalculator.calculatePlanetPosition(
        planet,
        date
      );

    return position.longitude;
  }

  // 指定期間の逆行・順行状態を調べる
  function detectDirection(
    planet,
    startDate,
    endDate,
    stepHours = 6
  ) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start >= end
    ) {
      throw new Error("有効な計算期間を指定してください。");
    }

    if (
      !Number.isFinite(stepHours) ||
      stepHours <= 0
    ) {
      throw new Error("stepHoursは正の数にしてください。");
    }

    const stepMilliseconds =
      stepHours * 60 * 60 * 1000;

    const samples = [];

    let previousDate = start;
    let previousLongitude = getLongitude(
      planet,
      previousDate
    );

    while (previousDate.getTime() < end.getTime()) {
      const nextDate = new Date(
        Math.min(
          previousDate.getTime() + stepMilliseconds,
          end.getTime()
        )
      );

      const nextLongitude = getLongitude(
        planet,
        nextDate
      );

      const difference = getAngleDifference(
        previousLongitude,
        nextLongitude
      );

      const direction =
        difference < 0 ? "retrograde" : "direct";

      samples.push({
        time: nextDate.toISOString(),
        longitude: nextLongitude,
        direction,
        movement: difference
      });

      previousDate = nextDate;
      previousLongitude = nextLongitude;
    }

    return samples;
  }

  // 逆行・順行の切り替わりを前後のサンプルから検出
  function findDirectionChanges(samples) {
    const changes = [];

    for (let i = 1; i < samples.length; i++) {
      const previous = samples[i - 1];
      const current = samples[i];

      if (previous.direction !== current.direction) {
        changes.push({
          from: previous.direction,
          to: current.direction,
          bracket_start_utc: previous.time,
          bracket_end_utc: current.time
        });
      }
    }

    return changes;
  }

  // 8天体の逆行状態をまとめて検出
  function detectAll(
    startDate,
    endDate,
    stepHours = 6
  ) {
    if (!global.PositionCalculator) {
      throw new Error(
        "PositionCalculatorが読み込まれていません。"
      );
    }

    const results = {};

    for (const planet of PLANETS) {
      const samples = detectDirection(
        planet,
        startDate,
        endDate,
        stepHours
      );

      results[planet] = {
        samples,
        direction_changes:
          findDirectionChanges(samples)
      };
    }

    return {
      start_utc: new Date(startDate).toISOString(),
      end_utc: new Date(endDate).toISOString(),
      step_hours: stepHours,
      planets: results
    };
  }

  global.RetrogradeDetector = Object.freeze({
    detectAll,
    detectDirection,
    findDirectionChanges,
    planets: Object.freeze(PLANETS.slice())
  });

})(window);
