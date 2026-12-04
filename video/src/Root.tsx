// One composition per animated scene. Size, length and frame rate come from the scene catalogue
// shared with the website (../../src/lib/scenes), so the poster frames on the site and the
// rendered videos are drawn by the same code.
import { Composition } from 'remotion';
import { SCENES, VIDEO_IDS, type VideoScene } from '../../src/lib/scenes/index.ts';
import { Scene } from './Scene';

export const Root: React.FC = () => (
  <>
    {VIDEO_IDS.map((id) => {
      const sc = SCENES[id] as VideoScene;
      return (
        <Composition
          key={id}
          id={id}
          component={Scene}
          width={sc.w}
          height={sc.h}
          fps={sc.fps}
          durationInFrames={Math.round(sc.duration * sc.fps)}
          defaultProps={{ id }}
        />
      );
    })}
  </>
);
