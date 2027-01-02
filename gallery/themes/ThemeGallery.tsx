import { useState } from 'react';
import { BackgroundParticles } from '@/components/BackgroundParticles.tsx';
import type { Background } from '@/graphics/backgrounds/Background.ts';
import { LEVEL_BACKGROUNDS, backgroundForLevel } from '@/graphics/levels/levelBackgrounds.ts';
import { LINE_CLEAR_THEMES, lineClearThemeForLevel } from '@/graphics/levels/lineClearThemes.ts';
import type { LineClearTheme } from '@/graphics/levels/lineClearThemes.ts';
import { useInstalledBackground } from '@/hooks/useLevelLook.ts';
import { backgroundProperties } from '@/render/installBackground.ts';
import { Choice } from '@gallery/Choice.tsx';
import { ClearingBoard } from '@gallery/ClearingBoard.tsx';
import styles from '@gallery/themes/ThemeGallery.module.css';

const BACKGROUNDS = [...new Set(LEVEL_BACKGROUNDS)];

/** `null` gives each level its own theme or background, as in the game. */
const THEME_CHOICES: readonly (readonly [LineClearTheme | null, string])[] = [
  [null, 'Own'],
  ...LINE_CLEAR_THEMES.map((theme) => [theme, theme.art.palette.name] as const),
];
const BACKGROUND_CHOICES: readonly (readonly [Background | null, string])[] = [
  [null, 'Own'],
  ...BACKGROUNDS.map((background) => [background, background.name] as const),
];

interface LevelLook {
  readonly level: number;
  readonly theme: LineClearTheme;
  readonly background: Background;
}

/** A level's board playing its line clear in front of its background. */
const LevelCard = ({ level, theme, background }: LevelLook) => {
  const { art, effect } = theme;
  return (
    <figure className={styles.card}>
      <a
        className={styles.scene}
        style={backgroundProperties(background)}
        href={`?level=${String(level)}`}
      >
        <BackgroundParticles motion={background.particles.motion} />
        <ClearingBoard effect={effect} art={art} lineCount={4} level={level} />
      </a>
      <figcaption>
        <strong className={styles.level}>Level {level}</strong>
        {effect.name} · {art.palette.name} · {background.name}
      </figcaption>
      <ul className={styles.ramps}>
        {Object.entries(art.palette.ramps).map(([tetromino, ramp]) => (
          <li key={tetromino} title={`${tetromino} ${ramp.base}`}>
            {[ramp.light, ramp.base, ramp.shadow].map((color) => (
              <span key={color} className={styles.tone} style={{ backgroundColor: color }} />
            ))}
          </li>
        ))}
      </ul>
    </figure>
  );
};

/** One level filling the page, to see its theme and background at full size. */
const LevelPreview = ({ level, theme, background }: LevelLook) => {
  useInstalledBackground(background);
  return (
    <main className={styles.preview}>
      <BackgroundParticles motion={background.particles.motion} />
      <ClearingBoard effect={theme.effect} art={theme.art} lineCount={4} level={level} zoom={2} />
    </main>
  );
};

/** The looks of levels 1 to 9 side by side, then every background on its own. */
const ThemeBrowser = () => {
  const [chosenTheme, setChosenTheme] = useState<LineClearTheme | null>(null);
  const [chosenBackground, setChosenBackground] = useState<Background | null>(null);

  return (
    <main className={styles.gallery}>
      <h1 className={styles.title}>Themes</h1>
      <Choice label="Theme" options={THEME_CHOICES} value={chosenTheme} onChange={setChosenTheme} />
      <Choice
        label="Background"
        options={BACKGROUND_CHOICES}
        value={chosenBackground}
        onChange={setChosenBackground}
      />
      <div className={styles.grid}>
        {LINE_CLEAR_THEMES.map((theme, index) => (
          <LevelCard
            key={theme.art.palette.id}
            level={index + 1}
            theme={chosenTheme ?? theme}
            background={chosenBackground ?? backgroundForLevel(index + 1)}
          />
        ))}
      </div>

      <h2 className={styles.heading}>Backgrounds</h2>
      {BACKGROUNDS.map((background) => (
        <figure key={background.id} className={styles.background}>
          <div className={styles.landscape} style={backgroundProperties(background)}>
            <BackgroundParticles motion={background.particles.motion} />
          </div>
          <figcaption>{background.name}</figcaption>
        </figure>
      ))}
    </main>
  );
};

/**
 * How every level looks: its palette, line-clear effect and background, with pickers to try other
 * pairings. Development only: open the dev server with `/gallery/themes/`, or add `?level=8` for
 * one level filling the page.
 */
export const ThemeGallery = () => {
  const level = Number(new URLSearchParams(window.location.search).get('level'));
  return Number.isInteger(level) && level > 0 ? (
    <LevelPreview
      level={level}
      theme={lineClearThemeForLevel(level)}
      background={backgroundForLevel(level)}
    />
  ) : (
    <ThemeBrowser />
  );
};
