import { RotationState, getShapeCells } from '../engine/index.ts';
import type { Tetromino } from '../engine/index.ts';
import { useGameSelector } from '../hooks/useGame.ts';
import { TETROMINO_COLORS } from '../render/palette.ts';
import type { GameController } from '../runtime/GameController.ts';
import styles from './NextPreview.module.css';

interface NextPreviewProps {
  readonly controller: GameController;
}

/** A tetromino drawn as a small CSS grid, trimmed to the cells it occupies. */
function PiecePreview({ tetromino }: { readonly tetromino: Tetromino }) {
  const cells = getShapeCells(tetromino, RotationState.Spawn);
  const firstRow = Math.min(...cells.map((cell) => cell.row));
  const firstColumn = Math.min(...cells.map((cell) => cell.column));
  const columnCount = Math.max(...cells.map((cell) => cell.column)) - firstColumn + 1;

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
            backgroundColor: TETROMINO_COLORS[tetromino],
          }}
        />
      ))}
    </div>
  );
}

export function NextPreview({ controller }: NextPreviewProps) {
  // `upcomingPieces` is an existing array in state, so this selector is stable between frames.
  const upcomingPieces = useGameSelector(controller, (state) => state.upcomingPieces);

  return (
    <section className={styles.next} aria-label="Next pieces">
      <h2 className={styles.heading}>Next</h2>
      <div className={styles.queue}>
        {upcomingPieces.map((tetromino, index) => (
          // Pieces repeat across bags, so the queue position is the stable identity here.
          <PiecePreview key={index} tetromino={tetromino} />
        ))}
      </div>
    </section>
  );
}
