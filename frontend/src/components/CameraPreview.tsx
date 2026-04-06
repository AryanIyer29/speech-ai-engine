import * as React from "react";
import { VideoOff } from "lucide-react";

import { cn } from "@/lib/utils";

type CameraPreviewProps = {
  className?: string;
  muted?: boolean;
};

export function CameraPreview({ className, muted = true }: CameraPreviewProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [ready, setReady] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;

    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError("Camera not supported in this browser.");
          return;
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (cancelled) return;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setReady(true);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Camera permission denied.");
      }
    }

    start();

    return () => {
      cancelled = true;
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-white/10 bg-black/20", className)}>
      {!error ? (
        <video
          ref={videoRef}
          className={cn("h-full w-full object-cover", ready ? "opacity-100" : "opacity-0")}
          playsInline
          muted={muted}
        />
      ) : null}

      {!ready || error ? (
        <div className="absolute inset-0 grid place-items-center p-4 text-center">
          <div className="glass rounded-xl p-4">
            <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
              <VideoOff className="h-5 w-5" />
            </div>
            <div className="mt-3 text-sm font-medium">Camera preview</div>
            <div className="mt-1 text-xs text-muted-foreground">
              {error ? error : "Waiting for camera permission…"}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

