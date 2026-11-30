import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// TEMPLO DO CAOS: Fortaleza Dimensional do Fim dos Tempos
// 3 andares grandiosos com arquitetura unica: Catedral Corrompida, Saloes Dimensionais do Vazio e Trono de Chaos Supremo

const floor1MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W..WWWWWWWW..........WWWWWWWW>.W",
  "W..W......W..........W......W..W",
  "W..W......W..........W......W..W",
  "W..W......W..........W......W..W",
  "W..W...X..W...WWWW...W...X..W..W",
  "W..W......W...W..W...W......W..W",
  "W..W......W...W..W...W......W..W",
  "W..WWWW.WWW...W..W...WWW.WWWW..W",
  "W.....W.......W..W.......W.....W",
  "W.....W.......W..W.......W.....W",
  "W..WWWW.WWW...W..W...WWW.WWWW..W",
  "W..W......W...W..W...W......W..W",
  "W..W......W...WWWW...W......W..W",
  "W..W......W..........W......W..W",
  "W..WWWWWWWW..........WWWWWWWW..W",
  "W..............................W",
  "W..............................W",
  "W......WWWWWW......WWWWWW......W",
  "W...<..W................W......W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const floor2MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W<............................>W",
  "W..WWWWWWWW..........WWWWWWWW..W",
  "W..W......W..........W......W..W",
  "W..W......W...WWWW...W......W..W",
  "W..W...X..W...M..M...W...X..W..W",
  "W..W......W...WWWW...W......W..W",
  "W..WWWW.WWW..........WWW.WWWW..W",
  "W.....W..................W.....W",
  "W.....W........@@........W.....W",
  "W.....W..................W.....W",
  "W..WWWW.WWW..........WWW.WWWW..W",
  "W..W......W...WWWW...W......W..W",
  "W..W......W...M..M...W......W..W",
  "W..W...X..W...WWWW...W...X..W..W",
  "W..WWWWWWWW..........WWWWWWWW..W",
  "W..............................W",
  "W..............................W",
  "W..............................W",
  "W..............................W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const floor3MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W<............................<W",
  "W.WWWWWWWWWWWW....WWWWWWWWWWWW.W",
  "W.W..........................W.W",
  "W.W.WWWWWW..WW....WW..WWWWWW.W.W",
  "W.W.W....W..W......W..W....W.W.W",
  "W.W.W.XX.W..W......W..W.XX.W.W.W",
  "W.W.W....W..W......W..W....W.W.W",
  "W.W.WW..WW..W......W..WW..WW.W.W",
  "W.W.........W..@@..W.........W.W",
  "W.W.WW..WW..W..@@..W..WW..WW.W.W",
  "W.W.W....W..W......W..W....W.W.W",
  "W.W.W.XX.W..W......W..W.XX.W.W.W",
  "W.W.W....W..W......W..W....W.W.W",
  "W.W.WWWWWW..WW....WW..WWWWWW.W.W",
  "W.W..........................W.W",
  "W.WWWWWWWWWWWW....WWWWWWWWWWWW.W",
  "W..............................W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

