// Sunpatch Garden — tuning, crops and seasons.
// All values are the game's own design: five crops that pay off on different
// schedules, each with a season it loves and a season it dislikes.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', chip: '#5da83c', days: 10 },
  { id: 'summer', name: 'Summer', color: '#f2c230', chip: '#d9a41c', days: 10 },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', chip: '#c25e22', days: 10 },
  { id: 'winter', name: 'Winter', color: '#7fb8d8', chip: '#5b93b5', days: 10 },
];

// daysToGrow: full growth in that many watered days. value: coins on harvest.
// season: the season the crop loves (grows 30% faster, sells for 50% more).
// disliked: the season it grows slowest in.
export const CROPS = {
  sunflower: {
    id: 'sunflower', name: 'Sunflower', seedPrice: 2, value: 5, daysToGrow: 2,
    season: 'summer', disliked: 'winter', key: '1',
    sprout: '#6fae3f', leaf: '#4e8a2e', fruit: '#f2c230', fruit2: '#8a5a1d',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', seedPrice: 3, value: 8, daysToGrow: 3,
    season: 'spring', disliked: 'summer', key: '2',
    sprout: '#5da83c', leaf: '#3f7d2c', fruit: '#e07b39', fruit2: '#2e7d32',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', seedPrice: 4, value: 12, daysToGrow: 4,
    season: 'summer', disliked: 'winter', key: '3',
    sprout: '#6fae3f', leaf: '#3d7a28', fruit: '#d93a2b', fruit2: '#7cb342',
  },
  strawberry: {
    id: 'strawberry', name: 'Strawberry', seedPrice: 5, value: 16, daysToGrow: 5,
    season: 'spring', disliked: 'autumn', key: '4',
    sprout: '#66bb44', leaf: '#2f7d32', fruit: '#e0335e', fruit2: '#ffd54f',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedPrice: 6, value: 20, daysToGrow: 6,
    season: 'autumn', disliked: 'spring', key: '5',
    sprout: '#6fae3f', leaf: '#2e7d32', fruit: '#ef7d1a', fruit2: '#8d6e63',
  },
};

export const CROP_ORDER = ['sunflower', 'carrot', 'tomato', 'strawberry', 'pumpkin'];

export const TUNING = {
  startCoins: 40,
  startSeeds: { sunflower: 3, carrot: 3, tomato: 2, strawberry: 2, pumpkin: 1 },
  goalCoins: 150,          // total earned to become Master Gardener
  beds: 4,                 // garden beds
  plotsPerBed: 6,
  witherDays: 3,           // mature days unharvested before the crop withers
  dryGrowth: 0.3,          // growth multiplier on a dry day
  seasonBonus: 1.3,        // growth multiplier in the loved season
  seasonPenalty: 0.6,      // growth multiplier in the disliked season
  seasonValueBonus: 1.5,   // sale multiplier in the loved season
  plotSize: 92,
  plotGap: 10,
};
