import { BASE_GRIDS } from "../keyboard/characterGrids";
import {
  DAKUTEN_MAP,
  DAKUTEN_REVERSE_MAP,
  isDakutenChar,
  isDiacriticalMark,
  isControlChar,
} from "../keyboard/gameRules";
import type { GameVersion } from "../keyboard/types";
import type { StateHistory } from "../playback/types";

// 半角から全角への変換マップ
interface CharMap {
  readonly [char: string]: string;
}

const HALFWIDTH_TO_FULLWIDTH_MAP: CharMap = {
  "!": "！",
  "?": "？",
  "/": "／",
  "0": "０",
  "1": "１",
  "2": "２",
  "3": "３",
  "4": "４",
  "5": "５",
  "6": "６",
  "7": "７",
  "8": "８",
  "9": "９",
};

// スペース文字を正規化する関数
export const normalizeSpaces = (text: string): string => text.replaceAll(" ", "　");

// 半角文字を全角に変換する関数
export const normalizeHalfwidthChars = (text: string): string =>
  Array.from(text, (char) => HALFWIDTH_TO_FULLWIDTH_MAP[char] || char).join("");

const excludeSpecialChars = (char: string): boolean => {
  return !isControlChar(char) && !isDiacriticalMark(char) && char !== "　";
};

// 各グリッドで使用可能な文字のセット（バージョン別）
const toCharSet = (grid: Array<Array<string>>): Set<string> =>
  new Set(grid.flat().filter(excludeSpecialChars));

const KANA_SETS = Object.fromEntries(
  Object.entries(BASE_GRIDS).map(([version, grids]) => [
    version,
    { hiragana: toCharSet(grids.hiragana), katakana: toCharSet(grids.katakana) },
  ]),
) as Record<GameVersion, { hiragana: Set<string>; katakana: Set<string> }>;

interface DecomposedText {
  chars: Array<string>;
  modes: Array<boolean>;
}

export const decomposeTextWithMode = (
  text: string,
  initialIsHiragana: boolean,
  version: GameVersion,
): DecomposedText => {
  const result: Array<string> = [];
  const modes: Array<boolean> = [];
  let currentIsHiragana = initialIsHiragana;

  // スペースを正規化し、半角文字を全角に変換
  const normalizedText = normalizeSpaces(normalizeHalfwidthChars(text));

  for (const char of normalizedText) {
    const decomposed = DAKUTEN_MAP[char];
    const chars = decomposed ? [decomposed[0], decomposed[1]] : [char];

    for (const c of chars) {
      if (c === "　" || c === "ED") {
        result.push(c);
        modes.push(currentIsHiragana);
        continue;
      }

      if (isDiacriticalMark(c)) {
        result.push(c);
        modes.push(modes.at(-1) || currentIsHiragana);
        continue;
      }

      const charIsHiragana = KANA_SETS[version].hiragana.has(c);
      const charIsKatakana = KANA_SETS[version].katakana.has(c);

      if ((charIsHiragana && !currentIsHiragana) || (charIsKatakana && currentIsHiragana)) {
        currentIsHiragana = !currentIsHiragana;
      }

      result.push(c);
      modes.push(currentIsHiragana);
    }
  }

  return { chars: result, modes };
};

/**
 * 再生履歴（Aで入力・Bで削除・濁点合成）から現在の表示テキストを復元する
 */
export const getDisplayText = (history: Array<StateHistory>): string => {
  let text = "";

  for (const state of history) {
    if (state.action === "B") {
      text = text.slice(0, -1);
    } else if (state.action === "A" && state.inputChar) {
      const lastChar = text.at(-1);
      if (isDakutenChar(state.inputChar)) {
        const combined = lastChar ? DAKUTEN_REVERSE_MAP[lastChar]?.[state.inputChar] : undefined;
        if (combined) {
          text = text.slice(0, -1) + combined;
        }
      } else if (!isControlChar(state.inputChar)) {
        text += state.inputChar;
      }
    }
  }

  return text;
};
