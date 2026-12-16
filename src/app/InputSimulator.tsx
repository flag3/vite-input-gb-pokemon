import { createGrid } from "../keyboard/characterGrids";
import { useInputProcessing } from "./useInputProcessing";
import { usePlayback } from "../playback/usePlayback";
import { CharacterGrid } from "../keyboard/CharacterGrid";
import { InputControls } from "./InputControls";
import { InputSequence } from "../playback/InputSequence";
import type { CSSProperties } from "react";

const InputSimulator = () => {
  const {
    inputText,
    currentVersion,
    sequences,
    handleTextChange,
    handleCompositionEnd,
    handleVersionChange,
  } = useInputProcessing();
  const {
    isPlaying,
    currentStep,
    playbackSpeed,
    stateHistory,
    currentPosition,
    isHiragana,
    totalSteps,
    handleStepForward,
    handleStepBackward,
    handlePlayPause,
    handleReset,
    handleSpeedChange,
  } = usePlayback(inputText, currentVersion, sequences);
  const grid = createGrid(currentVersion, isHiragana);

  return (
    <div className="simulator-layout" style={{ "--grid-width": grid.width } as CSSProperties}>
      <div>
        <InputControls
          inputText={inputText}
          currentVersion={currentVersion}
          isPlaying={isPlaying}
          currentStep={currentStep}
          totalSteps={totalSteps}
          playbackSpeed={playbackSpeed}
          onTextChange={handleTextChange}
          onCompositionEnd={handleCompositionEnd}
          onVersionChange={handleVersionChange}
          onPlayPause={handlePlayPause}
          onReset={handleReset}
          onStepForward={handleStepForward}
          onStepBackward={handleStepBackward}
          onSpeedChange={handleSpeedChange}
        />

        <CharacterGrid grid={grid} currentPosition={currentPosition} />
      </div>

      <InputSequence sequences={sequences} currentStep={currentStep} stateHistory={stateHistory} />
    </div>
  );
};

export default InputSimulator;
