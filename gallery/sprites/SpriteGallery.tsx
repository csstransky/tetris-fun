import { useState } from 'react';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import { LANDSCAPE_WIDTH, spritesOf } from '@/graphics/backgrounds/Background.ts';
import type { Background } from '@/graphics/backgrounds/Background.ts';
import { LEVEL_BACKGROUNDS } from '@/graphics/levels/levelBackgrounds.ts';
import { LINE_CLEAR_THEMES } from '@/graphics/levels/lineClearThemes.ts';
import { UI_COLORS } from '@/graphics/palette.ts';
import type { ColorRamp } from '@/graphics/palette.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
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
import { BUTTON_FRAME, PANEL_FRAME } from '@/graphics/sprites/scenery.ts';
import { getLandscapeDataUrl } from '@/render/landscape.ts';
import { getSpriteDataUrl } from '@/render/spriteAtlas.ts';
import { Choice } from '@gallery/Choice.tsx';
import styles from '@gallery/sprites/SpriteGallery.module.css';

/** Screen pixels per art pixel in the gallery. */
const ZOOM = 4;

type SpriteGroup = readonly [title: string, sprites: readonly Sprite[]];

const ART_CHOICES = LINE_CLEAR_THEMES.map(({ art }) => [art, art.palette.name] as const);
const BACKGROUND_CHOICES = [...new Set(LEVEL_BACKGROUNDS)].map(
  (background) => [background, background.name] as const,
);

/** The sprites a palette colors. */
const boardSpriteGroups = (art: BlockArt): readonly SpriteGroup[] => [
  ['Blocks', Object.values(art.blocks)],
  ['Ghosts', Object.values(art.ghosts)],
  ['Board', [art.wellTile, art.boardFrame]],
  [
    'Line-clear effects',
    [
      ...art.smokePuffFrames,
      ...art.flameFrames,
      ...art.orbFrames,
      ...art.sparkleFrames,
      ...Object.values(art.gems),
    ],
  ],
];

/** The sprites that look the same at every level. */
const SCREEN_SPRITE_GROUPS: readonly SpriteGroup[] = [
  [
    'Screen',
    [PANEL_FRAME, BUTTON_FRAME, PAUSE_ICON, PLAY_ICON, WRENCH_ICON, TOGGLE_OFF, TOGGLE_ON],
  ],
  ['Keys', [KEY_CAP, ARROW_LEFT_ICON, ARROW_RIGHT_ICON, ARROW_UP_ICON, ARROW_DOWN_ICON]],
];

const RAMP_TONES: readonly (keyof ColorRamp)[] = ['outline', 'shadow', 'base', 'light', 'shine'];

const Swatch = ({ name, color }: { readonly name: string; readonly color: string }) => (
  <li className={styles.swatch}>
    <span className={styles.chip} style={{ backgroundColor: color }} />
    <code>{name}</code>
    <code className={styles.dim}>{color}</code>
  </li>
);

/** A titled list of named colors. */
const Swatches = ({
  title,
  colors,
}: {
  readonly title: string;
  readonly colors: Readonly<Record<string, string>>;
}) => (
  <section>
    <h2 className={styles.heading}>{title}</h2>
    <ul className={styles.grid}>
      {Object.entries(colors).map(([name, color]) => (
        <Swatch key={name} name={name} color={color} />
      ))}
    </ul>
  </section>
);

/** Titled groups of sprites, enlarged and labeled. */
const SpriteGroups = ({ groups }: { readonly groups: readonly SpriteGroup[] }) =>
  groups.map(([title, sprites]) => (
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
  ));

/**
 * Every sprite enlarged and labeled with its name, plus the colors, in the palette and background
 * picked at the top, so art can be reviewed and discussed by name. Development only: open the dev
 * server with `/gallery/sprites/`.
 */
export const SpriteGallery = () => {
  const [art, setArt] = useState<BlockArt>(LINE_CLEAR_THEMES[0].art);
  const [background, setBackground] = useState<Background>(LEVEL_BACKGROUNDS[0]);
  const { palette } = art;

  return (
    <main className={styles.gallery}>
      <h1 className={styles.title}>Sprites</h1>
      <div className={styles.controls}>
        <Choice label="Palette" options={ART_CHOICES} value={art} onChange={setArt} />
        <Choice
          label="Background"
          options={BACKGROUND_CHOICES}
          value={background}
          onChange={setBackground}
        />
      </div>

      <SpriteGroups groups={boardSpriteGroups(art)} />
      <section>
        <h2 className={styles.heading}>Tetromino ramps</h2>
        {Object.entries(palette.ramps).map(([tetromino, ramp]) => (
          <ul key={tetromino} className={styles.grid}>
            {RAMP_TONES.map((tone) => (
              <Swatch key={tone} name={`${tetromino}.${tone}`} color={ramp[tone]} />
            ))}
          </ul>
        ))}
      </section>
      <Swatches title="Board colors" colors={{ ...palette.boardColors }} />
      <Swatches title="Effect colors" colors={{ ...palette.effectColors }} />

      <section>
        <h2 className={styles.heading}>Landscape strip</h2>
        <img
          className={styles.sprite}
          src={getLandscapeDataUrl(background)}
          width={LANDSCAPE_WIDTH * ZOOM}
          alt="The page background: sky, clouds, mountains, forest and ground"
        />
      </section>
      <SpriteGroups groups={[['Background', spritesOf(background)]]} />

      <SpriteGroups groups={SCREEN_SPRITE_GROUPS} />
      <Swatches title="Screen colors" colors={UI_COLORS} />
    </main>
  );
};
