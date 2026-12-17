(function () {
  "use strict";
  // v2.27: event-first director, isolated from the historical reproduction engine.
  const previous = { render, roll, makeRecord };
  const T = (z, e) => [z, e],
    pick = (a) => a[Math.floor(Math.random() * a.length)];
  const themes = [
    [
      "sports",
      "运动竞技",
      "Sports",
      [
        [
          "沙滩排球",
          "Beach volleyball",
          "海边沙滩排球场",
          "Beach volleyball court",
          "运动泳装",
          "Athletic swimwear",
          "练习发球或接球",
          "Practice serving or receiving",
          "球网两侧分别跃起击球、准备接球；其余角色在场边助威",
          "One jumps to hit the ball, another prepares to receive across the net; others cheer from the sideline",
          "排球、球网",
          "Volleyball, net",
          "运动",
        ],
        [
          "旱冰练习",
          "Roller-skating practice",
          "滨海轮滑广场",
          "Seaside skating plaza",
          "运动休闲装与护具",
          "Sportswear and protective gear",
          "练习滑行转弯",
          "Practice a skating turn",
          "一人示范，其他人练习或在旁鼓励",
          "One demonstrates while others practice or encourage",
          "轮滑鞋、护具",
          "Skates, pads",
          "运动",
        ],
        [
          "羽毛球",
          "Badminton",
          "公园球场",
          "Park court",
          "轻便运动服",
          "Light sportswear",
          "练习发球",
          "Practice a serve",
          "相对站立打球，其余人计分",
          "Play across the net, others keep score",
          "球拍、羽毛球、球网",
          "Rackets, shuttlecock, net",
          "运动",
        ],
        [
          "雪地滑行",
          "Snow trail",
          "雪山初级滑雪道",
          "Beginner ski slope",
          "保暖滑雪服与护具",
          "Ski clothing and protective gear",
          "沿缓坡滑行",
          "Glide down a gentle slope",
          "前后错位滑行，互相照应",
          "Ski in staggered formation",
          "滑雪板、雪杖",
          "Skis, poles",
          "运动",
        ],
      ],
    ],
    [
      "food",
      "美食日常",
      "Food",
      [
        [
          "烘焙小事故",
          "Baking mishap",
          "明亮家庭厨房",
          "Bright home kitchen",
          "日常服装与围裙",
          "Casual clothes and apron",
          "给饼干装饰，不小心沾到面粉",
          "Decorate cookies with a little flour on the face",
          "分工烘焙，一人发现另一人鼻尖面粉",
          "Bake together; one notices flour on another’s nose",
          "面团、烤盘、碗",
          "Dough, tray, bowl",
          "近景",
        ],
        [
          "夜市寻味",
          "Night market tasting",
          "热闹夜市摊位",
          "Bustling night market",
          "轻便休闲装",
          "Casual wear",
          "品尝刚买的小吃",
          "Taste freshly bought street food",
          "互相分享不同的小吃",
          "Share different snacks",
          "小吃纸袋、餐具",
          "Snack bags, utensils",
          "日常",
        ],
        [
          "果园采摘",
          "Orchard harvest",
          "秋日果园",
          "Autumn orchard",
          "轻便采摘服",
          "Practical orchard clothes",
          "挑选成熟果实放入篮中",
          "Pick ripe fruit into a basket",
          "一人托篮，另一人摘果，其余人挑选",
          "One holds the basket while another picks fruit; others select",
          "果篮、果树",
          "Basket, fruit trees",
          "日常",
        ],
        [
          "野餐午后",
          "Picnic afternoon",
          "河畔草坪",
          "Riverside lawn",
          "舒适春日休闲服",
          "Spring casual wear",
          "摆放野餐点心",
          "Arrange picnic snacks",
          "一起铺开野餐垫，分享午餐",
          "Lay out a blanket and share lunch",
          "野餐垫、三明治、餐盒",
          "Blanket, sandwiches, lunchboxes",
          "近景",
        ],
      ],
    ],
    [
      "urban",
      "城市日常",
      "Urban life",
      [
        [
          "雨后通勤",
          "After-rain commute",
          "现代城市电车站",
          "Modern tram stop",
          "轻便通勤服",
          "Commuter wear",
          "看向驶来的电车",
          "Look toward an approaching tram",
          "一起等车，指向驶来的电车",
          "Wait together, point at the arriving tram",
          "站台、车票",
          "Platform, tickets",
          "日常",
        ],
        [
          "唱片挑选",
          "Record shopping",
          "复古唱片店",
          "Vintage record shop",
          "复古休闲装",
          "Retro casual clothing",
          "翻看唱片封套",
          "Browse record sleeves",
          "互相展示挑选的唱片",
          "Show one another selected records",
          "唱片、试听耳机",
          "Records, headphones",
          "近景",
        ],
        [
          "深夜热饮",
          "Late-night drinks",
          "现代便利店门口",
          "Outside a modern convenience store",
          "季节适配休闲服",
          "Seasonal casual clothes",
          "双手捧热饮",
          "Hold a warm drink",
          "一起捧热饮，在店门口聊天",
          "Chat with warm drinks by the entrance",
          "饮料杯、橱窗",
          "Drink cups, storefront",
          "日常",
        ],
        [
          "城市天台",
          "City rooftop",
          "安全的城市屋顶观景平台",
          "Safe rooftop viewing terrace",
          "都市休闲装",
          "Urban casual wear",
          "观赏城市天际线",
          "Watch the skyline",
          "并肩观景，交流远处景物",
          "View the city together, pointing out distant sights",
          "栏杆、城市天际线",
          "Railings, skyline",
          "远景",
        ],
      ],
    ],
    [
      "nature",
      "自然旅行",
      "Nature travel",
      [
        [
          "芦苇海岸",
          "Reed-lined coast",
          "海岸芦苇小径",
          "Reed-lined coastal path",
          "轻便旅行服",
          "Light travel clothing",
          "迎风漫步",
          "Walk into the breeze",
          "沿小径前后同行，回头招呼伙伴",
          "Walk along the trail and call to companions",
          "芦苇、海浪",
          "Reeds, waves",
          "远景",
        ],
        [
          "山顶观景",
          "Mountain viewpoint",
          "开阔山顶观景台",
          "Open mountain overlook",
          "登山服",
          "Hiking clothes",
          "欣赏云海",
          "Admire the cloud sea",
          "一起指向远山，错位站立",
          "Point toward distant peaks in staggered poses",
          "背包、登山杖",
          "Backpacks, walking poles",
          "远景",
        ],
        [
          "湖边观鸟",
          "Lakeside birdwatching",
          "静谧湖畔木栈道",
          "Quiet lakeside boardwalk",
          "轻便户外服",
          "Outdoor casual clothes",
          "观察水鸟",
          "Observe waterbirds",
          "一人指向水鸟，其他人安静观看",
          "One points out a bird while others watch quietly",
          "望远镜、木栏杆",
          "Binoculars, railing",
          "日常",
        ],
        [
          "森林露营",
          "Forest camp",
          "森林空地营地",
          "Forest clearing campsite",
          "舒适露营服",
          "Comfortable camp clothes",
          "整理营地灯具",
          "Arrange camp lanterns",
          "合力布置帐篷与灯具",
          "Set up the tent and lanterns together",
          "帐篷、营灯",
          "Tent, camp lights",
          "远景",
        ],
      ],
    ],
    [
      "fantasy",
      "奇幻冒险",
      "Fantasy adventure",
      [
        [
          "水晶洞窟",
          "Crystal cavern",
          "地下发光晶石洞窟",
          "Glowing underground crystal cave",
          "探险服",
          "Adventure clothes",
          "观察发光晶石",
          "Examine a glowing crystal",
          "一人照明，其他人观察晶石",
          "One illuminates while others examine crystals",
          "提灯、晶石",
          "Lantern, crystals",
          "远景",
        ],
        [
          "浮岛遗迹",
          "Floating ruins",
          "云海中的古代浮岛遗迹",
          "Ancient ruins on a floating island",
          "奇幻旅行服",
          "Fantasy travel clothing",
          "查看古老石碑",
          "Inspect an ancient stele",
          "一起研究石碑图案",
          "Study the carved patterns together",
          "石碑、古地图",
          "Stele, old map",
          "远景",
        ],
        [
          "魔法温室",
          "Magical greenhouse",
          "魔法植物温室",
          "Magical botanical greenhouse",
          "学者或园艺服",
          "Scholar or gardening outfit",
          "观察奇异花朵开放",
          "Watch a strange flower open",
          "一起记录花朵开放的瞬间",
          "Record the blooming flower together",
          "笔记本、花盆",
          "Notebook, pots",
          "近景",
        ],
        [
          "古塔星图",
          "Ancient star chart",
          "古塔观星室",
          "Ancient observatory",
          "奇幻学者服",
          "Fantasy scholar clothes",
          "研究星图",
          "Study a star chart",
          "分工调整观星仪并阅读星图",
          "Adjust the instrument and read the chart together",
          "星图、观星仪",
          "Star chart, telescope",
          "日常",
        ],
      ],
    ],
    [
      "future",
      "未来科幻",
      "Science fiction",
      [
        [
          "飞船观景",
          "Spaceship observation",
          "星际飞船观景舱",
          "Spaceship observation deck",
          "未来休闲制服",
          "Futuristic casual uniform",
          "透过舷窗看行星",
          "Watch a planet through the window",
          "并肩看行星，互相指点",
          "Watch the planet together",
          "全景舷窗、座椅",
          "Panoramic window, seats",
          "远景",
        ],
        [
          "月面实验室",
          "Lunar laboratory",
          "月球基地密闭实验室",
          "Pressurized lunar lab",
          "实验室制服",
          "Laboratory uniform",
          "观察培养舱",
          "Inspect a cultivation chamber",
          "分工查看实验装置",
          "Inspect the apparatus together",
          "培养舱、仪表",
          "Growth chamber, instruments",
          "日常",
        ],
        [
          "未来市集",
          "Future market",
          "未来都市步行街",
          "Futuristic pedestrian market",
          "未来都市休闲装",
          "Futuristic streetwear",
          "观察新奇自动售货装置",
          "Examine an unusual vending machine",
          "一起挑选未来小商品",
          "Choose futuristic goods together",
          "售货装置、透明展示窗",
          "Vending machine, clear display",
          "日常",
        ],
        [
          "轨道花园",
          "Orbital garden",
          "空间站生态花园",
          "Space-station botanical garden",
          "轻便空间站制服",
          "Light station uniform",
          "照料植物",
          "Tend plants",
          "分工浇水和记录植物",
          "Water and document plants together",
          "花槽、浇水壶",
          "Planters, watering can",
          "近景",
        ],
      ],
    ],
    [
      "festival",
      "节庆活动",
      "Festivals",
      [
        [
          "夏祭捞金鱼",
          "Summer festival goldfish",
          "日式夏祭摊位",
          "Japanese summer festival stall",
          "浴衣",
          "Yukata",
          "用纸网尝试捞金鱼",
          "Try scooping a goldfish with a paper net",
          "轮流捞金鱼，互相打气",
          "Take turns scooping and cheering",
          "纸网、水盆、灯笼",
          "Paper nets, basin, lanterns",
          "近景",
        ],
        [
          "烟花观赏",
          "Fireworks watching",
          "河岸烟花观景区",
          "Riverside fireworks viewing area",
          "节庆服装",
          "Festive clothing",
          "仰望烟花",
          "Look up at fireworks",
          "并肩欣赏烟花",
          "Watch fireworks side by side",
          "远处烟花、栏杆",
          "Distant fireworks, railing",
          "远景",
        ],
        [
          "冬日市集",
          "Winter market",
          "冬季节庆市集",
          "Winter holiday market",
          "冬季大衣与围巾",
          "Winter coats and scarves",
          "挑选节庆挂饰",
          "Choose holiday ornaments",
          "一起选购挂饰",
          "Choose ornaments together",
          "木摊、挂饰",
          "Wooden stalls, ornaments",
          "日常",
        ],
        [
          "假面舞会",
          "Masquerade",
          "古典舞厅",
          "Classical ballroom",
          "复古礼服",
          "Vintage formalwear",
          "练习舞步",
          "Practice dance steps",
          "结伴起舞，余者观舞",
          "Dance together; others watch",
          "舞厅、吊灯",
          "Ballroom, chandeliers",
          "运动",
        ],
      ],
    ],
    [
      "retro",
      "复古年代",
      "Retro eras",
      [
        [
          "老车站等候",
          "Old railway station",
          "复古火车站候车厅",
          "Vintage railway waiting room",
          "复古旅行服",
          "Vintage travel wear",
          "坐着等待列车",
          "Sit waiting for a train",
          "并排坐着讨论旅行计划",
          "Sit together discussing travel plans",
          "旅行箱、座椅",
          "Luggage, seats",
          "日常",
        ],
        [
          "旧电影院",
          "Old cinema",
          "复古电影院大厅",
          "Vintage cinema foyer",
          "复古休闲服",
          "Retro casual clothing",
          "查看电影票",
          "Inspect a cinema ticket",
          "一起检票等待入场",
          "Check tickets together",
          "电影票、无字海报",
          "Tickets, wordless posters",
          "日常",
        ],
        [
          "胶片相机",
          "Film camera",
          "怀旧街区",
          "Nostalgic neighborhood",
          "复古街装",
          "Retro streetwear",
          "举相机观察取景",
          "Frame a shot with a camera",
          "一人拍照，其他人自然摆姿势",
          "One takes a photo while others pose naturally",
          "胶片相机",
          "Film camera",
          "日常",
        ],
        [
          "古董修理",
          "Antique repair",
          "古董钟表工坊",
          "Antique clock workshop",
          "复古工作服",
          "Vintage work clothes",
          "查看钟表零件",
          "Inspect clock parts",
          "分工整理与检查钟表",
          "Sort and inspect clock parts together",
          "钟表、工具",
          "Clocks, tools",
          "近景",
        ],
      ],
    ],
    [
      "companions",
      "温馨陪伴",
      "Companionship",
      [
        [
          "窗边阅读",
          "Window reading",
          "安静图书室窗边",
          "Quiet library window",
          "舒适居家服",
          "Comfortable indoor clothing",
          "阅读书籍",
          "Read a book",
          "并肩阅读或分享有趣的一页",
          "Read side by side or share an interesting page",
          "书本、座椅",
          "Books, seats",
          "近景",
        ],
        [
          "水族馆漫游",
          "Aquarium visit",
          "大型水族馆隧道",
          "Large aquarium tunnel",
          "休闲旅行服",
          "Casual travel clothes",
          "抬头观看鱼群",
          "Look up at fish",
          "一起仰望游过的鱼群",
          "Watch the fish together",
          "玻璃水槽、鱼群",
          "Glass tank, fish",
          "远景",
        ],
        [
          "雨声小憩",
          "Rainy rest",
          "雨天室内休息区",
          "Indoor lounge on a rainy day",
          "舒适针织服",
          "Comfortable knitwear",
          "坐在窗边听雨",
          "Sit by a window listening to rain",
          "一起坐着听雨聊天",
          "Sit together listening to rain",
          "沙发、窗户",
          "Sofa, window",
          "近景",
        ],
        [
          "花束交换",
          "Flower exchange",
          "花店或花园角落",
          "Flower shop or garden corner",
          "春日休闲服",
          "Spring casual wear",
          "挑选花束",
          "Choose a bouquet",
          "相互赠送花束",
          "Exchange bouquets",
          "花束、花瓶",
          "Bouquets, vases",
          "近景",
        ],
      ],
    ],
    [
      "comedy",
      "轻松喜剧",
      "Comedy",
      [
        [
          "追赶帽子",
          "Runaway hat",
          "有风的公园步道",
          "Windy park path",
          "轻便户外服",
          "Light outdoor clothes",
          "伸手接住被风吹走的帽子",
          "Reach for a windblown hat",
          "一人接帽子，其他人惊讶指向它",
          "One reaches for the hat while others react",
          "帽子、落叶",
          "Hat, leaves",
          "运动",
        ],
        [
          "纸飞机比赛",
          "Paper airplane contest",
          "开阔校园庭院",
          "Open courtyard",
          "日常休闲装",
          "Casual clothes",
          "投掷纸飞机",
          "Launch a paper airplane",
          "各自放飞纸飞机，观察飞行",
          "Launch paper planes and watch them fly",
          "纸飞机",
          "Paper planes",
          "运动",
        ],
        [
          "拼图难题",
          "Puzzle trouble",
          "室内活动桌",
          "Indoor activity table",
          "日常服装",
          "Casual clothes",
          "寻找缺失拼图块",
          "Look for a missing puzzle piece",
          "一起寻找，一人发现拼图就在旁边",
          "Search together; one spots the piece nearby",
          "拼图、桌面",
          "Puzzle, table",
          "近景",
        ],
        [
          "泡泡突袭",
          "Bubble surprise",
          "公园广场",
          "Park plaza",
          "轻便休闲装",
          "Light casual wear",
          "惊喜观察飘来的泡泡",
          "React to floating bubbles",
          "一人吹泡泡，其他人伸手接触",
          "One blows bubbles, others reach toward them",
          "泡泡棒、泡泡",
          "Bubble wand, bubbles",
          "日常",
        ],
      ],
    ],
    [
      "surreal",
      "超现实幻想",
      "Surreal fantasy",
      [
        [
          "微缩花园",
          "Miniature garden",
          "巨型花叶和露珠间的花园",
          "Garden among giant leaves and dew",
          "幻想探险服",
          "Fantasy adventure clothes",
          "观察巨大的露珠",
          "Observe a giant dewdrop",
          "一起探索巨型花叶下的小径",
          "Explore the path beneath giant leaves together",
          "花叶、露珠",
          "Leaves, dew",
          "远景",
        ],
        [
          "倒映天空",
          "Sky reflections",
          "倒映云层的浅水镜面广场",
          "Shallow mirror-water plaza reflecting clouds",
          "轻盈幻想服",
          "Light fantasy clothing",
          "低头观察倒影",
          "Look down at the reflection",
          "并肩走过浅水，观察倒影",
          "Walk together through shallow water",
          "浅水、云层",
          "Shallow water, clouds",
          "远景",
        ],
        [
          "漂浮书页",
          "Floating pages",
          "失重幻想书库",
          "Fantastical zero-gravity library",
          "幻想学者服",
          "Fantasy scholar clothing",
          "伸手接近漂浮书页",
          "Reach toward a floating page",
          "彼此递送漂浮书页",
          "Pass floating pages to one another",
          "书页、书架",
          "Pages, shelves",
          "运动",
        ],
        [
          "云端茶会",
          "Tea above clouds",
          "云端悬浮平台",
          "Floating platform above clouds",
          "幻想礼服",
          "Fantasy formalwear",
          "坐在茶桌前欣赏云海",
          "Sit at a tea table watching clouds",
          "围桌分享茶点",
          "Share tea around a table",
          "稳固茶桌、茶具",
          "Stable tea table, tea set",
          "近景",
        ],
      ],
    ],
  ];
  const pool = themes.flatMap(([cat, z, e, rows]) =>
    rows.map((r, i) => ({
      id: cat + i,
      cat,
      title: T(r[0], r[1]),
      scene: T(r[2], r[3]),
      outfit: T(r[4], r[5]),
      solo: T(r[6], r[7]),
      group: T(r[8], r[9]),
      props: T(r[10], r[11]),
      kind: r[12],
    })),
  );
  const cameras = {
    运动: [
      T(
        "低机位斜向广角，全身动态，保留动作路径",
        "Low diagonal wide angle, full figures, clear action path",
      ),
      T("平视抓拍，宽幅中远景，动作剪影清晰", "Eye-level candid wide shot, readable silhouettes"),
    ],
    近景: [
      T(
        "桌对面或斜侧中近景，手部与道具清楚",
        "Across-table or oblique medium close shot, visible hands and props",
      ),
      T("略高机位中景，前景物件引导视线", "Slightly elevated medium shot, foreground object framing"),
    ],
    日常: [
      T("侧向平视中景，前中后景自然", "Eye-level side medium shot, layered depth"),
      T("斜向广角中景，利用空间引导线", "Oblique medium wide shot, spatial leading lines"),
    ],
    远景: [
      T("低机位环境广角，人物与环境有尺度反差", "Low environmental wide angle, scale contrast"),
      T(
        "高机位环境中远景，人物错位与留白",
        "Elevated environmental shot, staggered figures and negative space",
      ),
    ],
  };
  const lights = {
    sports: [
      T("晴日硬边阳光与地面反射", "Clear daylight and hard-edged shadows"),
      T("下午斜射阳光，动势清楚", "Slanting afternoon sunlight"),
    ],
    nature: [
      T("自然晨光，层次清晰", "Natural morning light"),
      T("暮光与冷色环境影", "Twilight and cool ambient shadows"),
    ],
    festival: [
      T(
        "节庆灯光与环境反射，若为白天则用自然光",
        "Festive light and reflections, natural light if daytime",
      ),
    ],
    future: [
      T("舷窗或设备定向光与环境反射", "Directional window or device light and ambient reflections"),
    ],
    fantasy: [T("来自场景实际光源的局部色光", "Localized colored light from actual scene sources")],
    surreal: [
      T("由幻想空间规则决定的统一光照", "Coherent light following the fantastical spatial rule"),
    ],
    default: [
      T("自然散射光，保留明确接触阴影", "Natural diffuse light, defined contact shadows"),
      T("窗光或街道定向光，统一人物与背景曝光", "Directional window or street light, unified exposure"),
      T(
        "冷暖环境色反射，不默认美容补光",
        "Cool-warm environmental reflections, no automatic beauty fill",
      ),
    ],
  };
  const variants = [
    T("捕捉事情刚要发生的一刻", "Capture the instant just before the event"),
    T("捕捉动作的自然中间瞬间", "Capture a natural mid-action moment"),
    T("捕捉事件刚结束后的小反应", "Capture a small reaction just after the event"),
  ];
  const hooks = [
    T(
      "用一个明确的视觉焦点和非对称留白组织画面",
      "Use one clear focal point and asymmetric negative space",
    ),
    T("用前景框景与尺度反差建立空间", "Use foreground framing and scale contrast"),
    T("让角色互动与道具形成清晰视线引导", "Let interaction and props guide the eye"),
    T(
      "用一个与场景相符的重复形状形成视觉节奏",
      "Use a repeated scene-specific shape for visual rhythm",
    ),
  ];
  const open = () => ["open", "experiment"].includes(s.values._bb221?.mode);
  const state = () => {
    let d = s.values._director227;
    if (!d || typeof d !== "object" || Array.isArray(d))
      d = s.values._director227 = {
        on: true,
        theme: "all",
        outfit: "inherit",
        freedom: "directed",
        recent: [],
        card: null,
      };
    if (!Array.isArray(d.recent)) d.recent = [];
    return d;
  };
  const enabled = () => open() && state().on !== false;
  const format = () =>
    [
      "chekiDraw",
      "crimsonCalligraphy",
      "candyDecora",
      "sheet",
      "idcard",
      "merch",
      "papercraft",
      "sticker",
    ].includes(s.style) ||
    /图鉴|三视图|手办|贴纸|拍立得|海报|卡牌|桌搭|徽章|立绘设定|像素界面/.test(
      s.styles.find((x) => x.id === s.style)?.name || "",
    );
  function locks() {
    let rows = fields()
      .filter(([k]) => s.locks[k] && s.values[k])
      .map(([k, l, p]) => ({
        key: k,
        label: l,
        z: trans(k, p, "zh") || s.values[k],
        e: trans(k, p, "en") || s.values[k],
      }));
    let m = s.values._modules223 || {};
    if (DW223.modules[s.style])
      for (const k of ["scene", "composition", "action", "prop", "decor"])
        if (s.locks["mod223_" + k] && m[k]) {
          const row = Object.values(DW223.modules)
            .flatMap((x) => x[k])
            .find((x) => x.z === m[k]);
          rows.push({
            key: k,
            label: { scene: "场景", composition: "构图", action: "动作", prop: "道具", decor: "装饰" }[
              k
            ],
            z: m[k],
            e: row?.e || m[k],
          });
        }
    return rows;
  }
  const policy = () => {
    let d = state();
    if (s.style === PRESENCE3081_ID) {
      if (s.locks.outfit) return /授权/.test(s.values.outfit || "") ? "locked" : "classic";
      if (!d.presenceAuthorized) return "classic";
    }
    if (s.locks.outfit || (s.style === "candyDecora" && s.locks.candyOutfit)) return "locked";
    return d.outfit === "classic" ? "classic" : d.outfit === "creative" ? "creative" : "adaptive";
  };
  function constraintSignature() {
    return JSON.stringify([
      state().theme,
      policy(),
      roles().map((x) => x.id),
      s.style,
      locks().map((x) => [x.key, x.z]),
      s.layout,
      s.ratio,
      state().freedom,
      s.values._bb221?.seed?.nonce,
    ]);
  }
  function draw() {
    let d = state(),
      ls = locks(),
      p = policy();
    let candidates = pool.filter((x) => d.theme === "all" || x.cat === d.theme);
    if (s.style === PRESENCE3081_ID && d.theme === "all")
      candidates = candidates.filter((x) => !["fantasy", "future", "surreal"].includes(x.cat));
    let outfitLock = ls.find((x) => ["outfit", "candyOutfit"].includes(x.key));
    let classic =
      p === "classic" || (p === "locked" && /经典|原设|original|signature/i.test(outfitLock?.z || ""));
    if (classic) candidates = candidates.filter((x) => x.kind !== "运动");
    // Native or modular content locks are authoritative. Avoid pretending arbitrary text can be semantically validated offline.
    let sceneLock = ls.find((x) => x.key === "scene" || /场景/.test(x.label));
    let content = ls.filter(
      (x) =>
        [
          "action",
          "prop",
          "decor",
          "pose",
          "mido",
          "elumi",
          "single",
          "duo",
          "group",
          "dwProp",
          "pxProp",
        ].includes(x.key) || /动作|道具|互动|姿势/.test(x.label),
    );
    let frameLock = ls.some(
      (x) => ["composition", "camera", "shot"].includes(x.key) || /构图|景别|镜头/.test(x.label),
    );
    let lightLock = ls.some((x) => x.key === "light" || /光线|天气|主光/.test(x.label));
    let sceneMatched = false;
    if (sceneLock) {
      const rules = [
        [/沙滩|海滩|beach/i, /沙滩|海滩|beach/i],
        [/海岸|海边|滨海|seaside|coast/i, /海岸|海边|滨海|沙滩|coast|beach|seaside/i],
        [/雪山|滑雪|ski/i, /雪山|滑雪|ski/i],
        [/花园|garden/i, /花园|温室|garden|greenhouse/i],
        [/公园|park/i, /公园|草坪|park/i],
        [/图书|书库|library/i, /图书|书库|library/i],
        [/便利店|convenience/i, /便利店|convenience/i],
        [/车站|站台|station/i, /车站|站台|station|tram/i],
        [/厨房|kitchen/i, /厨房|kitchen/i],
        [/室内休息|lounge/i, /室内休息|lounge/i],
        [/城市街道|都市街道|city street|urban street/i, /城市|街区|都市|urban|city|neighborhood/i],
      ];
      let rule = rules.find(([a]) => a.test(sceneLock.z));
      let matched = candidates.filter(
        (x) => x.scene[0] === sceneLock.z || (rule && rule[1].test(x.scene.join(" "))),
      );
      if (matched.length) {
        candidates = matched;
        sceneMatched = true;
      }
    }
    if (frameLock && ls.some((x) => /面部特写|胸像|close.up|headshot/i.test(x.z + " " + x.e))) {
      let safe = candidates.filter((x) => x.kind === "近景" || x.kind === "日常");
      if (safe.length) candidates = safe;
      else content.push({ key: "frame" });
    }
    let adaptive =
      content.length > 0 || (sceneLock && !sceneMatched) || (p === "locked" && !classic) || format();
    candidates = safeDrawPool("action", candidates, (x) =>
      (s.selected.length === 1 ? x.solo : x.group)?.join(" "),
    );
    let recent = new Set(d.recent.map((x) => x.id));
    let fresh = candidates.filter((x) => !recent.has(x.id));
    if (!fresh.length) fresh = candidates.filter((x) => x.id !== d.card?.id);
    if (!fresh.length) fresh = candidates;
    let notCat = fresh.filter((x) => x.cat !== d.card?.cat);
    let event =
      pick(notCat.length ? notCat : fresh) || pick(pool.filter((x) => !classic || x.kind !== "运动"));
    d.card = {
      ...event,
      adaptive: adaptive || !candidates.length,
      sceneLock: !!sceneLock,
      frameLock,
      lightLock,
      camera: pick(cameras[event.kind]),
      light: pick(lights[event.cat] || lights.default),
      moment: pick(variants),
      hook: pick(hooks),
      nonce: Math.random().toString(36).slice(2, 10),
      sig: constraintSignature(),
    };
    d.recent.unshift({ id: event.id, cat: event.cat });
    d.recent = d.recent.slice(0, 20);
    return d.card;
  }
  function current() {
    let d = state();
    return d.card?.sig === constraintSignature() && d.card?.title ? d.card : draw();
  }

  makeRecord = function () {
    let r = previous.makeRecord();
    if (enabled()) {
      let c = current();
      r.label =
        roles()
          .map((x) => x.name)
          .join("＋") +
        " · 导演 · " +
        c.title[0];
      r.config = snapshot();
    }
    return r;
  };
  function nextSeed() {
    let x = s.values._bb221;
    let tier = x.tier;
    if (x.mode === "experiment") tier = "rare";
    else if (!["daily", "wow", "rare"].includes(tier)) {
      let r = Math.random() * 100;
      tier = r < x.rare ? "rare" : r < x.rare + x.wow ? "wow" : "daily";
    }
    let v,
      rec = Array.isArray(x.recent) ? x.recent : [];
    for (let i = 0; i < 200; i++) {
      v = {
        w: Math.floor(Math.random() * 12),
        c: Math.floor(Math.random() * 12),
        e: Math.floor(Math.random() * 10),
        tier,
        nonce: Math.random().toString(36).slice(2, 10),
      };
      if (!rec.includes([s.style, v.w, v.c, v.e].join("|"))) break;
    }
    if (x.mode === "experiment") v.study = pick([0, 1, 2, 3, 4, 5].filter((i) => i !== x.seed?.study));
    x.seed = v;
    x.recent = [[s.style, v.w, v.c, v.e].join("|"), ...rec].slice(0, 20);
  }
  roll = function (one) {
    if (one || !enabled()) return previous.roll(one);
    nextSeed();
    draw();
    s.history.unshift(makeRecord());
    s.history = s.history.slice(0, 30);
    render();
    status("已抽取新情景；角色、画风及显式锁定项保持。");
  };
  function setup() {
    if ($("director227")) return;
    let p = el("div", null, "panel");
    p.id = "director227";
    p.innerHTML = `<div class="sectionhead"><h2>无限情景导演 · v2.27</h2><span class="pill">事件优先</span></div><p class="muted">画风与例图内容分离；先选事件，再联动动作、服装、道具、镜头。生成式盲盒 / 视觉实验适用。</p><div class="checkboxline spaced"><input type="checkbox" id="d227On"><label for="d227On">使用新版导演（关闭恢复原盲盒）</label></div><div id="d227Controls"><div class="fields spaced"><div><label class="label" for="d227Theme">题材池</label><select id="d227Theme"></select></div><div><label class="label" for="d227Outfit">服装权限</label><select id="d227Outfit"><option value="inherit">尊重当前服装锁定</option><option value="classic">经典原装</option><option value="adaptive">情景适配换装（解锁原服装）</option><option value="creative">原创情景换装（解锁原服装）</option></select></div><div class="wide"><label class="label" for="d227Freedom">创意范围</label><select id="d227Freedom"><option value="directed">事件导演 · 具体联动</option><option value="open">无限原创 · 允许模型拓展事件</option></select></div></div><div class="actions spaced"><button class="primary fill" id="d227Draw">✦ 抽取全新情景</button><button id="d227Copy">复制完整配方</button></div><div id="d227Preview" class="hint"></div><small id="d227Recent"></small></div>`;
    $("blind221").after(p);
    let q = $("d227Theme");
    for (const [id, name] of [["all", "全部题材"], ...themes]) {
      let o = el("option", name);
      o.value = id;
      q.append(o);
    }
    $("d227On").onchange = (e) => {
      state().on = e.target.checked;
      render();
    };
    q.onchange = (e) => {
      state().theme = e.target.value;
      draw();
      render();
    };
    $("d227Outfit").onchange = (e) => {
      let d = state();
      d.outfit = e.target.value;
      if (s.style === PRESENCE3081_ID) d.presenceAuthorized = true;
      if (["adaptive", "creative", "classic"].includes(d.outfit)) {
        s.locks.outfit = false;
        s.locks.candyOutfit = false;
      }
      draw();
      render();
    };
    $("d227Freedom").onchange = (e) => {
      state().freedom = e.target.value;
      draw();
      render();
    };
    $("d227Draw").onclick = () => roll();
    $("d227Copy").onclick = () => $("copy").click();
  }
  render = function () {
    previous.render();
    setup();
    let d = state(),
      on = enabled();
    $("director227").hidden = !open();
    $("d227On").checked = d.on !== false;
    $("d227Controls").hidden = !on;
    $("d227Theme").value = d.theme;
    $("d227Outfit").value = d.outfit;
    $("d227Freedom").value = d.freedom;
    if (on) {
      let c = current();
      $("d227Preview").textContent = s.values._bb221.secret
        ? "已抽取情景，开启提示词预览可查看。"
        : (c.adaptive ? "兼容锁定项的创意方向：" : "当前情景：") +
          c.title[0] +
          " · " +
          (c.adaptive ? "由模型根据锁定条件适配" : c.scene[0] + " · " + c.camera[0]);
      $("d227Recent").textContent =
        "共享池 " +
        pool.length +
        " 个事件 / " +
        themes.length +
        " 类；最近 " +
        d.recent.length +
        " 条事件记录（候选不足时允许重复）。" +
        (policy() === "locked" ? " 当前服装仍锁定；选择情景换装可解锁。" : "");
      $("bbModeNote221").textContent =
        "新版情景导演已启用：事件联动场景、动作和镜头；原有锁定条件优先。关闭导演可恢复原始抽卡。";
      $("summary").textContent = roles().length + "人 · " + s.ratio + " · 情景导演";
    }
    persist();
  };

  render();
  // Expose only diagnostics for repeatable offline tests.
  window.__director227 = { pool, themes, draw, current, state, locks, policy, enabled };
})();
