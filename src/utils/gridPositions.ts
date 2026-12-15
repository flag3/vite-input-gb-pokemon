import { createGrid } from "../constants/characterGrids";
import type { CharacterPosition, GameVersion } from "../types";

/**
 * ひらがな/カタカナの対応マップ
 */
interface CharVariantMap {
  readonly [char: string]: Array<string>;
}

export const HIRAGANA_KATAKANA_MAP: CharVariantMap = {
  り: ["リ"],
  リ: ["り"],
  へ: ["ヘ"],
  ヘ: ["へ"],
};

/**
 * 各ゲームバージョンのスペース位置を取得する
 */
interface SpacePositions {
  hiraganaSpaces: Array<CharacterPosition>;
  katakanaSpaces: Array<CharacterPosition>;
}

export const getSpacePositions = (version: GameVersion): SpacePositions => {
  const spacesIn = (isHiragana: boolean): Array<CharacterPosition> =>
    createGrid(version, isHiragana).grid.filter((pos) => pos.char === "　");

  return { hiraganaSpaces: spacesIn(true), katakanaSpaces: spacesIn(false) };
};
