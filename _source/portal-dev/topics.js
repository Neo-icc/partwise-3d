// 按数组顺序显示，每行两个主题，先左后右。每个条目的标题、简介等按中文、英文排列。
// 添加主题时放入对应的网页与封面，在数组最后追加一项。已发布主题的 id 和 page 尽量保持不变。
window.PARTWISE_TOPICS = [
  {
    id: "bicycle",
    page: "bicycle.html",
    cover: "bicycle.webp",
    icon: "bike",
    category: ["机械传动", "Mechanics"],
    title: ["公路自行车", "Road bicycle"],
    summary: ["踩动脚踏，观察链条如何带动后轮。", "Follow the chain from the pedals to the rear wheel."],
    enter: ["进入自行车", "Explore bike"]
  },
  {
    id: "heart",
    page: "heart.html",
    cover: "heart.webp",
    icon: "pulse",
    category: ["人体生理", "Physiology"],
    title: ["心脏与血流", "Heart & blood flow"],
    summary: ["跟随一次心跳，看血液如何进出心脏。", "Trace blood flow as the valves open and close."],
    enter: ["进入心脏", "Explore heart"]
  }
]
