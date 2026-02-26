export const effortOrder = ["Low", "Medium", "High"];
export const missionTags = ["No-Cook", "High Protein", "Budget", "Comfort", "Batch", "Quick"];
export const moods = ["Drained", "Anxious", "Steady", "Focused", "Driven"];
export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const mealSlots = ["Breakfast", "Lunch", "Dinner"];

export const recipes = [
  {
    id: "yogurt-bowl",
    name: "Greek Yogurt Fruit Bowl",
    effort: "Low",
    minutes: 5,
    calories: 390,
    description: "No-cook bowl with yogurt, banana, and granola.",
    ingredients: ["yogurt", "banana", "granola", "berries"],
    tags: ["No-Cook", "Budget", "High Protein", "Quick"],
    macros: { protein: 24, carbs: 42, fats: 9 }
  },
  {
    id: "protein-shake-toast",
    name: "Protein Shake and Toast",
    effort: "Low",
    minutes: 6,
    calories: 450,
    description: "Fast recovery snack with toast and peanut butter.",
    ingredients: ["milk", "protein powder", "bread", "peanut butter"],
    tags: ["No-Cook", "High Protein", "Quick"],
    macros: { protein: 31, carbs: 34, fats: 14 }
  },
  {
    id: "egg-spinach-wrap",
    name: "Egg and Spinach Wrap",
    effort: "Medium",
    minutes: 12,
    calories: 470,
    description: "One-pan eggs with spinach in a tortilla wrap.",
    ingredients: ["eggs", "spinach", "tortilla", "cheese"],
    tags: ["Comfort", "High Protein", "Quick"],
    macros: { protein: 27, carbs: 29, fats: 16 }
  },
  {
    id: "chicken-rice-bowl",
    name: "Chicken Rice Bowl",
    effort: "Medium",
    minutes: 18,
    calories: 560,
    description: "Batch-friendly bowl with protein, carbs, and greens.",
    ingredients: ["chicken", "rice", "broccoli", "soy sauce"],
    tags: ["High Protein", "Budget", "Batch"],
    macros: { protein: 36, carbs: 44, fats: 11 }
  },
  {
    id: "salmon-plate",
    name: "Salmon Sweet Potato Plate",
    effort: "High",
    minutes: 30,
    calories: 610,
    description: "Balanced plate for high-energy days.",
    ingredients: ["salmon", "sweet potato", "asparagus", "olive oil"],
    tags: ["High Protein"],
    macros: { protein: 33, carbs: 31, fats: 18 }
  },
  {
    id: "turkey-chili",
    name: "Turkey Bean Chili",
    effort: "High",
    minutes: 35,
    calories: 590,
    description: "Cook-once comfort meal with leftovers.",
    ingredients: ["ground turkey", "beans", "tomatoes", "onion"],
    tags: ["Comfort", "Budget", "High Protein", "Batch"],
    macros: { protein: 34, carbs: 30, fats: 12 }
  },
  {
    id: "tuna-stack",
    name: "Tuna Crunch Stack",
    effort: "Low",
    minutes: 7,
    calories: 360,
    description: "Tuna, crackers, and cucumber stack.",
    ingredients: ["tuna", "crackers", "cucumber", "mustard"],
    tags: ["No-Cook", "High Protein", "Budget", "Quick"],
    macros: { protein: 26, carbs: 22, fats: 8 }
  },
  {
    id: "ramen-boost",
    name: "Ramen Protein Boost",
    effort: "Medium",
    minutes: 14,
    calories: 620,
    description: "Instant ramen upgraded with egg and spinach.",
    ingredients: ["ramen", "eggs", "spinach", "sesame oil"],
    tags: ["Comfort", "Budget"],
    macros: { protein: 21, carbs: 56, fats: 17 }
  },
  {
    id: "tofu-rice",
    name: "Crisp Tofu Rice Bowl",
    effort: "High",
    minutes: 28,
    calories: 540,
    description: "Pan-crisp tofu with rice and chili greens.",
    ingredients: ["tofu", "rice", "bok choy", "chili sauce"],
    tags: ["Budget", "High Protein", "Batch"],
    macros: { protein: 25, carbs: 48, fats: 15 }
  },
  {
    id: "overnight-oats",
    name: "Overnight Oats Jar",
    effort: "Low",
    minutes: 6,
    calories: 410,
    description: "Prep-at-night oats with chia and fruit.",
    ingredients: ["oats", "milk", "chia", "berries"],
    tags: ["No-Cook", "Budget", "Batch", "Quick"],
    macros: { protein: 16, carbs: 58, fats: 9 }
  },
  {
    id: "beef-stir-fry",
    name: "Beef Stir Fry",
    effort: "High",
    minutes: 32,
    calories: 640,
    description: "High-protein skillet with mixed vegetables.",
    ingredients: ["beef", "bell pepper", "onion", "rice"],
    tags: ["High Protein", "Comfort"],
    macros: { protein: 39, carbs: 45, fats: 19 }
  },
  {
    id: "lentil-bowl",
    name: "Lentil Power Bowl",
    effort: "Medium",
    minutes: 20,
    calories: 510,
    description: "Fiber-rich lentils with greens and feta.",
    ingredients: ["lentils", "spinach", "feta", "olive oil"],
    tags: ["Budget", "Batch"],
    macros: { protein: 23, carbs: 52, fats: 14 }
  }
];

export const scanPools = [
  ["eggs", "spinach", "cheese", "tortilla"],
  ["yogurt", "banana", "berries"],
  ["rice", "chicken", "broccoli"],
  ["milk", "bread", "peanut butter"],
  ["beans", "onion", "tomatoes"],
  ["tofu", "bok choy", "chili sauce"],
  ["tuna", "crackers", "cucumber"],
  ["oats", "chia", "berries"],
  ["bell pepper", "beef", "rice"]
];
