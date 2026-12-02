export const NKUST_CAMPUSES = [
  {
    id: 'jiangong',
    nameZh: '建工校區',
    nameEn: 'Jiangong Campus',
    addressZh: '807618 高雄市三民區建工路415號',
    addressEn: 'No. 415, Jiangong Rd., Sanmin Dist., Kaohsiung 807618',
    phone: '07-381-4526'
  },
  {
    id: 'first',
    nameZh: '第一校區',
    nameEn: 'First Campus',
    addressZh: '824005 高雄市燕巢區大學路1號',
    addressEn: 'No. 1, University Rd., Yanchao Dist., Kaohsiung 824005',
    phone: '07-601-1000'
  },
  {
    id: 'nanzi',
    nameZh: '楠梓校區',
    nameEn: 'Nanzi Campus',
    addressZh: '811213 高雄市楠梓區海專路142號',
    addressEn: 'No. 142, Haizhuan Rd., Nanzi Dist., Kaohsiung 811213',
    phone: '07-361-7141'
  },
  {
    id: 'yanchao',
    nameZh: '燕巢校區',
    nameEn: 'Yanchao Campus',
    addressZh: '824004 高雄市燕巢區深中路58號',
    addressEn: 'No. 58, Shenzhong Rd., Yanchao Dist., Kaohsiung 824004',
    phone: '07-381-4526'
  },
  {
    id: 'qijin',
    nameZh: '旗津校區',
    nameEn: 'Qijin Campus',
    addressZh: '805301 高雄市旗津區中洲三路482號',
    addressEn: 'No. 482, Zhongzhou 3rd Rd., Qijin Dist., Kaohsiung 805301',
    phone: '07-810-0888'
  }
];

export const NKUST_DEPARTMENTS = [
  '資訊管理系',
  '電機工程系',
  '電子工程系',
  '機械工程系',
  '智慧商務系',
  '企業管理系',
  '財務金融系',
  '環境與安全衛生工程系',
  '海洋環境工程系',
  '航運管理系',
  '工業工程與管理系',
  '外語教育與應用系'
];

export const EMISSION_FACTORS = {
  electricityPerKwh: 0.467,
  carPerPkm: 0.104,
  busPerPkm: 0.04,
  paperBentoBox: 0.48,
  disposableChopsticks: 0.05
};

export const BUS_STATIONS = {
  BUS_JG_F1: { code: 'BUS-JG', nameZh: '建工校區發車站', nameEn: 'Jiangong Shuttle Stop', originCampus: '建工校區' },
  BUS_F1_YC: { code: 'BUS-F1', nameZh: '第一校區發車站', nameEn: 'First Campus Shuttle Stop', originCampus: '第一校區' },
  BUS_NZ_JG: { code: 'BUS-NZ', nameZh: '楠梓校區發車站', nameEn: 'Nanzi Shuttle Stop', originCampus: '楠梓校區' },
  BUS_YC_JG: { code: 'BUS-YC', nameZh: '燕巢校區發車站', nameEn: 'Yanchao Shuttle Stop', originCampus: '燕巢校區' },
  BUS_CJ_NZ: { code: 'BUS-CJ', nameZh: '旗津校區發車站', nameEn: 'Qijin Shuttle Stop', originCampus: '旗津校區' }
};

export const PLATE_MACHINES = {
  'PLATE-M01': { code: 'PLATE-M01', nameZh: '建工校區餐廳 AI 餐盤機 01 號', nameEn: 'Jiangong Cafeteria AI Plate Machine 01', campus: '建工校區' },
  'PLATE-M02': { code: 'PLATE-M02', nameZh: '第一校區餐廳 AI 餐盤機 02 號', nameEn: 'First Campus Cafeteria AI Plate Machine 02', campus: '第一校區' },
  'PLATE-M03': { code: 'PLATE-M03', nameZh: '楠梓校區餐廳 AI 餐盤機 03 號', nameEn: 'Nanzi Cafeteria AI Plate Machine 03', campus: '楠梓校區' },
  'PLATE-M04': { code: 'PLATE-M04', nameZh: '燕巢校區餐廳 AI 餐盤機 04 號', nameEn: 'Yanchao Cafeteria AI Plate Machine 04', campus: '燕巢校區' },
  'PLATE-M05': { code: 'PLATE-M05', nameZh: '旗津校區餐廳 AI 餐盤機 05 號', nameEn: 'Qijin Cafeteria AI Plate Machine 05', campus: '旗津校區' }
};

