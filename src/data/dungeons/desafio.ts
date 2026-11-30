import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// DUNGEON DESAFIO: Cidadela dos Desafios
// 3 andares com arquitetura de fortaleza antiga, colunas de marmore e grande arena de duelo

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
  "W..............................W",
  "W..WWWWWWWW..........WWWWWWWW<.W",
  "W..W......W..........W......W..W",
  "W..W......W..........W......W..W",
  "W..W...X..W..........W...X..W..W",
  "W..W......W...WWWW...W......W..W",
  "W..WWWW.WWW...W..W...WWW.WWWW..W",
  "W.....W.......W..W.......W.....W",
  "W.....W..................W.....W",
  "W.....W........@@........W.....W",
  "W.....W..................W.....W",
  "W..WWWW.WWW...W..W...WWW.WWWW..W",
  "W..W......W...WWWW...W......W..W",
  "W..W......W..........W......W..W",
  "W..W......WWWWWWWWWWWW......W..W",
  "W..W..........W..W..........W..W",
  "W..WWWWWWWW...W..W...WWWWWWWW..W",
  "W..............................W",
  "W.............W.XW.............W",
  "W.>...........W..W.............W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const floor3MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W..WWWWWWWW..........WWWWWWWW..W",
  "W..W......W..........W......W..W",
  "W..W......W..........W......W..W",
  "W..W...X..W..........W...X..W..W",
  "W..W......W...WWWW...W......W..W",
  "W..WWWW.WWW...W..W...WWW.WWWW..W",
  "W.....W.......W..W.......W.....W",
  "W.....W..................W.....W",
  "W.....W........@@........W.....W",
  "W.....W..................W.....W",
  "W..WWWW.WWW...W..W...WWW.WWWW..W",
  "W..W......W...W..W...W......W..W",
  "W..W...X..W...WWWW...W...X..W..W",
  "W..W......W..........W......W..W",
  "W..WWWW.WWW..........WWW.WWWW..W",
  "W.....W..................W.....W",
  "W.....W..................W.....W",
  "W..............................W",
  "W.<............................W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

