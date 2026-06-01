export const GAME_CONFIG = {
  MAP_WIDTH: 3200,
  GROUND_HEIGHT_RATIO: 0.76,
  MAX_ENTITIES: 80,
  PLAYER_STATUE_X: 180,
  AI_STATUE_X: 3020,
  MINE_POSITIONS: [720, 1600, 2480], // Contested mine at center x=1600!
  MINE_CAPACITY_INITIAL: Infinity,
  BASE_STATUE_HP: 1000,
  STARTING_GOLD: 350,
  STARTING_POP_CAP: 20,
  AGGRO_RANGE: 550
};

export const UNIT_STATS = {
  miner: {
    hp: 80, damage: 5, range: 30, cooldown: 1.0, speed: 2.2, cost: 150, pop: 1, height: 50, thickness: 3.5, headRadius: 8,
    name: "Miner", desc: "Đào vàng ở các mỏ và đem về căn cứ. Tránh giao tranh nếu bị tấn công."
  },
  swordsman: {
    hp: 120, damage: 15, range: 45, cooldown: 0.8, speed: 2.5, cost: 120, pop: 1, height: 52, thickness: 4.0, headRadius: 8.5,
    name: "Swordsman", desc: "Quân cận chiến cơ bản, cơ động tốt và giá rẻ."
  },
  spearman: {
    hp: 150, damage: 20, range: 80, cooldown: 1.2, speed: 2.0, cost: 175, pop: 1, height: 54, thickness: 4.0, headRadius: 8.5,
    name: "Spearman", desc: "Sử dụng giáo dài, tầm đánh trung, phòng thủ kiên cố."
  },
  archer: {
    hp: 80, damage: 12, range: 380, cooldown: 1.6, speed: 2.1, cost: 200, pop: 1, height: 50, thickness: 3.5, headRadius: 8,
    name: "Archer", desc: "Bắn tên tầm xa hỗ trợ quân cận chiến, quỹ đạo tên hình parabol."
  },
  giant: {
    hp: 600, damage: 52, range: 95, cooldown: 2.6, speed: 1.0, cost: 450, pop: 3, height: 120, thickness: 8.0, headRadius: 18,
    name: "Giant", desc: "Lượng máu cực lớn, đập chùy chấn động diện rộng gây rung lắc màn hình."
  }
};

export const UPGRADE_CONFIGS = {
  fasterMining: { baseCost: 200, costStep: 200, name: "Đào Vàng Nhanh", desc: "Giảm thời gian thợ mỏ đào vàng (-30%/cấp)." },
  betterYield: { baseCost: 250, costStep: 250, name: "Khai Thác Hiệu Quả", desc: "Tăng sức chứa vàng tối đa của dân (+15g/cấp)." },
  popCap: { baseCost: 300, costStep: 300, name: "Hạn Mức Quân Lính", desc: "Nâng giới hạn dân số tối đa (+10 giới hạn/cấp)." },
  armorTraining: { baseCost: 250, costStep: 250, name: "Huấn Luyện Giáp", desc: "Tăng lượng máu tối đa cho toàn bộ binh lính (+20%/cấp)." },
  weaponTraining: { baseCost: 250, costStep: 250, name: "Kỹ Năng Chiến Đấu", desc: "Tăng sát thương gây ra cho tất cả đơn vị chiến đấu (+25%/cấp)." },
  discipline: { baseCost: 300, costStep: 300, name: "Kỷ Luật Thép", desc: "Giảm thời gian hồi chiêu/tấn công toàn quân (-15%/cấp)." }
};
