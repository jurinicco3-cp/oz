
const CATEGORY_INTRODUCTIONS = {
  overall: "今日の全体的なテーマは、",
  love: "恋愛や人との関わりでは、",
  money: "お金や持ち物については、",
  work: "仕事や日々の役割では、"
};

const CATEGORY_ACTIONS = {
  overall: [
    "自分のペースを大切にし、心と行動のバランスを整えてみましょう。",
    "気持ちや予定を整理し、今できることから取り組んでみましょう。",
    "周囲の状況も見ながら、自分に合った過ごし方を選んでみましょう。"
  ],
  love: [
    "相手の気持ちを決めつけず、まずは素直に話を聞いてみましょう。",
    "自分の気持ちも大切にしながら、心地よい距離を探してみましょう。",
    "小さな言葉や気遣いを通して、関係をゆっくり育ててみましょう。"
  ],
  money: [
    "大きな判断は急がず、情報や条件を確認してから考えてみましょう。",
    "日々の支出や持ち物を見直し、大切なものを整理してみましょう。",
    "収入や資産について、無理のない範囲で計画を立ててみましょう。"
  ],
  work: [
    "優先順位を整理して、重要なことから取り組んでみましょう。",
    "周囲との連絡や確認を丁寧に行い、落ち着いて進めてみましょう。",
    "慣れた方法も活かしながら、必要なところは柔軟に工夫してみましょう。"
  ]
};

const CATEGORY_HOUSE_INTRODUCTIONS = {
  overall: "この星座では、",
  love: "恋愛や人間関係では、",
  money: "お金や資産に関しては、",
  work: "仕事や社会的な活動では、"
};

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

