export const DEFAULT_INGREDIENTS = {
  categories: [
    {
      name: '猪肉',
      items: ['五花肉', '排骨', '瘦肉', '猪蹄', '猪肝', '猪肚', '里脊肉', '猪肘', '猪耳朵', '猪血', '猪大肠'],
    },
    {
      name: '牛肉',
      items: ['牛腩', '牛腱子', '牛肉片', '牛排骨', '牛尾', '肥牛', '牛排', '牛舌', '牛百叶'],
    },
    {
      name: '鸡肉',
      items: ['鸡腿', '鸡胸肉', '整鸡', '半鸡', '鸡翅', '鸡爪', '鸡胗', '鸡心', '鸡腿肉'],
    },
    {
      name: '羊肉',
      items: ['羊排', '羊肉片', '羊腿', '羊蝎子'],
    },
    {
      name: '鸭肉',
      items: ['鸭腿', '鸭胸', '整鸭', '鸭翅', '鸭掌', '鸭血'],
    },
    {
      name: '海鲜',
      items: ['虾', '虾仁', '鱼', '鲈鱼', '草鱼', '鲫鱼', '带鱼', '三文鱼', '鱿鱼', '蟹', '贝类', '蛤蜊', '扇贝', '鲍鱼', '海参', '龙虾', '生蚝'],
    },
    {
      name: '蛋/豆制品',
      items: ['鸡蛋', '鸭蛋', '松花蛋', '咸鸭蛋', '豆腐', '嫩豆腐', '老豆腐', '豆腐干', '腐竹', '千张', '豆皮', '毛豆', '黄豆', '绿豆', '红豆'],
    },
    {
      name: '蔬菜',
      items: ['白菜', '菠菜', '生菜', '油菜', '油麦菜', '空心菜', '韭菜', '芹菜', '土豆', '萝卜', '胡萝卜', '番茄', '黄瓜', '茄子', '青椒', '豆角', '西兰花', '花菜', '洋葱', '藕', '山药', '玉米', '南瓜', '冬瓜', '丝瓜', '苦瓜', '莴笋', '豆芽', '葱', '姜', '蒜'],
    },
    {
      name: '菌菇藻类',
      items: ['香菇', '蘑菇', '金针菇', '杏鲍菇', '平菇', '口蘑', '茶树菇', '木耳', '银耳', '海带', '紫菜'],
    },
    {
      name: '干货/调味菜',
      items: ['红枣', '枸杞', '莲子', '花生', '核桃', '芝麻', '百合', '桂圆', '陈皮'],
    },
    {
      name: '腊味',
      items: ['腊肉', '腊肠', '腊鸭', '腊鱼', '火腿'],
    },
    {
      name: '速冻/预制',
      items: ['饺子', '馄饨', '汤圆', '春卷', '肉丸', '鱼丸', '虾滑', '年糕', '米粉'],
    },
  ],
}

export const DEFAULT_SETTINGS = {
  people: 2,
  tasteLunch: '清淡',
  tasteDinner: '清淡',
  childFriendly: false,
  childrenCount: 1,
}

export function migrateSettings(data) {
  if (!data || data.taste) {
    data = { ...data }
    data.tasteLunch = data.taste || '清淡'
    data.tasteDinner = data.taste || '清淡'
    delete data.taste
    if (data.childrenCount === undefined) data.childrenCount = 1
  }
  return data
}

export const TASTE_OPTIONS = ['清淡', '微辣', '中辣', '重辣', '麻辣']

export const MAX_HISTORY_DAYS = 5
