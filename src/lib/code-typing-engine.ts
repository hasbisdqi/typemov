export type Orientation = 'landscape' | 'portrait';

export type ResolutionPresetId = '720p' | '1080p' | 'custom';

export interface ResolutionPreset {
  id: ResolutionPresetId;
  label: string;
  shortSide: number;
  longSide: number;
}

export const RESOLUTION_PRESETS: ResolutionPreset[] = [
  { id: '720p', label: 'HD (720p)', shortSide: 720, longSide: 1280 },
  { id: '1080p', label: 'Full HD (1080p)', shortSide: 1080, longSide: 1920 },
  { id: 'custom', label: 'Custom', shortSide: 720, longSide: 1280 },
];

export interface Dimensions {
  width: number;
  height: number;
}

export function resolveDimensions(
  presetId: ResolutionPresetId,
  orientation: Orientation,
  customWidth: number,
  customHeight: number
): Dimensions {
  if (presetId === 'custom') {
    const safeW = Math.max(320, Math.min(3840, Math.round(customWidth || 1280)));
    const safeH = Math.max(320, Math.min(3840, Math.round(customHeight || 720)));
    return { width: safeW, height: safeH };
  }

  const preset =
    RESOLUTION_PRESETS.find((p) => p.id === presetId) ?? RESOLUTION_PRESETS[0];

  return orientation === 'portrait'
    ? { width: preset.shortSide, height: preset.longSide }
    : { width: preset.longSide, height: preset.shortSide };
}

export const CONFIG = {
  fps: 30,
  typingSpeed: 30,
  holdDuration: 1500,

  background: '#0d1117',
  foreground: '#c9d1d9',
  lineNumber: '#484f58',
  cursor: '#58a6ff',

  font: "17px 'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
  lineHeight: 26,

  paddingTop: 32,
  paddingLeft: 32,
  gutterWidth: 64,
};

export const DEFAULT_CODE = `// Welcome to Code Typing Animation

const greeting = "Hello, World!";

function sayHello(name) {
    console.log(\`Hello, \${name}!\`);
}

sayHello("Developer");

// Start building something amazing.
`;

export interface Token {
  text: string;
  color: string;
}

export function getTokens(code: string): Token[] {
  const regex =
    /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b(?:const|let|var|function|return|if|else|for|while|class|new|this|import|from|export|default|async|await|try|catch|throw|true|false|null|undefined|typeof|instanceof|extends|static|public|private)\b)|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_$][\w$]*(?=\s*\())/g;

  const tokens: Token[] = [];
  let match: RegExpExecArray | null;
  let lastIndex = 0;

  while ((match = regex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        text: code.slice(lastIndex, match.index),
        color: CONFIG.foreground,
      });
    }

    let color = CONFIG.foreground;
    if (match[1]) color = '#8b949e';
    else if (match[2]) color = '#a5d6ff';
    else if (match[3]) color = '#ff7b72';
    else if (match[4]) color = '#79c0ff';
    else if (match[5]) color = '#d2a8ff';

    tokens.push({ text: match[0], color });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({
      text: code.slice(lastIndex),
      color: CONFIG.foreground,
    });
  }

  return tokens;
}

export function formatTime(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return (
    String(minutes).padStart(2, '0') + ':' + String(remainingSeconds).padStart(2, '0')
  );
}

export function wrapLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number,
  enabled: boolean
): string[] {
  if (!enabled) return [line];
  if (!line.length) return [''];

  const result: string[] = [];
  let current = '';

  for (const character of line) {
    const candidate = current + character;
    if (current.length > 0 && ctx.measureText(candidate).width > maxWidth) {
      result.push(current);
      current = character;
    } else {
      current = candidate;
    }
  }

  if (current.length > 0) result.push(current);
  return result.length ? result : [''];
}

export interface DrawOptions {
  sourceCode: string;
  typedIndex: number;
  filename: string;
  wordWrap: boolean;
  showCursor: boolean;
  dimensions: Dimensions;
}

