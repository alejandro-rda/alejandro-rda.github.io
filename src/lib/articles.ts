export type Locale = 'es' | 'en';
export interface ArticleMeta {
  title: string;
  description: string;
  slug: string;
  lang: Locale;
  date: string;
  category: string;
  mediumUrl?: string;
  canonicalUrl?: string;
}
type ArticleModule = { frontmatter: ArticleMeta; default: any };
const modules = import.meta.glob<ArticleModule>('../articles/*.md', { eager: true });

export const articles = Object.entries(modules).map(([file, module]) => {
  const meta = module.frontmatter;
  if (!meta || !meta.title || !meta.description || !meta.category || !['es', 'en'].includes(meta.lang) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug) || typeof meta.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || Number.isNaN(Date.parse(meta.date))) {
    throw new Error(`Invalid article metadata in ${file}; see docs/ARTICLES.md`);
  }
  for (const url of [meta.mediumUrl, meta.canonicalUrl].filter(Boolean)) {
    if (!/^https:\/\//.test(url!)) throw new Error(`Article URLs must use HTTPS in ${file}`);
  }
  return { ...meta, Content: module.default };
}).sort((a, b) => b.date.localeCompare(a.date));

const keys = new Set<string>();
for (const article of articles) {
  const key = `${article.lang}/${article.slug}`;
  if (keys.has(key)) throw new Error(`Duplicate article slug: ${key}`);
  keys.add(key);
}
export function articlePath(lang: Locale, slug: string) {
  return lang === 'es' ? `/es/articulos/${slug}/` : `/articles/${slug}/`;
}
export function getArticlePaths(lang: Locale) {
  return articles.filter((article) => article.lang === lang).map((article) => ({ params: { slug: article.slug }, props: { article } }));
}
