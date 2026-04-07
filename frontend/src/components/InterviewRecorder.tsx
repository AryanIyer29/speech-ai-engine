import * as React from "react";
import { Mic, Square, TimerReset } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type RecorderResult = {
  audioUrl: string;
  durationMs: number;
  blob: Blob; // ✅ exposed so InterviewPage can send to FastAPI
};

type InterviewRecorderProps = {
  question: string;
  disabled?: boolean;
  onRecorded: (result: RecorderResult) => void;
};

function formatTime(ms: number) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function InterviewRecorder({ question, disabled, onRecorded }: InterviewRecorderProps) {
  const [isRecording, setIsRecording] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [audioUrl, setAudioUrl] = React.useState<string | null>(null);

  const chunksRef = React.useRef<BlobPart[]>([]);
  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const startedAtRef = React.useRef<number | null>(null);
  const timerRef = React.useRef<number | null>(null);

  const stopTimer = React.useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      stopTimer();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl, stopTimer]);

  const start = async () => {
    setError(null);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setElapsedMs(0);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Microphone not supported in this browser.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        const duration = startedAtRef.current ? Date.now() - startedAtRef.current : elapsedMs;
        setAudioUrl(url);
        // ✅ Pass blob back so InterviewPage can submit to FastAPI
        onRecorded({ audioUrl: url, durationMs: duration, blob });
      };

      recorder.start(250);
      startedAtRef.current = Date.now();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        if (!startedAtRef.current) return;
        setElapsedMs(Date.now() - startedAtRef.current);
      }, 200);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Microphone permission denied.");
    }
  };

  const stop = () => {
    stopTimer();
    setIsRecording(false);
    recorderRef.current?.stop();
    recorderRef.current = null;
  };

  const reset = () => {
    stopTimer();
    setIsRecording(false);
    setElapsedMs(0);
    chunksRef.current = [];
    recorderRef.current?.stop();
    recorderRef.current = null;
    startedAtRef.current = null;
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="text-base sm:text-lg">Your answer</span>
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/20 px-3 py-1 text-xs text-muted-foreground",
              "dark:bg-white/5"
            )}
          >
            <span className={cn("h-2 w-2 rounded-full", isRecording ? "bg-red-400 animate-pulse" : "bg-emerald-400/80")} />
            {formatTime(elapsedMs)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-white/10 bg-background/50 p-4">
          <div className="text-xs text-muted-foreground">Question</div>
          <div className="mt-1 text-sm font-medium">{question}</div>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive-foreground">
            <div className="text-sm font-medium">Recording error</div>
            <div className="mt-1 text-xs opacity-90">{error}</div>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            {!isRecording ? (
              <Button variant="premium" onClick={start} disabled={disabled}>
                <Mic />
                Start recording
              </Button>
            ) : (
              <Button variant="destructive" onClick={stop}>
                <Square />
                Stop
              </Button>
            )}
            <Button variant="outline" onClick={reset} disabled={isRecording || disabled}>
              <TimerReset />
              Reset
            </Button>
          </div>

          {audioUrl ? (
            <div className="w-full sm:w-[320px]">
              <audio className="w-full" controls src={audioUrl} />
            </div>
          ) : (
            <div className="text-xs text-muted-foreground">
              {isRecording ? "Recording... click Stop when done." : "Audio preview appears after recording."}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}