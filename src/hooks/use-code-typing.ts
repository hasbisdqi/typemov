import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  CONFIG,
  DEFAULT_CODE,
  createWebMRecorder,
  drawCodeToCanvas,
  resolveDimensions,
  type Orientation,
  type RecorderSession,
  type ResolutionPresetId,
} from '@/lib/code-typing-engine';

export function useCodeTyping() {
  const [sourceCode, setSourceCode] = useState(DEFAULT_CODE);
  const [textInput, setTextInput] = useState(DEFAULT_CODE);
  const [filename, setFilename] = useState('example.js');
  const [wordWrap, setWordWrap] = useState(false);

  const [resolutionPreset, setResolutionPreset] = useState<ResolutionPresetId>('720p');
  const [orientation, setOrientation] = useState<Orientation>('landscape');
  const [customWidth, setCustomWidth] = useState(1280);
  const [customHeight, setCustomHeight] = useState(720);

  const dimensions = useMemo(
    () => resolveDimensions(resolutionPreset, orientation, customWidth, customHeight),
    [resolutionPreset, orientation, customWidth, customHeight]
  );

  const [typedIndex, setTypedIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [previewStatus, setPreviewStatus] = useState('Ready');
  const [progressLabel, setProgressLabel] = useState('Progress');
  const [progress, setProgress] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [fileSizeMB, setFileSizeMB] = useState('0 MB');
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const isPausedRef = useRef(false);
  const isExportingRef = useRef(false);
  const elapsedAccumRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const recorderSessionRef = useRef<RecorderSession | null>(null);

  const renderCanvas = useCallback(
    (index: number, showCursor: boolean) => {
      if (!canvasRef.current) return;
      drawCodeToCanvas(canvasRef.current, {
        sourceCode,
        typedIndex: index,
        filename,
        wordWrap,
        showCursor,
        dimensions,
      });
    },
    [sourceCode, filename, wordWrap, dimensions]
  );

  useEffect(() => {
    if (!isRunning) {
      renderCanvas(typedIndex, false);
    }
  }, [renderCanvas, typedIndex, isRunning]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      recorderSessionRef.current?.stop();
      recorderSessionRef.current?.cleanup();
    };
  }, []);

  const stopAnimation = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    isRunningRef.current = false;
    isPausedRef.current = false;
    setIsRunning(false);
    setIsPaused(false);
  }, []);

  const resetAnimation = useCallback(() => {
    stopAnimation();
    isExportingRef.current = false;
    setIsExporting(false);
    elapsedAccumRef.current = 0;
    setTypedIndex(0);
    setVideoBlob(null);
    setProgress(0);
    setElapsedMs(0);
    setFileSizeMB('0 MB');
  }, [stopAnimation]);

  const runLoop = useCallback(() => {
    const totalDuration = sourceCode.length * CONFIG.typingSpeed + CONFIG.holdDuration;
    lastFrameTimeRef.current = performance.now();

    const step = (now: number) => {
      if (!isRunningRef.current || isPausedRef.current) return;

      const delta = now - lastFrameTimeRef.current;
      lastFrameTimeRef.current = now;
      elapsedAccumRef.current += delta;

      const elapsed = elapsedAccumRef.current;
      const nextIndex = Math.min(
        sourceCode.length,
        Math.floor(elapsed / CONFIG.typingSpeed)
      );

      setTypedIndex(nextIndex);
      renderCanvas(nextIndex, true);
      setElapsedMs(Math.min(elapsed, totalDuration));
      setProgress(Math.min(100, (elapsed / totalDuration) * 100));

      if (elapsed >= totalDuration) {
        setTypedIndex(sourceCode.length);
        renderCanvas(sourceCode.length, false);
        setProgress(100);
        setElapsedMs(totalDuration);

        stopAnimation();
        isExportingRef.current = false;
        setIsExporting(false);
        setPreviewStatus('Completed');

        recorderSessionRef.current?.stop();
        return;
      }

      animationFrameRef.current = requestAnimationFrame(step);
    };

    animationFrameRef.current = requestAnimationFrame(step);
  }, [sourceCode, renderCanvas, stopAnimation]);

  const startAnimation = useCallback(
    (exportMode: boolean) => {
      isRunningRef.current = true;
      isPausedRef.current = false;
      isExportingRef.current = exportMode;
      elapsedAccumRef.current = 0;

      setIsRunning(true);
      setIsPaused(false);
      setIsExporting(exportMode);
      setPreviewStatus(exportMode ? 'Exporting...' : 'Playing preview');
      setProgressLabel(exportMode ? 'Export progress' : 'Animation progress');

      runLoop();
    },
    [runLoop]
  );

  const togglePlayPause = () => {
    if (isRunning && !isPaused) {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      isPausedRef.current = true;
      setIsPaused(true);
      recorderSessionRef.current?.pause();
      renderCanvas(typedIndex, true);
      setPreviewStatus(isExportingRef.current ? 'Export paused' : 'Paused');
      return;
    }

    if (isRunning && isPaused) {
      isPausedRef.current = false;
      setIsPaused(false);
      recorderSessionRef.current?.resume();
      setPreviewStatus(isExportingRef.current ? 'Exporting...' : 'Playing preview');
      runLoop();
      return;
    }

    if (isExporting) return;
    resetAnimation();
    startAnimation(false);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      setSourceCode(content);
      setTextInput(content);
      setFilename(file.name);
      resetAnimation();
      setPreviewStatus('File loaded');
    } catch (error) {
      console.error(error);
      alert('Failed to read file.');
    }
  };

  const handleApplyText = () => {
    setSourceCode(textInput);
    setFilename('untitled.ts');
    resetAnimation();
    setPreviewStatus('Text applied');
  };

  const playPreview = () => {
    if (isExporting) return;
    resetAnimation();
    startAnimation(false);
  };

  const exportVideo = () => {
    if (isRunning || !canvasRef.current) return;
    if (!window.MediaRecorder) {
      alert('MediaRecorder API is not supported in this browser.');
      return;
    }

    resetAnimation();
    setVideoBlob(null);

    try {
      recorderSessionRef.current = createWebMRecorder(canvasRef.current, {
        onComplete: (blob) => {
          const sizeInMB = blob.size / (1024 * 1024);
          setVideoBlob(blob);
          setFileSizeMB(`${sizeInMB.toFixed(2)} MB`);
          setPreviewStatus('Export completed');
          recorderSessionRef.current = null;
        },
        onError: (error) => {
          console.error('Recording error:', error);
          stopAnimation();
          isExportingRef.current = false;
          setIsExporting(false);
          setPreviewStatus('Export failed');
          recorderSessionRef.current = null;
        },
      });

      startAnimation(true);
    } catch (error) {
      console.error(error);
      alert('Failed to initialize video recorder.');
    }
  };

  const downloadVideo = () => {
    if (!videoBlob) return;
    const url = URL.createObjectURL(videoBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'code-typing-animation.webm';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return {
    canvasRef,
    dimensions,
    resolutionPreset,
    setResolutionPreset,
    orientation,
    setOrientation,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    sourceCode,
    textInput,
    setTextInput,
    wordWrap,
    setWordWrap,
    typedIndex,
    isRunning,
    isPaused,
    isExporting,
    previewStatus,
    progressLabel,
    progress,
    elapsedMs,
    fileSizeMB,
    videoBlob,
    handleFileChange,
    handleApplyText,
    togglePlayPause,
    playPreview,
    exportVideo,
    downloadVideo,
  };
}