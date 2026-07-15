"use client";

import { useRef, useState, useCallback, useEffect } from "react";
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

export default function RecognizePage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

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
      setToast({ message: "Camera access denied. Please allow camera permissions.", type: "error" });
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreaming(false);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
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
        setToast({ message: `✅ ${data.user.name} - Attendance marked!`, type: "success" });
      } else if (data.recognized && data.alreadyMarked) {
        setToast({ message: `ℹ️ ${data.user.name} - Already marked today`, type: "info" });
      } else if (!data.recognized) {
        setToast({ message: "Face not recognized", type: "error" });
      }
    } catch {
      setToast({ message: "Recognition failed. Please try again.", type: "error" });
    }

    setProcessing(false);
  };

  return (
    <DashboardLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">Face Recognition</h1>
          <p className="text-gray-500 mt-1">Recognize faces and mark attendance automatically</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Camera View */}
          <div className="lg:col-span-2">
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
                    <div className="text-6xl mb-4">📷</div>
                    <p className="text-gray-400 mb-6">Camera is off</p>
                    <button
                      onClick={startCamera}
                      className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition shadow-lg"
                    >
                      Start Camera
                    </button>
                  </div>
                )}

                {streaming && processing && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="animate-spin w-12 h-12 border-4 border-white border-t-transparent rounded-full mx-auto mb-3"></div>
                      <p className="font-medium">Analyzing face...</p>
                    </div>
                  </div>
                )}

                {/* Face detection overlay */}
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
                      className="flex-1 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition disabled:opacity-50"
                    >
                      {processing ? "Processing..." : "🔍 Recognize Face"}
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-6 py-3 rounded-xl bg-danger/10 text-danger font-semibold hover:bg-danger/20 transition"
                    >
                      Stop
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Results Panel */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-100 dark:border-border-dark p-6">
              <h3 className="font-semibold text-lg mb-4">Recognition Result</h3>

              {!result && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🔍</div>
                  <p className="text-gray-500 text-sm">Capture a face to see results</p>
                </div>
              )}

              {result && result.recognized && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-success/10 border border-success/20">
                    <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-lg">
                      {result.user?.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold">{result.user?.name}</div>
                      <div className="text-sm text-gray-500">{result.user?.email}</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Department</span>
                      <span className="font-medium">{result.user?.department || "N/A"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Roll Number</span>
                      <span className="font-medium font-mono">{result.user?.rollNumber || "N/A"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Confidence</span>
                      <span className="font-medium text-primary">{(result.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          result.confidence > 0.9
                            ? "bg-success"
                            : result.confidence > 0.7
                            ? "bg-primary"
                            : "bg-warning"
                        }`}
                        style={{ width: `${result.confidence * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className={`p-3 rounded-xl text-sm font-medium text-center ${
                    result.attendanceMarked
                      ? "bg-success/10 text-success"
                      : "bg-primary/10 text-primary"
                  }`}>
                    {result.message}
                  </div>
                </div>
              )}

              {result && !result.recognized && (
                <div className="text-center py-4 animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mx-auto mb-3">
                    <span className="text-3xl">❓</span>
                  </div>
                  <p className="font-medium text-danger mb-1">Unknown Person</p>
                  <p className="text-sm text-gray-500">
                    Confidence: {(result.confidence * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-400 mt-2">Face not recognized in the system</p>
                </div>
              )}
            </div>

            {/* Instructions */}
            <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-100 dark:border-border-dark p-6">
              <h3 className="font-semibold text-lg mb-3">Instructions</h3>
              <ul className="space-y-2 text-sm text-gray-500">
                <li className="flex items-start gap-2">
                  <span className="text-primary">1.</span>
                  Click &quot;Start Camera&quot; to begin
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">2.</span>
                  Position face within the frame
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">3.</span>
                  Click &quot;Recognize Face&quot; to identify
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">4.</span>
                  Attendance is marked automatically
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
