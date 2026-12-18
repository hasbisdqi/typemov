
"use client";

import {
    Button,
} from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import { useCodeTyping } from "@/hooks/use-code-typing";

import {
    CONFIG,
    RESOLUTION_PRESETS,
    formatTime,
    type Orientation,
    type ResolutionPresetId,
} from "@/lib/code-typing-engine";

import {
    Code2,
    Download,
    FileCode2,
    FileUp,
    Monitor,
    Pause,
    Play,
    Settings2,
    Video,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export default function CodeTypingAnimation() {
    const {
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
        exportVideo,
        downloadVideo,
    } = useCodeTyping();

    const hasCode = sourceCode.length > 0;

    return (
        <main className="min-h-screen bg-background text-foreground">
            <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 md:px-8 md:py-10">

                {/* Header */}
                <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <Code2 className="size-5" />
                        </div>

                        <div>
                            <h1 className="text-xl font-semibold tracking-tight">
                                Code Typing Studio
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Turn your source code into a typing animation.
                            </p>
                        </div>
                    </div>
                </header>

                {/* Main workspace */}
                <div className="grid gap-6 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">

                    {/* LEFT: Source and settings */}
                    <div className="space-y-5">

                        {/* Source editor */}
                        <Card className="gap-0 py-0">
                            <CardHeader className="border-b px-5 py-4">
                                <div className="flex items-center gap-2">
                                    <FileCode2 className="size-4 text-muted-foreground" />
                                    <CardTitle className="text-base">
                                        Source code
                                    </CardTitle>
                                </div>
                                <CardDescription>
                                    Import a file or paste your code directly.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="p-5">
                                <Tabs defaultValue="text" className="gap-4">
                                    <TabsList variant="line" className="w-full justify-start">
                                        <TabsTrigger value="text" className="gap-2">
                                            <Code2 className="size-4" />
                                            Paste code
                                        </TabsTrigger>
                                        <TabsTrigger value="file" className="gap-2">
                                            <FileUp className="size-4" />
                                            Upload file
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="text" className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="codeInput">
                                                Code editor
                                            </Label>
                                            <span className="text-xs tabular-nums text-muted-foreground">
                                                {textInput.length.toLocaleString()} characters
                                            </span>
                                        </div>

                                        <Textarea
                                            id="codeInput"
                                            value={textInput}
                                            onChange={(e) => setTextInput(e.target.value)}
                                            disabled={isRunning || isExporting}
                                            spellCheck={false}
                                            placeholder={`// Start by pasting your code here...

function helloWorld() {
  console.log("Hello, world!");
}`}
                                            className="min-h-[280px] resize-y rounded-lg bg-muted/30 font-mono text-[13px] leading-6"
                                        />

                                        <Button
                                            type="button"
                                            className="w-full"
                                            onClick={handleApplyText}
                                            disabled={
                                                isRunning ||
                                                isExporting ||
                                                !textInput.trim()
                                            }
                                        >
                                            <Code2 className="size-4" />
                                            Apply source code
                                        </Button>
                                    </TabsContent>

                                    <TabsContent value="file" className="space-y-4">
                                        <Label htmlFor="fileInput">
                                            Select a source file
                                        </Label>

                                        <label
                                            htmlFor="fileInput"
                                            className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-muted/20 px-6 text-center transition-colors hover:bg-muted/50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
                                        >
                                            <div className="flex size-12 items-center justify-center rounded-xl bg-background shadow-sm">
                                                <FileUp className="size-5 text-muted-foreground" />
                                            </div>

                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    Choose a file to upload
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    TXT, JS, TS, JSX, TSX, HTML, CSS, JSON, Python, PHP
                                                </p>
                                            </div>

                                            <span className="text-xs text-primary">
                                                Browse files
                                            </span>

                                            <input
                                                id="fileInput"
                                                type="file"
                                                disabled={isRunning || isExporting}
                                                onChange={handleFileChange}
                                                accept=".txt,.js,.ts,.jsx,.tsx,.html,.css,.json,.py,.php,.java,.cpp,.c,.md"
                                                className="sr-only"
                                            />
                                        </label>
                                    </TabsContent>
                                </Tabs>

                                {hasCode && (
                                    <div className="mt-4 flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Code2 className="size-4 text-muted-foreground" />
                                            <span className="font-medium">Source loaded</span>
                                        </div>
                                        <span className="text-xs tabular-nums text-muted-foreground">
                                            {sourceCode.length.toLocaleString()} characters
                                        </span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Output settings */}
                        <Card className="gap-0 py-0">
                            <CardHeader className="border-b px-5 py-4">
                                <div className="flex items-center gap-2">
                                    <Settings2 className="size-4 text-muted-foreground" />
                                    <CardTitle className="text-base">
                                        Output settings
                                    </CardTitle>
                                </div>
                                <CardDescription>
                                    Configure the appearance and dimensions of your video.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-5 p-5">

                                {/* Resolution */}
                                <div className="space-y-2">
                                    <Label htmlFor="resolutionSelect">
                                        Resolution preset
                                    </Label>

                                    <Select
                                        value={resolutionPreset}
                                        onValueChange={(value) =>
                                            setResolutionPreset(value as ResolutionPresetId)
                                        }
                                        disabled={isRunning || isExporting}
                                    >
                                        <SelectTrigger id="resolutionSelect" className="w-full">
                                            <SelectValue placeholder="Select resolution" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            {RESOLUTION_PRESETS.map((preset) => (
                                                <SelectItem key={preset.id} value={preset.id}>
                                                    {preset.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Orientation */}
                                {resolutionPreset !== "custom" && (
                                    <div className="space-y-2">
                                        <Label>Orientation</Label>

                                        <div className="grid grid-cols-2 gap-2">
                                            {(
                                                ["landscape", "portrait"] as Orientation[]
                                            ).map((mode) => (
                                                <Button
                                                    key={mode}
                                                    type="button"
                                                    size="lg"
                                                    variant={
                                                        orientation === mode
                                                            ? "default"
                                                            : "outline"
                                                    }
                                                    disabled={isRunning || isExporting}
                                                    onClick={() => setOrientation(mode)}
                                                    className="justify-center capitalize"
                                                >
                                                    {mode === "landscape" ? (
                                                        <Monitor className="size-4" />
                                                    ) : (
                                                        <Video className="size-4" />
                                                    )}
                                                    {mode}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Custom dimensions */}
                                {resolutionPreset === "custom" && (
                                    <div className="space-y-2">
                                        <Label>Custom dimensions</Label>

                                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor="customWidth"
                                                    className="text-xs text-muted-foreground"
                                                >
                                                    Width (px)
                                                </Label>
                                                <input
                                                    id="customWidth"
                                                    type="number"
                                                    min={320}
                                                    max={3840}
                                                    disabled={isRunning || isExporting}
                                                    value={customWidth}
                                                    onChange={(e) =>
                                                        setCustomWidth(Number(e.target.value))
                                                    }
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                                                />
                                            </div>

                                            <span className="mt-5 text-muted-foreground">
                                                ×
                                            </span>

                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor="customHeight"
                                                    className="text-xs text-muted-foreground"
                                                >
                                                    Height (px)
                                                </Label>
                                                <input
                                                    id="customHeight"
                                                    type="number"
                                                    min={320}
                                                    max={3840}
                                                    disabled={isRunning || isExporting}
                                                    value={customHeight}
                                                    onChange={(e) =>
                                                        setCustomHeight(Number(e.target.value))
                                                    }
                                                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Word wrap */}
                                <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="wordWrap" className="cursor-pointer">
                                            Word wrap
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Wrap long lines inside the editor.
                                        </p>
                                    </div>

                                    <Checkbox
                                        id="wordWrap"
                                        checked={wordWrap}
                                        disabled={isRunning || isExporting}
                                        onCheckedChange={(checked) =>
                                            setWordWrap(checked === true)
                                        }
                                    />
                                </div>

                                {/* Output information */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-lg bg-muted/50 p-3">
                                        <p className="text-xs text-muted-foreground">
                                            Typing speed
                                        </p>
                                        <p className="mt-1 text-sm font-medium tabular-nums">
                                            {CONFIG.typingSpeed} ms / char
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-muted/50 p-3">
                                        <p className="text-xs text-muted-foreground">
                                            Output size
                                        </p>
                                        <p className="mt-1 text-sm font-medium tabular-nums">
                                            {dimensions.width} × {dimensions.height}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* RIGHT: Preview */}
                    <div className="min-w-0 space-y-5">
                        <Card className="gap-0 overflow-hidden py-0">
                            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b px-5 py-4">
                                <div className="space-y-1">
                                    <CardTitle className="text-base">
                                        Live preview
                                    </CardTitle>
                                    <CardDescription>
                                        See how your typing animation will look.
                                    </CardDescription>
                                </div>

                                <span className="flex shrink-0 items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">
                                    <span className="size-1.5 rounded-full bg-emerald-500" />
                                    {previewStatus}
                                </span>
                            </CardHeader>

                            <CardContent className="space-y-4 p-4 sm:p-5">
                                {/* Canvas */}
                                <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-lg border bg-[#090b10] p-4 sm:p-6">
                                    <div
                                        className="overflow-hidden rounded-md shadow-2xl"
                                        style={{
                                            aspectRatio: `${dimensions.width} / ${dimensions.height}`,
                                            width: `min(100%, calc(70vh * ${dimensions.width / dimensions.height}))`,
                                            maxHeight: "70vh",
                                        }}
                                    >
                                        <canvas
                                            ref={canvasRef}
                                            width={dimensions.width}
                                            height={dimensions.height}
                                            className="block h-full w-full"
                                        />
                                    </div>
                                </div>

                                {/* Playback controls */}
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            onClick={togglePlayPause}
                                            disabled={!hasCode || isExporting}
                                            className="min-w-28"
                                        >
                                            {isRunning && !isPaused ? (
                                                <>
                                                    <Pause className="size-4" />
                                                    Pause
                                                </>
                                            ) : isPaused ? (
                                                <>
                                                    <Play className="size-4" />
                                                    Resume
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="size-4" />
                                                    Play preview
                                                </>
                                            )}
                                        </Button>
                                    </div>

                                    <span className="text-xs text-muted-foreground tabular-nums">
                                        {typedIndex.toLocaleString()} /{" "}
                                        {sourceCode.length.toLocaleString()} characters
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Export */}
                        <Card className="gap-0 py-0">
                            <CardHeader className="border-b px-5 py-4">
                                <div className="flex items-center gap-2">
                                    <Video className="size-4 text-muted-foreground" />
                                    <CardTitle className="text-base">
                                        Export video
                                    </CardTitle>
                                </div>
                                <CardDescription>
                                    Render your animation and save it as a WebM video.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-5 p-5">
                                {/* Export actions */}
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <Button
                                        type="button"
                                        size="lg"
                                        onClick={exportVideo}
                                        disabled={!hasCode || isRunning || isExporting}
                                    >
                                        <Video className="size-4" />
                                        {isExporting ? "Exporting..." : "Export WebM"}
                                    </Button>

                                    <Button
                                        type="button"
                                        size="lg"
                                        variant="outline"
                                        onClick={downloadVideo}
                                        disabled={!videoBlob || isExporting}
                                    >
                                        <Download className="size-4" />
                                        Download video
                                    </Button>
                                </div>

                                {/* Progress */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-sm font-medium">
                                            {progressLabel}
                                        </span>
                                        <span className="text-sm font-semibold tabular-nums">
                                            {Math.floor(progress)}%
                                        </span>
                                    </div>

                                    <Progress value={progress} className="h-2" />

                                    <div className="grid grid-cols-3 gap-2 border-t pt-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Elapsed time
                                            </p>
                                            <p className="mt-1 text-sm font-medium tabular-nums">
                                                {formatTime(elapsedMs)}
                                            </p>
                                        </div>

                                        <div className="text-center">
                                            <p className="text-xs text-muted-foreground">
                                                File size
                                            </p>
                                            <p className="mt-1 text-sm font-medium tabular-nums">
                                                {fileSizeMB}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">
                                                Format
                                            </p>
                                            <p className="mt-1 text-sm font-medium">
                                                WebM
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Export uses real-time browser recording. Rendering
                                    duration depends on the amount of source code,
                                    typing speed, and the animation's ending delay.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Footer */}
                <footer className="border-t pt-5 text-center text-xs text-muted-foreground">
                    Code Typing Studio · Runs entirely in your browser.
                </footer>
            </div>
        </main>
    );
}
