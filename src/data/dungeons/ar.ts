import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// TORRE DA MIRAGEM (Vento / Ar): Torre Celestial de 6 Andares
// Cada andar possui arquitetura unica: galeria dos ventos, nave tecnologica, jardins suspensos e pinaculo de Tiamat

const floor1MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWW",
  "W................W",
  "W.......>........W",
  "W.WWWW......WWWW.W",
  "W.W..X......X..W.W",
  "W.W............W.W",
  "W.W...WWWWWW...W.W",
  "W.....W....W.....W",
  "W.....W....W.....W",
  "W.....W....W.....W",
  "W.W...WWWWWW...W.W",
  "W.W............W.W",
  "W.W..X......X..W.W",
  "W.WWWW......WWWW.W",
  "W................W",
  "W.......<<.......W",
  "WWWWWWWWWWWWWWWWWW"
];

const floor2MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWW",
  "W................W",
  "W..WWWW....WWWW..W",
  "W..W..W....W..W..W",
  "W..W.XW....WX.W..W",
  "W..WWWW....WWWW..W",
  "W................W",
  "W....WW....WW....W",
  "W................W",
  "W....WW....WW....W",
  "W................W",
  "W..WWWW....WWWW..W",
  "W..W..W....W..W..W",
  "W..WWWW....WWWW..W",
  "W<...............W",
  "W..............>.W",
  "WWWWWWWWWWWWWWWWWW"
];

const floor3MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWW",
  "W>..............<W",
  "W..WWWW....WWWW..W",
  "W..W..W....W..W..W",
  "W..WWWW....WWWW..W",
  "W................W",
  "W....WW....WW....W",
  "W....W......W....W",
  "W....W..XX..W....W",
  "W....W......W....W",
  "W....WW....WW....W",
  "W................W",
  "W..WWWW....WWWW..W",
  "W..W..W....W..W..W",
  "W..WWWW....WWWW..W",
  "W................W",
  "WWWWWWWWWWWWWWWWWW"
];

const floor4MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWW",
  "W................W",
  "W.WWWWWW..WWWWWW.W",
  "W.W....W..W....W.W",
  "W.W.X..W..W..X.W.W",
  "W.W....W..W....W.W",
  "W.WW..WW..WW..WW.W",
  "W................W",
  "W......<..>......W",
  "W................W",
  "W.WW..WW..WW..WW.W",
  "W.W....W..W....W.W",
  "W.W.X..W..W..X.W.W",
  "W.W....W..W....W.W",
  "W.WWWWWW..WWWWWW.W",
  "W................W",
  "WWWWWWWWWWWWWWWWWW"
];

const floor5MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWW",
  "W................W",
  "W.WWWWWWWWWWWWWW.W",
  "W.W............W.W",
  "W.W.X........X.W.W",
  "W.W...WWWWWW...W.W",
  "W.W...W....W...W.W",
  "W.W...W.<..W...W.W",
  "W.W...W..>.W...W.W",
  "W.W...W....W...W.W",
  "W.W...WW..WW...W.W",
  "W.W.....@......W.W",
  "W.W.X........X.W.W",
  "W.W............W.W",
  "W.WWWWWWWWWWWWWW.W",
  "W................W",
  "WWWWWWWWWWWWWWWWWW"
];

const floor6MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWW",
  "W................W",
  "W.WWWWWW..WWWWWW.W",
  "W.W............W.W",
  "W.W..X......X..W.W",
  "W.W............W.W",
  "W.W...WWWWWW...W.W",
  "W.W...W....W...W.W",
  "W.W...W.@..W...W.W",
  "W.W...W....W...W.W",
  "W.W...WW..WW...W.W",
  "W.W............W.W",
  "W.W..X......X..W.W",
  "W.W............W.W",
  "W.WWWWWW..WWWWWW.W",
  "W.......<........W",
  "WWWWWWWWWWWWWWWWWW"
];