export function drawCodeToCanvas(
  canvas: HTMLCanvasElement,
  {
    sourceCode,
    typedIndex,
    filename,
    wordWrap,
    showCursor,
    dimensions,
  }: DrawOptions
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = dimensions;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const { lineHeight, paddingTop, paddingLeft, gutterWidth } = CONFIG;
  const headerHeight = 48;
  const contentTop = headerHeight + paddingTop;
  const contentLeft = paddingLeft + gutterWidth;
  const maxTextWidth = Math.max(80, width - contentLeft - paddingLeft);

  ctx.fillStyle = CONFIG.background;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#161b22';
  ctx.fillRect(0, 0, width, headerHeight);

  ['#ff5f57', '#febc2e', '#28c840'].forEach((color, index) => {
    ctx.beginPath();
    ctx.arc(24 + index * 22, 24, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });

  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#8b949e';
  ctx.fillText(filename, width / 2, 29);

  ctx.fillStyle = '#30363d';
  ctx.fillRect(0, headerHeight - 1, width, 1);

  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, headerHeight, gutterWidth + 32, height);

  ctx.font = CONFIG.font;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const typedText = sourceCode.slice(0, typedIndex);
  const lines = typedText.split('\n');

  const visualRows: { text: string; lineNumber: number | '' }[] = [];
  lines.forEach((line, lineIndex) => {
    const wrapped = wrapLine(ctx, line, maxTextWidth, wordWrap);
    wrapped.forEach((part, partIndex) => {
      visualRows.push({
        text: part,
        lineNumber: partIndex === 0 ? lineIndex + 1 : '',
      });
    });
  });

  const visibleRows = Math.max(1, Math.floor((height - contentTop - 20) / lineHeight));
  const scrollOffset = Math.max(0, visualRows.length - visibleRows);
  const visibleVisualRows = visualRows.slice(scrollOffset, scrollOffset + visibleRows);

  visibleVisualRows.forEach((row, index) => {
    const y = contentTop + index * lineHeight;

    ctx.textAlign = 'right';
    ctx.font = CONFIG.font;
    ctx.fillStyle = CONFIG.lineNumber;
    if (row.lineNumber !== '') {
      ctx.fillText(String(row.lineNumber), paddingLeft + gutterWidth - 12, y);
    }

    ctx.textAlign = 'left';
    const tokens = getTokens(row.text);
    let x = contentLeft;
    tokens.forEach((token) => {
      ctx.fillStyle = token.color;
      ctx.fillText(token.text, x, y);
      x += ctx.measureText(token.text).width;
    });
  });

  if (showCursor) {
    const lastRowIndex = visualRows.length - 1;
    const visibleIndex = lastRowIndex - scrollOffset;
    if (visibleIndex >= 0 && visibleIndex < visibleRows) {
      const lastRow = visualRows[lastRowIndex];
      const cursorX = contentLeft + ctx.measureText(lastRow.text).width;
      const cursorY = contentTop + visibleIndex * lineHeight;
      ctx.fillStyle = CONFIG.cursor;
      ctx.fillRect(cursorX, cursorY, 2, 20);
    }
  }
}

export interface RecorderSession {
  pause: () => void;
  resume: () => void;
  stop: () => void;
  cleanup: () => void;
}

export function createWebMRecorder(
  canvas: HTMLCanvasElement,
  handlers: {
    onComplete: (blob: Blob) => void;
    onError: (error: unknown) => void;
  }
): RecorderSession {
  const stream = canvas.captureStream(CONFIG.fps);
  const mimeTypes = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const supportedMimeType = mimeTypes.find((type) =>
    MediaRecorder.isTypeSupported(type)
  );

  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType: supportedMimeType,
    videoBitsPerSecond: 5_000_000,
  });

  const cleanup = () => {
    stream.getTracks().forEach((track) => track.stop());
  };

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.onerror = (event) => {
    cleanup();
    handlers.onError(event);
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    cleanup();
    handlers.onComplete(blob);
  };

  recorder.start(100);

  return {
    pause: () => {
      if (recorder.state === 'recording') {
        recorder.pause();
      }
    },
    resume: () => {
      if (recorder.state === 'paused') {
        recorder.resume();
      }
    },
    stop: () => {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    },
    cleanup,
  };
}