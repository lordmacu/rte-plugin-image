import type React from "react";

export interface RteEditorAPI {
  contentRef: React.RefObject<HTMLDivElement | null>;
  wrapRef: React.RefObject<HTMLDivElement | null>;
  emitChange: () => void;
  saveSelection: () => void;
  restoreSelection: () => void;
  registerHandlers: (id: string, h: Partial<RtePluginHandlers>) => void;
  unregisterHandlers: (id: string) => void;
  selectedImg: HTMLImageElement | null;
  setSelectedImg: (img: HTMLImageElement | null) => void;
}

export interface RtePluginHandlers {
  onPaste?: (e: ClipboardEvent) => boolean | void;
  onDrop?: (e: DragEvent) => boolean | void;
  onClick?: (target: HTMLElement) => boolean | void;
  onKeyDown?: (e: KeyboardEvent) => boolean | void;
}

export interface RtePluginProps {
  api: RteEditorAPI;
  toolbarSlot: HTMLDivElement | null;
  overlaySlot: HTMLDivElement | null;
}

export interface RtePlugin {
  id: string;
  Component: React.ComponentType<RtePluginProps>;
  toOutput?: (html: string) => string;
  toInput?: (html: string) => string;
}
