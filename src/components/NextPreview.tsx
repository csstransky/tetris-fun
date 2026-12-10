import { RotationState, getShapeCells } from '@/engine/index.ts';
import type { Tetromino } from '@/engine/index.ts';
import { useGameSelector } from '@/hooks/useGame.ts';
import { BLOCK_SPRITES } from '@/graphics/sprites/blocks.ts';
import { getSpriteDataUrl } from '@/render/spriteAtlas.ts';
import type { GameController } from '@/runtime/GameController.ts';
import frames from '@/components/PixelFrame.module.css';
import styles from '@/components/NextPreview.module.css';

interface NextPreviewProps {
  readonly controller: GameController;
}

/**
 * A tetromino in spawn orientation, drawn as a small CSS grid of its block sprite, trimmed to the
 * cells it occupies.
 */
const PiecePreview = ({ tetromino }: { readonly tetromino: Tetromino }) => {
  const cells = getShapeCells(tetromino, RotationState.Spawn);
  const firstRow = Math.min(...cells.map((cell) => cell.row));
  const firstColumn = Math.min(...cells.map((cell) => cell.column));
  const columnCount = Math.max(...cells.map((cell) => cell.column)) - firstColumn + 1;
  const blockImage = `url("${getSpriteDataUrl(BLOCK_SPRITES[tetromino])}")`;

  return (
    <div
      className={styles.piece}
      style={{ gridTemplateColumns: `repeat(${String(columnCount)}, var(--preview-cell-size))` }}
      aria-label={`${tetromino} piece`}
      role="img"
    >
      {cells.map((cell) => (
        <span
          key={`${String(cell.row)}-${String(cell.column)}`}
          className={styles.cell}
          style={{
            gridRow: cell.row - firstRow + 1,
            gridColumn: cell.column - firstColumn + 1,
            backgroundImage: blockImage,
          }}
        />
      ))}
    </div>
  );
};

/** The upcoming pieces, soonest first. */
export const NextPreview = ({ controller }: NextPreviewProps) => {
  const upcomingPieces = useGameSelector(controller, (state) => state.upcomingPieces);

  return (
    <section className={`${frames.panel} ${styles.next}`} aria-label="Next pieces">
      <h2 className={frames.heading}>Next</h2>
      <div className={styles.queue}>
        {upcomingPieces.map((tetromino, index) => (
          // Pieces repeat across bags, so the queue position is the stable identity here.
          <PiecePreview key={index} tetromino={tetromino} />
        ))}
      </div>
    </section>
  );
};
