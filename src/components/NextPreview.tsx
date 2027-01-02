import { useGameSelector } from '@/hooks/useGame.ts';
import { useLevelBlocks } from '@/hooks/useLevelLook.ts';
import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/NextPreview.module.css';
import { PieceSlot } from '@/components/PiecePreview.tsx';

interface NextPreviewProps {
  readonly controller: GameController;
}

/** The upcoming pieces, soonest first. */
export const NextPreview = ({ controller }: NextPreviewProps) => {
  const upcomingPieces = useGameSelector(controller, (state) => state.upcomingPieces);
  const blocks = useLevelBlocks(controller);

  return (
    <section className={`${frames.panel} ${styles.next}`} aria-label="Next pieces">
      <h2 className={frames.heading}>Next</h2>
      <div className={styles.queue}>
        {upcomingPieces.map((tetromino, index) => (
          // Pieces repeat across bags, so the queue position is the stable identity here.
          <PieceSlot key={index} tetromino={tetromino} blocks={blocks} />
        ))}
      </div>
    </section>
  );
};
