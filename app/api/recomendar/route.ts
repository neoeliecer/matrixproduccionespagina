import { NextResponse } from "next/server";
import { generateJson } from "@/lib/ai";

// GET: devuelve las recomendaciones en tiempo real desde GitHub, para que la
// página /recomendadas muestre lo publicado sin esperar un nuevo despliegue.
export async function GET() {
  const githubToken = process.env.GITHUB_TOKEN;
  const repoOwner = "neoeliecer";
  const repoName = "matrixproduccionespagina";
  const filePath = "data/recommendations.json";
  const githubApiUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${filePath}`;

  let recommendations: any[] = [];

  if (githubToken) {
    try {
      const response = await fetch(githubApiUrl, {
        headers: {
          Authorization: `token ${githubToken}`,
          Accept: "application/vnd.github.v3+json",
          "User-Agent": "NextJS-Blog-CMS",
        },
        cache: "no-store",
      });
      if (response.ok) {
        const fileData = await response.json();
        const decodedContent = Buffer.from(fileData.content, "base64").toString("utf-8");
        recommendations = JSON.parse(decodedContent);
      }
    } catch (e) {
      console.error("Error leyendo recommendations.json de GitHub:", e);
    }
  }

  // Fallback: datos locales incluidos en el build
  if (recommendations.length === 0) {
    try {
      const local = await import("@/data/recommendations.json");
      recommendations = local.default;
    } catch (e) {
      console.error("Error leyendo recommendations.json local:", e);
    }
  }

  if (recommendations.length === 0) {
    return NextResponse.json(
      { error: "No se pudieron cargar las recomendaciones." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { recommendations },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
  );
}

// PUT: actualiza una recomendación existente en GitHub
export async function PUT(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { password, originalTitle, recommendation } = body;

    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const githubToken = process.env.GITHUB_TOKEN;

    if (!password || password !== adminPassword) {
      return NextResponse.json({ error: "Contraseña de administrador incorrecta." }, { status: 401 });
    }

    if (!recommendation || !recommendation.title || !recommendation.desc) {
      return NextResponse.json({ error: "Datos de película incompletos." }, { status: 400 });
    }

    if (!githubToken) {
      return NextResponse.json(
        { error: "GITHUB_TOKEN no está configurada en el servidor." },
        { status: 500 }
      );
    }

    const repoOwner = "neoeliecer";
    const repoName = "matrixproduccionespagina";
    const filePath = "data/recommendations.json";
    const githubApiUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${filePath}`;

    // 1. Obtener el archivo actual desde GitHub
    const getFileResponse = await fetch(githubApiUrl, {
      headers: {
        Authorization: `token ${githubToken}`,
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "NextJS-Blog-CMS",
      },
      cache: "no-store",
    });

    if (!getFileResponse.ok) {
      return NextResponse.json(
        { error: "No se pudo leer el catálogo de recomendaciones desde GitHub." },
        { status: 502 }
      );
    }

    const fileData = await getFileResponse.json();
    const decodedContent = Buffer.from(fileData.content, "base64").toString("utf-8");
    const currentRecommendations: any[] = JSON.parse(decodedContent);

    // 2. Localizar la recomendación a actualizar (por título original)
    const searchTitle = (originalTitle || recommendation.title).toLowerCase().trim();
    const index = currentRecommendations.findIndex(
      (item) => (item.title || "").toLowerCase().trim() === searchTitle
    );

    if (index === -1) {
      return NextResponse.json(
        { error: `No se encontró la recomendación "${originalTitle}" en el catálogo.` },
        { status: 404 }
      );
    }

    // 3. Actualizar los campos (conservando cualquier dato extra existente)
    const updatedRecommendation = {
      ...currentRecommendations[index],
      title: recommendation.title.trim(),
      director: recommendation.director?.trim() || "No especificado",
      year: recommendation.year?.trim() || "No especificado",
      value: recommendation.value?.trim() || "Cine Social",
      category: recommendation.category?.trim() || "Autoayuda",
      image:
        recommendation.image?.trim() ||
        currentRecommendations[index].image ||
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=800",
      excerpt:
        recommendation.excerpt?.trim() ||
        currentRecommendations[index].excerpt ||
        "",
      desc: recommendation.desc.trim(),
      trailerUrl: recommendation.trailerUrl?.trim() || "#",
      watchUrl: recommendation.watchUrl?.trim() || currentRecommendations[index].watchUrl || "",
    };

    currentRecommendations[index] = updatedRecommendation;

    // 4. Guardar de vuelta en GitHub
    const updatedContentBase64 = Buffer.from(
      JSON.stringify(currentRecommendations, null, 2)
    ).toString("base64");

    const putFileResponse = await fetch(githubApiUrl, {
      method: "PUT",
      headers: {
        Authorization: `token ${githubToken}`,
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "NextJS-Blog-CMS",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `🤖 AutoCMS: Recomendación actualizada: "${updatedRecommendation.title}"`,
        content: updatedContentBase64,
        sha: fileData.sha,
        branch: "main",
      }),
    });

    if (!putFileResponse.ok) {
      const putErr = await putFileResponse.text();
      return NextResponse.json(
        { error: `Error guardando cambios en GitHub: ${putErr}` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "¡Recomendación actualizada con éxito!",
      recommendation: updatedRecommendation,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Error interno del servidor" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { password, action, title, userOpinion, recommendation } = body;

    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const githubToken = process.env.GITHUB_TOKEN;
    const groqApiKey = process.env.GROQ_API_KEY;

    // 1. Control de seguridad común
    if (!password || password !== adminPassword) {
      return NextResponse.json({ error: "Contraseña de administrador incorrecta." }, { status: 401 });
    }

    // --- ACCIÓN: AUTOCOMPLETAR CON IA ---
    if (action === "autocompletar") {
      if (!title || title.trim() === "") {
        return NextResponse.json({ error: "Debes ingresar el título de la película para autocompletar." }, { status: 400 });
      }

      const geminiKey = process.env.GEMINI_API_KEY;
      if (!groqApiKey && !geminiKey) {
        return NextResponse.json({ error: "No hay clave de IA configurada (falta GEMINI_API_KEY o GROQ_API_KEY)." }, { status: 500 });
      }

      const systemPrompt = `Eres un asistente experto en cine y valores humanos para "Matrix Producciones". 
Tu objetivo es analizar la película titulada "${title}" y generar un análisis de recomendación completo y profesional en español.
La película debe enfocarse en resaltar valores humanos positivos como la empatía, resiliencia, solidaridad, superación, fe, amor, etc.

${userOpinion && userOpinion.trim() !== "" ? `IMPORTANTE - Enfoque del director Eliecer: Él te ha dado esta opinión u orientación específica sobre la película para que la incorpores directamente en tu análisis y crítica: "${userOpinion}". Asegúrate de plasmar fielmente su punto de vista y estilo en tu redacción.` : ""}

Debes devolver ÚNICAMENTE un objeto JSON válido con los campos exactos descritos a continuación (no añadas explicaciones fuera del JSON):
{
  "director": "Nombre del director de la película (ej. 'Gabriele Muccino')",
  "year": "Año de estreno (ej. '2006')",
  "value": "Uno o dos valores humanos clave destacados en la película (ej. 'Resiliencia & Empatía')",
  "category": "Elige estrictamente una de estas categorías según el género y tema: 'Documentales', 'Espirituales', 'Ambientales', 'Biográficas', 'Historia', 'Autoayuda'",
  "excerpt": "Un resumen corto y atrapante de 2 líneas sobre la película y por qué se recomienda (ej. 'La inspiradora lucha de un padre soltero por superar la pobreza y brindarle un futuro digno a su hijo, demostrando que la perseverancia puede derribar cualquier muro.')",
  "desc": "Tu crítica y veredicto profundo (de 3 a 4 párrafos en español). Explica por qué es una obra indispensable, qué emociones transmite y qué valiosa lección de vida aporta al espectador. Sé inspirador y cinematográfico. Puedes usar formato markdown básico si lo deseas.",
  "image": "Elige una URL de imagen real y hermosa de Unsplash de alta calidad que se relacione con la película o su temática (ej. si es drama/superación usa una URL de https://images.unsplash.com/ con IDs populares de naturaleza, superación, personas, siluetas al atardecer, etc.).",
  "trailerUrl": "Enlace de búsqueda directo en YouTube en español: 'https://www.youtube.com/results?search_query=trailer+espanol+' + el título de la película (remplazar espacios con +)",
  "watchUrl": "Link directo a la película en su plataforma de streaming oficial (Netflix, Prime Video, Disney+, etc.) SOLO si lo conoces con certeza; si no estás seguro, devuelve cadena vacía \"\""
}`;

      let generatedData: any = null;
      try {
        const result = await generateJson(systemPrompt + "\n\nResponde OBLIGATORIAMENTE con un único objeto JSON válido sin texto adicional.");
        generatedData = result.data;
        console.log(`✅ Recomendación generada con ${result.provider}`);
      } catch (e: any) {
        console.error("Error generando recomendación con IA:", e.message || e);
        return NextResponse.json({ error: e.message || "Error al generar recomendación con IA." }, { status: 502 });
      }

      // Si la URL de imagen está vacía o no es válida, poner una por defecto
      if (!generatedData.image || !generatedData.image.startsWith("http")) {
        generatedData.image = "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=800";
      }

      return NextResponse.json({
        success: true,
        data: generatedData
      });
    }

    // --- ACCIÓN: APLICAR UN CAMBIO CONCRETO PEDIDO POR EL EDITOR ---
    if (action === "editar_con_ia") {
      const { instruction, current } = body;
      if (!instruction || instruction.trim() === "") {
        return NextResponse.json({ error: "Escribe primero qué quieres cambiar." }, { status: 400 });
      }
      if (!current || !current.title) {
        return NextResponse.json({ error: "Faltan los datos actuales del artículo." }, { status: 400 });
      }

      const geminiKey2 = process.env.GEMINI_API_KEY;
      if (!groqApiKey && !geminiKey2) {
        return NextResponse.json({ error: "No hay clave de IA configurada (falta GEMINI_API_KEY o GROQ_API_KEY)." }, { status: 500 });
      }

      const editPrompt = `Eres el editor de "Matrix Producciones" (cine documental con valores humanos positivos).
Recibirás el ARTÍCULO ACTUAL y una INSTRUCCIÓN del editor. Aplica EXACTAMENTE ese cambio y NO modifiques nada más del artículo.

INSTRUCCIÓN DEL EDITOR: "${instruction}"

ARTÍCULO ACTUAL:
${JSON.stringify(current, null, 2)}

Devuelve ÚNICAMENTE un objeto JSON válido con TODOS los campos actualizados del artículo:
{
  "title": "título del artículo",
  "director": "director",
  "year": "año",
  "value": "valores humanos destacados",
  "category": "categoría",
  "excerpt": "resumen corto de 2 líneas",
  "desc": "cuerpo completo del artículo. Si el original viene en HTML (etiquetas como <p>, <strong>), devuélvelo en HTML conservando ese formato; si no, en texto con párrafos separados por doble salto de línea",
  "image": "URL de imagen",
  "trailerUrl": "URL del tráiler",
  "watchUrl": "link directo de la película en la plataforma de streaming (Netflix, Prime Video, etc.) si se conoce; si no, cadena vacía"
}
Mantén el estilo, la longitud y el formato del artículo original; solo cambia lo pedido en la instrucción.`;

      let editedData: any = null;
      try {
        const result = await generateJson(editPrompt + "\n\nResponde OBLIGATORIAMENTE con un único objeto JSON válido sin texto adicional.");
        editedData = result.data;
        console.log(`✅ Artículo editado con IA (${result.provider})`);
      } catch (e: any) {
        console.error("Error editando artículo con IA:", e.message || e);
        return NextResponse.json({ error: e.message || "Error al aplicar el cambio con IA." }, { status: 502 });
      }

      return NextResponse.json({ success: true, data: editedData });
    }

    // --- ACCIÓN: GUARDAR RECOMENDACIÓN (POR DEFECTO) ---
    if (!recommendation || !recommendation.title || !recommendation.desc) {
      return NextResponse.json({ error: "Datos de película incompletos." }, { status: 400 });
    }

    if (!githubToken) {
      return NextResponse.json(
        { error: "GITHUB_TOKEN no está configurada en el servidor." },
        { status: 500 }
      );
    }

    const repoOwner = "neoeliecer";
    const repoName = "matrixproduccionespagina";
    const filePath = "data/recommendations.json";
    const githubApiUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${filePath}`;

    let currentRecommendations: any[] = [];
    let fileSha = "";

    // 2. Obtener las recomendaciones actuales desde GitHub
    try {
      const getFileResponse = await fetch(githubApiUrl, {
        headers: {
          Authorization: `token ${githubToken}`,
          Accept: "application/vnd.github.v3+json",
          "User-Agent": "NextJS-Blog-CMS",
        },
        cache: "no-store",
      });

      if (getFileResponse.ok) {
        const fileData = await getFileResponse.json();
        fileSha = fileData.sha;
        const decodedContent = Buffer.from(fileData.content, "base64").toString("utf-8");
        currentRecommendations = JSON.parse(decodedContent);
      }
    } catch (e) {
      console.error("Error leyendo recommendations.json de GitHub:", e);
    }

    // 3. Evitar duplicados por título
    const isDuplicate = currentRecommendations.some(
      (item) => item.title.toLowerCase().trim() === recommendation.title.toLowerCase().trim()
    );

    if (isDuplicate) {
      return NextResponse.json({ error: "Esta película ya se encuentra recomendada en tu catálogo." }, { status: 400 });
    }

    // 4. Agregar la recomendación al inicio
    const newRecommendation = {
      title: recommendation.title.trim(),
      director: recommendation.director?.trim() || "No especificado",
      year: recommendation.year?.trim() || "No especificado",
      value: recommendation.value?.trim() || "Cine Social",
      category: recommendation.category?.trim() || "Autoayuda",
      image: recommendation.image?.trim() || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=800",
      excerpt: recommendation.excerpt?.trim() ||
        recommendation.desc.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().substring(0, 120) + "...",
      desc: recommendation.desc.trim(),
      trailerUrl: recommendation.trailerUrl?.trim() || "#",
      watchUrl: recommendation.watchUrl?.trim() || ""
    };

    currentRecommendations.unshift(newRecommendation);

    // 5. Limitar tamaño del catálogo para optimizar pre-render
    if (currentRecommendations.length > 50) {
      currentRecommendations = currentRecommendations.slice(0, 50);
    }

    // 6. Guardar de vuelta en GitHub
    const updatedContentBase64 = Buffer.from(JSON.stringify(currentRecommendations, null, 2)).toString("base64");

    const putFileResponse = await fetch(githubApiUrl, {
      method: "PUT",
      headers: {
        Authorization: `token ${githubToken}`,
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "NextJS-Blog-CMS",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `🤖 AutoCMS: Nueva recomendación de película añadida: "${newRecommendation.title}"`,
        content: updatedContentBase64,
        sha: fileSha || undefined,
        branch: "main",
      }),
    });

    if (!putFileResponse.ok) {
      const putErr = await putFileResponse.text();
      return NextResponse.json(
        { error: `Error guardando recomendación en GitHub: ${putErr}` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "¡Recomendación de película añadida con éxito!",
      recommendation: newRecommendation,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Error interno del servidor" }, { status: 500 });
  }
}
