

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

  
  // 複数年の逆行検出テスト
  function runMultiYearTest() {
    checkDependencies();

    const periods = [
      {
        start: "2026-01-01T00:00:00.000Z",
        end: "2027-01-01T00:00:00.000Z"
      },
      {
        start: "2027-01-01T00:00:00.000Z",
        end: "2028-01-01T00:00:00.000Z"
      },
      {
        start: "2028-01-01T00:00:00.000Z",
        end: "2029-01-01T00:00:00.000Z"
      },
      {
        start: "2029-01-01T00:00:00.000Z",
        end: "2030-01-01T00:00:00.000Z"
      },
      {
        start: "2030-01-01T00:00:00.000Z",
        end: "2031-01-01T00:00:00.000Z"
      }
    ];

    const reports = [];

    for (const period of periods) {
      const results = [];

      for (const planet of PLANETS) {
        try {
          const result = RetrogradeDetector.detectPlanet(
            planet,
            period.start,
            period.end
          );

          results.push({
            planet,
            result: "PASS",
            event_count: result.direction_changes.length,
            retrograde_period_count: result.retrograde_periods.length
          });
        } catch (error) {
          results.push({
            planet,
            result: "ERROR",
            errors: [error.message]
          });
        }
      }

      const failed = results.filter(
        item => item.result !== "PASS"
      ).length;

      reports.push({
        start_utc: period.start,
        end_utc: period.end,
        passed: results.length - failed,
        failed,
        result: failed === 0 ? "ALL_PASS" : "CHECK_REQUIRED",
        planets: results
      });
    }

    console.log("2026〜2030年・複数年逆行検出テスト");
    console.log(reports);

    console.log(JSON.stringify(reports, null, 2));

    return reports;
  }

  // 2026年の逆行開始・終了時刻を一覧表示
