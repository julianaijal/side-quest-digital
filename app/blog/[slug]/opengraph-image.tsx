import { generateOgImage, ogSize, ogContentType } from '@/lib/og';
import { site } from '@/content/site';
import { getPost, getPosts } from '@/lib/posts';

export const alt = site.blog.meta.title;
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return generateOgImage(post?.title ?? site.blog.title, post?.description);
}