export const dungeonFinal: DungeonArea = {
  id: 'DUNGEON_FINAL',
  name: 'Templo do Caos',
  subtitle: 'Santuario Primordial do Fim dos Tempos',
  theme: 'final',
  entranceFloorId: 'DUNGEON_FINAL_1',
  entranceSpawn: { x: 4, y: 19 },
  floors: [
    {
      id: 'DUNGEON_FINAL_1',
      floorNumber: 1,
      name: 'Templo do Caos - Area 1',
      subtitle: 'Area 1 - Catedral Corrompida',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 29,
          fromY: 2,
          targetMapId: 'DUNGEON_FINAL_2',
          targetX: 2,
          targetY: 1,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 4,
          fromY: 20,
          targetMapId: 'OVERWORLD',
          targetX: 80,
          targetY: 80,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_FINAL_1_7_6': { type: 'item', itemId: 'elixir', name: 'Elixir do Vazio' },
        'DUNGEON_FINAL_1_25_6': { type: 'gold', gold: 1000, name: '1000 Moedas Antigas do Caos' },
        // Legacy keys compatibility
        'DUNGEON_FINAL_1_5_3': { type: 'item', itemId: 'elixir', name: 'Elixir do Vazio' },
        'DUNGEON_FINAL_1_29_16': { type: 'gold', gold: 1000, name: '1000 Moedas Antigas do Caos' }
      },
      encounters: {
        expMult: 2.2,
        goldMult: 1.8,
        minEnemies: 4,
        maxEnemies: 6,
        allowedTypes: ['quimera', 'cavaleiro_apocalipse', 'demonio_vazio']
      }
    },
    {
      id: 'DUNGEON_FINAL_2',
      floorNumber: 2,
      name: 'Templo do Caos - Area 2',
      subtitle: 'Area 2 - Saloes Dimensionais do Vazio',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 1,
          fromY: 1,
          targetMapId: 'DUNGEON_FINAL_1',
          targetX: 28,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 30,
          fromY: 1,
          targetMapId: 'DUNGEON_FINAL_3',
          targetX: 2,
          targetY: 1,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FINAL_2_7_5': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Suprema' },
        'DUNGEON_FINAL_2_25_5': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lamina Primordial do Caos' },
        'DUNGEON_FINAL_2_7_15': { type: 'item', itemId: 'elixir', name: 'Mega Elixir da Eternidade' },
        'DUNGEON_FINAL_2_25_15': { type: 'gold', gold: 2000, name: '2000 Moedas da Fenda Temporal' },
        // Legacy keys compatibility
        'DUNGEON_FINAL_2_4_4': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Suprema' },
        'DUNGEON_FINAL_2_5_4': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lamina Primordial do Caos' },
        'DUNGEON_FINAL_2_8_16': { type: 'item', itemId: 'elixir', name: 'Mega Elixir da Eternidade' },
        'DUNGEON_FINAL_2_29_20': { type: 'gold', gold: 2000, name: '2000 Moedas da Fenda Temporal' }
      },
      encounters: {
        expMult: 2.5,
        goldMult: 2.0,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_final',
        name: 'Arauto do Apocalipse',
        x: 15,
        y: 10,
        type: 'boss_final',
        isMiniBoss: true,
        stats: { hp: 8400, maxHp: 8400, mp: 320, maxMp: 320, sp: 0, maxSp: 100, batPwr: 92, def: 50, magDef: 56, mBlock: 32, vel: 21, vigor: 58, magPwr: 78, mov: 3, for: 58, int: 78 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 3500,
        expReward: 4200
      }
    },
    {
      id: 'DUNGEON_FINAL_3',
      floorNumber: 3,
      name: 'Templo do Caos - Santuario Supremo',
      subtitle: 'Area 3 - Trono do Caos e Origem do Tempo',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 1,
          fromY: 1,
          targetMapId: 'DUNGEON_FINAL_2',
          targetX: 29,
          targetY: 1,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FINAL_3_6_6': { type: 'item', itemId: 'elixir', name: 'Elixir Supremo do Tempo' },
        'DUNGEON_FINAL_3_7_6': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Cosmica' },
        'DUNGEON_FINAL_3_24_6': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Excalibur Divina' },
        'DUNGEON_FINAL_3_25_6': { type: 'weapon', weaponId: 'cajado_anciao', name: 'Cajado do Apocalipse' },
        'DUNGEON_FINAL_3_6_12': { type: 'gold', gold: 5000, name: '5000 Moedas do Vazio Absoluto' },
        'DUNGEON_FINAL_3_7_12': { type: 'item', itemId: 'elixir', name: 'Elixir dos Quatro Elementos' },
        'DUNGEON_FINAL_3_24_12': { type: 'gold', gold: 5000, name: '5000 Moedas do Universo' },
        'DUNGEON_FINAL_3_25_12': { type: 'item', itemId: 'fenix', name: 'Pena Imortal do Infinito' }
      },
      encounters: {
        expMult: 3.0,
        goldMult: 2.5,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_final',
        name: 'Chaos - O Deus da Destruicao',
        x: 15,
        y: 9,
        type: 'boss_final',
        isBoss: true,
        stats: { hp: 11500, maxHp: 11500, mp: 500, maxMp: 500, sp: 0, maxSp: 100, batPwr: 105, def: 56, magDef: 64, mBlock: 36, vel: 24, vigor: 68, magPwr: 90, mov: 3, for: 68, int: 90 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 7500,
        expReward: 8500
      }
    }
  ]
};
