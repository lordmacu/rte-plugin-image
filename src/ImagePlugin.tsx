"use client";

import "./image.css";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { RtePlugin, RtePluginProps, RtePluginHandlers } from "./types";
import { ImageSelectionOverlay } from "./ImageSelectionOverlay";
import { ImageEditPopover } from "./ImageEditPopover";

// ─── Image plugin component ───────────────────────────────────────────────────

function ImagePluginComponent({ api, toolbarSlot, overlaySlot }: RtePluginProps) {
  const { contentRef, emitChange, saveSelection, restoreSelection, selectedImg, setSelectedImg } =
    api;
  const [imgEditPos, setImgEditPos] = useState<{ top: number; left: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedSelectionRef = useRef<Range | null>(null);

  // ── Upload helpers ────────────────────────────────────────────────────────

  async function uploadAndReplace(file: File, placeholderId: string) {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);

      const { url } = (await res.json()) as { url: string };

      const placeholder = contentRef.current?.querySelector(`#${placeholderId}`);
      if (placeholder) {
        const img = document.createElement("img");
        img.src = url;
        img.alt = "";
        img.style.width = "400px";
        img.style.height = "auto";
        placeholder.replaceWith(img);
      }
    } catch (err) {
      const placeholder = contentRef.current?.querySelector(`#${placeholderId}`);
      if (placeholder) {
        const errSpan = document.createElement("span");
        errSpan.style.color = "#ef4444";
        errSpan.style.fontSize = "12px";
        errSpan.textContent = "Image upload failed";
        placeholder.replaceWith(errSpan);
      }
      console.error("[RTE] Image upload error:", err);
    }

    emitChange();
  }

  async function uploadImageFile(file: File) {
    const placeholderId = `img-upload-${Date.now()}`;
    document.execCommand(
      "insertHTML",
      false,
      `<span id="${placeholderId}" style="display:inline-block;padding:4px 10px;background:rgba(99,102,241,0.1);border-radius:4px;font-size:12px;color:#6366f1;">Uploading image…</span>`
    );
    await uploadAndReplace(file, placeholderId);
  }

  // ── File input handler ────────────────────────────────────────────────────

  function openImagePicker() {
    savedSelectionRef.current = (() => {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) return sel.getRangeAt(0).cloneRange();
      return null;
    })();
    saveSelection();
    fileInputRef.current?.click();
  }

  async function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const placeholderId = `img-upload-${Date.now()}`;
    const span = document.createElement("span");
    span.id = placeholderId;
    span.style.cssText =
      "display:inline-block;padding:4px 10px;background:rgba(99,102,241,0.1);border-radius:4px;font-size:12px;color:#6366f1;";
    span.textContent = "Uploading image…";

    const savedRange = savedSelectionRef.current;
    if (savedRange && contentRef.current?.contains(savedRange.startContainer)) {
      savedRange.deleteContents();
      savedRange.insertNode(span);
      savedRange.setStartAfter(span);
      savedRange.collapse(true);
    } else {
      contentRef.current?.appendChild(span);
    }

    await uploadAndReplace(file, placeholderId);
  }

  // ── Handler registration ──────────────────────────────────────────────────

  const handlersRef = useRef<Partial<RtePluginHandlers>>({});

  handlersRef.current = {
    onClick: (target: HTMLElement) => {
      const embed = target.closest<HTMLDivElement>(".rte-embed-wrap");
      if (embed) return false;

      if (target.tagName === "IMG") {
        setSelectedImg(target as HTMLImageElement);
        setImgEditPos(null);
        return true;
      }

      setSelectedImg(null);
      setImgEditPos(null);
      return false;
    },

    onPaste: (e: ClipboardEvent) => {
      const items = Array.from(e.clipboardData?.items ?? []);
      const imageItem = items.find((item) => item.type.startsWith("image/"));
      if (imageItem) {
        e.preventDefault();
        const file = imageItem.getAsFile();
        if (file) {
          void uploadImageFile(file);
        }
        return true;
      }
      return false;
    },

    onDrop: (e: DragEvent) => {
      const files = Array.from(e.dataTransfer?.files ?? []);
      const imageFile = files.find((f) => f.type.startsWith("image/"));
      if (imageFile) {
        e.preventDefault();
        contentRef.current?.focus();
        restoreSelection();
        void uploadImageFile(imageFile);
        return true;
      }
      return false;
    },

    onKeyDown: (e: KeyboardEvent) => {
      if (selectedImg && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        selectedImg.remove();
        setSelectedImg(null);
        setImgEditPos(null);
        emitChange();
        return true;
      }
      return false;
    },
  };

  useEffect(() => {
    api.registerHandlers("image", {
      onClick: (...args) => handlersRef.current.onClick?.(...args),
      onPaste: (...args) => handlersRef.current.onPaste?.(...args),
      onDrop: (...args) => handlersRef.current.onDrop?.(...args),
      onKeyDown: (...args) => handlersRef.current.onKeyDown?.(...args),
    });
    return () => api.unregisterHandlers("image");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleImageFileChange}
      />

      {toolbarSlot &&
        createPortal(
          <>
            <span className="rte-sep" />
            <div className="rte-group">
              <button
                type="button"
                className="rte-btn"
                data-tooltip="Upload image"
                onMouseDown={(e) => {
                  e.preventDefault();
                  openImagePicker();
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect
                    x="1"
                    y="3"
                    width="14"
                    height="10"
                    rx="1.5"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    fill="none"
                  />
                  <circle cx="5.5" cy="6.5" r="1.25" stroke="currentColor" strokeWidth="1.25" fill="none" />
                  <path
                    d="M1.5 11.5L5 8L7.5 10.5L10 8.5L14.5 13"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {selectedImg && (
              <>
                <span className="rte-sep" />
                <div className="rte-group">
                  <button
                    type="button"
                    className="rte-btn active"
                    title="Edit image"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      if (imgEditPos) {
                        setImgEditPos(null);
                        return;
                      }
                      const r = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                      setImgEditPos({ top: r.bottom + 4, left: r.left });
                    }}
                  >
                    ✎ Edit image
                  </button>
                </div>
              </>
            )}
          </>,
          toolbarSlot
        )}

      {overlaySlot &&
        createPortal(
          <>
            {selectedImg && (
              <ImageSelectionOverlay img={selectedImg} onResize={() => emitChange()} />
            )}
            {selectedImg && imgEditPos && (
              <ImageEditPopover
                img={selectedImg}
                pos={imgEditPos}
                onApply={() => emitChange()}
                onClose={() => setImgEditPos(null)}
              />
            )}
          </>,
          overlaySlot
        )}
    </>
  );
}

// ─── Plugin descriptor ────────────────────────────────────────────────────────

export const imagePlugin: RtePlugin = {
  id: "image",
  Component: ImagePluginComponent,
};
