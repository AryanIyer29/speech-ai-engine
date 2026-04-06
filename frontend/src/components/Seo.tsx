import { Helmet } from "react-helmet-async";

type SeoProps = {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  ogImagePath?: string;
  schema?: Record<string, unknown>;
};

function origin() {
  if (typeof window === "undefined") return "http://localhost:5173";
  return window.location.origin;
}

export function Seo({ title, description, canonicalPath, keywords, ogImagePath, schema }: SeoProps) {
  const url = canonicalPath ? `${origin()}${canonicalPath}` : origin();
  const ogImage = ogImagePath ? `${origin()}${ogImagePath}` : `${origin()}/og.svg`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords?.length ? <meta name="keywords" content={keywords.join(", ")} /> : null}
      <link rel="canonical" href={url} />

      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {schema ? <script type="application/ld+json">{JSON.stringify(schema)}</script> : null}
    </Helmet>
  );
}

