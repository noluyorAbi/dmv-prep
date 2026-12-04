// Static SVG files for the traffic scenes: poster frames of the animated explainers,
// both panels of the Germany vs. California comparisons, and the single diagrams.
import type { APIRoute, GetStaticPaths } from 'astro';
import { SCENES, still, type SceneId } from '../../../lib/scenes/index.ts';

type Side = 'de' | 'ca' | undefined;
interface Entry {
  params: { name: string };
  props: { id: SceneId; side: Side };
}

export const getStaticPaths = (() =>
  (Object.keys(SCENES) as SceneId[]).flatMap((id): Entry[] =>
    SCENES[id].kind === 'compare'
      ? [
          { params: { name: `${id}-de` }, props: { id, side: 'de' } },
          { params: { name: `${id}-ca` }, props: { id, side: 'ca' } },
        ]
      : [{ params: { name: id }, props: { id, side: undefined } }],
  )) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { id, side } = props as Entry['props'];
  return new Response(still(id, side), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
