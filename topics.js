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
  },
  {
    id: "motor",
    page: "motor.html",
    cover: "motor.webp",
    icon: "electric",
    category: ["电力驱动", "Electric drive"],
    title: ["电动汽车电驱", "Electric car motor"],
    summary: ["看电机怎样带动车轮，又怎样回收能量。", "Follow the motor through drive and regeneration."],
    enter: ["进入电驱", "Explore motor"]
  },
  {
    id: "turbo",
    page: "turbo.html",
    cover: "turbo.webp",
    icon: "engine",
    category: ["内燃机", "Combustion"],
    title: ["涡轮增压发动机", "Turbo engine"],
    summary: ["跟随活塞做功，看废气怎样驱动涡轮。", "Track four strokes and see exhaust spin the turbo."],
    enter: ["进入发动机", "Explore engine"]
  },
  {
    id: "camera",
    featured: ["徕卡 M6", "Leica M6"],
    page: "camera.html",
    cover: "camera.webp",
    icon: "camera",
    category: ["摄影光学", "Photography"],
    title: ["徕卡 M6 旁轴胶片相机", "Leica M6 rangefinder"],
    summary: ["重影合一，按下快门，看光怎样落在胶片上。", "Line up the images, release the shutter and expose a frame."],
    enter: ["进入相机", "Explore camera"]
  }
]
