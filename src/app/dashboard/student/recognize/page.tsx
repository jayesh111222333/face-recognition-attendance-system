"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Toast from "@/components/Toast";

interface RecognitionResult {
  recognized: boolean;
  user?: {
    id: number;
    name: string;
    email: string;
    department: string;
    rollNumber: string;
  };
  confidence: number;
  attendanceMarked: boolean;
  alreadyMarked: boolean;
  message: string;
}

export default function StudentRecognizePage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setStreaming(true);
      }
    } catch {
      setToast({ message: "Camera access denied", type: "error" });
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setStreaming(false);
  }, []);

  const captureAndRecognize = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setProcessing(true);
    setResult(null);

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const imageData = canvas.toDataURL("image/jpeg", 0.8);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/face/recognize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ image: imageData }),
      });

      const data = await res.json();
      setResult(data);

      if (data.recognized && data.attendanceMarked) {
        setToast({ message: "🎉 Attendance marked successfully!", type: "success" });
      } else if (data.recognized && data.alreadyMarked) {
        setToast({ message: "Attendance already marked today", type: "info" });
      } else {
        setToast({ message: "Face not recognized. Please register first.", type: "error" });
      }
    } catch {
      setToast({ message: "Recognition failed", type: "error" });
    }

    setProcessing(false);
  };

  return (
    <DashboardLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">Mark Attendance</h1>
          <p className="text-gray-500 mt-1">Use face recognition to mark your attendance</p>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-100 dark:border-border-dark overflow-hidden">
            <div className="aspect-video bg-gray-900 relative flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${streaming ? "block" : "hidden"}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {!streaming && (
                <div className="text-center">
                  <div className="text-6xl mb-4">🔍</div>
                  <p className="text-gray-400 mb-6">Start camera to mark attendance</p>
                  <button
                    onClick={startCamera}
                    className="px-8 py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition shadow-lg"
                  >
                    🎥 Start Camera
                  </button>
                </div>
              )}

              {streaming && processing && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="animate-spin w-12 h-12 border-4 border-white border-t-transparent rounded-full mx-auto mb-3"></div>
                    <p className="font-medium">Recognizing face...</p>
                  </div>
                </div>
              )}

              {streaming && !processing && (
                <div className="absolute inset-8 border-2 border-primary/40 rounded-xl pointer-events-none">
                  <div className="absolute -top-1 -left-1 w-6 h-6 border-t-3 border-l-3 border-primary rounded-tl-xl"></div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 border-t-3 border-r-3 border-primary rounded-tr-xl"></div>
                  <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-3 border-l-3 border-primary rounded-bl-xl"></div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-3 border-r-3 border-primary rounded-br-xl"></div>
                </div>
              )}
            </div>

            <div className="p-4 flex items-center gap-3">
              {streaming && (
                <>
                  <button
                    onClick={captureAndRecognize}
                    disabled={processing}
                    className="flex-1 py-3.5 rounded-xl bg-success hover:bg-success/90 text-white font-semibold transition disabled:opacity-50 text-lg"
                  >
                    {processing ? "Processing..." : "✅ Mark Attendance"}
                  </button>
                  <button
                    onClick={stopCamera}
                    className="px-6 py-3.5 rounded-xl bg-danger/10 text-danger font-semibold hover:bg-danger/20 transition"
                  >
                    Stop
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Result */}
          {result && (
            <div className="mt-6 animate-fade-in">
              {result.recognized ? (
                <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-success/30">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-2xl">
                      {result.user?.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{result.user?.name}</h3>
                      <p className="text-gray-500">{result.user?.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-center">
                      <div className="text-xs text-gray-500 mb-1">Confidence</div>
                      <div className="font-bold text-primary">{(result.confidence * 100).toFixed(1)}%</div>
                    </div>
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-center">
                      <div className="text-xs text-gray-500 mb-1">Status</div>
                      <div className="font-bold text-success">{result.attendanceMarked ? "Marked ✓" : "Already ✓"}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-center">
                      <div className="text-xs text-gray-500 mb-1">Date</div>
                      <div className="font-bold text-sm">{new Date().toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-danger/30 text-center">
                  <div className="text-4xl mb-3">❓</div>
                  <h3 className="font-bold text-lg text-danger mb-1">Face Not Recognized</h3>
                  <p className="text-gray-500 text-sm mb-4">
                    Please ensure you have registered your face first.
                  </p>
                  <a
                    href="/dashboard/student/face-setup"
                    className="inline-block px-6 py-2 rounded-xl bg-primary/10 text-primary font-medium text-sm hover:bg-primary/20 transition"
                  >
                    Register Face →
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
