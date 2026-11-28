import { MapTile } from '../../types';
import { ITEMS, WEAPONS } from '../items';
import { CORNELIA_FORGE_EQUIPMENT } from '../../utils/equipmentData';
import { TownArea } from './types';

// CIDADE DE CORNELIA: Capital Real Fortificada de Eldoria
// Mapa exterior assimetrico 34x22 com canal real, 3 pontes, praca da fonte e 4 distritos

const exteriorMapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W.GGGG..L.....GGGGGG.....L..GGGG.W",
  "W.HHHHHHH....G......G.......L..GXW",
  "W.HHHHHHH....G..~~..G..PPPPPPP...W",
  "W.HHHHHHH....G..~~..G..PPPPPPP.G.W",
  "W.HHHHHHH....L.GGGG.L..PPPPPPP.G.W",
  "W.....L....................L.....W",
  "W..GGG....................GGG....W",
  "W.~~~~BB~~~~~~~BB~~~~~~~~BB~~~~~.W",
  "W.~~~~BB~~~~~~~BB~~~~~~~~BB~~~~~.W",
  "W...L.......L......L.......L.....W",
  "W..TTT......................TTT..W",
  "W.EEEEEEE...L......L.............W",
  "W.EEEEEEE............IIIIIIII....W",
  "W.EEEEEEE..GGGGGGGG..IIIIIIII.TT.W",
  "W.EEEEEEE..G......G..IIIIIIII.TT.W",
  "W.......L......L.....L.......L...W",
  "W..GGGG..................GGGG....W",
  "W..GGGG....L........L....GGGG....W",
  "W.X....GGGG..........GGGG.....TT.W",
  "W......GGGG...<<<<...GGGG.....TT.W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

// 1. CORNELIA - MANSAO DE CORNELIA (24x16): Ala de estudos, salao da lareira e suite nobre
const interiorHouseRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.BBBB.W..HHHH..W.BBBB.W",
  "W......W........W......W",
  "W......W...NN...W..II..W",
  "W.BB...W...NN...W..II..W",
  "W......W...NN...W......W",
  "W.TT.......NN.......BB.W",
  "W.TT...W...NN...W....X.W",
  "W......W...NN...W......W",
  "W.BB...W...NN...W..TT..W",
  "W......W...NN...W......W",
  "W..........NN..........W",
  "W......W...NN...W......W",
  "W.X....W...NN...W......W",
  "W......W..<<<<..W......W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 2. CORNELIA - EMPORIO DE MAGIAS (22x16): Salao com balcao em U, vitrine e cofre nos fundos
const interiorShopRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWW",
  "W.BBBB..BBBB..B.W.BB.W",
  "W...............W....W",
  "W...............W..X.W",
  "W.....T...T.....W....W",
  "W.....TTTTT.....W.BB.W",
  "W.......N.......W....W",
  "W.......N.......W....W",
  "W.......N.......W....W",
  "W.......N.......W....W",
  "W.TT....N.......W....W",
  "W...............N....W",
  "W.......N.......W....W",
  "W.X.....N.......W....W",
  "W.......<<......W....W",
  "WWWWWWWWWWWWWWWWWWWWWW"
];

// 3. CORNELIA - FORJA REAL (24x16): Baia de fundicao ao norte separada por arco da recepcao
const interiorToolsmithRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.EEE..HHH..HHH..EEE...W",
  "W......................W",
  "W......................W",
  "W.X..................X.W",
  "W......................W",
  "WWWWWWWWW....WWWWWWWWWWW",
  "W......................W",
  "W..........N...........W",
  "W........TTTTTT........W",
  "W..........NN..........W",
  "W..EE......NN......EE..W",
  "W..........NN..........W",
  "W..........NN..........W",
  "W.........<<<<.........W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 4. CORNELIA - ESTALAGEM DO REINO (24x17): Dois quartos privativos no piso superior + taverna
const interiorInnRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.II.BB..II.W.II..BB.IIW",
  "W.II.....II.W.II.....IIW",
  "W...........W..........W",
  "W.X.........W........X.W",
  "W...........W..........W",
  "WWWWW.WWWWWWW.WWWWWWWWWW",
  "W..........HH..........W",
  "W......................W",
  "W.TTTTT......NN..TT....W",
  "W............NN..TT....W",
  "W............NN........W",
  "W............NN........W",
  "W............NN...TT...W",
  "W............NN...TT...W",
  "W..........<<<<........W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

export const townCornelia: TownArea = {
  id: 'TOWN_CORNELIA',
  name: 'Cidade de Cornelia',
  subtitle: 'Capital Real Fortificada de Eldoria',
  welcomeMessage: 'Bem-vindo a Cornelia! A imponente capital fortificada protegida pela guarda real.',
  innCost: 0,
  entranceSpawn: { x: 15, y: 18 },
  exteriorMap: exteriorMapRaw.map(row => row.split('') as MapTile[]),
  buildings: [
    { townId: 'TOWN_CORNELIA', type: 'HOUSE', name: 'Mansao de Cornelia', minX: 2, maxX: 8, minY: 2, maxY: 5, doorstepX: 5, doorstepY: 6, interiorMap: 'INTERIOR_CORNELIA_HOUSE' },
    { townId: 'TOWN_CORNELIA', type: 'SHOP', name: 'Emporio de Magias', minX: 23, maxX: 29, minY: 3, maxY: 5, doorstepX: 26, doorstepY: 6, interiorMap: 'INTERIOR_CORNELIA_SHOP' },
    { townId: 'TOWN_CORNELIA', type: 'TOOLSMITH', name: 'Forja Real de Cornelia', minX: 2, maxX: 8, minY: 12, maxY: 15, doorstepX: 5, doorstepY: 16, interiorMap: 'INTERIOR_CORNELIA_TOOLSMITH' },
    { townId: 'TOWN_CORNELIA', type: 'INN', name: 'Estalagem do Reino', minX: 21, maxX: 28, minY: 13, maxY: 15, doorstepX: 25, doorstepY: 16, interiorMap: 'INTERIOR_CORNELIA_INN' }
  ],
  interiors: {
    INTERIOR_CORNELIA_HOUSE: {
      name: 'Mansao de Cornelia',
      subtitle: 'Residencia de Dona Marta e Lord Aldus',
      welcomeMessage: 'Voce entrou na nobre sala de estar da mansao com lareira acesa e moveis de mogno.',
      entranceSpawn: { x: 11, y: 13 },
      map: interiorHouseRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_house_marta',
          name: 'Dona Marta',
          role: 'Matriarca Nobre',
          avatar: '',
          x: 11,
          y: 4,
          facingDir: 0,
          spriteType: 'NOBLE',
          dialogue: [
            'Sejam muito bem-vindos a nossa mansao real!',
            'A lareira de pedra mantem o salao aquecido, nossa biblioteca a oeste guarda registros antigos e a suite leste oferece descanso.',
            'Fiquem a vontade para explorar cada aposento da residencia!'
          ]
        }
      ],
      chests: {
        'INTERIOR_CORNELIA_HOUSE_2_13': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao de Dona Marta' },
        'INTERIOR_CORNELIA_HOUSE_21_7': { type: 'gold', gold: 120, name: '120 Moedas de Ouro' }
      }
    },
    INTERIOR_CORNELIA_SHOP: {
      name: 'Loja de Itens e Magias',
      subtitle: 'Emporio Comercial de Cornelia',
      welcomeMessage: 'Bem-vindo ao Emporio Comercial de Cornelia! Suprimentos medicos e reliquias da guarda real.',
      entranceSpawn: { x: 8, y: 13 },
      map: interiorShopRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_shop_merchant',
          name: 'Mestre Barnabe',
          role: 'Balconista e Alquimista',
          avatar: '',
          x: 8,
          y: 4,
          facingDir: 0,
          spriteType: 'merchant',
          dialogue: [
            'Ola nobres aventureiros! Bem-vindos ao balcao de poucoes do Emporio Real.',
            'Temos poucoes de cura, plumas de fenix e o exclusivo Estandarte Real de Cornelia, ideal para liderar investidas em masmorras!',
            'Falem comigo no balcao em U para escolher seus itens!'
          ]
        }
      ],
      shopItems: [
        { ...ITEMS.pocao, count: 99, price: 25 },
        { ...ITEMS.hi_pocao, count: 99, price: 80 },
        { ...ITEMS.eter, count: 99, price: 75 },
        { ...ITEMS.antidoto, count: 99, price: 30 },
        { ...ITEMS.fenix, count: 99, price: 150 },
        { ...ITEMS.estandarte_cornelia, count: 99, price: 180 },
        { ...ITEMS.tonico_real, count: 99, price: 65 }
      ],
      chests: {
        'INTERIOR_CORNELIA_SHOP_19_3': { type: 'gold', gold: 150, name: '150 Moedas do Caixa' },
        'INTERIOR_CORNELIA_SHOP_2_13': { type: 'item', itemId: 'eter', name: 'Eter da Prateleira' }
      }
    },
    INTERIOR_CORNELIA_TOOLSMITH: {
      name: 'Forja e Ferramenteiro',
      subtitle: 'Oficina Real de Cornelia',
      welcomeMessage: 'O calor da fornalha real e o som cadenciado da bigorna ecoam por toda a oficina.',
      entranceSpawn: { x: 11, y: 13 },
      map: interiorToolsmithRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_toolsmith_vorn',
          name: 'Ferreiro Vorn',
          role: 'Mestre Armeiro da Forja',
          avatar: '',
          x: 11,
          y: 8,
          facingDir: 0,
          spriteType: 'blacksmith',
          dialogue: [
            'Saudacoes guerreiros! Bem-vindos a Forja Real de Cornelia.',
            'Nossas grandes fornalhas ao fundo temperam ferro fundido, escudos, armaduras e aco para os cavaleiros do reino.',
            'Aproximem-se do balcao para forjar e equipar armas e protecoes resistentes!'
          ]
        }
      ],
      toolsmithWeapons: [
        WEAPONS.espada_ferro,
        WEAPONS.espada_aco,
        WEAPONS.arco_longo,
        WEAPONS.cajado_aprendiz,
        WEAPONS.cajado_arcano,
        WEAPONS.luva_ferro,
        WEAPONS.chave_inglesa
      ],
      toolsmithEquipment: CORNELIA_FORGE_EQUIPMENT,
      chests: {
        'INTERIOR_CORNELIA_TOOLSMITH_2_4': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada de Ferro da Oficina' },
        'INTERIOR_CORNELIA_TOOLSMITH_21_4': { type: 'gold', gold: 180, name: '180 Moedas da Bigorna' }
      }
    },
    INTERIOR_CORNELIA_INN: {
      name: 'Estalagem de Cornelia',
      subtitle: 'Repouso dos Guerreiros da Luz',
      welcomeMessage: 'Aconchegante recepcao com aroma de cha quente e quartos privativos no andar dos fundos.',
      entranceSpawn: { x: 12, y: 14 },
      map: interiorInnRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_inn_cedric',
          name: 'Taberneiro Cedric',
          role: 'Atendente da Estalagem',
          avatar: '',
          x: 4,
          y: 8,
          facingDir: 0,
          spriteType: 'innkeeper',
          dialogue: [
            'Sejam bem-vindos a Estalagem do Reino!',
            'Preparamos dois aposentos individuais alem do salao da taverna para acolher toda a equipe.',
            'Falem comigo aqui no balcao lateral ou deitem-se nas camas dos quartos para renovar todo o HP e MP!'
          ]
        }
      ],
      chests: {
        'INTERIOR_CORNELIA_INN_2_4': { type: 'item', itemId: 'pocao', name: 'Pocao da Estalagem' },
        'INTERIOR_CORNELIA_INN_21_4': { type: 'gold', gold: 100, name: '100 Moedas Esquecidas' }
      }
    }
  },
  npcs: [
    {
      id: 'cornelia_elder',
      name: 'Lord Aldus',
      role: 'Governador do Reino',
      avatar: '',
      x: 16,
      y: 6,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'elder',
      dialogue: [
        'Saudacoes, herois de Eldoria! Nosso reino corre perigo mortal com as trevas despertando.',
        'Preciso que voces marchem ate a Caverna do Preludio no leste para derrotar o guardiao ancestral e obter o Selo de Cobre.',
        'A ponte real que leva ao leste esta trancada pela guarda e so abrira quando trouxerem o selo sagrado!',
        'Equipem-se nas lojas locais e levem o Estandarte da Guarda Real vendido em nosso emporio!'
      ]
    },
    {
      id: 'cornelia_guard',
      name: 'Sir Ronald',
      role: 'Capitao da Guarda',
      avatar: '',
      x: 14,
      y: 17,
      movementType: 'WALK_HORIZONTAL',
      facingDir: 3,
      spriteType: 'guard',
      minX: 9,
      maxX: 19,
      dialogue: [
        'Patrulho o calcadao principal mantendo a seguranca dos cidadaos e dos mercadores.',
        'Nossa loja do nordeste vende o Estandarte Real de Cornelia, uma ferramenta de combate que fortalece o ataque e defesa de todo o grupo!',
        'Comprem armamentos de aco na forja do sudoeste antes de encarar as feras la fora!'
      ]
    },
    {
      id: 'cornelia_scholar',
      name: 'Mestra Elena',
      role: 'Historiadora Real',
      avatar: '',
      x: 21,
      y: 5,
      movementType: 'WALK_VERTICAL',
      facingDir: 2,
      spriteType: 'scholar',
      minY: 3,
      maxY: 7,
      dialogue: [
        'Cornelia e o coracao do continente. Nossos registros guardam a memoria dos quatro cristais elementais.',
        'Dizem que no porto de Pravoca ha ferramentas de combate unicas que nao existem em nenhuma outra cidade.',
        'Visitem cada cidade com atencao para descobrir itens exclusivos para sua jornada!'
      ]
    },
    {
      id: 'cornelia_citizen',
      name: 'Tobias',
      role: 'Mercador Viajante',
      avatar: '',
      x: 10,
      y: 5,
      movementType: 'WALK_VERTICAL',
      facingDir: 2,
      spriteType: 'citizen_m',
      minY: 3,
      maxY: 7,
      dialogue: [
        'Vim de terras distantes para admirar a arquitetura real de Cornelia e seu grande canal.',
        'O Tonico Revitalizante Real vendido aqui restaura vida e pontos especiais na hora da batalha.',
        'Aproveitem o descanso na estalagem do sudeste para recuperar todas as forcas sem custo!'
      ]
    },
    {
      id: 'cornelia_girl',
      name: 'Clara Menina',
      role: 'Garota Sonhadora',
      avatar: '',
      x: 12,
      y: 18,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'kid',
      dialogue: [
        'A fonte na praca norte e muito refrescante!',
        'Quando eu crescer quero ser uma grande maga e aprender todos os feiticos de Eldoria!'
      ]
    }
  ],
  shopItems: [
    { ...ITEMS.pocao, count: 99, price: 25 },
    { ...ITEMS.hi_pocao, count: 99, price: 80 },
    { ...ITEMS.eter, count: 99, price: 75 },
    { ...ITEMS.antidoto, count: 99, price: 30 },
    { ...ITEMS.fenix, count: 99, price: 150 },
    { ...ITEMS.estandarte_cornelia, count: 99, price: 180 },
    { ...ITEMS.tonico_real, count: 99, price: 65 }
  ],
  toolsmithWeapons: [
    WEAPONS.espada_ferro,
    WEAPONS.espada_aco,
    WEAPONS.arco_longo,
    WEAPONS.cajado_aprendiz,
    WEAPONS.cajado_arcano,
    WEAPONS.luva_ferro,
    WEAPONS.chave_inglesa
  ],
  toolsmithEquipment: CORNELIA_FORGE_EQUIPMENT,
  chests: {
    'TOWN_CORNELIA_32_2': { type: 'gold', gold: 100, name: '100 Moedas da Fonte de Cornelia' },
    'TOWN_CORNELIA_2_19': { type: 'item', itemId: 'pocao', name: 'Pocao dos Guardas de Cornelia' }
  }
};
