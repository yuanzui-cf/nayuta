import type { CollectionEntry } from 'astro:content';

export function getTagName(tag: string): string {
  return tag.trim().toLowerCase().normalize();
}

export function getTagHref(tag: string): string {
  return `/tag/${encodeURIComponent(getTagName(tag))}`;
}

/** Group newest-first posts, using the first spelling for each tag label. */
export function groupPostsByTag(posts: readonly CollectionEntry<'posts'>[]) {
  const tags = new Map<
    string,
    { label: string; posts: CollectionEntry<'posts'>[] }
  >();
  for (const post of posts) {
    for (const label of post.data.tags) {
      const name = getTagName(label);
      const tag = tags.get(name);
      if (tag) tag.posts.push(post);
      else tags.set(name, { label, posts: [post] });
    }
  }
  return tags;
}
