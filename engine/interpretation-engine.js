
const PLANET_ORDER = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto"
];

const DEFAULT_ORBS = {
  conjunction: 8,
  sextile: 4,
  square: 6,
  trine: 6,
  opposition: 8
};

function getCombinationKey(planetA, planetB) {
  const indexA = PLANET_ORDER.indexOf(planetA);
  const indexB = PLANET_ORDER.indexOf(planetB);

  if (indexA === -1 || indexB === -1) {
    throw new Error("Unknown planet");
  }

  return [planetA, planetB]
    .sort((a, b) =>
      PLANET_ORDER.indexOf(a) - PLANET_ORDER.indexOf(b)
    )
    .join("_");
}

function getMaximumOrb(aspectType, configs) {
  const configuredAspect = configs.aspects?.aspects?.find(
    item => item.id === aspectType
  );

  return configuredAspect?.orb_degrees ??
    DEFAULT_ORBS[aspectType];
}

export function interpretAspect(aspect, configs) {
  if (!aspect || typeof aspect !== "object") {
    throw new TypeError("aspect must be an object");
  }

  if (
    !configs ||
    !configs.interpretationRules ||
    !configs.planetCombinations
  ) {
    throw new TypeError("Interpretation configs are required");
  }

  const {
    planetA,
    planetB,
    aspectType,
    orb,
    applying
  } = aspect;

  if (
    typeof planetA !== "string" ||
    typeof planetB !== "string" ||
    typeof aspectType !== "string"
  ) {
    throw new TypeError("Invalid aspect data");
  }

  if (
    typeof orb !== "number" ||
    !Number.isFinite(orb) ||
    orb < 0
  ) {
    throw new TypeError("Invalid aspect orb");
  }

  if (typeof applying !== "boolean") {
    throw new TypeError("Invalid applying value");
  }

  const combinationKey = getCombinationKey(
    planetA,
    planetB
  );

  const combination =
    configs.planetCombinations.combination_rules[
      combinationKey
    ];

  const aspectMeaning =
    configs.interpretationRules.aspect_meanings[
      aspectType
    ];

  if (!combination) {
    throw new Error(
      `Unknown planet combination: ${combinationKey}`
    );
  }

  if (!aspectMeaning) {
    throw new Error(
      `Unknown aspect type: ${aspectType}`
    );
  }

  const maximumOrb = getMaximumOrb(aspectType, configs);

  if (
    typeof maximumOrb !== "number" ||
    maximumOrb <= 0
  ) {
    throw new Error(
      `Invalid maximum orb for ${aspectType}`
    );
  }

  // オーブが小さいほど影響度を高くする
  const orbStrength = Math.max(
    0,
    Math.min(1, 1 - orb / maximumOrb)
  );

  // 接近中は分離中よりも影響を強く評価する
  const motionMultiplier = applying ? 1 : 0.8;

  const influence = Number(
    (orbStrength * motionMultiplier * 100).toFixed(2)
  );

  return {
    planets: [planetA, planetB],
    aspectType,

    theme: combination.theme,
    combinationInterpretation: combination.interpretation,

    aspectTheme: aspectMeaning.theme,
    aspectInterpretation: aspectMeaning.interpretation,
    opportunity: aspectMeaning.opportunity,
    caution: aspectMeaning.caution,

    keywords: [...combination.keywords],

    orb,
    maximumOrb,
    motion: applying ? "applying" : "separating",
    orbStrength: Number(orbStrength.toFixed(4)),
    motionMultiplier,
    influence
  };
}

export function interpretAspects(aspects, configs) {
  if (!Array.isArray(aspects)) {
    throw new TypeError("aspects must be an array");
  }

  return aspects.map(aspect =>
    interpretAspect(aspect, configs)
  );
}
