// Kalkun Kabur — config: tuning, obstacles, colours. All numbers in canvas pixels.
// Canvas is 1280x720. The turkey runs right; the world scrolls left.
export const KK = {
  W: 1280,
  H: 720,
  GROUND_Y: 620,
  GRAVITY: 0.9,
  JUMP_V: -16.5,
  BASE_SPEED: 6,
  MAX_SPEED: 11.5,
  SPEED_RAMP: 0.0022,
  GOAL_M: 1500, // metres to escape
  PX_PER_M: 10,
  LIVES: 3,
  TURKEY_X: 200,
  FARMER_START_X: -90,
  FARMER_CATCH_DX: 26, // farmer catches the turkey when this close
  STUMBLE_PUSH: 62, // px the farmer closes in on a hit
  CORN_FALLBACK: 9, // px the farmer drops back per corn
  MILESTONE_M: 250, // every 250 m the farmer drops back
  MILESTONE_FALLBACK: 34,
  MILESTONE_BONUS: 50,
  CORN_SCORE: 10,
  INVULN_FRAMES: 70,
  // Obstacles: ground ones are jumped over; 'sign' hangs and must be ducked under.
  OBSTACLES: {
    oven:  { w: 74, h: 96, label: 'Oven' },
    knife: { w: 64, h: 54, label: 'Pisau' },
    fence: { w: 54, h: 46, label: 'Pagar' },
    hay:   { w: 62, h: 58, label: 'Jerami' },
    sign:  { w: 92, h: 44, label: 'Papan' },
  },
  COLORS: {
    skyTop: '#2b1e4f',
    skyMid: '#c65d3a',
    skyLow: '#f2a65a',
    sun: '#ffd97a',
    hillFar: '#5d3a6e',
    hillNear: '#3f5a3a',
    ground: '#7a5230',
    grass: '#4c7a3d',
    dirt: '#8a5a34',
    turkeyBody: '#8a5a2b',
    turkeyDark: '#6b4423',
    turkeyHead: '#c98a4b',
    beak: '#e8912d',
    wattle: '#c0392b',
    feather: '#a9713a',
    farmerHat: '#7a5a2b',
    farmerShirt: '#3a6ea5',
    farmerSkin: '#e8b98a',
    ovenBody: '#4a4a52',
    ovenDoor: '#2b2b31',
    knifeBlade: '#d7dee8',
    knifeHandle: '#5a3a22',
    fenceWood: '#8a6a42',
    hayGold: '#d9a441',
    cornYellow: '#f2c531',
    hudBg: 'rgba(20,12,30,0.72)',
    hudText: '#ffe9c4',
    accent: '#ffb347',
    danger: '#ff5a4e',
  },
};