export const dungeonDesafio: DungeonArea = {
  id: 'DUNGEON_DESAFIO',
  name: 'Cidadela dos Desafios',
  subtitle: 'Fortaleza das Provas Ancestrais',
  theme: 'desafio',
  entranceFloorId: 'DUNGEON_DESAFIO_1',
  entranceSpawn: { x: 4, y: 19 },
  floors: [
    {
      id: 'DUNGEON_DESAFIO_1',
      floorNumber: 1,
      name: 'Cidadela dos Desafios - Andar Superior 1F',
      subtitle: 'Nivel 1 - Terreo e Salao dos Guardioes',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 29,
          fromY: 2,
          targetMapId: 'DUNGEON_DESAFIO_2',
          targetX: 29,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 4,
          fromY: 20,
          targetMapId: 'OVERWORLD',
          targetX: 80,
          targetY: 52,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_DESAFIO_1_7_6': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao da Prova de Coragem' },
        'DUNGEON_DESAFIO_1_25_6': { type: 'gold', gold: 350, name: '350 Moedas dos Campeoes' },
        // Legacy keys compatibility
        'DUNGEON_DESAFIO_1_4_4': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao da Prova de Coragem' },
        'DUNGEON_DESAFIO_1_26_4': { type: 'gold', gold: 350, name: '350 Moedas dos Campeoes' },
        'DUNGEON_DESAFIO_1_5_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao da Prova de Coragem' },
        'DUNGEON_DESAFIO_1_29_16': { type: 'gold', gold: 350, name: '350 Moedas dos Campeoes' }
      },
      encounters: {
        expMult: 1.25,
        goldMult: 1.2,
        minEnemies: 2,
        maxEnemies: 4,
        allowedTypes: ['esqueleto', 'fantasma', 'cavaleiro_renegado']
      }
    },
    {
      id: 'DUNGEON_DESAFIO_2',
      floorNumber: 2,
      name: 'Cidadela dos Desafios - Andar Superior 2F',
      subtitle: 'Nivel 2 - Galeria dos Duelos dos Campeoes',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 29,
          fromY: 2,
          targetMapId: 'DUNGEON_DESAFIO_1',
          targetX: 29,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 2,
          fromY: 20,
          targetMapId: 'DUNGEON_DESAFIO_3',
          targetX: 2,
          targetY: 20,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_DESAFIO_2_7_5': { type: 'item', itemId: 'eter', name: 'Eter da Galeria Superior' },
        'DUNGEON_DESAFIO_2_25_5': { type: 'gold', gold: 400, name: '400 Moedas dos Bravos' },
        'DUNGEON_DESAFIO_2_16_19': { type: 'item', itemId: 'elixir', name: 'Elixir dos Desafios' },
        'DUNGEON_DESAFIO_2_15_19': { type: 'item', itemId: 'elixir', name: 'Elixir dos Desafios' },
        // Legacy keys compatibility
        'DUNGEON_DESAFIO_2_6_6': { type: 'item', itemId: 'eter', name: 'Eter da Galeria Superior' },
        'DUNGEON_DESAFIO_2_23_6': { type: 'gold', gold: 400, name: '400 Moedas dos Bravos' },
        'DUNGEON_DESAFIO_2_11_19': { type: 'item', itemId: 'elixir', name: 'Elixir dos Desafios' },
        'DUNGEON_DESAFIO_2_5_3': { type: 'item', itemId: 'eter', name: 'Eter da Galeria Superior' },
        'DUNGEON_DESAFIO_2_29_16': { type: 'gold', gold: 400, name: '400 Moedas dos Bravos' }
      },
      encounters: {
        expMult: 1.35,
        goldMult: 1.25,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_desafio',
        name: 'Campeao dos Desafios',
        x: 15,
        y: 10,
        type: 'boss_desafio',
        isMiniBoss: true,
        stats: { hp: 1050, maxHp: 1050, mp: 80, maxMp: 80, sp: 0, maxSp: 100, batPwr: 40, def: 18, magDef: 18, mBlock: 14, vel: 13, vigor: 28, magPwr: 22, mov: 3, for: 28, int: 22 },
        weapon: WEAPONS.espada_aco,
        emoji: '',
        goldReward: 450,
        expReward: 500
      }
    },
    {
      id: 'DUNGEON_DESAFIO_3',
      floorNumber: 3,
      name: 'Cidadela dos Desafios - Andar Superior 3F',
      subtitle: 'Nivel 3 - Arena do Cavaleiro Sombrio Ancestral',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 2,
          fromY: 20,
          targetMapId: 'DUNGEON_DESAFIO_2',
          targetX: 2,
          targetY: 20,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_DESAFIO_3_7_5': { type: 'item', itemId: 'eter', name: 'Eter Puro da Arena' },
        'DUNGEON_DESAFIO_3_25_5': { type: 'weapon', weaponId: 'espada_aco', name: 'Lamina dos Campeoes' },
        'DUNGEON_DESAFIO_3_7_14': { type: 'gold', gold: 500, name: '500 Moedas da Camara Real' },
        'DUNGEON_DESAFIO_3_25_14': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Sagrada' },
        // Legacy keys compatibility
        'DUNGEON_DESAFIO_3_11_7': { type: 'item', itemId: 'eter', name: 'Eter Puro da Arena' },
        'DUNGEON_DESAFIO_3_20_7': { type: 'weapon', weaponId: 'espada_aco', name: 'Lamina dos Campeoes' },
        'DUNGEON_DESAFIO_3_11_15': { type: 'gold', gold: 500, name: '500 Moedas da Camara Real' },
        'DUNGEON_DESAFIO_3_20_15': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Sagrada' },
        'DUNGEON_DESAFIO_3_5_3': { type: 'item', itemId: 'eter', name: 'Eter Puro da Arena' },
        'DUNGEON_DESAFIO_3_4_19': { type: 'weapon', weaponId: 'espada_aco', name: 'Lamina dos Campeoes' },
        'DUNGEON_DESAFIO_3_29_19': { type: 'gold', gold: 500, name: '500 Moedas da Camara Real' }
      },
      encounters: {
        expMult: 1.45,
        goldMult: 1.35,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_desafio',
        name: 'Cavaleiro Sombrio Ancestral',
        x: 15,
        y: 10,
        type: 'boss_desafio',
        isBoss: true,
        stats: { hp: 1650, maxHp: 1650, mp: 120, maxMp: 120, sp: 0, maxSp: 100, batPwr: 46, def: 22, magDef: 22, mBlock: 16, vel: 14, vigor: 32, magPwr: 28, mov: 3, for: 32, int: 28 },
        weapon: WEAPONS.espada_aco,
        emoji: '',
        goldReward: 700,
        expReward: 780
      }
    }
  ]
};
