"use client";

import { useEffect, useState } from "react";

/**
 * Overlays cinematográficos (grano de película + viñeta) y punto verde
 * decorativo que acompaña al cursor.
 *
 * IMPORTANTE: el cursor NATIVO nunca se oculta (ver globals.css).
 * Este punto es solo un adorno; si no se puede dibujar bien, no afecta
 * la navegación porque tiene `pointer-events: none`.
 */
export default function CinematicOverlay() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1025px) and (hover: hover)");

    const applyMedia = () => setIsDesktop(mediaQuery.matches);
    applyMedia();

    // Escuchar cambios de pantalla (rotar, redimensionar, cambiar ventana)
    mediaQuery.addEventListener("change", applyMedia);

    // El punto sigue al mouse siempre (barato); solo se pinta si es escritorio
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setVisible(true);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // El punto se oculta al salir de la ventana del navegador
    const handleMouseLeave = () => setVisible(false);
    document.addEventListener("mouseleave", handleMouseLeave);

    // Hover mediante delegación de eventos: funciona con elementos que
    // aparecen después (modales, listas) sin re-vincular listeners.
    const INTERACTIVE = "a, button, input, textarea, select, [role='button']";
    const handleOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      setIsHovered(!!target?.closest(INTERACTIVE));
    };
    document.addEventListener("mouseover", handleOver, { passive: true });

    return () => {
      mediaQuery.removeEventListener("change", applyMedia);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseover", handleOver);
    };
  }, []);

  return (
    <>
      {/* 🎞 Film Grain Overlay */}
      <div className="film-grain" />

      {/* 🕶 Vignette Dark Cinematic Borders */}
      <div className="vignette" />

      {/* 🟢 Punto decorativo (solo escritorio, solo tras mover el mouse) */}
      {isDesktop && visible && (
        <div
          className={`custom-cursor ${isHovered ? "hover" : ""}`}
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
          }}
        />
      )}
    </>
  );
}