export const BUS_DESTINATIONS = [
  { id: 'jiangong', nameZh: '建工校區', nameEn: 'Jiangong Campus' },
  { id: 'first', nameZh: '第一校區', nameEn: 'First Campus' },
  { id: 'nanzi', nameZh: '楠梓校區', nameEn: 'Nanzi Campus' },
  { id: 'yanchao', nameZh: '燕巢校區', nameEn: 'Yanchao Campus' },
  { id: 'qijin', nameZh: '旗津校區', nameEn: 'Qijin Campus' },
  { id: 'mrt_houyi', nameZh: '捷運後驛站', nameEn: 'MRT Houyi Station' },
  { id: 'mrt_qingpu', nameZh: '捷運青埔站', nameEn: 'MRT Qingpu Station' },
  { id: 'mrt_nanzih', nameZh: '捷運楠梓科技園區站', nameEn: 'MRT Nanzih Tech Park' }
];

export const ROUTE_DISTANCES_KM = {
  '建工校區->建工校區': 3,
  '建工校區->第一校區': 15,
  '建工校區->楠梓校區': 11,
  '建工校區->燕巢校區': 18,
  '建工校區->旗津校區': 16,
  '建工校區->捷運後驛站': 3.5,
  '建工校區->捷運青埔站': 12,
  '建工校區->捷運楠梓科技園區站': 10,
  '第一校區->建工校區': 15,
  '第一校區->楠梓校區': 9,
  '第一校區->燕巢校區': 6,
  '第一校區->旗津校區': 24,
  '第一校區->捷運青埔站': 4,
  '楠梓校區->建工校區': 11,
  '楠梓校區->第一校區': 9,
  '楠梓校區->燕巢校區': 14,
  '楠梓校區->旗津校區': 20,
  '楠梓校區->捷運楠梓科技園區站': 3,
  '燕巢校區->建工校區': 18,
  '燕巢校區->第一校區': 6,
  '燕巢校區->楠梓校區': 14,
  '燕巢校區->旗津校區': 27,
  '旗津校區->建工校區': 16,
  '旗津校區->楠梓校區': 20,
  '旗津校區->第一校區': 24
};

export const AVATAR_PRESETS = [
  { id: 'otter', nameZh: '減碳水獺', nameEn: 'Eco Otter', bg: '#d8efe3' },
  { id: 'owl', nameZh: '夜讀貓頭鷹', nameEn: 'Study Owl', bg: '#e3ecfb' },
  { id: 'shiba', nameZh: '節能柴柴', nameEn: 'Green Shiba', bg: '#faecd6' },
  { id: 'turtle', nameZh: '淨灘綠蠵龜', nameEn: 'Sea Turtle', bg: '#d5f3ec' },
  { id: 'fox', nameZh: '森林小狐狸', nameEn: 'Forest Fox', bg: '#fde8df' },
  { id: 'sloth', nameZh: '慢活樹懶', nameEn: 'Chill Sloth', bg: '#ece8f8' },
  { id: 'bot', nameZh: 'AI 小綠機器人', nameEn: 'Eco AI Bot', bg: '#dcf4e6' },
  { id: 'sprout', nameZh: '永續小樹芽', nameEn: 'Campus Sprout', bg: '#e8f5d6' }
];

export const FORBIDDEN_NICKNAME_WORDS = [
  '幹', '靠北', '靠腰', '白痴', '智障', '垃圾', '去死', '媽的', '婊', '賤',
  'fuck', 'shit', 'bitch', 'asshole', 'admin', 'system', 'root', '官方', '管理員'
];

