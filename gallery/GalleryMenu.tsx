import frames from '@/components/PixelFrame.module.css';
import styles from '@gallery/GalleryMenu.module.css';

/** The folder name of every gallery page, for example `effects`. */
const PAGE_NAMES = Object.keys(import.meta.glob('/gallery/*/main.tsx')).map((path) =>
  path.replace('/gallery/', '').replace('/main.tsx', ''),
);

/** Links to every page in the gallery. A new folder with a `main.tsx` is added automatically. */
export const GalleryMenu = () => (
  <main className={styles.screen}>
    <nav className={`${frames.panel} ${styles.menu}`}>
      <h1 className={frames.heading}>Gallery</h1>
      {PAGE_NAMES.map((name) => (
        <a key={name} className={`${frames.button} ${styles.link}`} href={`/gallery/${name}/`}>
          {name}
        </a>
      ))}
    </nav>
  </main>
);
