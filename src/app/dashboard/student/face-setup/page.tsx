"use client";

import Image from "next/image";
import { useRef, useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Toast from "@/components/Toast";

export default function FaceSetupPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [registering, setRegistering] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const REQUIRED_IMAGES = 10;

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const user = JSON.parse(stored);
      if (user.faceRegistered) setRegistered(true);
    }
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

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;
    if (images.length >= REQUIRED_IMAGES) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const imageData = canvas.toDataURL("image/jpeg", 0.8);

    setImages((prev) => [...prev, imageData]);
    setToast({ message: `Image ${images.length + 1}/${REQUIRED_IMAGES} captured`, type: "info" });
  };

  const registerFace = async () => {
    if (images.length < 5) {
      setToast({ message: "Please capture at least 5 images", type: "error" });
      return;
    }

    setRegistering(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/face/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ images }),
      });

      const data = await res.json();

      if (res.ok) {
        setRegistered(true);
        setToast({ message: "Face registered successfully!", type: "success" });
        stopCamera();

        // Update localStorage
        const stored = localStorage.getItem("user");
        if (stored) {
          const user = JSON.parse(stored);
          user.faceRegistered = true;
          localStorage.setItem("user", JSON.stringify(user));
        }
      } else {
        setToast({ message: data.error || "Registration failed", type: "error" });
      }
    } catch {
      setToast({ message: "Registration failed. Please try again.", type: "error" });
    }

    setRegistering(false);
  };

  return (
    <DashboardLayout>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">Face Registration</h1>
          <p className="text-gray-500 mt-1">Register your face for attendance recognition</p>
        </div>

        {registered && (
          <div className="mb-6 p-5 rounded-2xl bg-success/10 border border-success/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center text-xl">✅</div>
              <div>
                <h3 className="font-semibold text-success">Face Already Registered</h3>
                <p className="text-sm text-gray-500">You can re-register to update your face data</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Camera */}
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
                    <div className="text-6xl mb-4">📸</div>
                    <p className="text-gray-400 mb-6">Camera is off</p>
                    <button
                      onClick={startCamera}
                      className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition shadow-lg"
                    >
                      Start Camera
                    </button>
                  </div>
                )}

                {/* Guide overlay */}
                {streaming && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-64 border-2 border-dashed border-primary/60 rounded-[50%]"></div>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-sm px-4 py-2 rounded-full">
                      Position your face in the oval
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 flex items-center gap-3">
                {streaming && (
                  <>
                    <button
                      onClick={captureImage}
                      disabled={images.length >= REQUIRED_IMAGES}
                      className="flex-1 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition disabled:opacity-50"
                    >
                      📸 Capture ({images.length}/{REQUIRED_IMAGES})
                    </button>
                    <button
                      onClick={() => { setImages([]); }}
                      className="px-6 py-3 rounded-xl bg-warning/10 text-warning font-semibold hover:bg-warning/20 transition"
                    >
                      Reset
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

          {/* Progress & Submit */}
          <div className="space-y-6">
            {/* Progress */}
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
              <h3 className="font-semibold text-lg mb-4">Capture Progress</h3>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Images captured</span>
                  <span className="font-semibold">{images.length}/{REQUIRED_IMAGES}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-primary to-accent h-3 rounded-full transition-all duration-300"
                    style={{ width: `${(images.length / REQUIRED_IMAGES) * 100}%` }}
                  />
                </div>
              </div>

              {/* Thumbnails */}
              <div className="grid grid-cols-5 gap-2 mb-4">
                {Array.from({ length: REQUIRED_IMAGES }).map((_, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-lg overflow-hidden ${
                      images[i] ? "ring-2 ring-success" : "bg-gray-100 dark:bg-gray-800"
                    }`}
                  >
                    {images[i] ? (
                      <Image src={images[i]} alt={`Capture ${i + 1}`} width={96} height={96} unoptimized className="w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        {i + 1}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button
                onClick={registerFace}
                disabled={images.length < 5 || registering}
                className="w-full py-3 rounded-xl bg-success hover:bg-success/90 text-white font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {registering ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  "🤖 Register Face"
                )}
              </button>
            </div>

            {/* Tips */}
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
              <h3 className="font-semibold text-lg mb-3">📋 Tips</h3>
              <ul className="space-y-2 text-sm text-gray-500">
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  Good lighting on your face
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  Look directly at the camera
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  Vary angles slightly each capture
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  Remove sunglasses/hats
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  Capture at least 5 images (10 recommended)
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