function inspectRetrogradeTimes2026() {
  checkDependencies();

  const start = "2026-01-01T00:00:00.000Z";
  const end = "2027-01-01T00:00:00.000Z";

  const results = [];

  for (const planet of PLANETS) {
    const result = RetrogradeDetector.detectPlanet(
      planet,
      start,
      end
    );

    for (const event of result.direction_changes) {
      results.push({
        planet,
        type: event.type,
        time_utc: event.time_utc
      });
    }
  }

  results.sort(
    (a, b) =>
      new Date(a.time_utc) - new Date(b.time_utc)
  );

  console.log("2026年・逆行開始終了時刻（UTC）");
  console.table(results);

  return results;
}

    // 外部基準時刻との比較テスト（水星）
  function compareMercuryReference() {
    const reference = [
      {
        time: "2027-02-09T17:36:00Z",
        type: "retrograde_start"
      },
      {
        time: "2027-03-03T12:35:00Z",
        type: "retrograde_end"
      },
      {
        time: "2027-06-10T18:19:00Z",
        type: "retrograde_start"
      },
      {
        time: "2027-07-04T19:40:00Z",
        type: "retrograde_end"
      },
      {
        time: "2027-10-07T14:40:00Z",
        type: "retrograde_start"
      },
      {
        time: "2027-10-28T14:10:00Z",
        type: "retrograde_end"
      }
    ];

    const result = RetrogradeDetector.detectPlanet(
      "mercury",
      TEST_START,
      TEST_END
    );

    const comparisons = [];

    for (const ref of reference) {
      const actual = result.direction_changes.find(
        event => event.type === ref.type &&
          Math.abs(
            new Date(event.time_utc).getTime() -
            new Date(ref.time).getTime()
          ) < 24 * 60 * 60 * 1000
      );

      if (!actual) {
        comparisons.push({
          type: ref.type,
          reference_utc: ref.time,
          result: "NOT_FOUND"
        });
        continue;
      }

      const differenceMinutes =
        (
          new Date(actual.time_utc).getTime() -
          new Date(ref.time).getTime()
        ) / 60000;

      comparisons.push({
        type: ref.type,
        reference_utc: ref.time,
        app_utc: actual.time_utc,
        difference_minutes:
          Number(differenceMinutes.toFixed(2))
      });
    }

    console.log("水星・外部基準時刻との比較");
    console.table(comparisons);

    return comparisons;
  }

    
  // 速度計算の時間間隔を比較するテスト
 function compareSpeedIntervals() {
  const planets = ["neptune", "pluto"];

  // 比較する時間間隔（時間単位）
  const intervals = [
    15 / 3600,
    30 / 3600,
    1 / 60,
    5 / 60,
    15 / 60,
    30 / 60,
    1
  ];

  const testDates = {
    neptune: new Date("2027-07-09T22:30:00Z"),
    pluto: new Date("2027-05-08T12:22:30Z")
  };

  const allRows = [];

  for (const planet of planets) {
    const testDate = testDates[planet];

    for (const hours of intervals) {
      const intervalMs = hours * 60 * 60 * 1000;

      const before = new Date(
        testDate.getTime() - intervalMs
      );

      const after = new Date(
        testDate.getTime() + intervalMs
      );

      const beforePosition =
        PositionCalculator.getEclipticCoordinates(
          planet,
          before
        );

      const afterPosition =
        PositionCalculator.getEclipticCoordinates(
          planet,
          after
        );

      let difference =
        afterPosition.longitude -
        beforePosition.longitude;

      if (difference > 180) difference -= 360;
      if (difference < -180) difference += 360;

      const speed =
        difference / (hours * 2 / 24);

      allRows.push({
        planet,
        interval_minutes: Number((hours * 60).toFixed(4)),
        speed_degrees_per_day: speed
      });
    }
  }

  console.log("海王星・冥王星の短時間速度比較");
  console.table(allRows);

  return allRows;
}
  
  // 天体位置の小数桁を確認するテスト
  function inspectPlanetLongitudes() {
    const samples = [
      {
        planet: "neptune",
        date: "2027-07-08T22:30:00Z"
      },
      {
        planet: "pluto",
        date: "2027-05-07T12:22:30Z"
      }
    ];

    const rows = [];

    for (const sample of samples) {
      const position =
        PositionCalculator.calculatePlanetPosition(
          sample.planet,
          new Date(sample.date)
        );

      rows.push({
        planet: sample.planet,
        date_utc: sample.date,
        longitude: position.longitude,
        latitude: position.latitude,
        longitude_digits: String(position.longitude).split(".")[1]?.length || 0
      });
    }

    console.log("天体位置の小数桁確認");
    console.table(rows);

    return rows;
  }

  
  // 逆行開始前後の速度変化を調べるテスト
  function inspectStationSpeedChanges() {
    const samples = [
      {
        planet: "neptune",
        station: new Date("2027-07-09T22:30:00Z")
      },
      {
        planet: "pluto",
        station: new Date("2027-05-08T12:22:30Z")
      }
    ];

    const rows = [];
    const intervalHours = 1;

    for (const sample of samples) {
      for (let offset = -24; offset <= 24; offset += 3) {
        const targetDate = new Date(
          sample.station.getTime() + offset * 60 * 60 * 1000
        );

        const before = new Date(
          targetDate.getTime() - intervalHours * 60 * 60 * 1000
        );

        const after = new Date(
          targetDate.getTime() + intervalHours * 60 * 60 * 1000
        );

        const beforePosition =
          PositionCalculator.calculatePlanetPosition(
            sample.planet,
            before
          );

        const afterPosition =
          PositionCalculator.calculatePlanetPosition(
            sample.planet,
            after
          );

        let difference =
          afterPosition.longitude - beforePosition.longitude;

        if (difference > 180) difference -= 360;
        if (difference < -180) difference += 360;

        const speed = difference / (2 / 24);

        rows.push({
          planet: sample.planet,
          offset_hours: offset,
          date_utc: targetDate.toISOString(),
          speed_degrees_per_day: speed,
          direction: speed > 0 ? "順行" : speed < 0 ? "逆行" : "停止"
        });
      }
    }

    console.log("逆行開始前後の速度変化");
    console.table(rows);

    return rows;
  }

  
  // 逆行開始前後の1分ごとの黄経変化を調べるテスト
  function inspectMinuteLongitudeChanges() {
    const samples = [
      {
        planet: "neptune",
        station: new Date("2027-07-09T22:30:00Z")
      },
      {
        planet: "pluto",
        station: new Date("2027-05-08T12:22:30Z")
      }
    ];

    const rows = [];

    for (const sample of samples) {
      let previousLongitude = null;

      for (let offset = -30; offset <= 30; offset++) {
        const targetDate = new Date(
          sample.station.getTime() + offset * 60 * 1000
        );

        const position =
          PositionCalculator.calculatePlanetPosition(
            sample.planet,
            targetDate
          );

        let difference = null;

        if (previousLongitude !== null) {
          difference = position.longitude - previousLongitude;

          if (difference > 180) difference -= 360;
          if (difference < -180) difference += 360;
        }

        rows.push({
          planet: sample.planet,
          offset_minutes: offset,
          longitude: position.longitude,
          change_from_previous: difference
        });

        previousLongitude = position.longitude;
      }
    }

    console.log("逆行開始前後の1分ごとの黄経変化");
    console.table(rows);

    return rows;
  }



      // 水星以外の惑星・外部基準時刻との比較
  function compareOtherPlanetReferences() {
    const references = {
  mars: [
    { time: "2027-01-10T12:59:00Z", type: "retrograde_start" },
    { time: "2027-04-01T14:08:00Z", type: "retrograde_end" }
  ],
  jupiter: [
    { time: "2027-04-13T02:11:00Z", type: "retrograde_end" }
  ],
  saturn: [
    { time: "2027-08-09T18:05:00Z", type: "retrograde_start" },
    { time: "2027-12-24T02:47:00Z", type: "retrograde_end" }
  ],
  uranus: [
    { time: "2027-02-08T12:29:00Z", type: "retrograde_end" },
    { time: "2027-09-15T09:09:00Z", type: "retrograde_start" }
  ],
  neptune: [
    { time: "2027-07-09T22:41:00Z", type: "retrograde_start" },
    { time: "2027-12-15T09:06:00Z", type: "retrograde_end" }
  ],
  pluto: [
    { time: "2027-05-08T12:54:00Z", type: "retrograde_start" },
    { time: "2027-10-18T03:52:00Z", type: "retrograde_end" }
  ]
};
    const comparisons = [];

    for (const planet of Object.keys(references)) {
      const result = RetrogradeDetector.detectPlanet(
        planet,
        TEST_START,
        TEST_END
      );

      for (const ref of references[planet]) {
        const actual = result.direction_changes.find(event =>
          event.type === ref.type &&
          Math.abs(
            new Date(event.time_utc).getTime() -
            new Date(ref.time).getTime()
          ) < 24 * 60 * 60 * 1000
        );

        if (!actual) {
          comparisons.push({
            planet,
            type: ref.type,
            reference_utc: ref.time,
            result: "NOT_FOUND"
          });
          continue;
        }

        const differenceMinutes =
          (new Date(actual.time_utc).getTime() -
           new Date(ref.time).getTime()) / 60000;

        comparisons.push({
          planet,
          type: ref.type,
          reference_utc: ref.time,
          app_utc: actual.time_utc,
          difference_minutes: Number(differenceMinutes.toFixed(2))
        });
      }
    }

    console.log("水星以外の惑星・外部基準時刻との比較");
    console.table(comparisons);

    return comparisons;
  }
