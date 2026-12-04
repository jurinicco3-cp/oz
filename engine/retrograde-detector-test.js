

/**
 * retrograde-detector-test.js
 *
 * 8天体共通・逆行検出機能のテスト
 *
 * 依存:
 * - PositionCalculator
 * - RetrogradeDetector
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

  const TEST_START =
    "2027-01-01T00:00:00.000Z";

  const TEST_END =
    "2028-01-01T00:00:00.000Z";

  // ==========================================
  // 1. 必要な機能の確認
  // ==========================================

  function checkDependencies() {
    if (!global.PositionCalculator) {
      throw new Error(
        "PositionCalculatorが読み込まれていません。"
      );
    }

    if (!global.RetrogradeDetector) {
      throw new Error(
        "RetrogradeDetectorが読み込まれていません。"
      );
    }

    return true;
  }

  // ==========================================
  // 2. 逆行イベントの整合性確認
  // ==========================================

  function validateEvents(events) {
    const errors = [];

    for (let i = 0; i < events.length; i++) {
      const event = events[i];

      if (
        !event.time_utc ||
        Number.isNaN(
          new Date(event.time_utc).getTime()
        )
      ) {
        errors.push("イベント日時が不正です。");
      }

      if (
        event.type !== "retrograde_start" &&
        event.type !== "retrograde_end"
      ) {
        errors.push("イベント種類が不正です。");
      }

      if (
        event.from === event.to
      ) {
        errors.push(
          "順行・逆行の切り替わりが確認できません。"
        );
      }

      if (
        event.type === "retrograde_start" &&
        (
          event.from !== "direct" ||
          event.to !== "retrograde"
        )
      ) {
        errors.push(
          "逆行開始イベントの方向が不正です。"
        );
      }

      if (
        event.type === "retrograde_end" &&
        (
          event.from !== "retrograde" ||
          event.to !== "direct"
        )
      ) {
        errors.push(
          "逆行終了イベントの方向が不正です。"
        );
      }

      if (
        i > 0 &&
        new Date(events[i - 1].time_utc) >=
        new Date(event.time_utc)
      ) {
        errors.push(
          "イベントの日時順序が不正です。"
        );
      }
    }

    return errors;
  }

  // ==========================================
  // 3. 逆行期間の整合性確認
  // ==========================================

  function validatePeriods(periods) {
    const errors = [];

    for (const period of periods) {
      const start = new Date(period.start_utc);
      const end = new Date(period.end_utc);

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
      ) {
        errors.push(
          "逆行期間の日時が不正です。"
        );
        continue;
      }

      if (start >= end) {
        errors.push(
          "逆行期間の開始・終了順序が不正です。"
        );
      }
    }

    return errors;
  }

  // ==========================================
  // 4. 1天体のテスト
  // ==========================================

  function testPlanet(planet) {
    const result =
      RetrogradeDetector.detectPlanet(
        planet,
        TEST_START,
        TEST_END
      );

    const eventErrors = validateEvents(
      result.direction_changes
    );

    const periodErrors = validatePeriods(
      result.retrograde_periods
    );

    const errors = [
      ...eventErrors,
      ...periodErrors
    ];

    const validSpeed =
      Number.isFinite(
        result.current_speed_degrees_per_day
      );

    if (!validSpeed) {
      errors.push(
        "現在の黄経移動速度が不正です。"
      );
    }

    if (
      result.current_direction !== "direct" &&
      result.current_direction !== "retrograde"
    ) {
      errors.push(
        "現在の進行方向が不正です。"
      );
    }

    return {
      planet,

      current_direction:
        result.current_direction,

      current_speed_degrees_per_day:
        result.current_speed_degrees_per_day,

      event_count:
        result.direction_changes.length,

      retrograde_period_count:
        result.retrograde_periods.length,

      direction_changes:
        result.direction_changes,

      retrograde_periods:
        result.retrograde_periods,

      errors,

      result:
        errors.length === 0
          ? "PASS"
          : "FAIL"
    };
  }

  // ==========================================
  // 5. 全天体テスト
  // ==========================================

  function runTest() {
    checkDependencies();

    const results = [];

    for (const planet of PLANETS) {
      try {
        results.push(testPlanet(planet));
      } catch (error) {
        results.push({
          planet,
          result: "ERROR",
          errors: [error.message]
        });
      }
    }

    const passCount = results.filter(
      item => item.result === "PASS"
    ).length;

    const failCount = results.filter(
      item =>
        item.result === "FAIL" ||
        item.result === "ERROR"
    ).length;

    const report = {
      test_name:
        "Eight Planet Retrograde Detection Test",

      test_period: {
        start_utc: TEST_START,
        end_utc: TEST_END
      },

      total_planets: PLANETS.length,

      passed: passCount,

      failed: failCount,

      overall_result:
        failCount === 0
          ? "ALL_PASS"
          : "CHECK_REQUIRED",

      results
    };

    console.log(
      "8天体・逆行検出テスト結果"
    );

    console.log(report);

    console.log(
      JSON.stringify(report, null, 2)
    );

    return report;
  }

  global.RetrogradeDetectorTest =
    Object.freeze({
      runTest
    });

})(window);
