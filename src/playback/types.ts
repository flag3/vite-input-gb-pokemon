import type { InputAction, Position } from "../keyboard/types";

export interface StateHistory {
  position: Position;
  isHiragana: boolean;
  action: InputAction | null;
  inputChar: string | null;
}
