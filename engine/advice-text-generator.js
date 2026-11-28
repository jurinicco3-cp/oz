
const CATEGORY_INTRODUCTIONS = {
  overall: "今日の全体的なテーマは、",
  love: "恋愛や人との関わりでは、",
  money: "お金や持ち物については、",
  work: "仕事や日々の役割では、"
};

const CATEGORY_ACTIONS = {
  overall: [
    "自分のペースを大切にし、心と行動のバランスを整えてみましょう。",
    "目の前のことを一つずつ進め、無理のない一日を意識してみましょう。",
    "気になっていることを整理して、自分に合った過ごし方を選んでみましょう。"
  ],
  love: [
    "相手の気持ちを決めつけず、まずは素直に話を聞いてみましょう。",
    "自分の気持ちも大切にしながら、相手との心地よい距離を探してみましょう。",
    "小さな言葉や気遣いを通して、関係をゆっくり育ててみましょう。"
  ],
  money: [
    "大きな判断は急がず、情報や条件を確認してから考えてみましょう。",
    "日々の支出や持ち物を見直し、自分にとって大切なものを整理してみましょう。",
    "収入や資産については、無理のない範囲で計画を立ててみましょう。"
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

// カテゴリーごとの天体の重要度
const CATEGORY_PLANET_WEIGHTS = {
  overall: {
    sun: 1.0,
    moon: 1.2,
    mercury: 1.0,
    venus: 0.9,
    mars: 0.9,
    jupiter: 0.8,
    saturn: 0.8,
    uranus: 0.7,
    neptune: 0.7,
    pluto: 0.7
  },
  love: {
    moon: 1.2,
    venus: 1.3,
    mars: 0.9,
    mercury: 0.9,
    jupiter: 0.8,
    saturn: 0.7
  },
  money: {
    venus: 1.2,
    jupiter: 1.2,
    saturn: 1.0,
    mercury: 1.0,
    mars: 0.8,
    pluto: 0.9,
    uranus: 0.8
  },
  work: {
    sun: 1.2,
    mercury: 1.2,
    mars: 1.0,
    saturn: 1.1,
    jupiter: 0.9,
    moon: 0.8
  }
};

// カテゴリーごとのハウスの重要度
const CATEGORY_HOUSE_WEIGHTS = {
  overall: {
    1: 1.0, 2: 1.0, 3: 0.8, 4: 0.7,
    5: 1.0, 6: 0.9, 7: 1.0, 8: 0.9,
    9: 0.7, 10: 1.0, 11: 0.8, 12: 0.7
  },
  love: {
    1: 0.7, 2: 0.7, 4: 0.8, 5: 1.3,
    7: 1.2, 8: 1.1, 11: 0.8
  },
  money: {
    2: 1.3, 6: 0.8, 8: 1.2, 10: 1.0,
    11: 0.9
  },
  work: {
    2: 0.8, 3: 0.8, 6: 1.3, 9: 0.7,
    10: 1.3, 11: 0.9
  }
};

const CATEGORY_CAUTIONS = {
  overall:
    "流れがよいときも、必要なことを一つずつ確かめ、自分のペースを保ちましょう。",
  love:
    "相手の気持ちを決めつけず、自分の思いも丁寧に伝えることを意識しましょう。",
  money:
    "期待や安心感だけで判断せず、金額や条件を落ち着いて確認しましょう。",
  work:
    "勢いや慣れだけに頼らず、優先順位や必要な確認事項を整理しましょう。"
};

const ADVICE_TEMPLATES = [
  "{theme}というテーマが意識されやすい時間帯です。{opportunity}",
  "{theme}に目を向けるきっかけになりそうです。{opportunity}",
  "{theme}に関することを見直してみるとよさそうです。{opportunity}"
];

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
  const replacements = CATEGORY_THEME_WORDS[category];

  if (replacements[theme]) {
    return replacements[theme];
  }

  return theme;
}

function buildThemeText(theme, category, index) {
  const template =
    ADVICE_TEMPLATES[index % ADVICE_TEMPLATES.length];

  const themeName = getCategoryTheme(theme.theme, category);
  const opportunity =
    typeof theme.opportunity === "string"
      ? theme.opportunity
      : "自分にとって大切なことを意識してみましょう。";

  return template
    .replace("{theme}", themeName)
    .replace("{opportunity}", opportunity);
}

function buildCautionText(theme, category) {
  const categoryCaution = CATEGORY_CAUTIONS[category];

  if (!theme || typeof theme.caution !== "string") {
    return categoryCaution;
  }

  // 共通的な注意文はカテゴリー別の文章に置き換える
  if (theme.caution.includes("順調さに任せきり")) {
    return categoryCaution;
  }

  // 個別の注意文がある場合は、カテゴリー別の注意も添える
  if (theme.caution === categoryCaution) {
    return categoryCaution;
  }

  return categoryCaution + " " + theme.caution;
}

function getContextRelevance(context, category) {
  const planetWeights = CATEGORY_PLANET_WEIGHTS[category];
  const houseWeights = CATEGORY_HOUSE_WEIGHTS[category];

  const planetWeight =
    planetWeights[context.planet] || 0;

  const houseWeight =
    houseWeights[context.house] || 0.25;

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
      const relevance = getContextRelevance(
        context,
        category
      );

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

  if (contexts.length === 0) {
    return "";
  }

  // カテゴリーとの関係が強い分野を先に表示する
  contexts.sort((a, b) => b.relevance - a.relevance);

  const focus = contexts
    .slice(0, 3)
    .map(context => context.theme);

  return (
    CATEGORY_HOUSE_INTRODUCTIONS[category] +
    focus.join("、") +
    "に関することも意識されやすいでしょう。"
  );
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
    .map((theme, index) => {
      return buildThemeText(theme, category, index);
    })
    .join(" ");

  const personalFocus = buildHouseFocus(
    selectedThemes,
    category
  );

  const caution = buildCautionText(
    selectedThemes[0],
    category
  );

  const actionIndex = selectedThemes.length > 1 ? 1 : 0;

  return {
    category,
    label: data.label,
    introduction: CATEGORY_INTRODUCTIONS[category],
    mainAdvice,
    personalFocus,
    caution,
    action: CATEGORY_ACTIONS[category][actionIndex],
    themes: selectedThemes.map(theme => ({
      theme: getCategoryTheme(theme.theme, category),
      planets: theme.planets,
      aspectType: theme.aspectType,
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
    summary: {
      categoryCount: Object.keys(advice).length,
      generated: true
    }
  };
}