export const FIRST_DAY_TASK = {
  id: 'TASK_DAY1_AI_WASTE',
  titleZh: '向 AI 助手詢問身邊待丟棄物品的處理方式',
  titleEn: 'Ask the AI Assistant how to dispose of an item near you',
  descZh: '透過文字或上傳照片詢問目前需要丟棄的物品該如何分類與處理，由 AI 判斷完成。',
  descEn: 'Ask via text or photo how to sort and dispose of an item near you.',
  points: 40,
  carbon: 0.25,
  isFirstDayTask: true
};

export const DAILY_TASKS_POOL = [
  { id: 'T01', titleZh: '自備環保杯購買飲品', titleEn: 'Use a reusable cup for drinks', points: 15, carbon: 0.06, keywords: ['杯', '飲料', '手搖', '環保杯', 'cup', 'tumbler'] },
  { id: 'T02', titleZh: '以走樓梯取代搭乘電梯（3層以上）', titleEn: 'Take stairs instead of elevator (3+ floors)', points: 15, carbon: 0.05, keywords: ['樓梯', '電梯', '樓', '階梯', 'stairs'] },
  { id: 'T03', titleZh: '消費使用雲端載具不列印紙本發票', titleEn: 'Use e-invoice instead of paper receipt', points: 10, carbon: 0.02, keywords: ['載具', '發票', '條碼', '雲端', 'invoice'] },
  { id: 'T04', titleZh: '講義與報告採用雙面列印或無紙化閱讀', titleEn: 'Double-sided printing or digital reading', points: 15, carbon: 0.08, keywords: ['雙面', '列印', '無紙', '平板', 'pdf', '講義'] },
  { id: 'T05', titleZh: '外帶餐點主動拒絕索取免洗筷與塑膠袋', titleEn: 'Refuse disposable chopsticks and plastic bags', points: 15, carbon: 0.07, keywords: ['免洗筷', '塑膠袋', '外帶', '袋', '餐具'] },
  { id: 'T06', titleZh: '享用一餐無紅肉低碳蔬食餐', titleEn: 'Have one plant-based low-carbon meal', points: 25, carbon: 0.65, keywords: ['蔬食', '素食', '蔬菜', '豆腐', 'salad', 'vegan'] },
  { id: 'T07', titleZh: '使用校園飲水機裝水，不買瓶裝水', titleEn: 'Refill water bottle instead of buying bottled water', points: 15, carbon: 0.12, keywords: ['飲水機', '水壺', '裝水', '水', 'water'] },
  { id: 'T08', titleZh: '離開座位超過 15 分鐘時關閉螢幕或讓電腦休眠', titleEn: 'Put computer to sleep when away 15+ mins', points: 12, carbon: 0.06, keywords: ['螢幕', '電腦', '休眠', '關機', 'sleep'] },
  { id: 'T09', titleZh: '將洗淨後的鋁箔包與寶特瓶壓扁再回收', titleEn: 'Rinse and flatten bottles/cartons before recycling', points: 15, carbon: 0.09, keywords: ['鋁箔包', '寶特瓶', '壓扁', '回收', '瓶'] },
  { id: 'T10', titleZh: '使用可重複清洗的抹布取代抽取式紙巾擦桌', titleEn: 'Use reusable cloth instead of paper towels', points: 10, carbon: 0.03, keywords: ['抹布', '擦', '紙巾', '衛生紙', 'cloth'] },
  { id: 'T11', titleZh: '手機與筆電充飽電後立刻拔除充電器插頭', titleEn: 'Unplug charger right after device is fully charged', points: 10, carbon: 0.04, keywords: ['插頭', '充電器', '拔', '充飽', 'charger'] },
  { id: 'T12', titleZh: '選擇步行或騎乘 YouBike 完成 1 公里內移動', titleEn: 'Walk or ride YouBike for trips under 1 km', points: 20, carbon: 0.17, keywords: ['走路', '步行', 'youbike', '腳踏車', '單車'] },
  { id: 'T13', titleZh: '整理電腦雲端硬碟並刪除重複冗餘檔案', titleEn: 'Clean up redundant cloud storage files', points: 12, carbon: 0.03, keywords: ['雲端', '硬碟', '刪除', '檔案', 'cloud'] },
  { id: 'T14', titleZh: '自備環保購物袋採買日用品', titleEn: 'Bring a reusable tote bag when shopping', points: 15, carbon: 0.06, keywords: ['購物袋', '環保袋', '帆布袋', '採買', 'bag'] },
  { id: 'T15', titleZh: '購買即期惜食商品避免食物浪費', titleEn: 'Buy discounted near-expiry food to reduce waste', points: 20, carbon: 0.35, keywords: ['即期', '惜食', '友善食光', '打折', '食物'] },
  { id: 'T16', titleZh: '確認冷氣溫度設定在 26°C 以上並搭配循環扇', titleEn: 'Set AC at 26°C+ paired with circulating fan', points: 15, carbon: 0.18, keywords: ['冷氣', '26', '27', '28', '電扇', '循環扇'] },
  { id: 'T17', titleZh: '將未用完的乾淨影印紙背面收為計算紙', titleEn: 'Reuse single-sided scrap paper for notes', points: 10, carbon: 0.04, keywords: ['影印紙', '計算紙', '背面', '草稿', '廢紙'] },
  { id: 'T18', titleZh: '點餐時先評估食量，吃完不留廚餘', titleEn: 'Finish meal with zero food waste', points: 18, carbon: 0.25, keywords: ['吃完', '廚餘', '光盤', '點餐', 'food'] },
  { id: 'T19', titleZh: '向一位同學分享今天的校園減碳小知識', titleEn: 'Share one campus eco tip with a classmate', points: 12, carbon: 0.02, keywords: ['同學', '分享', '朋友', '減碳', '知識'] },
  { id: 'T20', titleZh: '縮短淋浴熱水使用時間 3 分鐘', titleEn: 'Shorten hot shower by 3 minutes', points: 15, carbon: 0.14, keywords: ['洗澡', '淋浴', '熱水', '分鐘', 'shower'] },
  { id: 'T21', titleZh: '將廢電池或廢光碟帶至校內指定回收桶', titleEn: 'Drop off used batteries at campus recycling bin', points: 20, carbon: 0.10, keywords: ['電池', '光碟', '回收桶', '回收箱', 'battery'] },
  { id: 'T22', titleZh: '一天不使用一次性濕紙巾或卸妝棉片', titleEn: 'Skip disposable wet wipes today', points: 10, carbon: 0.03, keywords: ['濕紙巾', '棉片', '手帕', '毛巾', 'wipe'] },
  { id: 'T23', titleZh: '自然採光足夠時關閉室內照明燈具', titleEn: 'Use natural daylight instead of artificial lights', points: 15, carbon: 0.12, keywords: ['採光', '關燈', '自然光', '窗戶', 'light'] },
  { id: 'T24', titleZh: '購買在地當季水果取代進口水果', titleEn: 'Choose local seasonal fruit over imported', points: 18, carbon: 0.22, keywords: ['水果', '在地', '當季', '台灣', 'fruit'] },
  { id: 'T25', titleZh: '清理電子信箱冗餘廣告信件降低伺服器耗能', titleEn: 'Unsubscribe and delete junk emails', points: 10, carbon: 0.02, keywords: ['信箱', '信件', '垃圾信', '訂閱', 'email'] },
  { id: 'T26', titleZh: '使用可替換筆芯的原子筆取代拋棄式文具', titleEn: 'Use refillable pens instead of disposable ones', points: 12, carbon: 0.04, keywords: ['筆芯', '原子筆', '文具', '替換', 'pen'] },
  { id: 'T27', titleZh: '購買飲品不索取塑膠吸管與杯套', titleEn: 'Skip plastic straws and single-use cup sleeves', points: 12, carbon: 0.04, keywords: ['吸管', '杯套', '飲料', '就口', 'straw'] },
  { id: 'T28', titleZh: '以圖書館借閱取代購買僅讀一次的新書', titleEn: 'Borrow a book from the library instead of buying new', points: 20, carbon: 0.30, keywords: ['圖書館', '借書', '借閱', '書', 'library'] },
  { id: 'T29', titleZh: '協助把走廊或茶水間未分類的回收物歸位', titleEn: 'Sort misplaced recyclables in common areas', points: 18, carbon: 0.08, keywords: ['分類', '回收', '茶水間', '走廊', '歸位'] },
  { id: 'T30', titleZh: '出門前關閉延長線開關消除待機耗電', titleEn: 'Turn off power strip switches to stop standby drain', points: 15, carbon: 0.11, keywords: ['延長線', '待機', '電源', '開關', 'switch'] },
  { id: 'T31', titleZh: '優先選擇具備環保標章或再生材質的日用品', titleEn: 'Pick eco-labeled or recycled-material supplies', points: 15, carbon: 0.09, keywords: ['環保標章', '再生', '標章', '日用品', 'eco'] },
  { id: 'T32', titleZh: '在減碳社群分享一篇今日環保行動紀錄', titleEn: 'Share an eco action post in Community', points: 15, carbon: 0.05, keywords: ['社群', '分享', '貼文', '動態', 'post'] }
];

