import { Action, ActionId, Player, BattleEvent, TurnResult, CharacterId, BaseStats } from '../types/battle';

export const ACTIONS: Record<ActionId, Action> = {
  defend: { id: 'defend', name: '방어', cost: 2, priority: 0, description: '근접 피해 50% 감소. 성공 시 1 AP 환급.' },
  counter: { id: 'counter', name: '반격', cost: 4, priority: 0, description: '근접/강타 반격. 실패 시 리스크 큼.' },
  stone: { id: 'stone', name: '돌던지기', cost: 2, priority: 1, multiplier: 0.25, description: '매우 빠름. 적의 비싼 액션 캔슬용.' },
  melee: { id: 'melee', name: '근접 공격', cost: 3, priority: 2, multiplier: 1.0, description: '표준 공격.' },
  smash: { id: 'smash', name: '강타', cost: 6, priority: 3, multiplier: 2.2, description: '느리지만 치명적. 방어 파괴.' },
  taunt: { id: 'taunt', name: '도발', cost: 1, priority: 5, description: '적 AP 3~5 감소. 성공 시 하이리턴.' },
};

export const CHARACTER_PRESETS: Record<CharacterId, { name: string; emoji: string; stats: BaseStats }> = {
  knight: { name: '성기사', emoji: '⚔️', stats: { STR: 12, DEX: 8, CON: 10 } },
  orc: { name: '오크', emoji: '👹', stats: { STR: 15, DEX: 5, CON: 10 } },
  mage: { name: '마법사', emoji: '🧙', stats: { STR: 5, DEX: 15, CON: 10 } },
  thief: { name: '도적', emoji: '👤', stats: { STR: 8, DEX: 12, CON: 10 } },
};

export class BattleEngine {
  static calculateDerivedStats(base: { STR: number; DEX: number; CON: number }) {
    return {
      maxHp: base.CON * 10,
      hp: base.CON * 10,
      atk: base.STR * 2,
      def: base.CON * 0.5,
      ap: 3,
      maxAp: 20,
    };
  }

  static createPlayer(id: string, name: string, characterId: CharacterId): Player {
    const preset = CHARACTER_PRESETS[characterId] || CHARACTER_PRESETS.knight;
    return {
      id,
      name: name || preset.name,
      characterId,
      baseStats: preset.stats,
      derivedStats: this.calculateDerivedStats(preset.stats)
    };
  }

  static resolveTurn(playerA: Player, playerB: Player): { events: BattleEvent[], nextA: Player, nextB: Player } {
    const events: BattleEvent[] = [];
    const actionA = playerA.currentAction ? ACTIONS[playerA.currentAction] : null;
    const actionB = playerB.currentAction ? ACTIONS[playerB.currentAction] : null;

    let isACanceled = false;
    let isBCanceled = false;

    // Deep copy state for resolution to return new state
    const nextA: Player = JSON.parse(JSON.stringify(playerA));
    const nextB: Player = JSON.parse(JSON.stringify(playerB));

    // Deduct AP
    if (actionA) nextA.derivedStats.ap = Math.max(0, nextA.derivedStats.ap - actionA.cost);
    if (actionB) nextB.derivedStats.ap = Math.max(0, nextB.derivedStats.ap - actionB.cost);

    const queue: { p: Player, a: Action, opponent: Player }[] = [];
    if (actionA) queue.push({ p: nextA, a: actionA, opponent: nextB });
    if (actionB) queue.push({ p: nextB, a: actionB, opponent: nextA });
    queue.sort((a, b) => {
      if (a.a.priority !== b.a.priority) return a.a.priority - b.a.priority;
      return a.p.id.localeCompare(b.p.id);
    });

    for (const entry of queue) {
      const { p, a, opponent } = entry;
      const isCurrentCanceled = p.id === nextA.id ? isACanceled : isBCanceled;

      if (isCurrentCanceled) continue;

      if (a.id === 'stone' || a.id === 'melee' || a.id === 'smash') {
        let damage = p.derivedStats.atk * (a.multiplier || 1);
        const oppAction = opponent.currentAction ? ACTIONS[opponent.currentAction] : null;
        
        if (oppAction?.id === 'counter' && (a.id === 'melee' || a.id === 'smash')) {
          events.push({ type: 'reflect', targetId: p.id, value: damage, description: `${opponent.name}의 반격!` });
          p.derivedStats.hp = Math.max(0, p.derivedStats.hp - damage);
          if (p.id === nextA.id) isACanceled = true; else isBCanceled = true;
          continue;
        }

        if (oppAction?.id === 'defend' && a.id === 'melee') {
          damage *= 0.5;
          events.push({ type: 'defend', targetId: opponent.id, description: `${opponent.name}이 방어에 성공했습니다.` });
        }

        if (oppAction?.id === 'taunt') {
          damage *= 1.5;
        }

        opponent.derivedStats.hp = Math.max(0, opponent.derivedStats.hp - damage);
        events.push({ type: 'damage', targetId: opponent.id, value: damage, description: `${p.name}의 ${a.name}!` });
        
        if (opponent.id === nextA.id) isACanceled = true; else isBCanceled = true;
      }

      if (a.id === 'taunt' && !isCurrentCanceled) {
        const apLoss = Math.floor(Math.random() * 3) + 3;
        opponent.derivedStats.ap = Math.max(0, opponent.derivedStats.ap - apLoss);
        events.push({ type: 'ap_change', targetId: opponent.id, value: -apLoss, description: `${p.name}의 도발! 적 AP ${apLoss} 감소.` });
      }
      
      if (a.id === 'defend' && !isCurrentCanceled) {
        const oppAction = opponent.currentAction ? ACTIONS[opponent.currentAction] : null;
        if (oppAction?.id === 'melee') {
          p.derivedStats.ap = Math.min(p.derivedStats.maxAp, p.derivedStats.ap + 1);
          events.push({ type: 'ap_change', targetId: p.id, value: 1, description: `방어 성공! 1 AP 환급.` });
        }
      }
    }

    // Turn AP regen
    nextA.derivedStats.ap = Math.min(nextA.derivedStats.maxAp, nextA.derivedStats.ap + 3);
    nextB.derivedStats.ap = Math.min(nextB.derivedStats.maxAp, nextB.derivedStats.ap + 3);

    // Clear current actions
    nextA.currentAction = undefined;
    nextB.currentAction = undefined;

    return { events, nextA, nextB };
  }
}