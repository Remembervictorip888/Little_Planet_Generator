// Type definitions for little-planet-generator v1.0.0
// Project: https://github.com/Remembervictorip888/Little_Planet_Generator

declare namespace PlanetGen {
  // ─── Enums ───────────────────────────────────────────────

  type Emotion = 'smile' | 'happy' | 'laugh' | 'cry' | 'angry' | 'sleepy';

  type Motion =
    | 'float'
    | 'bob'
    | 'bounce'
    | 'sway'
    | 'pulse'
    | 'tremble'
    | 'sad'
    | 'none';

  type FaceMode = 'auto' | 'svg' | 'chibi' | 'emoji' | 'none' | false;

  type ColorMode = 'multi' | 'mono';

  type SurfaceMode = 'subtle' | 'off';

  type Group = 'NT' | 'NF' | 'SJ' | 'SP';

  // ─── Config ──────────────────────────────────────────────

  /** Type → display name + emoji mapping */
  interface PlanetMap {
    [type: string]: string;
  }

  /** Custom type definition (overrides MBTI-based defaults) */
  interface CustomTypeDef {
    hue: number;
    group: Group;
    ring?: boolean;
    moon?: boolean;
  }

  /** Custom type map */
  interface CustomTypeMap {
    [type: string]: CustomTypeDef;
  }

  interface Config {
    planets?: PlanetMap;
    customTypes?: CustomTypeMap;
    faceColor?: string;
  }

  // ─── Planet Options ──────────────────────────────────────

  interface PlanetOptions {
    emotion?: Emotion;
    motion?: Motion;
    speed?: number;
    face?: FaceMode;
    faceColor?: string;
    colorMode?: ColorMode;
    hue?: number;
    seed?: number;
    surface?: SurfaceMode;
    frameBg?: boolean;
  }

  // ─── Animation Control Instance ──────────────────────────

  interface PlanetInstance {
    /** The SVG element */
    element: SVGElement;

    /** Change emotion (re-renders with animation) */
    setEmotion(emotion: Emotion): void;

    /** Change motion (re-renders with animation) */
    setMotion(motion: Motion): void;

    /** Update multiple options at once */
    setOptions(opts: PlanetOptions): void;

    /** Pause all CSS animations */
    pause(): void;

    /** Resume all CSS animations */
    resume(): void;

    /** Remove the planet from its container */
    destroy(): void;
  }

  // ─── API ─────────────────────────────────────────────────

  /** Configure type → name mappings and global settings */
  function configure(cfg: Config): void;

  /** Inject CSS animation keyframes into the page (call once) */
  function injectCSS(): void;

  /** Enable global click interactions (squish +表情彩蛋) */
  function attachInteractions(): void;

  /**
   * Generate a full planet SVG string.
   * @param type - MBTI type code (e.g. "INTJ") or custom type
   * @param size - Pixel size (default 120)
   * @param name - Display name
   * @param state - State text (e.g. "兴奋")
   * @param opt - Additional options
   */
  function planetSVG(
    type: string,
    size?: number,
    name?: string,
    state?: string,
    opt?: PlanetOptions
  ): string;

  /**
   * Generate an inline mini planet (no text, no ring).
   * @param type - MBTI type code
   * @param px - Pixel size (default 22)
   * @param name - Display name
   * @param opt - Additional options
   */
  function planetMini(
    type: string,
    px?: number,
    name?: string,
    opt?: PlanetOptions
  ): string;

  /**
   * Export planet as PNG data URL (browser only).
   * @returns Promise resolving to a base64 PNG data URL
   */
  function planetToPNG(
    type: string,
    size?: number,
    name?: string,
    state?: string,
    opt?: PlanetOptions
  ): Promise<string>;

  /**
   * Download planet as PNG file (browser only).
   * @param filename - Download filename (default "planet-{type}-{timestamp}.png")
   */
  function planetDownload(
    type: string,
    size?: number,
    name?: string,
    state?: string,
    opt?: PlanetOptions,
    filename?: string
  ): Promise<void>;

  /**
   * Create a controllable planet instance in a container.
   * @param container - CSS selector or HTMLElement
   */
  function create(
    container: string | HTMLElement,
    type: string,
    size?: number,
    name?: string,
    state?: string,
    opt?: PlanetOptions
  ): PlanetInstance;

  // ─── Low-level helpers (exported for advanced use) ────────

  function planetFace(emo: Emotion, c: string, delay?: number): string;
  function planetSurface(grp: Group, h: number, seed?: number): string;
  function planetChibiFace(c: string, delay?: number): string;
  function stateToEmotion(state: string): Emotion;
  function emotionToMotion(e: Emotion): Motion;
  function planetHue(t: string, name?: string, opt?: PlanetOptions): number;
  function planetEmoji(t: string): string;
  function getGroup(t: string): Group;

  /** CSS keyframes string (inject manually if needed) */
  const PF_CSS: string;

  /** Current planet name map */
  const PLANET: PlanetMap;
}

export = PlanetGen;
export as namespace PlanetGen;