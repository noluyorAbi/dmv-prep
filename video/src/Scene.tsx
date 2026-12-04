import { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES, type SceneId, type VideoScene } from '../../src/lib/scenes/index.ts';

const FONT_URL = staticFile('overpass.woff2');

export const Scene: React.FC<{ id: string }> = ({ id }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [handle] = useState(() => delayRender('Loading Overpass'));

  useEffect(() => {
    const face = new FontFace('Overpass', `url(${FONT_URL}) format('woff2')`, { weight: '100 900' });
    face
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);

  const scene = SCENES[id as SceneId] as VideoScene;
  return (
    <AbsoluteFill style={{ background: '#cfe6bf' }}>
      <div style={{ width: scene.w, height: scene.h }} dangerouslySetInnerHTML={{ __html: scene.render(frame / fps) }} />
    </AbsoluteFill>
  );
};
