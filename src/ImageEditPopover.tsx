"use client";

import { useState, useEffect, useRef } from "react";
import { UnitToggle } from "./UnitToggle";

interface ImageEditPopoverProps {
  img: HTMLImageElement;
  pos: { top: number; left: number };
  onApply: () => void;
  onClose: () => void;
}

export function ImageEditPopover({ img, pos, onApply, onClose }: ImageEditPopoverProps) {
  const [widthUnit, setWidthUnit] = useState<"px" | "%">(() =>
    img.style.width?.includes("%") ? "%" : "px"
  );
  const [heightUnit, setHeightUnit] = useState<"px" | "%">(() =>
    img.style.height?.includes("%") ? "%" : "px"
  );
  const [width, setWidth] = useState(() => {
    const w = img.style.width;
    if (!w) return String(img.offsetWidth || "");
    return String(parseInt(w));
  });
  const [height, setHeight] = useState(() => {
    const h = img.style.height;
    if (!h || h === "auto") return "";
    return String(parseInt(h));
  });
  const [alt, setAlt] = useState(() => img.alt);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: globalThis.MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  function handleApply() {
    if (width) img.style.width = `${width}${widthUnit}`;
    if (height) img.style.height = `${height}${heightUnit}`;
    else img.style.height = "auto";
    img.alt = alt;
    onApply();
    onClose();
  }

  return (
    <div ref={popoverRef} className="rte-img-popover" style={{ top: pos.top, left: pos.left }}>
      <div className="rte-img-popover-row">
        <label className="rte-img-popover-label">Width</label>
        <div className="rte-dim-row">
          <input
            className="input"
            type="number"
            min={1}
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            placeholder="auto"
          />
          <UnitToggle value={widthUnit} onChange={setWidthUnit} />
        </div>
      </div>
      <div className="rte-img-popover-row">
        <label className="rte-img-popover-label">Height</label>
        <div className="rte-dim-row">
          <input
            className="input"
            type="number"
            min={1}
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="auto"
          />
          <UnitToggle value={heightUnit} onChange={setHeightUnit} />
        </div>
      </div>
      <div className="rte-img-popover-row">
        <label className="rte-img-popover-label">Alt text</label>
        <input
          className="input"
          type="text"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          placeholder="Image description"
        />
      </div>
      <div className="rte-img-popover-actions">
        <button className="btn btn-primary btn-sm" type="button" onClick={handleApply}>
          Apply
        </button>
        <button className="btn btn-ghost btn-sm" type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
