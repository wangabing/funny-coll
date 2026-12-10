import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { arcadeClassicCover } from '../../../arcade/asset-config';
import { arcadeGames, type ArcadeGameId } from '../../../arcade/cabinet';

export const getStaticPaths = (() => Object.keys(arcadeGames).flatMap(cabinet => {
  const path = arcadeClassicCover(cabinet as ArcadeGameId);
  return path ? [{ params: { cabinet, cover: 'classic-cover' }, props: { path } }] : [];
})) satisfies GetStaticPaths;

export const GET: APIRoute<{ path: string }> = async ({ props }) => new Response(await readFile(props.path), {
  headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-cache' },
});
