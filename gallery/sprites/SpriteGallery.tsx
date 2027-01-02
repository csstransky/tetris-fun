import { EFFECT_COLORS, TETROMINO_RAMPS, UI_COLORS } from '@/graphics/palette.ts';
import type { ColorRamp } from '@/graphics/palette.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
import { BLOCK_SPRITES, GHOST_SPRITES } from '@/graphics/sprites/blocks.ts';
import {
  FLAME_FRAMES,
  GEM_SPRITES,
  ORB_FRAMES,
  SMOKE_PUFF_FRAMES,
  SPARKLE_FRAMES,
} from '@/graphics/sprites/effects.ts';
import {
  PAUSE_ICON,
  PLAY_ICON,
  TOGGLE_OFF,
  TOGGLE_ON,
  WRENCH_ICON,
} from '@/graphics/sprites/icons.ts';
import {
  ARROW_DOWN_ICON,
  ARROW_LEFT_ICON,
  ARROW_RIGHT_ICON,
  ARROW_UP_ICON,
  KEY_CAP,
} from '@/graphics/sprites/keys.ts';
import {
  LANDSCAPE_COLORS,
  LANDSCAPE_SPRITES,
  LANDSCAPE_WIDTH,
} from '@/graphics/sprites/landscape.ts';
import { BOARD_FRAME, BUTTON_FRAME, PANEL_FRAME, WELL_TILE } from '@/graphics/sprites/scenery.ts';
import { getLandscapeDataUrl } from '@/render/landscape.ts';
import { getSpriteDataUrl } from '@/render/spriteAtlas.ts';
import styles from '@gallery/sprites/SpriteGallery.module.css';

/** Screen pixels per art pixel in the gallery. */
const ZOOM = 4;

const SPRITE_GROUPS: readonly (readonly [title: string, sprites: readonly Sprite[]])[] = [
  ['Blocks', Object.values(BLOCK_SPRITES)],
  ['Ghosts', Object.values(GHOST_SPRITES)],
  ['Board', [WELL_TILE, BOARD_FRAME]],
  [
    'Screen',
    [PANEL_FRAME, BUTTON_FRAME, PAUSE_ICON, PLAY_ICON, WRENCH_ICON, TOGGLE_OFF, TOGGLE_ON],
  ],
  ['Keys', [KEY_CAP, ARROW_LEFT_ICON, ARROW_RIGHT_ICON, ARROW_UP_ICON, ARROW_DOWN_ICON]],
  ['Landscape', LANDSCAPE_SPRITES],
  [
    'Line-clear effects',
    [
      ...SMOKE_PUFF_FRAMES,
      ...FLAME_FRAMES,
      ...ORB_FRAMES,
      ...SPARKLE_FRAMES,
      ...Object.values(GEM_SPRITES),
    ],
  ],
];

const RAMP_TONES: readonly (keyof ColorRamp)[] = ['outline', 'shadow', 'base', 'light', 'shine'];

const Swatch = ({ name, color }: { readonly name: string; readonly color: string }) => (
  <li className={styles.swatch}>
    <span className={styles.chip} style={{ backgroundColor: color }} />
    <code>{name}</code>
    <code className={styles.dim}>{color}</code>
  </li>
);

/**
 * Every sprite enlarged and labeled with its name, plus the palette, so art can be reviewed and
 * discussed by name. Development only: open the dev server with `/gallery/sprites/`.
 */
export const SpriteGallery = () => (
  <main className={styles.gallery}>
    <h1 className={styles.title}>Sprites</h1>
    {SPRITE_GROUPS.map(([title, sprites]) => (
      <section key={title}>
        <h2 className={styles.heading}>{title}</h2>
        <ul className={styles.grid}>
          {sprites.map((sprite) => (
            <li key={sprite.name} className={styles.item}>
              <img
                className={styles.sprite}
                src={getSpriteDataUrl(sprite)}
                width={sprite.width * ZOOM}
                height={sprite.height * ZOOM}
                alt=""
              />
              <code>{sprite.name}</code>
              <code className={styles.dim}>
                {sprite.width}×{sprite.height}
              </code>
            </li>
          ))}
        </ul>
      </section>
    ))}

    <section>
      <h2 className={styles.heading}>Landscape strip</h2>
      <img
        className={styles.sprite}
        src={getLandscapeDataUrl()}
        width={LANDSCAPE_WIDTH * ZOOM}
        alt="The page background: sky, clouds, mountains, forest and ground"
      />
    </section>

    <section>
      <h2 className={styles.heading}>Tetromino ramps</h2>
      {Object.entries(TETROMINO_RAMPS).map(([tetromino, ramp]) => (
        <ul key={tetromino} className={styles.grid}>
          {RAMP_TONES.map((tone) => (
            <Swatch key={tone} name={`${tetromino}.${tone}`} color={ramp[tone]} />
          ))}
        </ul>
      ))}
    </section>

    <section>
      <h2 className={styles.heading}>Landscape colors</h2>
      <ul className={styles.grid}>
        {Object.entries(LANDSCAPE_COLORS).map(([name, color]) => (
          <Swatch key={name} name={name} color={color} />
        ))}
      </ul>
    </section>

    <section>
      <h2 className={styles.heading}>Effect colors</h2>
      <ul className={styles.grid}>
        {Object.entries(EFFECT_COLORS).map(([name, color]) => (
          <Swatch key={name} name={name} color={color} />
        ))}
      </ul>
    </section>

    <section>
      <h2 className={styles.heading}>Screen colors</h2>
      <ul className={styles.grid}>
        {Object.entries(UI_COLORS).map(([name, color]) => (
          <Swatch key={name} name={name} color={color} />
        ))}
      </ul>
    </section>
  </main>
);