const CATEGORY_HOUSE_WEIGHTS = {
  overall: {
    1: 1, 2: 1, 3: 0.8, 4: 0.7,
    5: 1, 6: 0.9, 7: 1, 8: 0.9,
    9: 0.7, 10: 1, 11: 0.8, 12: 0.7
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

const CATEGORY_CAUTIONS = {
  overall: "必要なことを一つずつ確かめ、自分のペースを保ちましょう。",
  love: "相手の気持ちを決めつけず、自分の思いも丁寧に伝えましょう。",
  money: "期待だけで判断せず、金額や条件を落ち着いて確認しましょう。",
  work: "勢いや慣れだけに頼らず、優先順位や確認事項を整理しましょう。"
};

const CATEGORY_THEME_WORDS = {
  overall: {
    "感情と愛情": "気持ちと日々のバランス",
    "行動と意欲": "自分の行動と意欲",
    "知性と交流": "考え方や人との交流",
    "成長と発展": "成長や新しい可能性",
    "責任と継続": "責任や長期的な取り組み"
  },
  love: {
    "感情と愛情": "愛情や心のつながり",
    "行動と意欲": "恋愛での積極性や気持ちの伝え方",
    "知性と交流": "会話や気持ちの伝え合い",
    "成長と発展": "関係を育てることや価値観の広がり",
    "責任と継続": "信頼や関係を続けるための姿勢"
  },
  money: {
    "感情と愛情": "お金に対する価値観や安心感",
    "行動と意欲": "収入につながる行動や支出の判断",
    "知性と交流": "お金に関する情報収集や相談",
    "成長と発展": "資産形成や将来に向けた計画",
    "責任と継続": "貯蓄や長期的なお金の管理"
  },
  work: {
    "感情と愛情": "人との協力や職場での関係",
    "行動と意欲": "仕事への意欲や実行力",
    "知性と交流": "情報共有や学習、コミュニケーション",
    "成長と発展": "仕事の成長や新しい挑戦",
    "責任と継続": "責任ある役割や継続的な取り組み"
  }
};

const ASPECT_OPENINGS = {
  conjunction: "複数のテーマが重なり、一つのことに意識が集まりやすい配置です。",
  sextile: "異なるテーマを組み合わせることで、新しい可能性を見つけやすい配置です。",
  square: "異なる方向のテーマがぶつかり、調整や工夫が必要になりやすい配置です。",
  trine: "関連するテーマが自然につながり、物事を進めやすい配置です。",
  opposition: "二つのテーマの間でバランスを考えることが大切になる配置です。"
};

const ASPECT_CAUTIONS = {
  conjunction: "一つのことに集中しすぎず、周囲の状況も確認しましょう。",
  sextile: "可能性を活かすために、小さなきっかけを見逃さないようにしましょう。",
  square: "焦って結論を出さず、違う視点から状況を見直してみましょう。",
  trine: "順調に感じるときほど、必要な確認を忘れないようにしましょう。",
  opposition: "どちらか一方に偏らず、双方の立場や条件を見比べてみましょう。"
};

function validateCategoryData(categoryData) {
  if (!categoryData || typeof categoryData !== "object") {
    throw new TypeError("Invalid category data");
  }

  for (const category of Object.keys(CATEGORY_INTRODUCTIONS)) {
    const data = categoryData[category];

    if (!data || !Array.isArray(data.themes)) {
      throw new TypeError(
        "Missing themes for category: " + category
      );
    }
  }
}

function getCategoryTheme(theme, category) {
  return CATEGORY_THEME_WORDS[category][theme] || theme;
}

function getInfluenceLevel(theme) {
  if (
    typeof theme.influence !== "number" ||
    !Number.isFinite(theme.influence)
  ) {
    return "normal";
  }

  if (theme.influence >= 70) {
    return "strong";
  }

  if (theme.influence >= 35) {
    return "moderate";
  }

  return "subtle";
}

function getInfluenceText(theme) {
  const level = getInfluenceLevel(theme);

  if (level === "strong") {
    return "このテーマが比較的はっきり表れています。";
  }

  if (level === "moderate") {
    return "このテーマを意識する機会がありそうです。";
  }

  if (level === "subtle") {
    return "このテーマは背景のひとつとして捉えてみましょう。";
  }

  return "";
}

function getAspectOpening(theme) {
  if (typeof theme.aspectInterpretation === "string" &&
      theme.aspectInterpretation.trim()) {
    return theme.aspectInterpretation.trim();
  }

  return ASPECT_OPENINGS[theme.aspectType] || "";
}

function getCombinationText(theme) {
  if (
    typeof theme.interpretation === "string" &&
    theme.interpretation.trim()
  ) {
    return theme.interpretation.trim();
  }

  return "";
}

function getOpportunityText(theme) {
  if (
    typeof theme.opportunity === "string" &&
    theme.opportunity.trim()
  ) {
    return theme.opportunity.trim();
  }

  return "自分にとって大切なことを意識してみましょう。";
}

function getCautionText(theme, category) {
  const configuredCaution =
    typeof theme.caution === "string" &&
    theme.caution.trim()
      ? theme.caution.trim()
      : "";

  const categoryCaution = CATEGORY_CAUTIONS[category];
  const aspectCaution = ASPECT_CAUTIONS[theme.aspectType] || "";

  return [
    configuredCaution,
    aspectCaution,
    categoryCaution
  ].filter(Boolean).filter((text, index, array) =>
    array.indexOf(text) === index
  ).join(" ");
}

function getMotionText(theme) {
  if (theme.motion === "applying") {
    return "このテーマはこれから意識が向きやすくなりそうです。";
  }

  if (theme.motion === "separating") {
    return "これまでの流れを振り返り、整理するのによさそうです。";
  }

  return "";
}

function getCategoryAction(theme, category, index) {
  const actions = CATEGORY_ACTIONS[category];

  if (
    theme.aspectType === "square" ||
    theme.aspectType === "opposition"
  ) {
    return actions[1];
  }

  if (theme.motion === "applying") {
    return actions[0];
  }

  if (theme.motion === "separating") {
    return actions[2];
  }

  return actions[index % actions.length];
}


function buildThemeText(theme, category) {
  const themeName = getCategoryTheme(theme.theme, category);
  const combinationText = getCombinationText(theme);
  const aspectText = getAspectOpening(theme);
  const opportunity = getOpportunityText(theme);
  const influenceLevel = getInfluenceLevel(theme);
  const motionText = getMotionText(theme);

  let opening = `今日は、${themeName}について考えることがポイントになりそうです。`;

  if (influenceLevel === "strong") {
    opening = `今日は、${themeName}が大切なテーマになりそうです。`;
  } else if (influenceLevel === "subtle") {
    opening = `今日は、${themeName}を穏やかに見つめてみましょう。`;
  }

  return [
    opening,
    combinationText,
    aspectText,
    opportunity,
    getInfluenceText(theme),
    motionText
  ].filter(Boolean).join(" ");
}

function getContextRelevance(context, category) {
  const planetWeight =
    CATEGORY_PLANET_WEIGHTS[category][context.planet] || 0;

  const houseWeight =
    CATEGORY_HOUSE_WEIGHTS[category][context.house] || 0.25;

  return planetWeight + houseWeight;
}

function buildHouseFocus(themes, category) {
  const contextMap = new Map();

  for (const theme of themes) {
    if (!Array.isArray(theme.houseContexts)) {
      continue;
    }

    for (const context of theme.houseContexts) {
      if (
        !Number.isInteger(context.house) ||
        typeof context.theme !== "string"
      ) {
        continue;
      }

      const key = context.house + ":" + context.theme;
      const relevance = getContextRelevance(context, category);
      const existing = contextMap.get(key);

      if (!existing || relevance > existing.relevance) {
        contextMap.set(key, {
          ...context,
          relevance
        });
      }
    }
  }

  const contexts = Array.from(contextMap.values());
  contexts.sort((a, b) => b.relevance - a.relevance);

  const focus = contexts
    .slice(0, 3)
    .map(context => context.theme);

  if (focus.length === 0) {
    return "";
  }

  return CATEGORY_HOUSE_INTRODUCTIONS[category] +
    focus.join("、") +
    "に関することも意識されやすいでしょう。";
}

function generateDailySummaries(categoryData) {
  const summaries = {};

  for (const category of Object.keys(CATEGORY_INTRODUCTIONS)) {
    const themes = categoryData[category].themes.slice(0, 2);

    if (themes.length === 0) {
      summaries[category] =
        "今日は自分の状況を確認しながら、無理のないペースで過ごしてみましょう。";
      continue;
    }

    const themeNames = themes.map(theme =>
      getCategoryTheme(theme.theme, category)
    );

    const action = getCategoryAction(themes[0], category, 0);

    const combinationText = getCombinationText(themes[0]);
    const opportunity = getOpportunityText(themes[0]);

    summaries[category] =
      `${CATEGORY_INTRODUCTIONS[category]}` +
      `${themeNames.join("や")}がポイントになりそうです。` +
      `${combinationText ? combinationText + " " : ""}` +
      `${opportunity} ${action}`;
  }

  return summaries;
}

export function generateCategoryAdvice(category, categoryData) {
  if (!CATEGORY_INTRODUCTIONS[category]) {
    throw new Error("Unknown category: " + category);
  }

  validateCategoryData(categoryData);

  const data = categoryData[category];
  const selectedThemes = data.themes.slice(0, 2);

  if (selectedThemes.length === 0) {
    return {
      category,
      label: data.label,
      introduction: CATEGORY_INTRODUCTIONS[category],
      mainAdvice: "今日は自分の状況を確認しながら、無理のないペースで過ごしてみましょう。",
      personalFocus: "",
      caution: CATEGORY_CAUTIONS[category],
      action: CATEGORY_ACTIONS[category][0],
      themes: []
    };
  }

  const mainAdvice = selectedThemes
    .map(theme => buildThemeText(theme, category))
    .join(" ");

  const personalFocus = buildHouseFocus(
    selectedThemes,
    category
  );

  const caution = getCautionText(
    selectedThemes[0],
    category
  );

  const action = getCategoryAction(
    selectedThemes[0],
    category,
    selectedThemes.length - 1
  );

  return {
    category,
    label: data.label,
    introduction: CATEGORY_INTRODUCTIONS[category],
    mainAdvice,
    personalFocus,
    caution,
    action,
    themes: selectedThemes.map(theme => ({
      theme: getCategoryTheme(theme.theme, category),
      planets: theme.planets,
      aspectType: theme.aspectType,
      interpretation: theme.interpretation ?? null,
      aspectInterpretation: theme.aspectInterpretation ?? null,
      opportunity: theme.opportunity ?? null,
      caution: theme.caution ?? null,
      keywords: theme.keywords || [],
      influence: theme.influence ?? null,
      motion: theme.motion ?? null,
      orb: theme.orb ?? null,
      houseContexts: theme.houseContexts || []
    }))
  };
}

export function generateAllAdvice(categoryData) {
  validateCategoryData(categoryData);

  const advice = {};

  for (const category of Object.keys(CATEGORY_INTRODUCTIONS)) {
    advice[category] = generateCategoryAdvice(
      category,
      categoryData
    );
  }

  return {
    advice,
    dailySummary: generateDailySummaries(categoryData),
    summary: {
      categoryCount: Object.keys(advice).length,
      generated: true
    }
  };
}
