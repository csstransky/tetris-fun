import { InputIntent } from '@/input/InputSource.ts';
import { useEffectSettings } from '@/hooks/useEffectSettings.ts';
import { useGameSelector } from '@/hooks/useGame.ts';
import { useLevelBlocks } from '@/hooks/useLevelLook.ts';
import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/HoldPreview.module.css';
import { PieceSlot } from '@/components/PiecePreview.tsx';

interface HoldPreviewProps {
  readonly controller: GameController;
}

/**
 * The held piece, grayed out while it can't be swapped back in. The box shakes as a piece goes in,
 * unless the player turned shaking off. The whole panel is a button, so touch players can tap it
 * to hold; it stays out of the tab order because keyboard players have their own hold keys.
 */
export const HoldPreview = ({ controller }: HoldPreviewProps) => {
  const heldPiece = useGameSelector(controller, (state) => state.heldPiece);
  const blocks = useLevelBlocks(controller);
  const isHoldAvailable = useGameSelector(controller, (state) => state.isHoldAvailable);
  const { screenShake } = useEffectSettings();
  const wasJustHeld = !isHoldAvailable;

  return (
    <button
      type="button"
      tabIndex={-1}
      className={`${frames.panel} ${styles.hold} ${wasJustHeld && screenShake ? styles.shaking : ''}`}
      aria-label={heldPiece === null ? 'Hold piece' : `Hold piece, holding ${heldPiece}`}
      onClick={() => {
        controller.handleIntent(InputIntent.Hold);
      }}
    >
      <span className={frames.heading}>Hold</span>
      <span className={`${styles.piece} ${isHoldAvailable ? '' : styles.unavailable}`}>
        <PieceSlot tetromino={heldPiece} blocks={blocks} />
      </span>
    </button>
  );
};
