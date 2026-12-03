import type { Metadata } from "next";
import RecomendadasClient from "./RecomendadasClient";
import localRecommendations from "@/data/recommendations.json";

const SITE_TITLE = "Matrix Producciones | Cine Documental de Impacto Positivo";
const SITE_DESC =
  "Nos especializamos en cine documental con enfoque en historias positivas y medioambientales.";
const FALLBACK_IMAGE = "/img/hero-bg.jpg";

const stripHtml = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalize = (s: string) => s.toLowerCase().trim();

// Busca la película por título: primero en GitHub (publicaciones en tiempo
// real), luego en el JSON incluido en el build.
async function findFilm(title: string) {
  let list: any[] = localRecommendations as any[];

  const githubToken = process.env.GITHUB_TOKEN;
  if (githubToken) {
    try {
      const res = await fetch(
        "https://api.github.com/repos/neoeliecer/matrixproduccionespagina/contents/data/recommendations.json",
        {
          headers: {
            Authorization: `token ${githubToken}`,
            Accept: "application/vnd.github.v3+json",
            "User-Agent": "NextJS-Blog-CMS",
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const fileData = await res.json();
        const decoded = Buffer.from(fileData.content, "base64").toString("utf-8");
        const arr = JSON.parse(decoded);
        if (Array.isArray(arr) && arr.length > 0) list = arr;
      }
    } catch (e) {
      console.warn("generateMetadata: no se pudo leer GitHub, uso datos locales", e);
    }
  }

  return (
    list.find((f) => f && f.title && normalize(f.title) === normalize(title)) ||
    null
  );
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}): Promise<Metadata> {
  const { p } = await searchParams;

  const defaults: Metadata = {
    title: SITE_TITLE,
    description: SITE_DESC,
    openGraph: {
      type: "website",
      locale: "es_CO",
      siteName: "Matrix Producciones",
      title: SITE_TITLE,
      description: SITE_DESC,
      images: [{ url: FALLBACK_IMAGE, width: 1200, height: 630, alt: "Matrix Producciones" }],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_TITLE,
      description: SITE_DESC,
      images: [FALLBACK_IMAGE],
    },
  };

  if (!p) return defaults;

  const film = await findFilm(p);
  if (!film) return defaults;

  const description =
    (film.excerpt ? stripHtml(String(film.excerpt)) : "").slice(0, 300) ||
    SITE_DESC;
  const image =
    typeof film.image === "string" && film.image.trim()
      ? film.image
      : FALLBACK_IMAGE;
  const url = `https://matrixproducciones.com/recomendadas?p=${encodeURIComponent(
    film.title
  )}`;

  return {
    title: `${film.title} | Cine con Propósito | Matrix Producciones`,
    description,
    openGraph: {
      type: "article",
      locale: "es_CO",
      siteName: "Matrix Producciones",
      title: film.title,
      description,
      url,
      images: [{ url: image, alt: film.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: film.title,
      description,
      images: [image],
    },
  };
}

export default function RecomendadasPage() {
  return <RecomendadasClient />;
}