export const dungeonAr: DungeonArea = {
  id: 'DUNGEON_AR',
  name: 'Torre da Miragem',
  subtitle: 'Fortaleza Flutuante dos Ventos',
  theme: 'ar',
  entranceFloorId: 'DUNGEON_AR_1',
  entranceSpawn: { x: 8, y: 14 },
  floors: [
    {
      id: 'DUNGEON_AR_1',
      floorNumber: 1,
      name: 'Torre da Miragem - 1F',
      subtitle: 'Nivel 1 - Base Terrestre da Torre',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 8,
          fromY: 2,
          targetMapId: 'DUNGEON_AR_2',
          targetX: 2,
          targetY: 14,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 8,
          fromY: 15,
          targetMapId: 'OVERWORLD',
          targetX: 130,
          targetY: 40,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_AR_1_5_4': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao Celestial' },
        'DUNGEON_AR_1_12_4': { type: 'gold', gold: 600, name: '600 Moedas dos Ventos' },
        'DUNGEON_AR_1_5_12': { type: 'item', itemId: 'eter', name: 'Eter Astral' },
        'DUNGEON_AR_1_12_12': { type: 'gold', gold: 600, name: '600 Moedas dos Ventos' }
      },
      encounters: {
        expMult: 1.6,
        goldMult: 1.4,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['harpa', 'mago_arcano', 'elemental']
      }
    },
    {
      id: 'DUNGEON_AR_2',
      floorNumber: 2,
      name: 'Torre da Miragem - 2F',
      subtitle: 'Nivel 2 - Galeria dos Ventos Ascendentes',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 1,
          fromY: 14,
          targetMapId: 'DUNGEON_AR_1',
          targetX: 8,
          targetY: 3,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 15,
          fromY: 15,
          targetMapId: 'DUNGEON_AR_3',
          targetX: 15,
          targetY: 1,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_2_4_4': { type: 'item', itemId: 'eter', name: 'Eter Cristalino do Ar' },
        'DUNGEON_AR_2_13_4': { type: 'weapon', weaponId: 'adaga_mitril', name: 'Adaga das Rajadas' }
      },
      encounters: {
        expMult: 1.7,
        goldMult: 1.45,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['mago_arcano', 'elemental', 'harpa']
      }
    },
    {
      id: 'DUNGEON_AR_3',
      floorNumber: 3,
      name: 'Torre da Miragem - 3F',
      subtitle: 'Nivel 3 - Nave de Levitacao Mecanica',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 16,
          fromY: 1,
          targetMapId: 'DUNGEON_AR_2',
          targetX: 15,
          targetY: 14,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 1,
          fromY: 1,
          targetMapId: 'DUNGEON_AR_4',
          targetX: 6,
          targetY: 8,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_3_8_8': { type: 'item', itemId: 'elixir', name: 'Elixir dos Quatro Ventos' },
        'DUNGEON_AR_3_9_8': { type: 'gold', gold: 750, name: '750 Moedas Antigas' }
      },
      encounters: {
        expMult: 1.8,
        goldMult: 1.5,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['elemental', 'harpa', 'mago_arcano']
      }
    },
    {
      id: 'DUNGEON_AR_4',
      floorNumber: 4,
      name: 'Torre da Miragem - 4F',
      subtitle: 'Nivel 4 - Jardins Suspensos das Nuvens',
      map: floor4MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 7,
          fromY: 8,
          targetMapId: 'DUNGEON_AR_3',
          targetX: 2,
          targetY: 1,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 10,
          fromY: 8,
          targetMapId: 'DUNGEON_AR_5',
          targetX: 7,
          targetY: 7,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_4_4_4': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Celeste' },
        'DUNGEON_AR_4_13_4': { type: 'gold', gold: 850, name: '850 Moedas Celestes' },
        'DUNGEON_AR_4_4_12': { type: 'item', itemId: 'eter', name: 'Eter Puro das Nuvens' },
        'DUNGEON_AR_4_13_12': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lamina Eolica' }
      },
      encounters: {
        expMult: 1.85,
        goldMult: 1.55,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['harpa', 'mago_arcano', 'elemental']
      }
    },
    {
      id: 'DUNGEON_AR_5',
      floorNumber: 5,
      name: 'Torre da Miragem - 5F',
      subtitle: 'Nivel 5 - Observatorio dos Quatro Ventos',
      map: floor5MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 8,
          fromY: 7,
          targetMapId: 'DUNGEON_AR_4',
          targetX: 11,
          targetY: 8,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 9,
          fromY: 8,
          targetMapId: 'DUNGEON_AR_6',
          targetX: 8,
          targetY: 14,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_5_4_4': { type: 'item', itemId: 'elixir', name: 'Elixir do Firmamento' },
        'DUNGEON_AR_5_13_4': { type: 'gold', gold: 1000, name: '1000 Moedas Celestiais' },
        'DUNGEON_AR_5_4_12': { type: 'weapon', weaponId: 'cajado_anciao', name: 'Cajado Tempestuoso' },
        'DUNGEON_AR_5_13_12': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Ancestral' }
      },
      encounters: {
        expMult: 1.9,
        goldMult: 1.6,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_ar',
        name: 'Vento Tempestuoso',
        x: 8,
        y: 11,
        type: 'boss_ar',
        isMiniBoss: true,
        stats: { hp: 6800, maxHp: 6800, mp: 220, maxMp: 220, sp: 0, maxSp: 100, batPwr: 76, def: 42, magDef: 48, mBlock: 30, vel: 19, vigor: 46, magPwr: 64, mov: 3, for: 46, int: 64 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 2000,
        expReward: 2300
      }
    },
    {
      id: 'DUNGEON_AR_6',
      floorNumber: 6,
      name: 'Torre da Miragem - 6F',
      subtitle: 'Nivel 6 - Pinaculo Celeste e Altar de Tiamat',
      map: floor6MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 8,
          fromY: 15,
          targetMapId: 'DUNGEON_AR_5',
          targetX: 9,
          targetY: 9,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_6_5_4': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Mitica' },
        'DUNGEON_AR_6_12_4': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Espada do Dragao Celeste' },
        'DUNGEON_AR_6_5_12': { type: 'gold', gold: 1200, name: '1200 Moedas de Tiamat' },
        'DUNGEON_AR_6_12_12': { type: 'item', itemId: 'elixir', name: 'Elixir Supremo do Ar' }
      },
      encounters: {
        expMult: 2.1,
        goldMult: 1.8,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_ar',
        name: 'Tiamat - O Dragao das Tempestades',
        x: 8,
        y: 8,
        type: 'boss_ar',
        isBoss: true,
        stats: { hp: 8800, maxHp: 8800, mp: 300, maxMp: 300, sp: 0, maxSp: 100, batPwr: 86, def: 48, magDef: 54, mBlock: 34, vel: 21, vigor: 54, magPwr: 74, mov: 3, for: 54, int: 74 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 3000,
        expReward: 3400
      }
    }
  ]
};