export const CONVENIENCE_STORES = [
  '7-ELEVEN 高科建工門市',
  '全家便利商店 高科第一店',
  '萊爾富 高市海專門市',
  '7-ELEVEN 燕巢大學門市',
  '全家便利商店 旗津中洲店'
];

export const SHOP_ITEMS_SEED = [
  {
    id: 'ITEM_TISSUE',
    nameZh: '永續竹漿抽取式衛生紙（1包）',
    nameEn: 'Eco Bamboo Facial Tissue (1 Pack)',
    categoryZh: '生活日用',
    categoryEn: 'Daily Goods',
    pointsCost: 50,
    stock: 48,
    redeemWindowZh: '兌換後 14 天內至指定超商取貨',
    redeemWindowEn: 'Pick up at selected store within 14 days',
    descriptionZh: '100% 再生竹纖維製造、無漂白螢光劑，校園宿舍必備消耗品。',
    descriptionEn: '100% unbleached bamboo pulp tissue for daily dorm life.',
    color: '#256343'
  },
  {
    id: 'ITEM_CUTLERY',
    nameZh: '304 不鏽鋼環保餐具組',
    nameEn: '304 Stainless Cutlery Set',
    categoryZh: '減塑餐具',
    categoryEn: 'Eco Tableware',
    pointsCost: 110,
    stock: 25,
    redeemWindowZh: '兌換後 30 天內超商取貨',
    redeemWindowEn: 'Pick up within 30 days',
    descriptionZh: '含筷子、湯匙、叉子與可水洗帆布收納袋。',
    descriptionEn: 'Includes chopsticks, spoon, fork, and washable canvas pouch.',
    color: '#2d6a4f'
  },
  {
    id: 'ITEM_COFFEE',
    nameZh: '超商現煮美式咖啡兌換券',
    nameEn: 'Convenience Store Americano Voucher',
    categoryZh: '飲品優惠',
    categoryEn: 'Beverage',
    pointsCost: 60,
    stock: 60,
    redeemWindowZh: '兌換後 30 天內於選定超商門市使用',
    redeemWindowEn: 'Valid 30 days at chosen convenience store',
    descriptionZh: '搭配自備環保杯購買可同時實踐減塑生活。',
    descriptionEn: 'Great morning boost. Pair with your reusable cup.',
    color: '#8b5e34'
  },
  {
    id: 'ITEM_TOTE',
    nameZh: '高科永續校園帆布手提袋',
    nameEn: 'NKUST Eco Canvas Tote Bag',
    categoryZh: '校園周邊',
    categoryEn: 'Campus Merch',
    pointsCost: 120,
    stock: 18,
    redeemWindowZh: '兌換後 30 天內至選定超商領取',
    redeemWindowEn: 'Pick up within 30 days',
    descriptionZh: '厚磅有機棉帆布袋，可裝 A4 課本與筆電。',
    descriptionEn: 'Heavyweight organic cotton tote fitting A4 textbooks.',
    color: '#1b4332'
  },
  {
    id: 'ITEM_NOTEBOOK',
    nameZh: '再生紙線圈筆記本',
    nameEn: 'Recycled Paper Spiral Notebook',
    categoryZh: '文具用品',
    categoryEn: 'Stationery',
    pointsCost: 45,
    stock: 35,
    redeemWindowZh: '兌換後 21 天內至選定超商領取',
    redeemWindowEn: 'Pick up within 21 days',
    descriptionZh: '採用消費後回收再生紙漿製作，護眼米黃紙色。',
    descriptionEn: 'Made from post-consumer recycled pulp.',
    color: '#4f772d'
  },
  {
    id: 'ITEM_TUMBLER',
    nameZh: '雙層隔熱隨行環保杯',
    nameEn: 'Double-Wall Eco Tumbler',
    categoryZh: '減塑餐具',
    categoryEn: 'Eco Tableware',
    pointsCost: 180,
    stock: 15,
    redeemWindowZh: '兌換後 30 天內超商取貨',
    redeemWindowEn: 'Pick up within 30 days',
    descriptionZh: '500ml 輕量化杯身，適用校園飲水機與外帶飲品。',
    descriptionEn: 'Lightweight 500ml insulated tumbler.',
    color: '#2a6f97'
  }
];

