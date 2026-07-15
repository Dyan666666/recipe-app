function getDishCount(people) {
  if (people <= 1) return { lunch: '2菜1汤', dinner: '1菜1汤' }
  if (people <= 2) return { lunch: '3菜1汤', dinner: '2菜1汤' }
  if (people <= 4) return { lunch: '4菜1汤', dinner: '3菜1汤' }
  return { lunch: '5菜1汤', dinner: '4菜1汤' }
}

function getChildrenDishCount(count) {
  if (count <= 1) return '1道儿童菜'
  if (count <= 2) return '1-2道儿童菜'
  return '2-3道儿童菜'
}

function buildChildrenInstruction({ mealType, childrenCount, tasteForMeal }) {
  if (!childrenCount) return ''
  if (tasteForMeal === '清淡') return ''
  const count = getChildrenDishCount(childrenCount)
  return `
【${mealType}儿童餐要求】
- 因为大人口味是「${tasteForMeal}」，不适合儿童，需要为儿童单独准备餐食
- 额外生成 ${count}，口味清淡温和、营养均衡、易消化
- 儿童菜在 JSON 中的 dishes 之外，另用 childrenDishes 数组存放
- 每个儿童菜也需要完整的 ingredients、steps、tips、imageKeyword`
}

const CHILDREN_DISHES_FMT = `
          "childrenDishes": [
            {
              "name": "儿童菜名",
              "imageKeyword": "英文图片搜索关键词",
              "ingredients": [{"name": "食材名", "amount": "用量"}],
              "steps": ["步骤1", "步骤2"],
              "tips": "适合儿童的实用小贴士"
            }
          ]`

export function buildGeneratePrompt({ ingredients, yesterdayRecipe, people, tasteLunch, tasteDinner, childFriendly, childrenCount, ingredientMode, favoritesPreference }) {
  const yesterdayText = yesterdayRecipe
    ? `昨天午餐: ${yesterdayRecipe.lunch?.dishes?.map(d => d.name).join('、')}\n昨天晚餐: ${yesterdayRecipe.dinner?.dishes?.map(d => d.name).join('、')}`
    : '无'

  const childRule = childFriendly
    ? '需要适合儿童食用：避免辛辣、少刺骨、造型有趣、口味温和、营养均衡。'
    : ''

  const count = getDishCount(people)
  const lunchChildren = buildChildrenInstruction({ mealType: '午餐', childrenCount: childFriendly ? childrenCount : 0, tasteForMeal: tasteLunch })
  const dinnerChildren = buildChildrenInstruction({ mealType: '晚餐', childrenCount: childFriendly ? childrenCount : 0, tasteForMeal: tasteDinner })

  let ingredientText
  if (ingredients.length > 0 && ingredientMode === 'strict') {
    ingredientText = `【指定食材】请严格只使用以下食材来创作食谱，不能额外添加其他食材：${ingredients.join('、')}`
  } else if (ingredients.length > 0) {
    ingredientText = `【优先食材】以下食材请优先使用，不够的可以自行补充其他食材：${ingredients.join('、')}`
  } else {
    ingredientText = '【食材】由你根据家常常见食材自由搭配选择。'
  }

  return `你是一个经验丰富的家常菜厨师。请根据以下条件规划今日午/晚餐食谱。

${ingredientText}
${favoritesPreference || ''}
【昨天食谱】${yesterdayText}
【人数】${people}人
【午餐口味】${tasteLunch}
【晚餐口味】${tasteDinner}
${childRule}

【核心要求 - 请严格遵守】
1. 🚫 不要胡乱搭配：所有菜品必须是中国家庭常见的家常菜，不能是奇怪或创新的组合
2. 🚫 不要不切实际：食材必须是菜市场/超市容易买到的常见食材，做法要简单可行
3. ✅ 荤素搭配合理：每顿饭要有荤有素，营养均衡
4. ✅ 口味符合设定：午餐所有菜符合「${tasteLunch}」，晚餐所有菜符合「${tasteDinner}」
5. ✅ 与昨天不重复：今天的菜品不能和昨天重复（包括不同做法的同名菜也算重复）
6. 午餐${count.lunch}，晚餐${count.dinner}
7. 食材用量用量化单位描述（克/勺/个/根），用量要合理
8. 做法步骤控制在3-5步，简洁清晰，普通人能照着做
9. 每道菜给出一个实用的小贴士
10. 每道菜必须提供一个 imageKeyword 字段，用英文关键词准确描述这道菜完成后的样子，用于图片搜索
${lunchChildren}
${dinnerChildren}

按以下 JSON 格式返回（不要加 markdown 代码块标记，只返回纯 JSON）：
{
  "lunch": {
    "description": "午餐整体描述，一两句话",
    "dishes": [
      {
        "name": "菜名",
        "imageKeyword": "英文图片搜索关键词，如实描述菜品",
        "ingredients": [{"name": "食材名", "amount": "用量"}],
        "steps": ["步骤1", "步骤2", "步骤3"],
        "tips": "实用小贴士"
      }
    ]${lunchChildren ? ',' + CHILDREN_DISHES_FMT : ''}
  },
  "dinner": {
    "description": "晚餐整体描述，一两句话",
    "dishes": [
      {
        "name": "菜名",
        "imageKeyword": "英文图片搜索关键词，如实描述菜品",
        "ingredients": [{"name": "食材名", "amount": "用量"}],
        "steps": ["步骤1", "步骤2", "步骤3"],
        "tips": "实用小贴士"
      }
    ]${dinnerChildren ? ',' + CHILDREN_DISHES_FMT : ''}
  }
}`
}

