"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CinematicOverlay from "@/components/CinematicOverlay";
import ShareButtons from "@/components/ShareButtons";
import recommendationsData from "@/data/recommendations.json";
import { useState, useEffect, useRef, useCallback } from "react";

export default function Recomendadas() {
  const [films, setFilms] = useState<any[]>(recommendationsData);
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [likedFilms, setLikedFilms] = useState<Record<string, boolean>>({});

  // Película abierta en modo lectura ampliado (letra grande)
  const [readingFilm, setReadingFilm] = useState<any | null>(null);
  const [readScale, setReadScale] = useState(0);
  const [shareNotice, setShareNotice] = useState("");

  // Sincronización con el historial del navegador: al abrir un artículo se
  // añade ?p= a la URL, y el botón "atrás" cierra la vista de lectura.
  const readingRef = useRef<any | null>(null);
  const pushedRecState = useRef(false);

  const openFilm = useCallback((film: any) => {
    readingRef.current = film;
    setReadingFilm(film);
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("p") !== film.title) {
      window.history.pushState(
        { rec: true },
        "",
        window.location.pathname + "?p=" + encodeURIComponent(film.title)
      );
      pushedRecState.current = true;
    } else {
      pushedRecState.current = false;
    }
  }, []);

  const closeFilm = useCallback(() => {
    readingRef.current = null;
    setReadingFilm(null);
    if (typeof window === "undefined") return;
    if (pushedRecState.current) {
      // Volvemos a la lista sin ?p= (el popstate cierra si sigue abierto)
      pushedRecState.current = false;
      window.history.back();
    } else {
      // Llegó por enlace compartido: quita el ?p= sin salir de la página
      const params = new URLSearchParams(window.location.search);
      if (params.get("p")) {
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  }, []);

  // Preferencia de tamaño de letra (se recuerda entre visitas)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("recReadScale");
      if (saved !== null) setReadScale(parseInt(saved, 10) || 0);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("recReadScale", String(readScale));
    }
  }, [readScale]);

  // Aviso temporal de los botones de compartir
  useEffect(() => {
    if (!shareNotice) return;
    const t = setTimeout(() => setShareNotice(""), 3000);
    return () => clearTimeout(t);
  }, [shareNotice]);

  // Cerrar la vista de lectura con la tecla Escape o con el botón "atrás"
  useEffect(() => {
    if (!readingFilm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeFilm();
    };
    const onPop = () => {
      // El navegador volvió atrás: cierra el artículo si está abierto
      pushedRecState.current = false;
      readingRef.current = null;
      setReadingFilm(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      document.body.style.overflow = "";
    };
  }, [readingFilm, closeFilm]);

  // Cargar las recomendaciones publicadas en tiempo real desde GitHub,
  // para que aparezcan al instante sin esperar un nuevo despliegue.
  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        const res = await fetch("/api/recomendar", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
            setFilms(data.recommendations);
          }
        }
      } catch (e) {
        console.warn("No se pudieron cargar las recomendaciones en tiempo real:", e);
      }
    };
    loadRecommendations();
  }, []);

  // Abrir directo el artículo cuando la URL trae ?p=<título>
  // (así el enlace compartido en Facebook/WhatsApp lleva al artículo exacto)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get("p");
    if (!p) return;
    const found = films.find(
      (f) => f.title.toLowerCase().trim() === p.toLowerCase().trim()
    );
    // No reabrir si el usuario ya cerró el artículo en esta sesión
    if (found && !readingRef.current) {
      readingRef.current = found;
      setReadingFilm(found);
    }
  }, [films]);

  const getFilmKey = (title: string) => {
    return title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "_")
      .substring(0, 30);
  };

  // Nombre amigable de la plataforma a partir del link (Netflix, Prime...)
  const getPlatformName = (url: string) => {
    try {
      const host = new URL(url).hostname.replace("www.", "").toLowerCase();
      if (host.includes("netflix")) return "Netflix";
      if (host.includes("primevideo") || host.includes("amazon")) return "Prime Video";
      if (host.includes("disney")) return "Disney+";
      if (host.includes("hbo") || host.includes("max.com")) return "HBO Max";
      if (host.includes("youtube")) return "YouTube";
      if (host.includes("apple")) return "Apple TV+";
      if (host.includes("paramount")) return "Paramount+";
      if (host.includes("hulu")) return "Hulu";
      if (host.includes("vix")) return "ViX";
      return host;
    } catch {
      return "la plataforma";
    }
  };

  useEffect(() => {
    const loadLikes = async () => {
      const likes: Record<string, number> = {};
      const userLiked: Record<string, boolean> = {};

      for (const film of films) {
        const key = getFilmKey(film.title);
        
        if (typeof window !== "undefined") {
          userLiked[film.title] = localStorage.getItem(`matrix_liked_film_${key}`) === "true";
        }

        try {
          const res = await fetch(`https://api.counterapi.dev/v1/matrixproducciones_recomendadas_likes/${key}`);
          if (res.ok) {
            const data = await res.json();
            likes[film.title] = data.count || 0;
          } else {
            likes[film.title] = Math.max(2, (film.title.length * 2) % 19);
          }
        } catch (e) {
          likes[film.title] = Math.max(2, (film.title.length * 2) % 19);
        }
      }

      setLikeCounts(likes);
      setLikedFilms(userLiked);
    };

    if (films.length > 0) {
      loadLikes();
    }
  }, [films]);

  const handleLikeFilm = async (filmTitle: string) => {
    const key = getFilmKey(filmTitle);
    
    if (likedFilms[filmTitle]) return;

    setLikeCounts((prev) => ({
      ...prev,
      [filmTitle]: (prev[filmTitle] || 0) + 1,
    }));
    setLikedFilms((prev) => ({
      ...prev,
      [filmTitle]: true,
    }));

    if (typeof window !== "undefined") {
      localStorage.setItem(`matrix_liked_film_${key}`, "true");
    }

    try {
      const res = await fetch(`https://api.counterapi.dev/v1/matrixproducciones_recomendadas_likes/${key}/up`);
      if (res.ok) {
        const data = await res.json();
        setLikeCounts((prev) => ({
          ...prev,
          [filmTitle]: data.count || (prev[filmTitle] || 0) + 1,
        }));
      }
    } catch (e) {
      console.warn("Error registering like on CounterAPI:", e);
    }
  };

  const categories = ["Todos", "Documentales", "Espirituales", "Ambientales", "Biográficas", "Historia", "Autoayuda"];

  // Filtrar películas por categoría
  const filteredFilms = films.filter((film) => {
    if (selectedCategory === "Todos") return true;
    return film.category?.toLowerCase() === selectedCategory.toLowerCase();
  });

  // Renderiza el veredicto: HTML enriquecido (con limpieza) o texto plano
  const renderDesc = (desc: string, className: string) => {
    if (/<[a-z][\s\S]*>/i.test(desc || "")) {
      return (
        <div
          className={className}
          dangerouslySetInnerHTML={{
            __html: (desc || "")
              .replace(/<script[\s\S]*?<\/script>/gi, "")
              .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
              .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, ""),
          }}
        />
      );
    }
    return (
      <p className={`${className} italic whitespace-pre-line`}>
        "{desc}"
      </p>
    );
  };

  return (
    <>
      <CinematicOverlay />
      <Navbar />

      <main className="relative min-h-screen bg-[#030303] pt-32 pb-24 px-6 md:px-12 overflow-hidden">
        {/* Glow halo */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent/5 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header banner */}
          <div className="text-center space-y-4 mb-16">
            <span className="text-accent text-xs uppercase tracking-[5px] font-bold block">
              Cine con Propósito
            </span>
            <h1 className="text-4xl md:text-7xl font-black uppercase tracking-tight text-white leading-none">
              Películas Recomendadas
            </h1>
            <p className="text-white/40 text-sm max-w-lg mx-auto uppercase tracking-[3px] mt-2">
              Historias seleccionadas por sus altos valores humanos, sociales y ambientales
            </p>
          </div>

          {/* Categorías Filter Chips */}
          <div className="flex flex-wrap justify-center gap-3 mb-20 max-w-4xl mx-auto px-4">
            {categories.map((category, index) => (
              <button
                key={index}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2.5 rounded-full text-[10px] font-extrabold uppercase tracking-[2px] transition-all duration-300 border cursor-pointer ${
                  selectedCategory.toLowerCase() === category.toLowerCase()
                    ? "bg-accent border-accent text-black shadow-[0_0_20px_var(--accent-glow)]"
                    : "bg-white/[0.02] border-white/5 text-white/40 hover:text-white hover:bg-white/[0.05] hover:border-white/20"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            {filteredFilms.length > 0 ? (
              filteredFilms.map((film, index) => (
                <article
                  key={index}
                  onClick={() => openFilm(film)}
                  className="bg-white/[0.01] border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md hover:border-accent/30 hover:bg-white/[0.02] transition-all duration-500 flex flex-col justify-between group shadow-2xl relative cursor-pointer"
                >
                  {/* Visual Cover */}
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-white/5">
                    <img
                      src={film.image || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=800"}
                      alt={film.title}
                      className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105 group-hover:brightness-110"
                    />
                    {/* Badges for value and category */}
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="bg-accent text-black font-extrabold text-[9px] uppercase tracking-widest px-3 py-1 rounded shadow-[0_0_15px_var(--accent-glow)]">
                        ★ {film.value}
                      </span>
                      {film.category && (
                        <span className="bg-black/80 border border-white/10 text-white font-extrabold text-[9px] uppercase tracking-widest px-3 py-1 rounded backdrop-blur-sm">
                          🎬 {film.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details Area */}
                  <div className="p-8 md:p-10 flex-1 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-[10px] text-white/40 font-bold uppercase tracking-widest">
                        <span>Director: {film.director}</span>
                        <span>Año: {film.year}</span>
                      </div>

                      <h2 className="text-2xl md:text-3xl font-black uppercase text-white tracking-wide transition-colors group-hover:text-accent leading-tight">
                        {film.title}
                      </h2>

                      <p className="text-white/50 text-xs leading-relaxed font-light">
                        {film.excerpt}
                      </p>

                      {/* Veredicto de Matrix (Eliecer's critique) */}
                      <div className="bg-white/[0.02] border border-white/5 rounded-xl p-5 md:p-6 space-y-2 mt-4 relative">
                        <span className="text-accent text-[9px] uppercase tracking-[2px] font-extrabold block">
                          Veredicto Matrix
                        </span>
                        {renderDesc(
                          film.desc || "",
                          "text-white/80 text-xs leading-relaxed font-light"
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openFilm(film);
                          }}
                          className="mt-3 w-full border border-accent/30 bg-accent/5 hover:bg-accent hover:text-black text-accent font-extrabold text-[10px] uppercase tracking-[3px] py-3 rounded-[2px] transition-all duration-300 cursor-pointer"
                        >
                          📖 Leer veredicto completo
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {film.watchUrl ? (
                        <a
                          href={film.watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="border border-accent/40 bg-accent/10 hover:bg-accent hover:text-black text-accent font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded-[2px] w-full transition-all duration-300 text-center block cursor-pointer"
                        >
                          ▶ Ver en {getPlatformName(film.watchUrl)}
                        </a>
                      ) : null}
                      {film.trailerUrl && film.trailerUrl !== "#" ? (
                        <a
                          href={film.trailerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="border border-white/10 hover:border-accent bg-white/5 hover:bg-accent hover:text-black font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded-[2px] w-full transition-all duration-300 text-center block cursor-pointer"
                        >
                          Ver Tráiler Oficial
                        </a>
                      ) : (
                        <span className="border border-white/5 bg-white/[0.01] text-white/20 font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded-[2px] w-full text-center block cursor-default">
                          Sin Tráiler Disponible
                        </span>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLikeFilm(film.title);
                        }}
                        disabled={likedFilms[film.title]}
                        className={`w-full flex items-center justify-center gap-2 font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded-[2px] transition-all duration-300 ${
                          likedFilms[film.title]
                            ? "bg-[#ff4b4b]/20 border border-[#ff4b4b]/40 text-[#ff4b4b] cursor-default"
                            : "bg-white/5 border border-white/10 text-white hover:border-[#ff4b4b] hover:bg-[#ff4b4b]/5 cursor-pointer"
                        }`}
                      >
                        <span className={`text-sm ${likedFilms[film.title] ? "scale-110" : "animate-pulse"}`}>
                          {likedFilms[film.title] ? "❤️" : "🤍"}
                        </span>
                        <span>
                          {likedFilms[film.title] ? "Te Gusta" : "Me Gusta"}
                          {likeCounts[film.title] !== undefined ? ` (${likeCounts[film.title]})` : ""}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="col-span-2 text-center py-20 text-white/40 uppercase tracking-widest text-sm">
                No se encontraron películas en esta categoría.
              </div>
            )}
          </div>
        </div>

        {/* ================= VISTA DE LECTURA AMPLIADA ================= */}
        {readingFilm && (
          <div
            className="fixed inset-0 bg-black/85 z-50 backdrop-blur-sm overflow-y-auto animate-fade-in"
            onClick={closeFilm}
          >
            <div
              className="bg-[#050505] border border-white/10 rounded-2xl w-full max-w-4xl mx-auto my-6 md:my-10 p-6 md:p-10 shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Barra superior: volver a la lista / cerrar */}
              <div className="flex items-center justify-between gap-3 mb-6">
                <button
                  onClick={closeFilm}
                  className="flex items-center gap-2 border border-white/10 hover:border-accent hover:bg-accent/10 text-white/60 hover:text-accent px-4 py-2.5 rounded text-[10px] font-extrabold uppercase tracking-[2px] transition-all cursor-pointer"
                >
                  ← Volver a la lista
                </button>
                <button
                  onClick={closeFilm}
                  className="w-10 h-10 flex items-center justify-center rounded-full border border-white/15 text-white/70 hover:text-white hover:border-accent hover:bg-accent/10 text-lg shrink-0 cursor-pointer transition-all"
                  title="Cerrar (Esc)"
                  aria-label="Cerrar artículo"
                >
                  ✕
                </button>
              </div>

              {/* Cabecera del artículo */}
              <div className="space-y-3 mb-6 pr-8">
                <div className="flex flex-wrap gap-2">
                  <span className="bg-accent text-black font-extrabold text-[9px] uppercase tracking-widest px-3 py-1 rounded shadow-[0_0_15px_var(--accent-glow)]">
                    ★ {readingFilm.value}
                  </span>
                  {readingFilm.category && (
                    <span className="bg-black/80 border border-white/10 text-white font-extrabold text-[9px] uppercase tracking-widest px-3 py-1 rounded">
                      🎬 {readingFilm.category}
                    </span>
                  )}
                </div>
                <h2 className="text-2xl md:text-4xl font-black uppercase text-white leading-tight">
                  {readingFilm.title}
                </h2>
                <p className="text-white/40 text-[10px] uppercase tracking-[3px] font-bold">
                  Director: {readingFilm.director} · Año: {readingFilm.year}
                </p>
              </div>

              {/* Barra: compartir + tamaño de letra */}
              <div className="flex flex-col gap-4 p-4 md:p-5 rounded-2xl bg-white/[0.02] border border-white/5 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[10px] uppercase tracking-[3px] font-bold text-white/40">
                    Compartir:
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[3px] font-bold text-white/40">
                      Letra
                    </span>
                    <button
                      onClick={() => setReadScale((s) => Math.max(0, s - 1))}
                      disabled={readScale === 0}
                      title="Reducir tamaño de letra"
                      className="w-9 h-9 rounded border border-white/10 text-white/70 hover:text-accent hover:border-accent/40 text-xs font-black transition-colors disabled:opacity-30 cursor-pointer"
                    >
                      A−
                    </button>
                    <button
                      onClick={() => setReadScale((s) => Math.min(2, s + 1))}
                      disabled={readScale === 2}
                      title="Aumentar tamaño de letra"
                      className="w-9 h-9 rounded border border-white/10 text-white/70 hover:text-accent hover:border-accent/40 text-base font-black transition-colors disabled:opacity-30 cursor-pointer"
                    >
                      A+
                    </button>
                  </div>
                </div>
                <ShareButtons
                  title={readingFilm.title}
                  url={`/recomendadas?p=${encodeURIComponent(readingFilm.title)}`}
                  onNotice={setShareNotice}
                />
                {shareNotice && (
                  <p className="text-accent text-[10px] uppercase tracking-[2px] font-bold animate-fade-in">
                    {shareNotice}
                  </p>
                )}
              </div>

              {/* Cuerpo del veredicto en letra grande */}
              <div className="border-t border-white/5 pt-6">
                <span className="text-accent text-[9px] uppercase tracking-[2px] font-extrabold block mb-4">
                  Veredicto Matrix
                </span>
                {renderDesc(
                  readingFilm.desc || "",
                  `rich-content text-white/85 leading-[1.9] font-normal transition-all ${
                    readScale === 0
                      ? "text-lg md:text-xl"
                      : readScale === 1
                      ? "text-xl md:text-2xl"
                      : "text-2xl md:text-3xl"
                  }`
                )}
              </div>

              {/* Tráiler y cerrar */}
              <div className="flex flex-col md:flex-row gap-3 mt-8 pt-6 border-t border-white/5">
                {readingFilm.trailerUrl && readingFilm.trailerUrl !== "#" ? (
                  <a
                    href={readingFilm.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 border border-white/10 hover:border-accent bg-white/5 hover:bg-accent hover:text-black font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded-[2px] transition-all duration-300 text-center block cursor-pointer"
                  >
                    Ver Tráiler Oficial
                  </a>
                ) : null}
                {readingFilm.watchUrl ? (
                  <a
                    href={readingFilm.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 border border-accent/50 bg-accent/10 hover:bg-accent hover:text-black text-accent font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded-[2px] transition-all duration-300 text-center block cursor-pointer"
                  >
                    ▶ Ver en {getPlatformName(readingFilm.watchUrl)}
                  </a>
                ) : null}
                <button
                  onClick={closeFilm}
                  className="md:w-56 border border-white/10 text-white/60 hover:text-white font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded-[2px] transition-colors cursor-pointer"
                >
                  ← Volver a la lista
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
