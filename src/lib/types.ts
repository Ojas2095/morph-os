export type AppType = "generative" | "native-settings" | "native-explorer" | "native-editor" | "native-browser";

export interface OSTheme {
  colorA: string;
  colorB: string;
  colorC: string;
}

export interface MorphWindow {
  id: string;
  title: string;
  code: string;
  type: AppType;
  loading: boolean;
  minimized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isSnapped?: "left" | "right" | "top" | "bottom" | "fullscreen" | null;
  saved?: boolean;
}

export interface SavedApp {
  id: string;
  title: string;
  code: string;
}
