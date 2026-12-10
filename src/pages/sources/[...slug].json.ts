import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCollection } from 'astro:content';

export const prerender = true;

const postsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../content/posts');

export async function getStaticPaths() {
  const posts = await getCollection('posts');
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { id: post.id },
  }));
}

export const GET: APIRoute<{ id: string }> = async ({ props }) => {
  const id = props.id;
  if (!id || id.split('/').some((part) => !part || part === '.' || part === '..')) {
    return new Response('Not found', { status: 404 });
  }
  try {
    const markdown = await readFile(path.join(postsDir, `${id}.md`), 'utf8');
    return new Response(JSON.stringify({ markdown }), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
};