// 年またぎの逆行期間テスト
function testYearBoundary() {
  const start = new Date("2026-12-01T00:00:00Z");
  const end = new Date("2027-05-01T00:00:00Z");

  const planets = RetrogradeDetector.planets;
  const results = [];

  for (const planet of planets) {
    const result = RetrogradeDetector.detectPlanet(
      planet,
      start,
      end
    );

    for (const period of result.retrograde_periods) {
      results.push({
        planet,
        start_utc: period.start_utc,
        end_utc: period.end_utc,
        start_type: period.start_type,
        end_type: period.end_type
      });
    }
  }

  console.log("年またぎの逆行期間テスト");
  console.table(results);

  return results;
}

// 逆行が検索期間の終了後も続くか確認するテスト
function testContinuesAfterPeriod() {
  const start = new Date("2027-09-20T00:00:00Z");
  const end = new Date("2027-10-01T00:00:00Z");

  const result = RetrogradeDetector.detectPlanet(
    "uranus",
    start,
    end
  );

  console.log("期間終了後も続く逆行のテスト");
  console.table(result.retrograde_periods);

  return result.retrograde_periods;
}
// 8天体の逆行開始・終了イベント確認
function testAllPlanetEvents() {
  const start = new Date("2026-12-01T00:00:00Z");
  const end = new Date("2028-01-01T00:00:00Z");

  const results = [];

  for (const planet of RetrogradeDetector.planets) {
    const result = RetrogradeDetector.detectPlanet(
      planet,
      start,
      end
    );

    for (const event of result.direction_changes) {
      results.push({
        planet,
        type: event.type,
        time_utc: event.time_utc,
        from: event.from,
        to: event.to
      });
    }
  }

  results.sort((a, b) =>
    new Date(a.time_utc) - new Date(b.time_utc)
  );

  console.log("8天体の逆行・順行切り替わりイベント");
  console.table(results);

  return results;
}


