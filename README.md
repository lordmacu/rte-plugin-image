# rte-plugin-image

Image upload plugin for the CMS RichTextEditor.

## Features

- Upload images via toolbar button or file picker
- Paste images from clipboard → auto-uploads to `/api/media/upload`
- Drag & drop image files into the editor
- Select images to show a blue overlay with dimensions badge
- Drag resize handle (top-right) to resize inline
- "Edit image" toolbar button → popover to set width / height / alt text
- Delete selected image with `Backspace` / `Delete`

## Structure

```
src/
├── types.ts                  ← RtePlugin, RteEditorAPI, RtePluginHandlers, RtePluginProps
├── index.ts                  ← exports imagePlugin + types
├── ImagePlugin.tsx           ← main plugin component
├── image.css                 ← all plugin styles (.rte-img-*)
├── ImageSelectionOverlay.tsx ← blue border + resize handle overlay
├── ImageEditPopover.tsx      ← width / height / alt edit popover
└── UnitToggle.tsx            ← px / % unit toggle button
```

## How it integrates

This plugin follows the RichTextEditor plugin contract:

```ts
interface RtePlugin {
  id: string;
  Component: React.ComponentType<RtePluginProps>;
  toOutput?: (html: string) => string;
  toInput?: (html: string) => string;
}
```

The editor passes `toolbarSlot` and `overlaySlot` (DOM nodes) to the component.
The plugin uses `createPortal` to inject its toolbar buttons and overlays into those slots.

## Usage

Register in `plugins/registry.ts` of your RichTextEditor setup:

```ts
import { imagePlugin } from "rte-plugin-image";

export const PLUGIN_REGISTRY = {
  image: imagePlugin,
};
```

Activate in `plugins/plugins.json`:

```json
["image"]
```

## Upload endpoint

Images are POSTed to `/api/media/upload` as `multipart/form-data` with field name `file`.
Expected response: `{ "url": "/uploads/filename.jpg" }`.

## CSS

Import `src/image.css` (or let Next.js bundle it automatically when you import `ImagePlugin.tsx`).
All classes are prefixed with `.rte-img-` to avoid collisions.

## Peer dependencies

- `react >= 18`
- `react-dom >= 18`
