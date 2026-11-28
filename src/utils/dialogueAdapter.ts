import { Hero } from '../types';

/**
 * Utilitario para adaptar dialogos e cutscenes dinamicamente
 * de acordo com os nomes e classes da equipe escolhida pelo jogador.
 * 
 * Regras estritas:
 * - Sem acentuacao (compatibilidade com a fonte pixelada de Final Fantasy VI)
 * - Sem colchetes, porcentagem, parenteses ou aspas em textos visiveis
 */

export const getPartyHeroBySlot = (party: Hero[], slotIndex: number): Hero | undefined => {
  if (!party || party.length === 0) return undefined;
  return party[slotIndex];
};

export const getHeroClassArchetype = (heroClass?: string): string => {
  if (!heroClass) return 'GUERREIRO';
  const c = heroClass.toLowerCase();
  if (c.includes('branco')) return 'MAGO_BRANCO';
  if (c.includes('negro')) return 'MAGO_NEGRO';
  if (c.includes('vermelho')) return 'MAGO_VERMELHO';
  if (c.includes('monge') || c.includes('mestre') || c.includes('lutador')) return 'MONGE';
  if (c.includes('ladrao') || c.includes('ninja') || c.includes('arqueiro')) return 'LADRAO';
  return 'GUERREIRO';
};