// 2026年・海王星の逆行開始時刻を詳しく調べる
function inspectNeptune2026Station() {
  checkDependencies();

  const candidates = [
    new Date("2026-07-07T10:55:00Z"),
    new Date("2026-07-07T11:21:00Z")
  ];

  const intervalsMinutes = [1, 15, 30, 60, 120, 180];
  const rows = [];

  for (const candidate of candidates) {
    for (const minutes of intervalsMinutes) {
      const intervalMs = minutes * 60 * 1000;

      const before = PositionCalculator.getEclipticCoordinates(
        "neptune",
        new Date(candidate.getTime() - intervalMs)
      );

      const after = PositionCalculator.getEclipticCoordinates(
        "neptune",
        new Date(candidate.getTime() + intervalMs)
      );

      let difference = after.longitude - before.longitude;

      if (difference > 180) difference -= 360;
      if (difference < -180) difference += 360;

      const speed = difference / (minutes * 2 / 1440);

      rows.push({
        candidate_utc: candidate.toISOString(),
        interval_minutes: minutes,
        longitude_speed_deg_per_day: speed
      });
    }
  }

  console.log("海王星・2026年逆行開始時刻の比較");
  console.table(rows);

  return rows;
}


// 海王星の逆行開始時刻を計算間隔ごとに比較
function compareNeptuneSpeedIntervals() {
  checkDependencies();

  const intervals = [0.25, 0.5, 1, 2, 3, 6];
  const start = new Date("2026-07-07T08:00:00Z");
  const end = new Date("2026-07-07T14:00:00Z");

  function calculateSpeed(date, intervalHours) {
    const interval = intervalHours * 60 * 60 * 1000;

    const before = PositionCalculator.getEclipticCoordinates(
      "neptune",
      new Date(date.getTime() - interval)
    ).longitude;

    const after = PositionCalculator.getEclipticCoordinates(
      "neptune",
      new Date(date.getTime() + interval)
    ).longitude;

    let difference = after - before;

    if (difference > 180) difference -= 360;
    if (difference < -180) difference += 360;

    return difference / (intervalHours * 2 / 24);
  }

  const rows = [];

  for (const hours of intervals) {
    let low = start.getTime();
    let high = end.getTime();

    // 速度がプラスからマイナスに変わる位置を二分探索
    while (high - low > 1000) {
      const middle = Math.floor((low + high) / 2);
      const speed = calculateSpeed(new Date(middle), hours);

      if (speed > 0) {
        low = middle;
      } else {
        high = middle;
      }
    }

    const station = new Date((low + high) / 2);

    rows.push({
      interval_hours: hours,
      station_utc: station.toISOString(),
      speed_at_station: calculateSpeed(station, hours)
    });
  }

  console.log("海王星・計算間隔別の逆行開始時刻");
  console.table(rows);

  return rows;
}


function compareNeptuneAberration() {
  checkDependencies();

  const start = new Date("2026-07-07T08:00:00Z");
  const end = new Date("2026-07-07T14:00:00Z");

  function longitude(date, aberration) {
    const time = Astronomy.MakeTime(date);

    const vector = Astronomy.GeoVector(
      Astronomy.Body.Neptune,
      time,
      aberration
    );

    return Astronomy.Ecliptic(vector).elon;
  }

  function speed(date, aberration) {
    const interval = 60 * 60 * 1000;

    const before = longitude(
      new Date(date.getTime() - interval),
      aberration
    );

    const after = longitude(
      new Date(date.getTime() + interval),
      aberration
    );

    let difference = after - before;

    if (difference > 180) difference -= 360;
    if (difference < -180) difference += 360;

    return difference / (2 / 24);
  }

  function findStation(aberration) {
    let low = start.getTime();
    let high = end.getTime();

    while (high - low > 1000) {
      const middle = Math.floor((low + high) / 2);
      const value = speed(new Date(middle), aberration);

      if (value > 0) {
        low = middle;
      } else {
        high = middle;
      }
    }

    return new Date((low + high) / 2).toISOString();
  }

  const result = {
    aberration_corrected: findStation(true),
    aberration_uncorrected: findStation(false)
  };

  console.log("海王星・光行差補正の比較");
  console.table(result);

  return result;
}
  
global.RetrogradeDetectorTest =
  Object.freeze({
    runTest,
    runMultiYearTest,
    inspectNeptune2026Station,
    compareNeptuneSpeedIntervals,
    inspectRetrogradeTimes2026,
    compareNeptuneAberration,
    compareMercuryReference,
    compareOtherPlanetReferences,
    compareSpeedIntervals,
    inspectPlanetLongitudes,
    inspectStationSpeedChanges,
    inspectMinuteLongitudeChanges,
    testYearBoundary,
    testContinuesAfterPeriod,
    testAllPlanetEvents
  });

})(window);
