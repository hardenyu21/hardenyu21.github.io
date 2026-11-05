import blogContent from '../../content/blog.json';

export type BlogPost = {
  slug: string;
  title: string;
  titleChunks?: string[];
  summary: string;
  date: string;
  category: string;
  tags: string[];
  href: string;
  coverImage?: string;
  coverAlt?: string;
  coverSteps?: string[];
};

export const blogPosts: BlogPost[] = blogContent;
