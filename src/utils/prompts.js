export function buildGeneratePrompt({ ingredients, yesterdayRecipe, people, taste, childFriendly }) {
  const yesterdayText = yesterdayRecipe
    ? `昨天午餐: ${yesterdayRecipe.lunch?.dishes?.map(d => d.name).join('、')}\n昨天晚餐: ${yesterdayRecipe.dinner?.dishes?.map(d => d.name).join('、')}`
    : '无'

  const childRule = childFriendly
    ? '需要适合儿童食用：避免辛辣、少刺骨、造型有趣、口味温和。'
    : ''

  return `你是一个私人食谱规划师。根据以下条件生成今日午/晚餐食谱。

【已选食材】${ingredients.join('、')}
【昨天食谱】${yesterdayText}
【人数】${people}人
【口味】${taste}
【儿童友好】${childFriendly ? '是' : '否'}
${childRule}

要求：
1. 今天的菜品不能和昨天重复（包括不同做法的同名菜也算重复）
2. 午餐3菜1汤，晚餐2菜1汤
3. 食材用量用量化单位描述（克/勺/个/根）
4. 做法步骤控制在3-5步，简洁清晰
5. 每道菜给出一个小贴士

按以下 JSON 格式返回（不要加 markdown 代码块标记，只返回纯 JSON）：
{
  "lunch": {
    "description": "午餐整体描述",
    "dishes": [
      {
        "name": "菜名",
        "ingredients": [{"name": "食材名", "amount": "用量"}],
        "steps": ["步骤1", "步骤2", "步骤3"],
        "tips": "小贴士"
      }
    ]
  },
  "dinner": {
    "description": "晚餐整体描述",
    "dishes": [
      {
        "name": "菜名",
        "ingredients": [{"name": "食材名", "amount": "用量"}],
        "steps": ["步骤1", "步骤2", "步骤3"],
        "tips": "小贴士"
      }
    ]
  }
}`
}

export function buildSwapPrompt({ dishName, mealType, ingredients, taste, childFriendly }) {
  const childRule = childFriendly
    ? '需要适合儿童食用：避免辛辣、少刺骨、口味温和。'
    : ''

  return `请替换食谱中的"${dishName}"（${mealType}），使用以下食材中的部分食材做一道新菜。

【可用食材】${ingredients.join('、')}
【口味】${taste}
${childRule}

按 JSON 格式返回（不要 markdown 代码块标记）：
{
  "name": "菜名",
  "ingredients": [{"name": "食材名", "amount": "用量"}],
  "steps": ["步骤1", "步骤2", "步骤3"],
  "tips": "小贴士"
}`
}

export function buildAdjustPrompt({ originalRecipe, feedback, ingredients, taste, childFriendly }) {
  const childRule = childFriendly
    ? '需要适合儿童食用：避免辛辣、少刺骨、口味温和。'
    : ''

  return `根据以下反馈意见，重新生成今日食谱。

【用户反馈】${feedback}
【原始食谱】午餐: ${originalRecipe.lunch?.dishes?.map(d => d.name).join('、')}
晚餐: ${originalRecipe.dinner?.dishes?.map(d => d.name).join('、')}
【可用食材】${ingredients.join('、')}
【人数】${originalRecipe.people || 2}人
【口味】${taste}
${childRule}

要求：参考用户反馈意见调整食谱，其他要求和之前一样。
午餐3菜1汤，晚餐2菜1汤。按相同 JSON 格式返回。`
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
