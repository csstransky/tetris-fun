import type { Background } from '@/graphics/backgrounds/Background.ts';
import { useParticleSetting } from '@/hooks/useParticleSetting.ts';
import { ParticleSetting } from '@/lib/particleSetting.ts';
import styles from '@/components/BackgroundParticles.module.css';

interface BackgroundParticlesProps {
  readonly motion: Background['particles']['motion'];
}

/**
 * The petals, snow or other specks of the background, in two layers that drift at different speeds.
 * They fill the nearest positioned ancestor, or the page, behind everything else in it. The player
 * can stop or hide them in the settings.
 */
export const BackgroundParticles = ({ motion }: BackgroundParticlesProps) => {
  const setting = useParticleSetting();
  if (setting === ParticleSetting.Off) {
    return null;
  }
  const isStill = setting === ParticleSetting.Still;
  return (
    <div
      aria-hidden="true"
      className={`${styles.particles} ${styles[motion]} ${isStill ? styles.still : ''}`}
    >
      <div className={styles.far} />
      <div className={styles.near} />
    </div>
  );
};