export const adaptCutsceneDialogue = (
  speakerKey: string,
  rawText: string,
  party: Hero[]
): { speaker: string; text: string } => {
  const p0 = party[0];
  const p1 = party[1];
  const p2 = party[2];
  const p3 = party[3];

  const name0 = p0?.name || 'Caelen';
  const class0 = p0?.heroClass || 'Guardiao';
  const name1 = p1?.name || 'Lyra';
  const class1 = p1?.heroClass || 'Arcanista';
  const name2 = p2?.name || 'Rowan';
  const class2 = p2?.heroClass || 'Arqueiro';
  const name3 = p3?.name || 'Elira';
  const class3 = p3?.heroClass || 'Alquimista';

  // 1. Resolve Speaker Name & Title
  let speaker = speakerKey;
  const lowerSpeaker = speakerKey.toLowerCase();
  if (lowerSpeaker.includes('caelen')) {
    speaker = `${name0} - ${class0}`;
  } else if (lowerSpeaker.includes('lyra')) {
    speaker = `${name1} - ${class1}`;
  } else if (lowerSpeaker.includes('rowan')) {
    speaker = `${name2} - ${class2}`;
  } else if (lowerSpeaker.includes('elira')) {
    speaker = `${name3} - ${class3}`;
  }

  // 2. Replace Names in Text
  let text = rawText;
  text = text.replace(/Caelen Guardiao/gi, name0);
  text = text.replace(/Caelen/gi, name0);
  text = text.replace(/Lyra Arcanista/gi, name1);
  text = text.replace(/Lyra/gi, name1);
  text = text.replace(/Rowan Arqueiro/gi, name2);
  text = text.replace(/Rowan/gi, name2);
  text = text.replace(/Elira Alquimista/gi, name3);
  text = text.replace(/Elira/gi, name3);

  // 3. Class specific adaptation based on who is in each slot
  const arch1 = getHeroClassArchetype(class1);
  const arch2 = getHeroClassArchetype(class2);
  const arch3 = getHeroClassArchetype(class3);

  // Slot 1 (Default Lyra) adaptations:
  if (text.includes('chapeu pontudo de maga')) {
    if (arch1 === 'GUERREIRO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem entortou o elmo de combate.');
    } else if (arch1 === 'MONGE') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem desamarrou a faixa de treino.');
    } else if (arch1 === 'LADRAO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem rasgou o capuz de couro batido.');
    } else if (arch1 === 'MAGO_BRANCO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem desmanchou o capuz sagrado de linho.');
    } else if (arch1 === 'MAGO_VERMELHO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem amassou a pluma elegante do chapeu.');
    }
  }

  if (text.includes('Poder arcano dos anos noventa')) {
    if (arch1 === 'GUERREIRO') {
      text = text.replace('Poder arcano dos anos noventa', 'Treinamento de infantaria dos anos noventa');
    } else if (arch1 === 'MONGE') {
      text = text.replace('Poder arcano dos anos noventa', 'Disciplina marcial dos anos noventa');
    } else if (arch1 === 'LADRAO') {
      text = text.replace('Poder arcano dos anos noventa', 'Agilidade clandestina dos anos noventa');
    }
  }

  if (text.includes('e a Elira foi fingir que colhe mato no noroeste') || text.includes(`e a ${name3} foi fingir que colhe mato no noroeste`)) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace(/e a (?:Elira|.+?) foi fingir que colhe mato no noroeste/i, `e ${name3} foi afiar a espada em pedregulho no noroeste`);
    } else if (arch3 === 'MONGE') {
      text = text.replace(/e a (?:Elira|.+?) foi fingir que colhe mato no noroeste/i, `e ${name3} foi socar troncos de arvore no noroeste`);
    } else if (arch3 === 'LADRAO') {
      text = text.replace(/e a (?:Elira|.+?) foi fingir que colhe mato no noroeste/i, `e ${name3} foi procurar passagens secretas no noroeste`);
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(/e a (?:Elira|.+?) foi fingir que colhe mato no noroeste/i, `e ${name3} foi canalizar brasas arcanas no noroeste`);
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(/e a (?:Elira|.+?) foi fingir que colhe mato no noroeste/i, `e ${name3} foi ensaiar floreios de esgrima no noroeste`);
    }
  }

  // Slot 2 (Default Rowan) adaptations:
  if (text.includes('vendendo flechas defeituosas')) {
    if (arch2 === 'MAGO_NEGRO' || arch2 === 'MAGO_BRANCO' || arch2 === 'MAGO_VERMELHO') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'vendendo pergaminhos com desconto pra pagar o almoco');
    } else if (arch2 === 'GUERREIRO') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'afiando laminas cegas pra pagar o almoco');
    } else if (arch2 === 'MONGE') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'dando aulas de soco no ar pra pagar o almoco');
    } else if (arch2 === 'LADRAO' && !class2.toLowerCase().includes('arqueiro')) {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'vendendo gazuas tortas pra pagar o almoco');
    }
  }

  if (text.includes('drama sindical de arqueiro')) {
    if (arch2 === 'MAGO_NEGRO' || arch2 === 'MAGO_BRANCO' || arch2 === 'MAGO_VERMELHO') {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de conjurador');
    } else if (arch2 === 'GUERREIRO') {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de espadachim');
    } else if (arch2 === 'MONGE') {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de faixa-preta');
    } else if (arch2 === 'LADRAO' && !class2.toLowerCase().includes('arqueiro')) {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de batedor');
    }
  }

  if (text.includes('catando grama medicinal imaginaria')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('catando grama medicinal imaginaria', 'testando peso de armadura imaginaria');
    } else if (arch3 === 'MONGE') {
      text = text.replace('catando grama medicinal imaginaria', 'treinando chutes no ar contra inimigos imaginarios');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('catando grama medicinal imaginaria', 'revirando arbustos atras de tesouros imaginarios');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('catando grama medicinal imaginaria', 'conjurando faiscas arcanas imaginarias');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace('catando grama medicinal imaginaria', 'calibrando florete e feiticos imaginarios');
    }
  }

  // Slot 3 (Default Elira) adaptations:
  if (text.includes('precisam de um curandeiro pra nao morrerem de vergonha')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de um guerreiro de armadura pesada pra nao morrerem de vergonha');
    } else if (arch3 === 'MONGE') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de punhos de ferro marciais pra nao morrerem de vergonha');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de um batedor rapido pra nao morrerem de vergonha');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de magias devastadoras pra nao morrerem de vergonha');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de um espadachim arcano versatil pra nao morrerem de vergonha');
    }
  }

  if (text.includes('ingrediente alquimico de alta linhagem')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'empunhando pedregulho do cenario e jurando que e escudo de alta linhagem');
    } else if (arch3 === 'MONGE') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'esmurrando arvores do cenario e jurando que e arte marcial de alta linhagem');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'fuçando tocas do cenario e jurando que e cofre secreto de alta linhagem');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'sussurrando pra gravetos do cenario e jurando que e feitico de alta linhagem');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'desfilando com galhos do cenario e jurando que e esgrima de alta linhagem');
    }
  }

  if (text.includes('atirador de gravetos')) {
    let mockTarget = 'atirador de gravetos';
    if (arch2 === 'MAGO_NEGRO' || arch2 === 'MAGO_BRANCO' || arch2 === 'MAGO_VERMELHO') {
      mockTarget = 'lancador de faiscas';
    } else if (arch2 === 'GUERREIRO') {
      mockTarget = 'rebatedor de latao';
    } else if (arch2 === 'MONGE') {
      mockTarget = 'esmurrador de mosquito';
    } else if (arch2 === 'LADRAO' && !class2.toLowerCase().includes('arqueiro')) {
      mockTarget = 'punguista de esquina';
    }

    let classClaim = 'Essa grama pixelada cura ferimentos fatais se misturada com agua mineral';
    if (arch3 === 'GUERREIRO') {
      classClaim = 'Essa couraça pixelada aguenta porrada fatal sem quebrar';
    } else if (arch3 === 'MONGE') {
      classClaim = 'Esse soco pixelado quebra armadura de monstro fatal';
    } else if (arch3 === 'LADRAO') {
      classClaim = 'Essa esquiva pixelada escapa de emboscadas fatais com estilo';
    } else if (arch3 === 'MAGO_NEGRO') {
      classClaim = 'Essa labareda pixelada incinera monstros fatais em um piscar de olhos';
    } else if (arch3 === 'MAGO_VERMELHO') {
      classClaim = 'Essa lamina encantada pixelada resolve qualquer combate fatal com graca';
    } else if (arch3 === 'MAGO_BRANCO') {
      classClaim = 'Essa oracao pixelada restaura ferimentos fatais em um segundo';
    }

    text = `Fique quieto, ${mockTarget}! ${classClaim}, segundo a cartilha deste jogo!`;
  }

  // Dungeon Ar / Fogo / Agua dialog lines
  if (text.includes('Estou enjoada de comer rabanete de cura') || text.includes('Estou enjoado de comer rabanete de cura')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Estou farto de mastigar racao militar');
    } else if (arch3 === 'MONGE') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Cansei de dieta de treino a base de raiz');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Cansei de comida sem graca de estalagem');
    }
  }

  if (text.includes('Tomem todas as pocoes que sobraram na mochila')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Apertem as fivelas da armadura');
    } else if (arch3 === 'MONGE') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Estalem os dedos e fechem os punhos');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Liberem todo o poder arcano acumulado');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Preparem as adagas e os reflexos');
    }
  }

  return { speaker, text };
};

