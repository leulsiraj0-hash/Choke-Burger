export function applyDynamicSeo(seo: {
  title: string;
  metaDescription: string;
  canonicalUrl?: string;
  ogImage?: string;
}): void {
  if (typeof document === 'undefined') return;
  document.title = seo.title;

  const setMeta = (selector: string, attr: string, value: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', 'content', seo.metaDescription);
  setMeta('meta[property="og:title"]', 'content', seo.title);
  setMeta('meta[property="og:description"]', 'content', seo.metaDescription);
  setMeta('meta[name="twitter:title"]', 'content', seo.title);
  setMeta('meta[name="twitter:description"]', 'content', seo.metaDescription);

  if (seo.ogImage) {
    setMeta('meta[property="og:image"]', 'content', seo.ogImage);
    setMeta('meta[name="twitter:image"]', 'content', seo.ogImage);
  }

  if (seo.canonicalUrl && typeof window !== 'undefined') {
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', `${window.location.origin}${seo.canonicalUrl}`);
  }
}
