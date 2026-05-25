export type StatType = 'STR' | 'DEX' | 'CON';

export interface BaseStats {
  STR: number;
  DEX: number;
  CON: number;
}

export interface DerivedStats {
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  ap: number;
  maxAp: number;
}

export type ActionId = 'stone' | 'melee' | 'smash' | 'defend' | 'counter' | 'taunt';

export interface Action {
  id: ActionId;
  name: string;
  cost: number;
  priority: number;
  multiplier?: number;
  description: string;
}

export type CharacterId = 'knight' | 'orc' | 'mage' | 'thief';

export interface Player {
  id: string;
  name: string;
  characterId: CharacterId;
  baseStats: BaseStats;
  derivedStats: DerivedStats;
  currentAction?: ActionId;
}

export interface TurnResult {
  playerAAction?: ActionId;
  playerBAction?: ActionId;
  events: BattleEvent[];
  playerAState: Player;
  playerBState: Player;
}

export interface BattleEvent {
  type: 'damage' | 'cancel' | 'ap_change' | 'reflect' | 'defend';
  targetId: string;
  value?: number;
  description: string;
}
