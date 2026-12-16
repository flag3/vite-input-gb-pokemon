import type { CharacterGrid, CharacterPosition, InputAction } from "../keyboard/types";
import { getSpacePositions } from "../keyboard/gridPositions";
import { findShortestPath } from "./shortestPath";

/**
 * 最適なスペース位置を見つける
 */
interface SpacePlan {
  position: CharacterPosition;
  actions: Array<InputAction>;
  totalSteps: number;
}

export const findOptimalSpacePosition = (
  currentPosition: CharacterPosition,
  nextCharPosition: CharacterPosition | null,
  currentIsHiragana: boolean,
  grid: CharacterGrid,
): SpacePlan => {
  const spacePositions = getSpacePositions(grid.version);

  if (spacePositions.hiraganaSpaces.length === 0 && spacePositions.katakanaSpaces.length === 0) {
    return {
      position: { char: "　", x: currentPosition.x, y: currentPosition.y },
      actions: ["A"],
      totalSteps: 1,
    };
  }

  let minTotalSteps = Infinity;
  let optimalPosition = spacePositions.hiraganaSpaces[0] || spacePositions.katakanaSpaces[0];
  let optimalActions: Array<InputAction> = [];

  // 現在のモードのスペースはそのまま、他のモードのスペースは "s"（モード切替）を先頭に付けて試す
  const candidates: Array<{ spaces: Array<CharacterPosition>; prefix: Array<InputAction> }> = [
    {
      spaces: currentIsHiragana ? spacePositions.hiraganaSpaces : spacePositions.katakanaSpaces,
      prefix: [],
    },
    {
      spaces: currentIsHiragana ? spacePositions.katakanaSpaces : spacePositions.hiraganaSpaces,
      prefix: ["s"],
    },
  ];

  for (const { spaces, prefix } of candidates) {
    for (const spacePos of spaces) {
      const actions: Array<InputAction> = [...prefix];

      if (currentPosition.x !== spacePos.x || currentPosition.y !== spacePos.y) {
        actions.push(...findShortestPath(currentPosition, spacePos, grid));
      }

      actions.push("A");

      let totalSteps = actions.length;

      if (nextCharPosition) {
        totalSteps += findShortestPath(spacePos, nextCharPosition, grid).length;
      }

      if (totalSteps < minTotalSteps) {
        minTotalSteps = totalSteps;
        optimalPosition = spacePos;
        optimalActions = actions;
      }
    }
  }

  return {
    position: optimalPosition,
    actions: optimalActions,
    totalSteps: minTotalSteps,
  };
};
