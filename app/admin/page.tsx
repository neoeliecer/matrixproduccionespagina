"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CinematicOverlay from "@/components/CinematicOverlay";
import { useState, useEffect } from "react";
import Script from "next/script";
import Link from "next/link";
import postsData from "@/data/posts.json";
import convocatoriasData from "@/data/convocatorias.json";
import recommendationsData from "@/data/recommendations.json";
import eventsData from "@/data/events.json";
import galeriasData from "@/data/galerias.json";
import RichTextEditor, { stripHtml, textToHtml } from "@/components/RichTextEditor";

export default function Admin() {
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [isGeneratingConvocatoria, setIsGeneratingConvocatoria] = useState(false);
  const [activeTab, setActiveTab] = useState<"blog" | "convocatorias" | "recomendadas" | "eventos" | "galerias">("blog");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const [posts, setPosts] = useState(postsData);
  const [convocatorias, setConvocatorias] = useState(convocatoriasData);
  const [recommendations, setRecommendations] = useState(recommendationsData);
  const [events, setEvents] = useState(eventsData);
  const [galerias, setGalerias] = useState(galeriasData);

  // Cargar artículos y recomendaciones en tiempo real desde GitHub al abrir el panel
  useEffect(() => {
    const loadFreshData = async () => {
      try {
        const [postsRes, recsRes] = await Promise.all([
          fetch("/api/posts", { cache: "no-store" }),
          fetch("/api/recomendar", { cache: "no-store" }),
        ]);
        if (postsRes.ok) {
          const data = await postsRes.json();
          if (Array.isArray(data.posts) && data.posts.length > 0) setPosts(data.posts);
        }
        if (recsRes.ok) {
          const data = await recsRes.json();
          if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
            setRecommendations(data.recommendations);
          }
        }
      } catch (e) {
        console.warn("No se pudieron cargar los datos en tiempo real:", e);
      }
    };
    loadFreshData();
  }, []);

  const [eventTitle, setEventTitle] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTag, setEventTag] = useState("");
  const [eventImage, setEventImage] = useState("");
  const [eventGallery, setEventGallery] = useState("");
  const [eventExcerpt, setEventExcerpt] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventCategoryLocation, setEventCategoryLocation] = useState("Cali"); // Nueva categoría geográfica
  const [eventLink, setEventLink] = useState(""); // Enlace opcional del evento
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [isAutocompletingEvent, setIsAutocompletingEvent] = useState(false);
  const [eventUserOpinion, setEventUserOpinion] = useState("");

  const [movieTitle, setMovieTitle] = useState("");
  const [movieDirector, setMovieDirector] = useState("");
  const [movieYear, setMovieYear] = useState("");
  const [movieValue, setMovieValue] = useState("");
  const [movieExcerpt, setMovieExcerpt] = useState("");
  const [movieDesc, setMovieDesc] = useState("");
  const [movieImage, setMovieImage] = useState("");
  const [movieTrailer, setMovieTrailer] = useState("");
  const [movieWatchUrl, setMovieWatchUrl] = useState("");
  const [isAddingMovie, setIsAddingMovie] = useState(false);
  const [isAutocompleting, setIsAutocompleting] = useState(false);
  const [movieUserOpinion, setMovieUserOpinion] = useState("");
  const [movieCategory, setMovieCategory] = useState("Autoayuda");
  const [dashMovieTitle, setDashMovieTitle] = useState("");
  const [dashMovieOpinion, setDashMovieOpinion] = useState("");
  const [isDashGeneratingMovie, setIsDashGeneratingMovie] = useState(false);
  const [dashEventLocation, setDashEventLocation] = useState("Cali");
  const [isDashGeneratingEvent, setIsDashGeneratingEvent] = useState(false);

  // Estados para Galerías
  const [galleryTitle, setGalleryTitle] = useState("");
  const [galleryCategory, setGalleryCategory] = useState("");
  const [galleryPassword, setGalleryPassword] = useState("");
  const [galleryDate, setGalleryDate] = useState("");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isSavingGallery, setIsSavingGallery] = useState(false);

  // Estados para Edición de Visibilidad/Password
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editingType, setEditingType] = useState<"post" | "galeria" | null>(null);
  const [editVisible, setEditVisible] = useState(true);
  const [editPassword, setEditPassword] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Edición de recomendaciones de cine (modal grande con editor enriquecido)
  const [editingRec, setEditingRec] = useState<any>(null);
  const [recEdit, setRecEdit] = useState({
    title: "",
    director: "",
    year: "",
    value: "",
    category: "",
    excerpt: "",
    desc: "",
    image: "",
    trailerUrl: "",
    watchUrl: "",
  });
  const [isSavingRecEdit, setIsSavingRecEdit] = useState(false);
  const [isAutocompleteRec, setIsAutocompleteRec] = useState(false);
  const [aiInstruction, setAiInstruction] = useState("");

  // Crear artículo manual en Cine con Propósito (título + editor enriquecido)
  const [isCreatingArticle, setIsCreatingArticle] = useState(false);
  const [newArticle, setNewArticle] = useState({
    title: "",
    desc: "",
    director: "",
    year: "",
    value: "",
    category: "",
    excerpt: "",
    image: "",
    trailerUrl: "",
    watchUrl: "",
  });
  const [isSavingArticle, setIsSavingArticle] = useState(false);

  const openCloudinaryWidget = () => {
    // @ts-ignore
    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: "drs232qIq",
        uploadPreset: "matrix_preset",
        sources: ["local", "url", "camera", "google_drive"],
        multiple: true,
        clientAllowedFormats: ["jpg", "jpeg", "png", "webp", "heic", "heif"],
        maxImageFileSize: 15000000,
        theme: "minimal",
      },
      (error: any, result: any) => {
        if (!error && result && result.event === "success") {
          setUploadedImages((prev) => [...prev, result.info.secure_url]);
        }
      }
    );
    widget.open();
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryTitle || uploadedImages.length === 0) {
      setMessage({ type: "error", text: "Introduce el título y sube al menos una foto." });
      return;
    }
    setIsSavingGallery(true);
    try {
      const response = await fetch("/api/galerias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: galleryTitle,
          category: galleryCategory,
          password: galleryPassword,
          date: galleryDate || new Date().toLocaleDateString("es-CO"),
          images: uploadedImages,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessage({ type: "success", text: "¡Galería guardada con éxito en los datos locales!" });
        setGalleryTitle("");
        setGalleryCategory("");
        setGalleryPassword("");
        setGalleryDate("");
        setUploadedImages([]);
      } else {
        setMessage({ type: "error", text: "Error al guardar la galería." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión." });
    } finally {
      setIsSavingGallery(false);
    }
  };

  const handleEditClick = (item: any, type: "post" | "galeria") => {
    setEditingItem(item);
    setEditingType(type);
    setEditVisible(item.visible !== undefined ? item.visible : true);
    setEditPassword(item.password || "");
  };

  // Abrir el modal de edición de una recomendación de cine
  const handleEditRecClick = (item: any) => {
    setEditingRec(item);
    setAiInstruction("");
    setRecEdit({
      title: item.title || "",
      director: item.director || "",
      year: item.year || "",
      value: item.value || "",
      category: item.category || "",
      excerpt: item.excerpt || "",
      // Convierte texto plano antiguo a HTML para que el editor lo muestre bien
      desc: textToHtml(item.desc || ""),
      image: item.image || "",
      trailerUrl: item.trailerUrl || "",
      watchUrl: item.watchUrl || "",
    });
  };

  // Guardar los cambios de una recomendación existente (PUT a GitHub)
  const handleSaveRecEdit = async () => {
    if (!recEdit.title.trim() || !stripHtml(recEdit.desc)) {
      setMessage({ type: "error", text: "El título y el veredicto son obligatorios." });
      return;
    }

    setIsSavingRecEdit(true);
    setMessage(null);

    try {
      const response = await fetch("/api/recomendar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          originalTitle: editingRec.title,
          recommendation: {
            ...recEdit,
            desc: stripHtml(recEdit.desc) ? recEdit.desc : "",
          },
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setRecommendations(
          recommendations.map((r: any) =>
            r.title === editingRec.title ? data.recommendation : r
          )
        );
        setMessage({
          type: "success",
          text: `¡Éxito! Recomendación "${data.recommendation.title}" actualizada en GitHub. La web se refrescará en un momento.`,
        });
        setEditingRec(null);
      } else {
        setMessage({ type: "error", text: data.error || "Error al actualizar la recomendación." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión al guardar." });
    } finally {
      setIsSavingRecEdit(false);
    }
  };

  // Autocompletar con IA dentro del modal de edición (solo datos, o también el texto)
  const handleAutocompleteRecEdit = async (mode: "data" | "text") => {
    if (!recEdit.title.trim()) {
      setMessage({ type: "error", text: "Escribe primero el título de la película para autocompletar." });
      return;
    }

    setIsAutocompleteRec(true);
    setMessage(null);

    try {
      const response = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          action: "autocompletar",
          title: recEdit.title,
          userOpinion: stripHtml(recEdit.desc),
        }),
      });

      const resData = await response.json();

      if (response.ok && resData.success && resData.data) {
        const d = resData.data;
        if (mode === "data") {
          // Rellena los datos (director, año, etc.) sin tocar el texto que escribiste
          setRecEdit((prev) => ({
            ...prev,
            director: d.director || prev.director,
            year: d.year || prev.year,
            value: d.value || prev.value,
            category: d.category || prev.category,
            excerpt: prev.excerpt || d.excerpt,
            image: prev.image || d.image,
            trailerUrl: d.trailerUrl || prev.trailerUrl,
          }));
          setMessage({
            type: "success",
            text: `Datos completados con IA para "${recEdit.title}". Revisa el director, el año y los demás campos, y pulsa "Guardar Cambios".`,
          });
        } else {
          // Reescribe el texto con IA (título + opinión actual como guía)
          setRecEdit((prev) => ({
            ...prev,
            desc: textToHtml(d.desc || ""),
            excerpt: d.excerpt || prev.excerpt,
          }));
          setMessage({
            type: "success",
            text: "Texto reescrito con IA. Revísalo en el editor y pulsa Guardar Cambios si te convence.",
          });
        }
      } else {
        setMessage({ type: "error", text: resData.error || "No se pudo autocompletar con IA." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión con el servicio de IA." });
    } finally {
      setIsAutocompleteRec(false);
    }
  };

  // Aplicar un cambio concreto pedido por el editor ("cambia tal cosa")
  const handleAiCustomEdit = async () => {
    if (!aiInstruction.trim()) {
      setMessage({ type: "error", text: "Escribe primero qué quieres cambiar (ej: cambia el director a Fernando Suárez)." });
      return;
    }

    setIsAutocompleteRec(true);
    setMessage(null);

    try {
      const response = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          action: "editar_con_ia",
          instruction: aiInstruction,
          current: recEdit,
        }),
      });

      const resData = await response.json();

      if (response.ok && resData.success && resData.data) {
        const d = resData.data;
        const newDesc = d.desc
          ? /<[a-z][\s\S]*>/i.test(d.desc)
            ? d.desc
            : textToHtml(d.desc)
          : recEdit.desc;
        setRecEdit((prev) => ({
          ...prev,
          title: (typeof d.title === "string" && d.title.trim()) || prev.title,
          director: d.director || prev.director,
          year: d.year || prev.year,
          value: d.value || prev.value,
          category: d.category || prev.category,
          excerpt: d.excerpt || prev.excerpt,
          desc: newDesc,
          image: d.image || prev.image,
          trailerUrl: d.trailerUrl || prev.trailerUrl,
          watchUrl: d.watchUrl || prev.watchUrl,
        }));
        setAiInstruction("");
        setMessage({
          type: "success",
          text: "Cambio aplicado con IA. Revísalo en los campos y pulsa \"Guardar Cambios\" para publicarlo.",
        });
      } else {
        setMessage({ type: "error", text: resData.error || "No se pudo aplicar el cambio con IA." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión con el servicio de IA." });
    } finally {
      setIsAutocompleteRec(false);
    }
  };

  // Rellenar con IA los datos del artículo nuevo (director, año, link...)
  const handleAutocompleteNewArticle = async () => {
    if (!newArticle.title.trim()) {
      setMessage({ type: "error", text: "Escribe primero el título de la película para autocompletar." });
      return;
    }

    setIsAutocompleteRec(true);
    setMessage(null);

    try {
      const response = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          action: "autocompletar",
          title: newArticle.title,
          userOpinion: stripHtml(newArticle.desc),
        }),
      });

      const resData = await response.json();

      if (response.ok && resData.success && resData.data) {
        const d = resData.data;
        // Rellena los datos; NO toca el contenido que ya hayas escrito
        setNewArticle((prev) => ({
          ...prev,
          director: d.director || prev.director,
          year: d.year || prev.year,
          value: d.value || prev.value,
          category: d.category || prev.category,
          excerpt: d.excerpt || prev.excerpt,
          image: d.image || prev.image,
          trailerUrl: d.trailerUrl || prev.trailerUrl,
          watchUrl: d.watchUrl || prev.watchUrl,
        }));
        setMessage({
          type: "success",
          text: "Datos completados con IA: director, año, categoría, resumen, imagen, tráiler y link de la plataforma (si lo encontró). Revisa los campos y escribe tu contenido.",
        });
      } else {
        setMessage({ type: "error", text: resData.error || "No se pudo autocompletar con IA." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión con el servicio de IA." });
    } finally {
      setIsAutocompleteRec(false);
    }
  };

  // Publicar un artículo escrito a mano en Cine con Propósito
  const handleCreateArticle = async () => {
    if (!newArticle.title.trim() || !stripHtml(newArticle.desc)) {
      setMessage({ type: "error", text: "El título y el contenido del artículo son obligatorios." });
      return;
    }

    setIsSavingArticle(true);
    setMessage(null);

    try {
      const response = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          recommendation: {
            title: newArticle.title.trim(),
            director: newArticle.director.trim(),
            year: newArticle.year.trim(),
            value: newArticle.value.trim(),
            category: newArticle.category.trim(),
            excerpt: newArticle.excerpt.trim(),
            image: newArticle.image.trim(),
            trailerUrl: newArticle.trailerUrl.trim(),
            watchUrl: newArticle.watchUrl.trim(),
            desc: textToHtml(newArticle.desc),
          },
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: "success",
          text: `¡Éxito! Artículo "${data.recommendation.title}" publicado en Cine con Propósito. La web se actualizará en breve.`,
        });
        setRecommendations([data.recommendation, ...recommendations]);
        setNewArticle({
          title: "",
          desc: "",
          director: "",
          year: "",
          value: "",
          category: "",
          excerpt: "",
          image: "",
          trailerUrl: "",
          watchUrl: "",
        });
        setIsCreatingArticle(false);
        setActiveTab("recomendadas");
      } else {
        setMessage({ type: "error", text: data.error || "Error al publicar el artículo." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión al publicar el artículo." });
    } finally {
      setIsSavingArticle(false);
    }
  };

  const handleDelete = async (item: any, type: string) => {
    const itemTitle = item.title || item.titulo || item.name;
    if (!confirm(`⚠️ ¿Estás completamente seguro de borrar: "${itemTitle}"?\nEsta acción no se puede deshacer y lo borrará del repositorio.`)) {
      return;
    }
    
    setMessage({ type: "success", text: "Borrando elemento..." });
    
    try {
      const response = await fetch("/api/admin/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: password,
          type: type,
          title: itemTitle,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessage({ type: "success", text: data.message });
        
        // Actualizar el estado de la UI inmediatamente sin recargar la página
        if (type === "events") setEvents(events.filter((e: any) => e.title !== itemTitle));
        else if (type === "movies") setRecommendations(recommendations.filter((m: any) => m.title !== itemTitle));
        else if (type === "galleries") setGalerias(galerias.filter((g: any) => g.title !== itemTitle));
        else if (type === "posts") setPosts(posts.filter((p: any) => p.title !== itemTitle));
        else if (type === "convocatorias") setConvocatorias(convocatorias.filter((c: any) => c.title !== itemTitle));
        
      } else {
        setMessage({ type: "error", text: data.error || "Error al borrar el elemento." });
        alert("ERROR AL BORRAR: " + (data.error || "Error desconocido"));
      }
    } catch (err: any) {
      setMessage({ type: "error", text: "Error de conexión al intentar borrar." });
      alert("ERROR DE CONEXIÓN: " + err.message);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingItem || !editingType) return;
    setIsSavingEdit(true);
    try {
      const endpoint = editingType === "galeria" ? "/api/galerias" : "/api/posts";
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingItem.id,
          visible: editVisible,
          password: editPassword,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessage({ type: "success", text: "¡Actualizado con éxito!" });
        if (editingType === "galeria") {
          setGalerias(galerias.map((g: any) => g.id === editingItem.id ? data.data : g));
        } else {
          setPosts(posts.map((p: any) => p.id === editingItem.id ? data.data : p));
        }
        setEditingItem(null);
        setEditingType(null);
      } else {
        setMessage({ type: "error", text: "Error al actualizar." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error de conexión." });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleCreateRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movieTitle || !stripHtml(movieDesc)) {
      setMessage({ type: "error", text: "Por favor, introduce el título y el veredicto de la película." });
      return;
    }

    setIsAddingMovie(true);
    setMessage(null);

    try {
      const response = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          recommendation: {
            title: movieTitle,
            director: movieDirector,
            year: movieYear,
            value: movieValue || "Valores Positivos",
            category: movieCategory,
            excerpt: movieExcerpt,
            desc: movieDesc,
            image: movieImage,
            trailerUrl: movieTrailer,
            watchUrl: movieWatchUrl,
          },
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: "success",
          text: `¡Éxito! Película recomendada agregada: "${data.recommendation.title}" y guardada en GitHub. La web se actualizará en breve.`,
        });
        setRecommendations([data.recommendation, ...recommendations]);
        
        // Reset form
        setMovieTitle("");
        setMovieDirector("");
        setMovieYear("");
        setMovieValue("");
        setMovieExcerpt("");
        setMovieDesc("");
        setMovieImage("");
        setMovieTrailer("");
        setMovieWatchUrl("");
        setMovieUserOpinion("");
        setMovieCategory("Autoayuda");
        
        setActiveTab("recomendadas");
      } else {
        setMessage({
          type: "error",
          text: data.error || "Ocurrió un error al agregar la recomendación.",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el servidor.",
      });
    } finally {
      setIsAddingMovie(false);
    }
  };

  const handleAutocompleteMovie = async () => {
    if (!movieTitle.trim()) {
      setMessage({ type: "error", text: "Por favor, escribe el título de la película primero para poder autocompletar." });
      return;
    }

    setIsAutocompleting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          action: "autocompletar",
          title: movieTitle,
          userOpinion: movieUserOpinion,
        }),
      });

      const resData = await response.json();

      if (response.ok && resData.success && resData.data) {
        const { director, year, value, category, excerpt, desc, image, trailerUrl, watchUrl } = resData.data;
        if (director) setMovieDirector(director);
        if (year) setMovieYear(year);
        if (value) setMovieValue(value);
        if (category) setMovieCategory(category);
        if (value) setMovieValue(value);
        if (excerpt) setMovieExcerpt(excerpt);
        if (desc) setMovieDesc(desc);
        if (image) setMovieImage(image);
        if (trailerUrl) setMovieTrailer(trailerUrl);
        if (watchUrl) setMovieWatchUrl(watchUrl);

        setMessage({
          type: "success",
          text: `¡Éxito! Datos autocompletados para "${movieTitle}". Puedes revisarlos y editarlos antes de publicar.`,
        });
      } else {
        setMessage({
          type: "error",
          text: resData.error || "Ocurrió un error al autocompletar con IA.",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el servicio de autocompletado.",
      });
    } finally {
      setIsAutocompleting(false);
    }
  };

  const handleDashGenerateMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashMovieTitle.trim()) {
      setMessage({ type: "error", text: "Por favor, ingresa el título de la película en el generador." });
      return;
    }

    setIsDashGeneratingMovie(true);
    setMessage(null);

    try {
      // Paso 1: Autocompletar y redactar con IA
      const autocompleteResponse = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          action: "autocompletar",
          title: dashMovieTitle,
          userOpinion: stripHtml(dashMovieOpinion),
        }),
      });

      const autocompleteData = await autocompleteResponse.json();

      if (!autocompleteResponse.ok || !autocompleteData.success || !autocompleteData.data) {
        setMessage({
          type: "error",
          text: autocompleteData.error || "Ocurrió un error al redactar la película con la IA.",
        });
        setIsDashGeneratingMovie(false);
        return;
      }

      const generatedMovie = autocompleteData.data;

      // Paso 2: Guardar y publicar la película generada de forma automática
      const saveResponse = await fetch("/api/recomendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          recommendation: {
            title: dashMovieTitle.trim(),
            director: generatedMovie.director,
            year: generatedMovie.year,
            value: generatedMovie.value || "Valores Positivos",
            category: generatedMovie.category || "Autoayuda",
            excerpt: generatedMovie.excerpt,
            desc: generatedMovie.desc,
            image: generatedMovie.image,
            trailerUrl: generatedMovie.trailerUrl,
            watchUrl: generatedMovie.watchUrl || "",
          },
        }),
      });

      const saveData = await saveResponse.json();

      if (saveResponse.ok && saveData.success) {
        setMessage({
          type: "success",
          text: `¡Éxito! Película generada por IA y publicada al instante: "${saveData.recommendation.title}" (Enfoque: "${stripHtml(dashMovieOpinion) || 'General'}").`,
        });
        setRecommendations([saveData.recommendation, ...recommendations]);
        setDashMovieTitle("");
        setDashMovieOpinion("");
      } else {
        setMessage({
          type: "error",
          text: saveData.error || "Ocurrió un error al guardar la película redactada.",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el generador de películas.",
      });
    } finally {
      setIsDashGeneratingMovie(false);
    }
  };

  const handleDashGenerateEvent = async () => {
    setIsDashGeneratingEvent(true);
    setMessage(null);
    try {
      const response = await fetch("/api/eventos/auto-generar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          location: dashEventLocation
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: "success",
          text: `¡Éxito! Evento cultural rastreado e indexado por IA: "${data.event.title}" en la categoría de ${data.event.categoryLocation}. La web se actualizará automáticamente.`,
        });
        setEvents([data.event, ...events]);
        setActiveTab("eventos");
      } else {
        setMessage({
          type: "error",
          text: data.error || "Ocurrió un error al rastrear el evento con la IA.",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el rastreador de eventos.",
      });
    } finally {
      setIsDashGeneratingEvent(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() !== "") {
      setIsLoggedIn(true);
      setMessage(null);
    } else {
      setMessage({ type: "error", text: "Por favor introduce una contraseña" });
    }
  };

  const handleGeneratePost = async () => {
    setIsGeneratingPost(true);
    setMessage(null);
    try {
      const response = await fetch("/api/generar-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: "success",
          text: `¡Éxito! Se ha generado el artículo: "${data.post.title}" y se ha subido a GitHub. La web se actualizará en breve.`,
        });
        setPosts([data.post, ...posts]);
        setActiveTab("blog");
      } else {
        setMessage({
          type: "error",
          text: data.error || "Ocurrió un error al generar el artículo.",
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el servidor.",
      });
    } finally {
      setIsGeneratingPost(false);
    }
  };

  const handleGenerateConvocatoria = async () => {
    setIsGeneratingConvocatoria(true);
    setMessage(null);
    try {
      const response = await fetch("/api/generar-convocatoria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: "success",
          text: `¡Éxito! Nueva convocatoria creada por IA: "${data.convocatoria.title}" y confirmada en GitHub. La web se actualizará automáticamente.`,
        });
        setConvocatorias([data.convocatoria, ...convocatorias]);
        setActiveTab("convocatorias");
      } else {
        setMessage({
          type: "error",
          text: data.error || "Ocurrió un error al generar la convocatoria.",
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el servidor para la convocatoria.",
      });
    } finally {
      setIsGeneratingConvocatoria(false);
    }
  };

  const handleAutocompleteEvent = async () => {
    if (!eventTitle.trim()) {
      setMessage({ type: "error", text: "Por favor, escribe el título del evento primero para poder autocompletar." });
      return;
    }

    setIsAutocompletingEvent(true);
    setMessage(null);

    try {
      const response = await fetch("/api/eventos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          action: "autocompletar",
          title: eventTitle,
          userOpinion: eventUserOpinion,
        }),
      });

      const resData = await response.json();

      if (response.ok && resData.success && resData.data) {
        const { location, date, tag, excerpt, description, categoryLocation } = resData.data;
        if (location) setEventLocation(location);
        if (date) setEventDate(date);
        if (tag) setEventTag(tag);
        if (excerpt) setEventExcerpt(excerpt);
        if (description) setEventDescription(description);
        if (categoryLocation) setEventCategoryLocation(categoryLocation);

        setMessage({
          type: "success",
          text: `¡Éxito! Datos de evento autocompletados e historia cultural redactada para "${eventTitle}". Puedes revisarlos, añadir fotos y publicar.`,
        });
      } else {
        setMessage({
          type: "error",
          text: resData.error || "Ocurrió un error al redactar el evento con la IA.",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el servicio de autocompletado.",
      });
    } finally {
      setIsAutocompletingEvent(false);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !eventDescription) {
      setMessage({ type: "error", text: "Por favor, introduce el título y la descripción del evento." });
      return;
    }

    setIsAddingEvent(true);
    setMessage(null);

    try {
      const response = await fetch("/api/eventos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          event: {
            title: eventTitle,
            location: eventLocation,
            date: eventDate,
            tag: eventTag || "Cultura",
            image: eventImage,
            gallery: eventGallery,
            excerpt: eventExcerpt,
            description: eventDescription,
            categoryLocation: eventCategoryLocation, // Nueva categoría
            link: eventLink, // Enlace del evento
          },
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: "success",
          text: `¡Éxito! Evento cultural agregado: "${data.event.title}" y guardado en GitHub. La web se actualizará en breve.`,
        });
        setEvents([data.event, ...events]);
        
        // Reset form
        setEventTitle("");
        setEventLocation("");
        setEventDate("");
        setEventTag("");
        setEventImage("");
        setEventGallery("");
        setEventExcerpt("");
        setEventDescription("");
        setEventLink(""); // Limpiar enlace del evento
        
        setActiveTab("eventos");
      } else {
        setMessage({
          type: "error",
          text: data.error || "Ocurrió un error al agregar el evento cultural.",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: "Error de red al conectar con el servidor.",
      });
    } finally {
      setIsAddingEvent(false);
    }
  };

  return (
    <>
      <CinematicOverlay />
      <Navbar />
      <Script src="https://upload-widget.cloudinary.com/global/all.js" strategy="afterInteractive" />

      <main className="relative min-h-screen bg-[#030303] pt-32 pb-24 px-6 md:px-12 overflow-hidden">
        {/* Glow halo */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          {!isLoggedIn ? (
            /* Login panel */
            <div className="max-w-md mx-auto border border-white/5 p-8 md:p-12 rounded-2xl bg-white/[0.01] backdrop-blur-xl space-y-8 shadow-2xl">
              <div className="text-center space-y-2">
                <span className="text-accent text-[10px] uppercase tracking-[4px] font-bold block">
                  Panel de Control
                </span>
                <h1 className="text-3xl font-black uppercase text-white tracking-wider">
                  Admin IA Matrix
                </h1>
                <p className="text-white/40 text-xs tracking-wider">
                  Introduce tu clave de administrador para acceder
                </p>
              </div>

              {message && (
                <div
                  className={`p-4 rounded-[2px] text-xs uppercase tracking-wider text-center font-bold border ${
                    message.type === "error"
                      ? "bg-red-500/10 border-red-500/30 text-red-400"
                      : "bg-accent/10 border-accent/30 text-accent"
                  }`}
                >
                  {message.text}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-[3px] font-bold text-white/50">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-transparent border-b border-white/10 py-4 text-white text-center text-lg focus:outline-none focus:border-accent transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-accent hover:bg-[#00cc6a] text-black font-extrabold text-xs uppercase tracking-[4px] py-4 transition-all duration-300 shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  Ingresar al Panel
                </button>
              </form>
            </div>
          ) : (
            /* Dashboard Panel */
            <div className="space-y-12 animate-fade-in">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/5 pb-8">
                <div className="space-y-2 text-center md:text-left">
                  <span className="text-accent text-xs uppercase tracking-[4px] font-bold block">
                    Matrix Producciones
                  </span>
                  <h1 className="text-4xl md:text-5xl font-black uppercase text-white tracking-tight leading-none">
                    Dashboard IA
                  </h1>
                </div>

                <div className="flex gap-4">
                  <Link
                    href="/diario"
                    className="text-accent hover:text-white text-xs uppercase tracking-[2px] font-bold border border-accent/20 hover:border-accent/40 bg-accent/5 px-4 py-2 rounded transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(0,255,136,0.1)]"
                  >
                    📘 Diario de Cambios
                  </Link>
                  <button
                    onClick={() => setIsLoggedIn(false)}
                    className="text-white/40 hover:text-white text-xs uppercase tracking-[2px] font-bold border border-white/10 hover:border-white/30 px-4 py-2 rounded transition-colors cursor-pointer"
                  >
                    Salir del Panel
                  </button>
                </div>
              </div>

              {message && (
                <div
                  className={`p-6 rounded-lg text-sm leading-relaxed border ${
                    message.type === "error"
                      ? "bg-red-500/10 border-red-500/30 text-red-400"
                      : "bg-accent/10 border-accent/30 text-accent shadow-[0_0_25px_rgba(0,255,136,0.05)]"
                  }`}
                >
                  <p className="font-semibold uppercase tracking-wider mb-1">
                    {message.type === "error" ? "❌ Error en el proceso" : "✅ Proceso Exitoso"}
                  </p>
                  {message.text}
                </div>
              )}

              {/* Quick actions box (5 Columns) */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 grid-flow-row-dense">
                
                {/* AI blog generation card */}
                <div className="border border-white/5 p-8 rounded-2xl bg-white/[0.01] backdrop-blur-md flex flex-col justify-between space-y-6">
                  <div>
                    <span className="text-accent text-[9px] uppercase font-black tracking-widest block mb-2">Módulo Blog</span>
                    <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-2">
                      Generador de Artículos
                    </h3>
                    <p className="text-white/50 text-[11px] leading-relaxed font-light">
                      Solicita a la IA (Gemini / Groq) rastrear noticias del cine e industria cultural y redactar un artículo en español alineado con la visión de Matrix Producciones.
                    </p>
                  </div>

                  <button
                    onClick={handleGeneratePost}
                    disabled={isGeneratingPost || isGeneratingConvocatoria}
                    className={`w-full text-black font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded transition-all duration-500 cursor-pointer ${
                      isGeneratingPost
                        ? "bg-white/20 text-white/50 cursor-not-allowed border border-white/10"
                        : "bg-accent hover:bg-[#00cc6a] shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)] hover:-translate-y-0.5 active:translate-y-0"
                    }`}
                  >
                    {isGeneratingPost ? "Generando Artículo..." : "Generar Artículo"}
                  </button>
                </div>

                {/* AI convocatoria generation card */}
                <div className="border border-white/5 p-8 rounded-2xl bg-white/[0.01] backdrop-blur-md flex flex-col justify-between space-y-6">
                  <div>
                    <span className="text-accent text-[9px] uppercase font-black tracking-widest block mb-2">Módulo Fomento</span>
                    <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-2">
                      Generador Convocatorias
                    </h3>
                    <p className="text-white/50 text-[11px] leading-relaxed font-light">
                      Ordena a la IA rastrear castings, fondos y estímulos locales y mundiales para publicar oportunidades reales de fomento, filtrando duplicados automáticamente.
                    </p>
                  </div>

                  <button
                    onClick={handleGenerateConvocatoria}
                    disabled={isGeneratingPost || isGeneratingConvocatoria}
                    className={`w-full text-black font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded transition-all duration-500 cursor-pointer ${
                      isGeneratingConvocatoria
                        ? "bg-white/20 text-white/50 cursor-not-allowed border border-white/10"
                        : "bg-accent hover:bg-[#00cc6a] shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)] hover:-translate-y-0.5 active:translate-y-0"
                    }`}
                  >
                    {isGeneratingConvocatoria ? "Rastreando Oportunidades..." : "Generar Convocatoria"}
                  </button>
                </div>

                {/* AI movie recommendation generation card (más ancho: editor grande) */}
                <div className="border border-accent/15 p-8 rounded-2xl bg-white/[0.01] backdrop-blur-md flex flex-col justify-between space-y-6 md:col-span-2 shadow-[0_0_30px_rgba(0,255,136,0.04)]">
                  <div className="space-y-4">
                    <div>
                      <span className="text-accent text-[9px] uppercase font-black tracking-widest block mb-2">Módulo Cine</span>
                      <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-2">
                        Generador Cine con Propósito
                      </h3>
                      <p className="text-white/50 text-[11px] leading-relaxed font-light">
                        Indica la película y tu opinión. La IA redactará una crítica de valores y la publicará al instante.
                      </p>
                    </div>

                    <form onSubmit={handleDashGenerateMovie} className="space-y-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[8px] uppercase tracking-[1px] font-bold text-white/40">Título de la Película *</label>
                        <input
                          type="text"
                          required
                          placeholder="Ej. La vida es bella"
                          value={dashMovieTitle}
                          onChange={(e) => setDashMovieTitle(e.target.value)}
                          className="bg-white/[0.02] border border-white/10 px-3 py-2 rounded text-white text-xs focus:outline-none focus:border-accent w-full"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[8px] uppercase tracking-[1px] font-bold text-white/40">
                          Tu Enfoque / Opinión — escríbelo con el editor (Opcional)
                        </label>
                        <RichTextEditor
                          value={dashMovieOpinion}
                          onChange={setDashMovieOpinion}
                          placeholder="Ej. Resaltar el amor paterno, la superación y la solidaridad familiar..."
                          minHeight={260}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isDashGeneratingMovie || isGeneratingPost || isGeneratingConvocatoria}
                        className={`w-full text-black font-extrabold text-[10px] uppercase tracking-[3px] py-3.5 rounded transition-all duration-500 cursor-pointer mt-2 ${
                          isDashGeneratingMovie
                            ? "bg-white/20 text-white/50 cursor-not-allowed border border-white/10"
                            : "bg-accent hover:bg-[#00cc6a] shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)] hover:-translate-y-0.5 active:translate-y-0"
                        }`}
                      >
                        {isDashGeneratingMovie ? "Generando..." : "🔍 Generar y Publicar con IA"}
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={() => setIsCreatingArticle(true)}
                      className="w-full border border-accent/40 text-accent hover:bg-accent/10 font-extrabold text-[10px] uppercase tracking-[3px] py-3.5 rounded transition-all duration-300 cursor-pointer hover:shadow-[0_0_15px_var(--accent-glow)]"
                    >
                      ✏️ Crear Artículo (escribir a mano)
                    </button>
                  </div>
                </div>

                {/* AI cultural events generator card */}
                <div className="border border-white/5 p-8 rounded-2xl bg-white/[0.01] backdrop-blur-md flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div>
                      <span className="text-accent text-[9px] uppercase font-black tracking-widest block mb-2">Módulo Eventos</span>
                      <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-2">
                        Publicar por la IA
                      </h3>
                      <p className="text-white/50 text-[11px] leading-relaxed font-light">
                        Ordena a la IA de Matrix buscar y redactar noticias reales de espectáculos en internet y publicarlas de forma inmediata en tu cartelera.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-[8px] uppercase tracking-[1px] font-bold text-white/40">¿Dónde debe buscar la IA?</label>
                      <select
                        value={dashEventLocation}
                        onChange={(e) => setDashEventLocation(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/10 px-3 py-2.5 rounded text-white text-xs focus:outline-none focus:border-accent w-full uppercase tracking-wider font-bold"
                      >
                        <option value="Cali">Cali</option>
                        <option value="Medellín">Medellín</option>
                        <option value="Bogotá">Bogotá</option>
                        <option value="Manizales">Manizales</option>
                        <option value="Colombia">Colombia</option>
                        <option value="Estados Unidos">Estados Unidos</option>
                        <option value="Nueva York">Nueva York</option>
                        <option value="España">España</option>
                        <option value="Francia">Francia</option>
                        <option value="Atlanta">Atlanta</option>
                      </select>
                    </div>

                    <button
                      onClick={handleDashGenerateEvent}
                      disabled={isDashGeneratingEvent || isGeneratingPost || isGeneratingConvocatoria}
                      className={`w-full text-black font-extrabold text-[10px] uppercase tracking-[3px] py-3.5 rounded transition-all duration-500 cursor-pointer mt-2 ${
                        isDashGeneratingEvent
                          ? "bg-white/20 text-white/50 cursor-not-allowed border border-white/10"
                          : "bg-accent hover:bg-[#00cc6a] shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)] hover:-translate-y-0.5 active:translate-y-0"
                      }`}
                    >
                      {isDashGeneratingEvent ? "Buscando y Publicando..." : "🔍 Buscar y Publicar con IA"}
                    </button>
                  </div>
                </div>

                {/* Stats box */}
                <div className="border border-white/5 p-8 rounded-2xl bg-white/[0.01] backdrop-blur-md flex flex-col justify-between">
                  <div>
                    <h4 className="text-[10px] uppercase tracking-[3px] font-bold text-accent mb-6">
                      Estado del Sistema
                    </h4>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-[10px] uppercase tracking-[1px] text-white/40 font-bold">Artículos</span>
                        <span className="text-2xl font-black text-white">{posts.length}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-[10px] uppercase tracking-[1px] text-white/40 font-bold">Convocatorias</span>
                        <span className="text-2xl font-black text-white">{convocatorias.length}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-[10px] uppercase tracking-[1px] text-white/40 font-bold">Películas Recomendadas</span>
                        <span className="text-2xl font-black text-white">{recommendations.length}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-[10px] uppercase tracking-[1px] text-white/40 font-bold">Eventos Culturales</span>
                        <span className="text-2xl font-black text-white">{events.length}</span>
                      </div>
                      <div>
                        <span className="text-xs uppercase tracking-[2px] text-accent font-bold inline-flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                          Activo
                        </span>
                        <p className="text-[9px] uppercase tracking-[2px] text-white/40 mt-1 font-bold">
                          Automatización Diaria RSS
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Inventario con Pestañas */}
              <div className="space-y-6">
                <div className="flex gap-4 border-b border-white/5">
                  <button
                    onClick={() => setActiveTab("blog")}
                    className={`pb-3 text-xs uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                      activeTab === "blog"
                        ? "text-accent border-b-2 border-accent"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    Artículos ({posts.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("convocatorias")}
                    className={`pb-3 text-xs uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                      activeTab === "convocatorias"
                        ? "text-accent border-b-2 border-accent"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    Convocatorias ({convocatorias.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("recomendadas")}
                    className={`pb-3 text-xs uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                      activeTab === "recomendadas"
                        ? "text-accent border-b-2 border-accent"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    Recomendaciones ({recommendations.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("eventos")}
                    className={`pb-3 text-xs uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                      activeTab === "eventos"
                        ? "text-accent border-b-2 border-accent"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    Eventos ({events.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("galerias")}
                    className={`pb-3 text-xs uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                      activeTab === "galerias"
                        ? "text-accent border-b-2 border-accent"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    📸 Galerías
                  </button>
                </div>

                {/* Listados */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-white/[0.01] backdrop-blur-md divide-y divide-white/5">
                  {activeTab === "recomendadas" ? (
                    <div className="grid md:grid-cols-2 gap-8 p-8">
                      {/* Left: Form to Add Movie */}
                      <form onSubmit={handleCreateRecommendation} className="space-y-6 md:border-r md:border-white/5 md:pr-8">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                          <h3 className="text-lg font-extrabold uppercase text-white tracking-wider">
                            Recomendar Nueva Película
                          </h3>
                          <button
                            type="button"
                            onClick={() => setIsCreatingArticle(true)}
                            className="border border-accent/40 text-accent hover:bg-accent/10 font-extrabold text-[10px] uppercase tracking-[2px] px-4 py-2.5 rounded transition-all duration-300 cursor-pointer hover:shadow-[0_0_15px_var(--accent-glow)]"
                          >
                            ✏️ Crear Artículo
                          </button>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Título de la Película *</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              required
                              placeholder="Ej. La sociedad de la nieve"
                              value={movieTitle}
                              onChange={(e) => setMovieTitle(e.target.value)}
                              className="flex-1 bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                            <button
                              type="button"
                              onClick={handleAutocompleteMovie}
                              disabled={isAutocompleting || !movieTitle.trim()}
                              className={`px-4 py-3 rounded text-[10px] uppercase font-extrabold tracking-widest text-black transition-all ${
                                isAutocompleting || !movieTitle.trim()
                                  ? "bg-white/10 text-white/40 cursor-not-allowed border border-white/5"
                                  : "bg-accent hover:bg-[#00cc6a] hover:shadow-[0_0_15px_var(--accent-glow)] cursor-pointer"
                              }`}
                            >
                              {isAutocompleting ? "Cargando IA..." : "✨ Autocompletar con IA"}
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Tu Enfoque / Opinión Personal (Opcional - Para guiar a la IA)</label>
                          <textarea
                            rows={3}
                            placeholder="Ej. Enfocar en la solidaridad grupal y cómo el amor familiar les dio fuerzas"
                            value={movieUserOpinion}
                            onChange={(e) => setMovieUserOpinion(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent resize-y min-h-[80px]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-2">
                            <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Director</label>
                            <input
                              type="text"
                              placeholder="Ej. J.A. Bayona"
                              value={movieDirector}
                              onChange={(e) => setMovieDirector(e.target.value)}
                              className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Año</label>
                            <input
                              type="text"
                              placeholder="Ej. 2023"
                              value={movieYear}
                              onChange={(e) => setMovieYear(e.target.value)}
                              className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Valor Humano Destacado *</label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. Solidaridad & Superación"
                            value={movieValue}
                            onChange={(e) => setMovieValue(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Categoría / Género *</label>
                          <select
                            value={movieCategory}
                            onChange={(e) => setMovieCategory(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent w-full h-[46px]"
                          >
                            <option value="Documentales" className="bg-[#030303] text-white">Documentales</option>
                            <option value="Espirituales" className="bg-[#030303] text-white">Espirituales</option>
                            <option value="Ambientales" className="bg-[#030303] text-white">Ambientales</option>
                            <option value="Biográficas" className="bg-[#030303] text-white">Biográficas</option>
                            <option value="Historia" className="bg-[#030303] text-white">Historia</option>
                            <option value="Autoayuda" className="bg-[#030303] text-white">Autoayuda</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Resumen Corto *</label>
                          <input
                            type="text"
                            required
                            placeholder="Una breve sinopsis atrapante..."
                            value={movieExcerpt}
                            onChange={(e) => setMovieExcerpt(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Veredicto Matrix / Tu Crítica *</label>
                          <RichTextEditor
                            value={movieDesc}
                            onChange={setMovieDesc}
                            placeholder="Describe por qué recomiendas esta película y qué valores positivos aporta al espectador..."
                            minHeight={320}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-2">
                            <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">URL de Imagen (Unsplash/Web)</label>
                            <input
                              type="text"
                              placeholder="https://..."
                              value={movieImage}
                              onChange={(e) => setMovieImage(e.target.value)}
                              className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Tráiler oficial (YouTube)</label>
                            <input
                              type="text"
                              placeholder="https://youtube.com/..."
                              value={movieTrailer}
                              onChange={(e) => setMovieTrailer(e.target.value)}
                              className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Link de la película (Netflix, Prime...)</label>
                            <input
                              type="url"
                              placeholder="https://www.netflix.com/title/..."
                              value={movieWatchUrl}
                              onChange={(e) => setMovieWatchUrl(e.target.value)}
                              className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isAddingMovie}
                          className={`w-full text-black font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded transition-all duration-300 cursor-pointer ${
                            isAddingMovie
                              ? "bg-white/20 text-white/50 cursor-not-allowed border border-white/10"
                              : "bg-accent hover:bg-[#00cc6a] shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)] hover:-translate-y-0.5 active:translate-y-0"
                          }`}
                        >
                          {isAddingMovie ? "Publicando..." : "Publicar Recomendación"}
                        </button>
                      </form>

                      {/* Right: List of Recommended Movies */}
                      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                        <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-4">
                          Películas Recomendadas ({recommendations.length})
                        </h3>
                        {recommendations.map((item, idx) => (
                          <div key={idx} className="border border-white/5 p-4 rounded-xl bg-white/[0.01] hover:bg-white/[0.02] transition-colors flex justify-between items-center gap-4">
                            <div>
                              <span className="text-[8px] bg-accent/10 border border-accent/20 px-2 py-0.5 rounded text-accent uppercase font-bold tracking-widest">
                                {item.value}
                              </span>
                              <h4 className="text-sm font-extrabold uppercase text-white tracking-wide mt-2">
                                {item.title} ({item.year})
                              </h4>
                              <p className="text-[10px] text-white/40 mt-1 uppercase font-bold">
                                Director: {item.director}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditRecClick(item)}
                                className="text-accent hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-accent/30 hover:bg-accent/10 px-3 py-1.5 rounded transition-colors"
                              >
                                Editar
                              </button>
                              <button
                                onClick={() => handleDelete(item, "movies")}
                                className="text-[#ff4b4b] hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-[#ff4b4b]/30 hover:bg-[#ff4b4b]/20 px-3 py-1.5 rounded transition-colors"
                              >
                                Borrar
                              </button>
                              <a
                                href="/recomendadas"
                                target="_blank"
                                className="text-white/40 hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-white/10 px-3 py-1.5 rounded transition-colors"
                              >
                                Ver
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : activeTab === "eventos" ? (
                    <div className="grid md:grid-cols-2 gap-8 p-8 animate-fade-in">
                      {/* Left: Form to Add Event */}
                      <form onSubmit={handleCreateEvent} className="space-y-6 md:border-r md:border-white/5 md:pr-8">
                        <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-4">
                          Publicar Nuevo Evento Cultural
                        </h3>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Título del Evento *</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              required
                              placeholder="Ej. Festival de Cine de Cali 2026"
                              value={eventTitle}
                              onChange={(e) => setEventTitle(e.target.value)}
                              className="flex-1 bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                            <button
                              type="button"
                              onClick={handleAutocompleteEvent}
                              disabled={isAutocompletingEvent || !eventTitle.trim()}
                              className={`px-4 py-3 rounded text-[10px] uppercase font-extrabold tracking-widest text-black transition-all ${
                                isAutocompletingEvent || !eventTitle.trim()
                                  ? "bg-white/10 text-white/40 cursor-not-allowed border border-white/5"
                                  : "bg-accent hover:bg-[#00cc6a] hover:shadow-[0_0_15px_var(--accent-glow)] cursor-pointer"
                              }`}
                            >
                              {isAutocompletingEvent ? "Cargando..." : "✨ Redactar con IA"}
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Borrador / Inicio de la noticia (Opcional - Para expandir con IA)</label>
                          <textarea
                            rows={3}
                            placeholder="Ej. Se inaugura hoy la versión número 18 del festival, con homenaje a Luis Ospina, proyecciones al aire libre en el bulevar del río..."
                            value={eventUserOpinion}
                            onChange={(e) => setEventUserOpinion(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent resize-y min-h-[220px]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-2">
                            <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Fecha *</label>
                            <input
                              type="text"
                              required
                              placeholder="Ej. 12 de Octubre, 2026"
                              value={eventDate}
                              onChange={(e) => setEventDate(e.target.value)}
                              className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Ubicación / Lugar *</label>
                            <input
                              type="text"
                              required
                              placeholder="Ej. Bulevar del Río, Cali"
                              value={eventLocation}
                              onChange={(e) => setEventLocation(e.target.value)}
                              className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Categoría Geográfica * (Filtro)</label>
                          <select
                            value={eventCategoryLocation}
                            onChange={(e) => setEventCategoryLocation(e.target.value)}
                            className="bg-[#0a0a0a] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent w-full uppercase tracking-wider font-bold"
                          >
                            <option value="Cali">Cali</option>
                            <option value="Colombia">Colombia (General)</option>
                            <option value="Estados Unidos">Estados Unidos</option>
                            <option value="Nueva York">Nueva York</option>
                            <option value="Atlanta">Atlanta</option>
                            <option value="España">España</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Categoría / Etiqueta *</label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. Cine, Teatro, Música, Arte"
                            value={eventTag}
                            onChange={(e) => setEventTag(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Resumen Corto *</label>
                          <input
                            type="text"
                            required
                            placeholder="Breve resumen para el catálogo..."
                            value={eventExcerpt}
                            onChange={(e) => setEventExcerpt(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Descripción Detallada * (Soporta salto de línea y Markdown básico)</label>
                          <textarea
                            required
                            rows={14}
                            placeholder="Escribe la crónica completa, actividades destacadas, horarios, etc..."
                            value={eventDescription}
                            onChange={(e) => setEventDescription(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent resize-y min-h-[220px]"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Enlace de Compra de Entradas / Sitio Web (URL Opcional)</label>
                          <input
                            type="text"
                            placeholder="https://ejemplo.com/evento-entradas..."
                            value={eventLink}
                            onChange={(e) => setEventLink(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Imagen de Portada (URL Unsplash o similar)</label>
                          <input
                            type="text"
                            placeholder="https://images.unsplash.com/photo-..."
                            value={eventImage}
                            onChange={(e) => setEventImage(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Galería de Fotos Adicionales (URLs separadas por comas)</label>
                          <textarea
                            rows={3}
                            placeholder="https://image1.jpg, https://image2.jpg, ..."
                            value={eventGallery}
                            onChange={(e) => setEventGallery(e.target.value)}
                            className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent resize-y min-h-[220px]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isAddingEvent}
                          className={`w-full text-black font-extrabold text-[10px] uppercase tracking-[3px] py-4 rounded transition-all duration-300 cursor-pointer ${
                            isAddingEvent
                              ? "bg-white/20 text-white/50 cursor-not-allowed border border-white/10"
                              : "bg-accent hover:bg-[#00cc6a] shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)] hover:-translate-y-0.5 active:translate-y-0"
                          }`}
                        >
                          {isAddingEvent ? "Publicando..." : "Publicar Evento Cultural"}
                        </button>
                      </form>

                      {/* Right: List of Cultural Events */}
                      <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2">
                        <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-4">
                          Eventos Registrados ({events.length})
                        </h3>
                        {events.map((item, idx) => (
                          <div key={idx} className="border border-white/5 p-4 rounded-xl bg-white/[0.01] hover:bg-white/[0.02] transition-colors flex justify-between items-center gap-4">
                            <div>
                              <span className="text-[8px] bg-accent/10 border border-accent/20 px-2 py-0.5 rounded text-accent uppercase font-bold tracking-widest">
                                {item.tag}
                              </span>
                              <h4 className="text-sm font-extrabold uppercase text-white tracking-wide mt-2">
                                {item.title}
                              </h4>
                              <p className="text-[10px] text-white/40 mt-1 uppercase font-bold">
                                📍 {item.location} | 🗓️ {item.date}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleDelete(item, "events")}
                                className="text-[#ff4b4b] hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-[#ff4b4b]/30 hover:bg-[#ff4b4b]/20 px-3 py-1.5 rounded transition-colors"
                              >
                                Borrar
                              </button>
                              <a
                                href="/eventos"
                                target="_blank"
                                className="text-white/40 hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-white/10 px-3 py-1.5 rounded transition-colors"
                              >
                                Ver
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : activeTab === "galerias" ? (
                    <div className="grid md:grid-cols-2 gap-8 p-8">
                      {/* Left: Form to Add Gallery */}
                      <form onSubmit={handleSaveGallery} className="space-y-6 md:border-r md:border-white/5 md:pr-8">
                        <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-4">
                          Subir Nueva Galería de Fotos
                        </h3>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Título del Evento / Partido *</label>
                          <input type="text" value={galleryTitle} onChange={(e) => setGalleryTitle(e.target.value)} required className="bg-black/50 border border-white/10 focus:border-accent text-white p-3 text-sm rounded outline-none transition-colors" placeholder="Ej: Flag Football - Titanes Palmira" />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Categoría (Filtro) *</label>
                          <input 
                            type="text" 
                            list="gallery-categories"
                            value={galleryCategory} 
                            onChange={(e) => setGalleryCategory(e.target.value)} 
                            required 
                            className="bg-black/50 border border-white/10 focus:border-accent text-white p-3 text-sm rounded outline-none transition-colors" 
                            placeholder="Elige una o escribe una nueva..." 
                          />
                          <datalist id="gallery-categories">
                            <option value="Infantil (Niños)" />
                            <option value="Femenino" />
                            <option value="Masculino" />
                            <option value="Mixto" />
                            <option value="Premier de Cine" />
                            <option value="Detrás de Cámaras" />
                          </datalist>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Contraseña de Acceso (Opcional)</label>
                          <input 
                            type="text" 
                            value={galleryPassword} 
                            onChange={(e) => setGalleryPassword(e.target.value)} 
                            className="bg-black/50 border border-white/10 focus:border-accent text-white p-3 text-sm rounded outline-none transition-colors placeholder:text-white/20" 
                            placeholder="Dejar en blanco para galería pública" 
                          />
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Imágenes (Cloudinary / Drive) *</label>
                          <button type="button" onClick={openCloudinaryWidget} className="w-full bg-[#00ff87]/10 text-[#00ff87] border border-[#00ff87]/30 font-bold p-4 rounded outline-none uppercase tracking-[2px] text-xs hover:bg-[#00ff87]/20 transition-all shadow-[0_0_15px_rgba(0,255,135,0.1)]">
                            ☁️ Seleccionar de Google Drive / PC
                          </button>
                          {uploadedImages.length > 0 && (
                            <span className="text-xs font-bold text-white/80 mt-2 bg-white/5 p-2 rounded block">
                              ✅ {uploadedImages.length} fotos listas para ser publicadas.
                            </span>
                          )}
                        </div>

                        <button type="submit" disabled={isSavingGallery || uploadedImages.length === 0} className="w-full bg-accent text-black font-extrabold text-xs uppercase tracking-[3px] p-5 rounded hover:bg-[#00cc6a] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                          {isSavingGallery ? "Guardando..." : "Publicar Galería"}
                        </button>
                      </form>

                      {/* Right: Info and List */}
                      <div className="space-y-8 max-h-[700px] overflow-y-auto pr-2">
                        <div>
                          <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-4">
                            Estado de Cloudinary
                          </h3>
                          <div className="bg-white/5 border border-white/10 p-4 rounded-lg">
                            <p className="text-xs text-white/60 mb-2 uppercase tracking-[1px] font-bold">Cloud Name Activo:</p>
                            <p className="text-accent font-mono text-sm">{process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "drs232qlq"}</p>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-lg font-extrabold uppercase text-white tracking-wider mb-4">
                            Galerías Registradas ({galerias.length})
                          </h3>
                          <div className="space-y-4">
                            {galerias.map((g, idx) => (
                              <div key={idx} className="border border-white/5 p-4 rounded-xl bg-white/[0.01] hover:bg-white/[0.02] transition-colors flex justify-between items-center gap-4">
                                <div>
                                  <span className="text-[8px] bg-accent/10 border border-accent/20 px-2 py-0.5 rounded text-accent uppercase font-bold tracking-widest">
                                    {g.category}
                                  </span>
                                  <h4 className="text-sm font-extrabold uppercase text-white tracking-wide mt-2">
                                    {g.title}
                                  </h4>
                                  <p className="text-[10px] text-white/40 mt-1 uppercase font-bold">
                                    {g.images?.length || 0} fotos | {g.date}
                                  </p>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleDelete(g, "galleries")}
                                    className="text-[#ff4b4b] hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-[#ff4b4b]/30 hover:bg-[#ff4b4b]/20 px-3 py-1.5 rounded transition-colors"
                                  >
                                    Borrar
                                  </button>
                                  <button
                                    onClick={() => handleEditClick(g, "galeria")}
                                    className="text-white/40 hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-white/10 px-3 py-1.5 rounded transition-colors"
                                  >
                                    Editar
                                  </button>
                                  <a
                                    href="/galerias"
                                    target="_blank"
                                    className="text-white/40 hover:text-white text-[9px] uppercase tracking-[2px] font-bold border border-white/10 px-3 py-1.5 rounded transition-colors"
                                  >
                                    Ver
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : activeTab === "blog" ? (
                    posts.map((post, idx) => (
                      <div key={idx} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-white/[0.01] transition-colors">
                        <div>
                          <span className="text-[9px] bg-accent/10 border border-accent/20 px-2 py-0.5 rounded text-accent uppercase font-bold tracking-widest">
                            {post.category}
                          </span>
                          <h4 className="text-base font-extrabold uppercase text-white tracking-wide mt-2">
                            {post.title}
                          </h4>
                          <p className="text-xs text-white/40 mt-1 uppercase tracking-wider font-bold">
                            {post.date} | Por: {post.author || "Eliecer"}
                          </p>
                        </div>

                        <div className="flex gap-4">
                          <button
                            onClick={() => handleDelete(post, "posts")}
                            className="text-[#ff4b4b] hover:text-white text-[10px] uppercase tracking-[2px] font-bold border border-[#ff4b4b]/30 hover:bg-[#ff4b4b]/20 px-3 py-1.5 rounded transition-colors"
                          >
                            Borrar
                          </button>
                          <button
                            onClick={() => handleEditClick(post, "post")}
                            className="text-white/40 hover:text-white text-[10px] uppercase tracking-[2px] font-bold border border-white/10 px-3 py-1.5 rounded transition-colors"
                          >
                            Editar
                          </button>
                          <a
                            href="/blog"
                            target="_blank"
                            className="text-white/40 hover:text-white text-[10px] uppercase tracking-[2px] font-bold border border-white/10 px-3 py-1.5 rounded transition-colors"
                          >
                            Ver
                          </a>
                        </div>
                      </div>
                    ))
                  ) : (
                    convocatorias.map((item, idx) => (
                      <div key={idx} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-white/[0.01] transition-colors">
                        <div>
                          <div className="flex gap-2">
                            <span className="text-[9px] bg-accent/10 border border-accent/20 px-2 py-0.5 rounded text-accent uppercase font-bold tracking-widest">
                              {item.category}
                            </span>
                            <span className="text-[9px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-white/60 uppercase font-bold tracking-widest">
                              {item.scope}
                            </span>
                          </div>
                          <h4 className="text-base font-extrabold uppercase text-white tracking-wide mt-2">
                            {item.title}
                          </h4>
                          <p className="text-xs text-white/40 mt-1 uppercase tracking-wider font-bold">
                            Publicado: {item.date} | ⏳ Límite: <span className="text-accent">{item.deadline}</span> | Entidad: {item.entity}
                          </p>
                        </div>

                        <div className="flex gap-4">
                          <button
                            onClick={() => handleDelete(item, "convocatorias")}
                            className="text-[#ff4b4b] hover:text-white text-[10px] uppercase tracking-[2px] font-bold border border-[#ff4b4b]/30 hover:bg-[#ff4b4b]/20 px-3 py-1.5 rounded transition-colors"
                          >
                            Borrar
                          </button>
                          <a
                            href="/convocatorias"
                            target="_blank"
                            className="text-white/40 hover:text-white text-[10px] uppercase tracking-[2px] font-bold border border-white/10 px-3 py-1.5 rounded transition-colors"
                          >
                            Ver
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {editingItem && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-[#050505] border border-white/10 p-8 rounded-lg max-w-md w-full shadow-2xl relative">
              <button onClick={() => {setEditingItem(null); setEditingType(null)}} className="absolute top-4 right-4 text-white/50 hover:text-white text-xl">✕</button>
              <h3 className="text-lg font-extrabold uppercase text-white tracking-widest mb-6">
                Configuración: <br/> <span className="text-accent text-sm break-all">{editingItem.title}</span>
              </h3>
              
              <div className="space-y-6">
                <div className="flex items-center gap-3 bg-white/5 p-4 rounded border border-white/5">
                  <input type="checkbox" id="editVisible" checked={editVisible} onChange={(e) => setEditVisible(e.target.checked)} className="accent-accent w-5 h-5 cursor-pointer" />
                  <label htmlFor="editVisible" className="text-xs font-bold text-white/80 uppercase tracking-[1px] cursor-pointer">Elemento Visible</label>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Candado de Contraseña</label>
                  <input 
                    type="text" 
                    value={editPassword} 
                    onChange={(e) => setEditPassword(e.target.value)} 
                    className="bg-black/50 border border-white/10 focus:border-accent text-white p-3 text-sm rounded outline-none transition-colors placeholder:text-white/20" 
                    placeholder="Ej: TITANES (Dejar vacío para público)" 
                  />
                  <p className="text-[10px] text-white/40 leading-relaxed mt-1">Si escribes una contraseña, los usuarios deberán ingresarla para ver el contenido completo.</p>
                </div>
                
                <button onClick={handleSaveEdit} disabled={isSavingEdit} className="w-full bg-accent text-black font-extrabold text-xs uppercase tracking-[3px] p-4 rounded hover:bg-[#00cc6a] transition-all shadow-[0_0_15px_rgba(0,255,135,0.2)] disabled:opacity-50">
                  {isSavingEdit ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal grande de edición de recomendación de cine con propósito */}
        {editingRec && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-2 md:p-6 backdrop-blur-sm">
            <div className="bg-[#050505] border border-white/10 rounded-xl w-full max-w-5xl max-h-[95vh] overflow-y-auto shadow-2xl relative p-6 md:p-10">
              <button
                onClick={() => setEditingRec(null)}
                className="absolute top-4 right-4 text-white/50 hover:text-white text-xl z-10"
              >
                ✕
              </button>

              <h3 className="text-lg font-extrabold uppercase text-white tracking-widest mb-1">
                Editar Recomendación
              </h3>
              <p className="text-accent text-xs font-bold uppercase tracking-[2px] mb-4 break-all">
                {editingRec.title}
              </p>

              {/* Acciones de IA dentro de la edición */}
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  onClick={() => handleAutocompleteRecEdit("data")}
                  disabled={isAutocompleteRec}
                  className={`px-4 py-2.5 rounded text-[10px] uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                    isAutocompleteRec
                      ? "bg-white/10 text-white/40 border border-white/10 cursor-not-allowed"
                      : "border border-accent/40 text-accent hover:bg-accent/10 hover:shadow-[0_0_15px_var(--accent-glow)]"
                  }`}
                >
                  {isAutocompleteRec ? "Consultando IA..." : "✨ Completar datos con IA (director, año...)"}
                </button>
                <button
                  onClick={() => handleAutocompleteRecEdit("text")}
                  disabled={isAutocompleteRec}
                  className={`px-4 py-2.5 rounded text-[10px] uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                    isAutocompleteRec
                      ? "bg-white/10 text-white/40 border border-white/10 cursor-not-allowed"
                      : "border border-white/15 text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  ✍️ Mejorar texto con IA
                </button>
              </div>

              {/* Cambio puntual pedido por el editor */}
              <div className="flex flex-col md:flex-row gap-2 mb-6">
                <input
                  type="text"
                  value={aiInstruction}
                  onChange={(e) => setAiInstruction(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAiCustomEdit();
                  }}
                  placeholder="Escribe el cambio: Ej. cambia el director a Fernando Suárez / agrega un párrafo sobre la fotografía..."
                  className="flex-1 bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-xs focus:outline-none focus:border-accent"
                />
                <button
                  onClick={handleAiCustomEdit}
                  disabled={isAutocompleteRec || !aiInstruction.trim()}
                  className={`px-5 py-3 rounded text-[10px] uppercase tracking-[2px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                    isAutocompleteRec || !aiInstruction.trim()
                      ? "bg-white/10 text-white/40 border border-white/10 cursor-not-allowed"
                      : "bg-accent text-black hover:bg-[#00cc6a] shadow-[0_0_20px_var(--accent-glow)] hover:shadow-[0_0_30px_var(--accent)]"
                  }`}
                >
                  {isAutocompleteRec ? "Aplicando..." : "🤖 Cambiar con IA"}
                </button>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Título *</label>
                    <input
                      type="text"
                      value={recEdit.title}
                      onChange={(e) => setRecEdit({ ...recEdit, title: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Director</label>
                    <input
                      type="text"
                      value={recEdit.director}
                      onChange={(e) => setRecEdit({ ...recEdit, director: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Año</label>
                    <input
                      type="text"
                      value={recEdit.year}
                      onChange={(e) => setRecEdit({ ...recEdit, year: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Valor Humano Destacado</label>
                    <input
                      type="text"
                      value={recEdit.value}
                      onChange={(e) => setRecEdit({ ...recEdit, value: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Categoría / Género</label>
                    <select
                      value={recEdit.category}
                      onChange={(e) => setRecEdit({ ...recEdit, category: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent w-full h-[46px]"
                    >
                      <option value="Documentales" className="bg-[#030303] text-white">Documentales</option>
                      <option value="Espirituales" className="bg-[#030303] text-white">Espirituales</option>
                      <option value="Ambientales" className="bg-[#030303] text-white">Ambientales</option>
                      <option value="Biográficas" className="bg-[#030303] text-white">Biográficas</option>
                      <option value="Historia" className="bg-[#030303] text-white">Historia</option>
                      <option value="Autoayuda" className="bg-[#030303] text-white">Autoayuda</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">URL de Imagen</label>
                    <input
                      type="text"
                      value={recEdit.image}
                      onChange={(e) => setRecEdit({ ...recEdit, image: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Resumen Corto</label>
                    <input
                      type="text"
                      value={recEdit.excerpt}
                      onChange={(e) => setRecEdit({ ...recEdit, excerpt: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Tráiler oficial (YouTube)</label>
                    <input
                      type="text"
                      value={recEdit.trailerUrl}
                      onChange={(e) => setRecEdit({ ...recEdit, trailerUrl: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">
                    Link de la película en la plataforma (Netflix, Prime, etc.)
                  </label>
                  <input
                    type="url"
                    value={recEdit.watchUrl}
                    onChange={(e) => setRecEdit({ ...recEdit, watchUrl: e.target.value })}
                    placeholder="Ej. https://www.netflix.com/title/80117538"
                    className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                  />
                  <p className="text-[9px] text-white/30 uppercase tracking-[1px]">
                    Opcional — si lo pones, el artículo mostrará un botón "▶ Ver en ..." para ver la película ahí.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">
                    Veredicto Matrix / Tu Crítica *
                  </label>
                  <RichTextEditor
                    value={recEdit.desc}
                    onChange={(html) => setRecEdit({ ...recEdit, desc: html })}
                    placeholder="Escribe aquí el veredicto completo de la película..."
                    minHeight={360}
                  />
                </div>

                <div className="flex flex-col md:flex-row gap-3 pt-2">
                  <button
                    onClick={handleSaveRecEdit}
                    disabled={isSavingRecEdit}
                    className="flex-1 bg-accent text-black font-extrabold text-xs uppercase tracking-[3px] p-4 rounded hover:bg-[#00cc6a] transition-all shadow-[0_0_15px_rgba(0,255,135,0.2)] disabled:opacity-50"
                  >
                    {isSavingRecEdit ? "Guardando..." : "Guardar Cambios"}
                  </button>
                  <button
                    onClick={() => setEditingRec(null)}
                    className="md:w-48 border border-white/10 text-white/60 hover:text-white font-extrabold text-xs uppercase tracking-[3px] p-4 rounded transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal para crear un artículo a mano en Cine con Propósito */}
        {isCreatingArticle && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-2 md:p-6 backdrop-blur-sm">
            <div className="bg-[#050505] border border-accent/20 rounded-xl w-full max-w-5xl max-h-[95vh] overflow-y-auto shadow-2xl relative p-6 md:p-10">
              <button
                onClick={() => setIsCreatingArticle(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white text-xl z-10"
              >
                ✕
              </button>

              <h3 className="text-lg font-extrabold uppercase text-white tracking-widest mb-1">
                Crear Artículo
              </h3>
              <p className="text-accent text-xs font-bold uppercase tracking-[2px] mb-6">
                Cine con Propósito · Redacción manual
              </p>

              <div className="space-y-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">
                    Título del Artículo *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. La vida es bella"
                    value={newArticle.title}
                    onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                    className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={handleAutocompleteNewArticle}
                    disabled={isAutocompleteRec || !newArticle.title.trim()}
                    className={`mt-1 px-4 py-3 rounded text-[10px] uppercase tracking-[2px] font-extrabold transition-all cursor-pointer ${
                      isAutocompleteRec || !newArticle.title.trim()
                        ? "bg-white/10 text-white/40 border border-white/10 cursor-not-allowed"
                        : "border border-accent/40 text-accent hover:bg-accent/10 hover:shadow-[0_0_15px_var(--accent-glow)]"
                    }`}
                  >
                    {isAutocompleteRec
                      ? "Consultando IA..."
                      : "✨ Completar datos con IA (director, año, link de la película...)"}
                  </button>
                </div>

                {/* Datos del artículo (los rellena la IA o a mano) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Director</label>
                    <input
                      type="text"
                      placeholder="Ej. Fernando Suárez"
                      value={newArticle.director}
                      onChange={(e) => setNewArticle({ ...newArticle, director: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Año</label>
                    <input
                      type="text"
                      placeholder="Ej. 2024"
                      value={newArticle.year}
                      onChange={(e) => setNewArticle({ ...newArticle, year: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Categoría</label>
                    <input
                      type="text"
                      placeholder="Ej. Documentales"
                      value={newArticle.category}
                      onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Valor humano</label>
                    <input
                      type="text"
                      placeholder="Ej. Resiliencia & Esperanza"
                      value={newArticle.value}
                      onChange={(e) => setNewArticle({ ...newArticle, value: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Resumen corto</label>
                    <input
                      type="text"
                      placeholder="Ej. Un revelador viaje sobre cómo nuestros hábitos diarios impactan nuestra salud..."
                      value={newArticle.excerpt}
                      onChange={(e) => setNewArticle({ ...newArticle, excerpt: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Imagen (URL)</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={newArticle.image}
                      onChange={(e) => setNewArticle({ ...newArticle, image: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">Tráiler (YouTube URL)</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={newArticle.trailerUrl}
                      onChange={(e) => setNewArticle({ ...newArticle, trailerUrl: e.target.value })}
                      className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">
                    Contenido del Artículo *
                  </label>
                  <RichTextEditor
                    value={newArticle.desc}
                    onChange={(html) => setNewArticle({ ...newArticle, desc: html })}
                    placeholder="Escribe aquí lo que quieras publicar en Cine con Propósito: negrita, títulos, citas, listas..."
                    minHeight={480}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[9px] uppercase tracking-[2px] font-bold text-white/40">
                    Link de la película en la plataforma (opcional)
                  </label>
                  <input
                    type="url"
                    placeholder="Ej. https://www.primevideo.com/detail/0..."
                    value={newArticle.watchUrl}
                    onChange={(e) => setNewArticle({ ...newArticle, watchUrl: e.target.value })}
                    className="bg-white/[0.02] border border-white/10 px-4 py-3 rounded text-white text-sm focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col md:flex-row gap-3 pt-2">
                  <button
                    onClick={handleCreateArticle}
                    disabled={isSavingArticle}
                    className="flex-1 bg-accent text-black font-extrabold text-xs uppercase tracking-[3px] p-4 rounded hover:bg-[#00cc6a] transition-all shadow-[0_0_15px_rgba(0,255,136,0.2)] disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingArticle ? "Publicando..." : "Publicar Artículo"}
                  </button>
                  <button
                    onClick={() => setIsCreatingArticle(false)}
                    className="md:w-48 border border-white/10 text-white/60 hover:text-white font-extrabold text-xs uppercase tracking-[3px] p-4 rounded transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
