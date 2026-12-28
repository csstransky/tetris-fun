import { RotationState, getShapeCells } from '@/engine/index.ts';
import type { Tetromino } from '@/engine/index.ts';
import { BLOCK_SPRITES } from '@/graphics/sprites/blocks.ts';
import { getSpriteDataUrl } from '@/render/spriteAtlas.ts';
import styles from '@/components/PiecePreview.module.css';

interface PieceSlotProps {
  /** The piece to show, or `null` for an empty slot. */
  readonly tetromino: Tetromino | null;
}

/**
 * A tetromino in spawn orientation, centered in a fixed box four cells wide and two tall, so every
 * piece takes the same room and sits evenly in its panel. Cells are `--preview-cell-size` square.
 */
export const PieceSlot = ({ tetromino }: PieceSlotProps) => {
  return (
    <div className={styles.slot}>
      {tetromino === null ? null : <PiecePreview tetromino={tetromino} />}
    </div>
  );
};

/** The piece drawn as a small CSS grid of its block sprite, trimmed to the cells it occupies. */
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