export const getCompanionForestDialogue = (hero: Hero, leaderName: string = 'Heroi'): string => {
  const arch = getHeroClassArchetype(hero.heroClass);
  const heroClass = hero.heroClass || 'Heroi';

  if (hero.id?.includes('1') || hero.name === 'Lyra' || arch === 'MAGO_NEGRO' || arch === 'MAGO_BRANCO') {
    return `${leaderName}! Finalmente voce pisou no ladrilho correto! Eu ja estava criando raizes esperando aqui como bom ${heroClass}.`;
  }

  if (arch === 'MONGE') {
    return 'Eu poderia ter dado um salto mortal por cima do riacho, mas o jogo nao tem botao de pular!';
  }
  if (arch === 'GUERREIRO') {
    return 'Eu poderia ter quebrado uma tora com a lamina pra atravessar, mas o jogo nao tem botao de pular!';
  }
  if (arch === 'LADRAO') {
    return 'Eu poderia ter saltado sorrateiramente por cima das pedras, mas o jogo nao tem botao de pular!';
  }
  if (arch === 'MAGO_VERMELHO') {
    return 'Eu poderia ter cruzado o riacho com um passo arcano elegante, mas o jogo nao tem botao de pular!';
  }

  return 'Eu poderia ter pulado esse riacho, mas o jogo nao tem botao de pulo!';
};

export const getCompanionRecruitMessage = (hero: Hero, slotIndex: number): { title: string; message: string } => {
  const name = hero.name || `Heroi ${slotIndex + 1}`;
  const cls = hero.heroClass || 'Aventureiro';

  if (slotIndex === 1) {
    return {
      title: 'COMPANHEIRO RECRUTADO',
      message: `${name} entrou na fila indiana como ${cls}! Agora voces andam grudadinhos feito uma centopeia de pixels.`
    };
  }

  if (slotIndex === 2) {
    return {
      title: 'COMPANHEIRO RECRUTADO',
      message: `${name} juntou-se a comitiva empunhando seus talentos de ${cls}! Faltando apenas mais um desavisado para completar a cota de herois.`
    };
  }

  return {
    title: 'QUARTETO COMPLETO',
    message: `${name} integrou a tropa como ${cls}! Agora que os quatro herois estao reunidos, marchem para a clareira ao norte enfrentar o inevitavel chefe de saida!`
  };
};