export const NEWS_ITEMS = [
  {
    id: 'NEWS_BEACH',
    tagZh: '淨灘活動',
    tagEn: 'Beach Cleanup',
    date: '2026-12-01',
    titleZh: '旗津海岸淨灘永續日報名開跑',
    titleEn: 'Qijin Coastal Beach Cleanup Day Open',
    summaryZh: '本週六上午與高科大學生社團前往旗津淨灘，守護海洋生態。',
    summaryEn: 'Join NKUST student clubs this Saturday at Qijin Beach.',
    image: 'images/beach-cleanup.jpg'
  },
  {
    id: 'NEWS_BUS',
    tagZh: '綠色通勤',
    tagEn: 'Green Transit',
    date: '2026-11-28',
    titleZh: '五大校區接駁校車 QR 掃碼上線',
    titleEn: 'Inter-Campus Shuttle QR Check-In Live',
    summaryZh: '搭乘校區接駁車掃描 QR 並選擇目的地，自動換算路線減碳量。',
    summaryEn: 'Scan shuttle QR codes and select destination to log carbon savings.',
    image: 'images/scene-bus.jpg'
  },
  {
    id: 'NEWS_AI',
    tagZh: 'AI 新功能',
    tagEn: 'AI Feature',
    date: '2026-11-24',
    titleZh: 'AI 教室省電與實體餐盤辨識機啟用',
    titleEn: 'AI Room Power & Smart Plate Machine Launched',
    summaryZh: '支援離室 3 秒省電錄影與餐盤機器掃碼辨識，即時回饋點數。',
    summaryEn: 'Verify 3-second switch-off clips and smart plate machine check-ins.',
    image: 'images/scene-power.jpg'
  },
  {
    id: 'NEWS_SHOP',
    tagZh: '商城好禮',
    tagEn: 'Eco Shop',
    date: '2026-11-20',
    titleZh: '點數商城新上架衛生紙與咖啡券',
    titleEn: 'Eco Tissue & Coffee Vouchers Added to Shop',
    summaryZh: '累積減碳點數即可兌換日常好禮，並於高科周邊超商取貨。',
    summaryEn: 'Redeem points and pick up at nearby convenience stores.',
    image: 'images/tile-shop.jpg'
  }
];
