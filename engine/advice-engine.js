
const CATEGORY_PLANET_WEIGHTS = {
  overall: {
    sun: 1, moon: 1.2, mercury: 1, venus: 0.9,
    mars: 0.9, jupiter: 0.8, saturn: 0.8,
    uranus: 0.7, neptune: 0.7, pluto: 0.7
  },
  love: {
    moon: 1.2, venus: 1.3, mars: 0.9,
    mercury: 0.9, jupiter: 0.8, saturn: 0.7
  },
  money: {
    venus: 1.2, jupiter: 1.2, saturn: 1,
    mercury: 1, mars: 0.8, pluto: 0.9, uranus: 0.8
  },
  work: {
    sun: 1.2, mercury: 1.2, mars: 1,
    saturn: 1.1, jupiter: 0.9, moon: 0.8
  }
};

const CATEGORY_KEYWORDS = {
  overall: ["全体", "バランス", "自分自身", "日々"],
  love: ["感情", "愛情", "恋愛", "対人関係", "パートナーシップ"],
  money: ["お金", "所有", "価値観", "共有財産", "資産"],
  work: ["仕事", "役割", "行動", "習慣", "目標"]
};

const CATEGORY_LABELS = {
  overall: "総合運",
  love: "恋愛運",
  money: "金運",
  work: "仕事運"
};

const HOUSE_THEMES = {
  1: "自分自身・行動・自己表現",
  2: "お金・所有物・価値観",
  3: "会話・学習・身近な人",
  4: "家庭・居場所・心の基盤",
  5: "恋愛・楽しみ・創造性",
  6: "仕事・習慣・日々の管理",
  7: "対人関係・パートナーシップ",
  8: "共有財産・深い関係・変化",
  9: "学び・探求・視野の広がり",
  10: "社会的役割・キャリア・目標",
  11: "友人・仲間・将来の希望",
  12: "休息・内省・心の整理"
};

const CATEGORY_HOUSE_WEIGHTS = {
  overall: {
    1: 1, 2: 1, 3: 0.8, 4: 0.8,
    5: 1, 6: 0.9, 7: 1, 8: 0.9,
    9: 0.8, 10: 1, 11: 0.9, 12: 0.8
  },
  love: {
    1: 0.7, 2: 0.7, 4: 0.8, 5: 1.3,
    7: 1.2, 8: 1.1, 11: 0.8
  },
  money: {
    2: 1.3, 6: 0.8, 8: 1.2,
    10: 1, 11: 0.9
  },
  work: {
    2: 0.8, 3: 0.8, 6: 1.3,
    9: 0.7, 10: 1.3, 11: 0.9
  }
};

function validateInterpretations(interpretations) {
  if (!Array.isArray(interpretations)) {
    throw new TypeError("Invalid interpretations");
  }

  for (const item of interpretations) {
    if (
      !item ||
      typeof item !== "object" ||
      !Array.isArray(item.planets) ||
      typeof item.theme !== "string" ||
      typeof item.aspectType !== "string"
    ) {
      throw new TypeError("Invalid interpretation structure");
    }
  }
}

// 影響度を0～1の範囲で扱う
function getInfluenceFactor(item) {
  if (
    typeof item.influence !== "number" ||
    !Number.isFinite(item.influence)
  ) {
    return 1;
  }

  const normalized = Math.max(
    0,
    Math.min(100, item.influence)
  ) / 100;

  // 影響度が高いテーマを優先する
  return 0.5 + normalized;
}

function getCategoryRelevance(item, category) {
  const weights = CATEGORY_PLANET_WEIGHTS[category];
  const keywords = CATEGORY_KEYWORDS[category];

  let score = 0;

  for (const planet of item.planets) {
    score += weights[planet] || 0;
  }

  for (const keyword of keywords) {
    if (item.theme.includes(keyword)) {
      score += 0.3;
    }
  }

  return score * getInfluenceFactor(item);
}

function getHouseContexts(item, signHouses) {
  const contexts = [];

  if (!signHouses || !signHouses.planets) {
    return contexts;
  }

  for (const planet of item.planets) {
    const planetData = signHouses.planets[planet];

    if (!planetData) {
      continue;
    }

    const house = planetData.house;

    if (!Number.isInteger(house) || !HOUSE_THEMES[house]) {
      continue;
    }

    contexts.push({
      planet,
      house,
      theme: HOUSE_THEMES[house]
    });
  }

  return contexts;
}

function getHouseRelevance(houseContexts, category) {
  const weights = CATEGORY_HOUSE_WEIGHTS[category];

  return houseContexts.reduce((total, context) => {
    return total + (weights[context.house] || 0);
  }, 0);
}

function buildSignCategoryAdvice(
  interpretations,
  signHouses,
  category
) {
  const themes = interpretations.map(item => {
    const houseContexts = getHouseContexts(
      item,
      signHouses
    );

    const planetRelevance = getCategoryRelevance(
      item,
      category
    );

    const houseRelevance = getHouseRelevance(
      houseContexts,
      category
    );

    return {
      theme: item.theme,
      interpretation: item.combinationInterpretation,
      aspectTheme: item.aspectTheme,
      aspectInterpretation: item.aspectInterpretation,
      opportunity: item.opportunity,
      caution: item.caution,
      planets: item.planets,
      aspectType: item.aspectType,
      keywords: item.keywords,
      orb: item.orb,
      maximumOrb: item.maximumOrb,
      motion: item.motion,
      orbStrength: item.orbStrength,
      motionMultiplier: item.motionMultiplier,
      influence: item.influence,
      houseContexts,
      planetRelevance,
      houseRelevance,
      relevance: planetRelevance + houseRelevance
    };
  });

  themes.sort((a, b) => b.relevance - a.relevance);

  return {
    label: CATEGORY_LABELS[category],
    category,
    themes
  };
}

export function buildCategoryAdviceData(interpretations) {
  validateInterpretations(interpretations);

  const categories = {};

  for (const category of Object.keys(CATEGORY_LABELS)) {
    const themes = interpretations
      .map(item => ({
        ...item,
        relevance: getCategoryRelevance(item, category)
      }))
      .sort((a, b) => b.relevance - a.relevance);

    categories[category] = {
      label: CATEGORY_LABELS[category],
      category,
      themes
    };
  }

  return categories;
}

export function buildAdviceData(interpretations, houses = null) {
  validateInterpretations(interpretations);

  const categories = buildCategoryAdviceData(interpretations);

  const result = {
    categories,
    summary: {
      interpretationCount: interpretations.length,
      categoryCount: Object.keys(categories).length,
      categories: Object.keys(categories)
    }
  };

  if (houses !== null) {
    const signs = {};

    for (let signIndex = 0; signIndex < 12; signIndex++) {
      const signHouses = houses[signIndex];

      if (!signHouses) {
        throw new Error(
          "Missing house data for sign index: " + signIndex
        );
      }

      const signCategories = {};

      for (const category of Object.keys(CATEGORY_LABELS)) {
        signCategories[category] = buildSignCategoryAdvice(
          interpretations,
          signHouses,
          category
        );
      }

      signs[signIndex] = {
        signIndex,
        categories: signCategories
      };
    }

    result.signs = signs;
    result.summary.signCount = 12;
  }

  return result;
}
