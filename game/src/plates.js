// The Glasshouse Atlas: sixteen original plates. Each plate owns its palette,
// window motif, sky, prop pool, difference count and clock, so no two rooms
// in the atlas ever look or play alike. Difficulty rises plate by plate.

export const DIFFERENCE_KINDS = [
  'vanish', 'recolor', 'resize', 'turn',
  'count', 'pattern', 'shift', 'label',
];

export const KIND_NAMES = {
  vanish: 'a vanished keepsake',
  recolor: 'a changed colour',
  resize: 'a grown or shrunken piece',
  turn: 'a turned piece',
  count: 'a changed count',
  pattern: 'a changed pattern',
  shift: 'a shifted piece',
  label: 'a renumbered brass label',
};

const P = (name, room, seed, diffs, seconds, motif, sky, wall, wallDeep, floor, accent, trim, props) => ({
  name, room, seed, diffs, seconds, motif,
  palette: { sky, wall, wallDeep, floor, accent, trim },
  props,
});

export const PLATES = [
  P('Dawn Fernery', 'Plate I · first light', 1101, 7, 150, 'arch',
    ['#ffe9b8', '#ffb37a'], '#7fae7a', '#4d7a52', '#8a5a3b', '#ffd166', '#3e5c3a',
    ['fern', 'flower', 'jar', 'wateringCan', 'mushroom', 'bird', 'teapot', 'candle']),
  P('Clockwork Orangery', 'Plate II · brass and citrus', 2202, 7, 150, 'arch',
    ['#fff3c4', '#ffc98a'], '#c98f4e', '#96662f', '#7a4a2b', '#ffdf6b', '#5e3d1e',
    ['clock', 'gear', 'flower', 'key', 'lamp', 'bookStack', 'teapot', 'globe']),
  P('Moss Observatory', 'Plate III · looking up', 3303, 8, 165, 'round',
    ['#b8d8ff', '#5f7fc9'], '#4e6e5d', '#2f4a3e', '#5d4630', '#a8e6cf', '#24382f',
    ['telescope', 'globe', 'jar', 'fern', 'lamp', 'bookStack', 'mushroom', 'butterfly']),
  P('Rain Conservatory', 'Plate IV · after the shower', 4404, 8, 165, 'gothic',
    ['#cfe8e2', '#7fb3a8'], '#5d8a7a', '#3a5f52', '#6b4e33', '#ffe08a', '#2c463c',
    ['fern', 'fishbowl', 'wateringCan', 'flower', 'snail', 'jar', 'hat', 'candle']),
  P('Amber Apiary', 'Plate V · honey light', 5505, 8, 165, 'hex',
    ['#fff0b3', '#ffb35c'], '#b57e3e', '#855723', '#75482a', '#ffe45e', '#54371a',
    ['jar', 'flower', 'butterfly', 'lamp', 'mushroom', 'teapot', 'bookStack', 'bird']),
  P('Violet Night House', 'Plate VI · lamps lit', 6606, 9, 180, 'arch',
    ['#3b2d6b', '#171233'], '#4a3a75', '#2c2150', '#4a3350', '#ffd6ff', '#1d1738',
    ['lamp', 'candle', 'mushroom', 'clock', 'bottle', 'fern', 'bird', 'key']),
  P('Coral Palm Court', 'Plate VII · sea air', 7707, 9, 180, 'arch',
    ['#c9f2ff', '#7fd0e8'], '#e08a6d', '#b05f45', '#8a5a44', '#fff1a8', '#6e3b2a',
    ['flower', 'fishbowl', 'hat', 'bottle', 'bird', 'fern', 'globe', 'snail']),
  P('Paper Herbarium', 'Plate VIII · pressed and labelled', 8808, 9, 180, 'round',
    ['#f7ead2', '#e3c298'], '#a8a06b', '#77703f', '#7c5c38', '#ffcf87', '#4c4826',
    ['bookStack', 'jar', 'fern', 'flower', 'key', 'candle', 'bottle', 'butterfly']),
  P('Copper Kettle Room', 'Plate IX · tea at four', 9909, 9, 180, 'gothic',
    ['#ffe3c2', '#f2a56b'], '#9c6644', '#6f452a', '#5f3d27', '#ffd9a0', '#422818',
    ['teapot', 'clock', 'jar', 'lamp', 'bookStack', 'hat', 'mushroom', 'gear']),
  P('Frozen Seed Vault', 'Plate X · kept cold', 10110, 10, 195, 'hex',
    ['#e6f6ff', '#a9d4f0'], '#7fa8b8', '#51798c', '#5d6e7a', '#d9f7ff', '#33505f',
    ['jar', 'bottle', 'fern', 'globe', 'lamp', 'mushroom', 'key', 'candle']),
  P('Marigold Arcade', 'Plate XI · festival week', 11111, 10, 195, 'arch',
    ['#fff6c9', '#ffb84d'], '#d98e4a', '#a3622a', '#7a4a2b', '#ffe45e', '#5e3a18',
    ['flower', 'butterfly', 'bird', 'hat', 'teapot', 'lamp', 'snail', 'wateringCan']),
  P('The Pendulum Hall', 'Plate XII · every clock agrees', 12112, 10, 195, 'gothic',
    ['#f2d8a7', '#c98a5a'], '#6e5a7e', '#463a56', '#54402e', '#ffd166', '#2c2338',
    ['clock', 'gear', 'key', 'globe', 'bookStack', 'lamp', 'bottle', 'fern']),
  P('Indigo Aquarium Ferns', 'Plate XIII · under glass water', 13113, 10, 210, 'round',
    ['#9fd8e8', '#2e6f9e'], '#2e5f6e', '#1b3f4a', '#3d4a42', '#a8ffe8', '#122a33',
    ['fishbowl', 'fern', 'snail', 'jar', 'flower', 'bottle', 'mushroom', 'butterfly']),
  P('Scarlet Poppy Gallery', 'Plate XIV · red hour', 14114, 11, 210, 'arch',
    ['#ffd9a8', '#ff8a6b'], '#8a4a5a', '#5c2e3c', '#5f3d33', '#ffe08a', '#3a1e28',
    ['flower', 'hat', 'bird', 'teapot', 'candle', 'bookStack', 'lamp', 'fern']),
  P('Moonlit Moth House', 'Plate XV · wings at dusk', 15115, 11, 225, 'gothic',
    ['#2c3a6e', '#101736'], '#3a4a6e', '#232f4a', '#3d3a50', '#c9e8ff', '#161f38',
    ['butterfly', 'lamp', 'mushroom', 'fern', 'jar', 'clock', 'bottle', 'candle']),
  P('The Grand Glasshouse', 'Plate XVI · the whole atlas', 16116, 12, 240, 'arch',
    ['#fff3c4', '#ffb37a'], '#5d7a52', '#3a5233', '#6b4a2e', '#ffe45e', '#27381f',
    ['fern', 'clock', 'flower', 'teapot', 'bird', 'gear', 'fishbowl', 'telescope']),
];

export const TOTAL_DIFFERENCES = PLATES.reduce((sum, plate) => sum + plate.diffs, 0);

export function plateDifficultyLabel(index) {
  if (index < 2) return 'Gentle';
  if (index < 5) return 'Curious';
  if (index < 9) return 'Keen-eyed';
  if (index < 13) return 'Sharp';
  return 'Master gardener';
}
