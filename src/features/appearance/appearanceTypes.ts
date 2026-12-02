import { GameId } from '../../types/game';

export interface StyleOption {
  id: string;
  name: string;
  description: string;
  previewColor?: string;
  previewBg?: string;
  badge?: string;
}

export interface AppearanceSection {
  key: string;
  label: string;
  description: string;
  options: StyleOption[];
}

export interface GameAppearanceConfig {
  gameId: GameId;
  gameName: string;
  sections: AppearanceSection[];
  defaultValues: Record<string, string>;
}

export type AllGameAppearanceState = Record<GameId, Record<string, string>>;
