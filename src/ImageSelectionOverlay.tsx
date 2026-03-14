"use client";

import { useState, useEffect, type MouseEvent as ReactMouseEvent } from "react";

interface ImgRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ImageSelectionOverlayProps {
  img: HTMLImageElement;
  onResize: () => void;
}

export function ImageSelectionOverlay({ img, onResize }: ImageSelectionOverlayProps) {
  const [rect, setRect] = useState<ImgRect>(() => {
    const r = img.getBoundingClientRect();
    return { top: r.top, left: r.left, width: r.width, height: r.height };
  });

  useEffect(() => {
    const sync = () => {
      const r = img.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    const ro = new ResizeObserver(sync);
    ro.observe(img);
    const mo = new MutationObserver(() => requestAnimationFrame(sync));
    mo.observe(img, { attributes: true, attributeFilter: ["style"] });
    window.addEventListener("scroll", sync, true);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
    };
  }, [img]);

  function handleDragStart(e: ReactMouseEvent<HTMLDivElement>) {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = img.getBoundingClientRect().width;
    function onMove(ev: globalThis.MouseEvent) {
      const newWidth = Math.max(40, startWidth + (ev.clientX - startX));
      img.style.width = `${newWidth}px`;
      img.style.height = "auto";
      onResize();
    }
    function onUp() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  return (
    <div
      className="rte-img-overlay"
      style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
    >
      <div className="rte-img-size-badge">
        {Math.round(rect.width)} × {Math.round(rect.height)}
      </div>
      <div className="rte-img-resize-handle" title="Drag to resize" onMouseDown={handleDragStart}>
        ⤢
      </div>
    </div>
  );
}