export function buildSwapPrompt({ dishName, mealType, ingredients, taste, childFriendly }) {
  const childRule = childFriendly
    ? '需要适合儿童食用：避免辛辣、少刺骨、口味温和。'
    : ''

  const ingredientText = ingredients.length > 0
    ? `【可用食材】${ingredients.join('、')}`
    : '【食材】由你根据家常常见食材自由选择。'

  return `请替换食谱中的"${dishName}"（${mealType}），使用以下食材中的部分食材做一道新菜。

${ingredientText}
【口味】${taste}
${childRule}

按 JSON 格式返回（不要 markdown 代码块标记）：
{
  "name": "菜名",
  "imageKeyword": "英文图片搜索关键词，如 pan-fried fish",
  "ingredients": [{"name": "食材名", "amount": "用量"}],
  "steps": ["步骤1", "步骤2", "步骤3"],
  "tips": "小贴士"
}`
}

export function buildAdjustPrompt({ originalRecipe, feedback, ingredients, tasteLunch, tasteDinner, childFriendly, childrenCount }) {
  const childRule = childFriendly
    ? '需要适合儿童食用：避免辛辣、少刺骨、口味温和。'
    : ''

  const ingredientText = ingredients.length > 0
    ? `【可用食材】以下食材请优先使用，不够的可以补充：${ingredients.join('、')}`
    : '【食材】由你根据家常常见食材自由搭配。'

  const people = originalRecipe?.settings?.people || originalRecipe?.people || 2
  const count = getDishCount(people)
  const lunchChildren = buildChildrenInstruction({ mealType: '午餐', childrenCount: childFriendly ? childrenCount : 0, tasteForMeal: tasteLunch })
  const dinnerChildren = buildChildrenInstruction({ mealType: '晚餐', childrenCount: childFriendly ? childrenCount : 0, tasteForMeal: tasteDinner })

  return `根据以下反馈意见，对现有食谱进行调整优化。

【用户反馈】${feedback}
【原始食谱】午餐: ${originalRecipe.lunch?.dishes?.map(d => d.name).join('、')}
晚餐: ${originalRecipe.dinner?.dishes?.map(d => d.name).join('、')}
${ingredientText}
【人数】${people}人
【午餐口味】${tasteLunch}
【晚餐口味】${tasteDinner}
${childRule}

要求：
1. 在原始食谱基础上，根据用户反馈意见进行调整
2. 保留原始食谱中不需要改动的菜品
3. 午餐${count.lunch}，晚餐${count.dinner}
4. 食材用量用量化单位描述（克/勺/个/根）
5. 每道菜给出 imageKeyword 字段
${lunchChildren}
${dinnerChildren}

按以下 JSON 格式返回（不要 markdown 代码块标记，只返回纯 JSON）：
{
  "lunch": {
    "description": "午餐整体描述",
    "dishes": [
      {
        "name": "菜名",
        "imageKeyword": "英文图片搜索关键词",
        "ingredients": [{"name": "食材名", "amount": "用量"}],
        "steps": ["步骤1", "步骤2", "步骤3"],
        "tips": "小贴士"
      }
    ]${lunchChildren ? ',' + CHILDREN_DISHES_FMT : ''}
  },
  "dinner": {
    "description": "晚餐整体描述",
    "dishes": [
      {
        "name": "菜名",
        "imageKeyword": "英文图片搜索关键词",
        "ingredients": [{"name": "食材名", "amount": "用量"}],
        "steps": ["步骤1", "步骤2", "步骤3"],
        "tips": "小贴士"
      }
    ]${dinnerChildren ? ',' + CHILDREN_DISHES_FMT : ''}
  }
}`
}

export function buildRecommendPrompt({ recentRecipes }) {
  const historyText = recentRecipes.map(r => {
    const lunch = r.lunch?.dishes?.map(d => d.name).join('、') || '无'
    const dinner = r.dinner?.dishes?.map(d => d.name).join('、') || '无'
    return `${r.date} 午餐: ${lunch} | 晚餐: ${dinner}`
  }).join('\n')

  return `分析以下用户最近几天的食谱记录，推荐今天应该优先使用的食材。

【最近食谱】
${historyText}

要求：
1. 推荐最近没怎么吃过的食材，避免与昨天重复
2. 推荐5-8种食材即可
3. 只需返回食材名称列表，用逗号分隔，不要任何其他文字

例如：鸡腿,土豆,番茄,鸡蛋,西兰花,豆腐`
}

export function buildOptimizePrompt({ currentCategories }) {
  const text = currentCategories.map(c =>
    `${c.name}: ${c.items.join('、')}`
  ).join('\n')

  return `以下是一个食谱应用的食材分类，请评估是否合理并提供优化建议。

【当前分类】
${text}

要求：
1. 检查是否有分类不合理或缺失的常见食材
2. 给出优化后的完整分类 JSON
3. 只返回 JSON，不要任何其他文字

格式：{"categories": [{"name": "分类名", "items": ["食材1", "食材2"]}]}`
}
