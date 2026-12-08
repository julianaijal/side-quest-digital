import { generateOgImage, ogSize, ogContentType } from '@/lib/og';
import { site } from '@/content/site';

export const alt = site.blog.meta.title;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return generateOgImage(site.blog.title, site.blog.intro);
}
