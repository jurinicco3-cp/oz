
const CATEGORY_INTRODUCTIONS = {
  overall: "今日の全体的なテーマは、",
  love: "人との関わりでは、",
  money: "お金や持ち物については、",
  work: "仕事や日々の役割では、"
};

const ADVICE_TEMPLATES = {
  opportunity: [
    "{theme}というテーマが意識されやすい時間帯です。{opportunity}",
    "{theme}に目を向けてみましょう。{opportunity}",
    "{theme}を活かすきっかけになりそうです。{opportunity}"
  ],
  caution: [
    "{caution}",
    "一方で、{caution}",
    "意識したいのは、{caution}"
  ]
};

const CATEGORY_ACTIONS = {
  overall: "自分のペースを大切にして、無理のない一歩を選んでみましょう。",
  love: "相手の気持ちだけでなく、自分の素直な思いも大切にしてみましょう。",
  money: "大きな判断は情報を確認し、無理のない範囲で考えてみましょう。",
  work: "優先順位を整理して、できることから取り組んでみましょう。"
};

const PLANET_LABELS = {
  sun: "太陽",
  moon: "月",
  mercury: "水星",
  venus: "金星",
  mars: "火星",
  jupiter: "木星",
  saturn: "土星",
  uranus: "天王星",
  neptune: "海王星",
  pluto: "冥王星"
};

function validateCategoryData(categoryData) {
  if (!categoryData || typeof categoryData !== "object") {
    throw new TypeError("Invalid category data");
  }

  for (const category of Object.keys(CATEGORY_INTRODUCTIONS)) {
    const data = categoryData[category];

    if (!data || !Array.isArray(data.themes)) {
      throw new TypeError("Invalid category data: " + category);
    }
  }
}

function buildThemeText(theme, index) {
  const template =
    ADVICE_TEMPLATES.opportunity[
      index % ADVICE_TEMPLATES.opportunity.length
    ];

  return template
    .replace("{theme}", theme.theme)
    .replace("{opportunity}", theme.opportunity);
}

function buildCautionText(theme, index) {
  const template =
    ADVICE_TEMPLATES.caution[
      index % ADVICE_TEMPLATES.caution.length
    ];

  return template.replace("{caution}", theme.caution);
}

function buildHouseFocus(themes) {
  const contexts = [];

  for (const theme of themes) {
    if (!Array.isArray(theme.houseContexts)) {
      continue;
    }

    for (const context of theme.houseContexts) {
      if (
        !context ||
        typeof context.house !== "number" ||
        typeof context.theme !== "string"
      ) {
        continue;
      }

      const key = context.house + ":" + context.theme;

      if (!contexts.some(item => item.key === key)) {
        contexts.push({
          key,
          house: context.house,
          theme: context.theme
        });
      }
    }
  }

  if (contexts.length === 0) {
    return "";
  }

  const focus = contexts
    .slice(0, 3)
    .map(item => item.theme);

  return "この星座では、" +
    focus.join("、") +
    "に関することも意識されやすいでしょう。";
}

export function generateCategoryAdvice(category, categoryData) {
  if (!CATEGORY_INTRODUCTIONS[category]) {
    throw new Error("Unknown category: " + category);
  }

  validateCategoryData(categoryData);

  const data = categoryData[category];
  const introduction = CATEGORY_INTRODUCTIONS[category];

  if (data.themes.length === 0) {
    return {
      category,
      label: data.label,
      introduction,
      mainAdvice:
        "この時間帯は、特定のテーマに強く偏らず、普段のペースを大切に過ごしてみましょう。",
      personalFocus: "",
      caution:
        "焦って結論を出さず、状況を落ち着いて見てみましょう。",
      action: CATEGORY_ACTIONS[category],
      themes: []
    };
  }

  const selectedThemes = data.themes.slice(0, 2);

  const mainAdvice = selectedThemes
    .map((theme, index) => buildThemeText(theme, index))
    .join(" ");

  const personalFocus = buildHouseFocus(selectedThemes);

  const caution = buildCautionText(
    selectedThemes[0],
    0
  );

  return {
    category,
    label: data.label,
    introduction,
    mainAdvice,
    personalFocus,
    caution,
    action: CATEGORY_ACTIONS[category],
    themes: selectedThemes.map(theme => ({
      theme: theme.theme,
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
