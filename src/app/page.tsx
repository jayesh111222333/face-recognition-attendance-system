"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function LandingPage() {
  const [dark, setDark] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  const seedDatabase = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (res.ok) setSeeded(true);
    } catch { /* ignore */ }
    setSeeding(false);
  };

  return (
    <div className={`min-h-screen ${dark ? "bg-bg-dark text-text-dark" : "bg-bg text-text"} transition-colors duration-300`}>
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 ${dark ? "bg-surface-dark/80" : "bg-white/80"} backdrop-blur-lg border-b ${dark ? "border-border-dark" : "border-border"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center">
                <span className="text-white text-lg">🔐</span>
              </div>
              <span className="font-bold text-xl tracking-tight">
                Face<span className="text-primary">Rec</span> AI
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDark(!dark)}
                className={`p-2 rounded-lg ${dark ? "bg-gray-800 hover:bg-gray-700" : "bg-gray-100 hover:bg-gray-200"} transition`}
                title="Toggle theme"
              >
                {dark ? "☀️" : "🌙"}
              </button>
              <Link
                href="/login"
                className={`px-4 py-2 rounded-lg font-medium text-sm ${dark ? "text-gray-300 hover:text-white" : "text-gray-600 hover:text-gray-900"} transition`}
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-medium text-sm transition shadow-lg shadow-primary/25"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                AI-Powered Attendance System
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                Smart Attendance{" "}
                <span className="bg-gradient-to-r from-primary via-accent to-primary-light bg-clip-text text-transparent">
                  with Face
                </span>
                <br />
                Recognition AI
              </h1>
              <p className={`text-lg ${dark ? "text-gray-400" : "text-gray-500"} max-w-xl mx-auto lg:mx-0 mb-8`}>
                Automate attendance tracking with cutting-edge face recognition technology.
                Real-time detection, instant marking, and comprehensive analytics — all in one platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/register"
                  className="px-8 py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition shadow-xl shadow-primary/30 text-center"
                >
                  Start Free →
                </Link>
                <button
                  onClick={seedDatabase}
                  disabled={seeding || seeded}
                  className={`px-8 py-3.5 rounded-xl font-semibold transition text-center ${
                    seeded
                      ? "bg-success/20 text-success border border-success/30"
                      : dark
                      ? "bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700"
                      : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-lg"
                  }`}
                >
                  {seeding ? "⏳ Setting up..." : seeded ? "✅ Demo Ready" : "🚀 Setup Demo Data"}
                </button>
              </div>
              {seeded && (
                <p className={`text-sm mt-3 ${dark ? "text-gray-500" : "text-gray-400"}`}>
                  Admin: admin@facerec.com / admin123 · Student: alice@student.com / student123
                </p>
              )}
            </div>
            <div className="flex-1 relative">
              <div className="relative w-full max-w-lg mx-auto">
                {/* Decorative elements */}
                <div className="absolute -top-8 -left-8 w-72 h-72 bg-primary/20 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-8 -right-8 w-72 h-72 bg-accent/20 rounded-full blur-3xl"></div>
                {/* Main card */}
                <div className={`relative rounded-3xl p-8 ${dark ? "bg-surface-dark border border-border-dark" : "bg-white border border-gray-100"} shadow-2xl`}>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-3 h-3 rounded-full bg-danger"></div>
                    <div className="w-3 h-3 rounded-full bg-warning"></div>
                    <div className="w-3 h-3 rounded-full bg-success"></div>
                    <span className={`ml-2 text-sm ${dark ? "text-gray-500" : "text-gray-400"}`}>Face Recognition</span>
                  </div>
                  <div className={`aspect-video rounded-2xl ${dark ? "bg-gray-800" : "bg-gray-100"} flex items-center justify-center mb-6 overflow-hidden relative`}>
                    <div className="text-6xl animate-float">👤</div>
                    {/* Scanning animation */}
                    <div className="absolute inset-4 border-2 border-primary/50 rounded-xl">
                      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary rounded-tl-lg"></div>
                      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary rounded-tr-lg"></div>
                      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary rounded-bl-lg"></div>
                      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary rounded-br-lg"></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>Detected: Alice Johnson</span>
                      <span className="text-sm text-success font-semibold">✓ 98.5%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-primary to-accent h-2 rounded-full" style={{ width: "98.5%" }}></div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-success font-medium px-3 py-1 bg-success/10 rounded-full">
                        ✓ Attendance Marked
                      </span>
                      <span className={`text-xs ${dark ? "text-gray-500" : "text-gray-400"}`}>Today 9:15 AM</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`py-20 px-4 ${dark ? "bg-surface-dark/50" : "bg-white"}`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Powerful Features for
              <span className="text-primary"> Modern Attendance</span>
            </h2>
            <p className={`max-w-2xl mx-auto ${dark ? "text-gray-400" : "text-gray-500"}`}>
              Everything you need to manage attendance efficiently with AI-powered face recognition technology.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: "🤖", title: "AI Face Recognition", desc: "Advanced InsightFace model with real-time detection and 99%+ accuracy.", color: "from-primary to-indigo-400" },
              { icon: "⚡", title: "Instant Attendance", desc: "Automatic attendance marking when face is recognized above confidence threshold.", color: "from-accent to-cyan-400" },
              { icon: "📊", title: "Rich Analytics", desc: "Comprehensive dashboards with charts, trends, and department-wise breakdowns.", color: "from-success to-emerald-400" },
              { icon: "🔒", title: "Secure & Private", desc: "JWT authentication, encrypted embeddings, and role-based access control.", color: "from-warning to-amber-400" },
              { icon: "📱", title: "Mobile Responsive", desc: "Works seamlessly on phones, tablets, and desktops with adaptive layouts.", color: "from-pink-500 to-rose-400" },
              { icon: "📥", title: "Export Reports", desc: "Download attendance data as Excel, CSV, or PDF with customizable date ranges.", color: "from-violet-500 to-purple-400" },
            ].map((feature, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl ${dark ? "bg-gray-800/50 border border-gray-700/50 hover:border-gray-600" : "bg-gray-50 border border-gray-100 hover:border-gray-200 hover:shadow-lg"} transition-all duration-300 group`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className={`text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              How It <span className="text-primary">Works</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Register", desc: "Create your account with basic information", icon: "📝" },
              { step: "02", title: "Face Setup", desc: "Capture 10+ face images for AI training", icon: "📸" },
              { step: "03", title: "Recognition", desc: "AI detects and verifies your face in real-time", icon: "🔍" },
              { step: "04", title: "Attendance", desc: "Automatically marked with confidence score", icon: "✅" },
            ].map((item, i) => (
              <div key={i} className="text-center relative">
                {i < 3 && (
                  <div className={`hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 ${dark ? "bg-gray-700" : "bg-gray-200"}`}>
                    <div className="absolute right-0 -top-1 w-2 h-2 border-t-2 border-r-2 border-primary rotate-45"></div>
                  </div>
                )}
                <div className={`w-16 h-16 rounded-2xl ${dark ? "bg-gray-800" : "bg-primary/10"} flex items-center justify-center text-3xl mx-auto mb-4`}>
                  {item.icon}
                </div>
                <div className="text-xs font-bold text-primary mb-2">STEP {item.step}</div>
                <h3 className="font-semibold text-lg mb-1">{item.title}</h3>
                <p className={`text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 gradient-bg">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-white text-center">
            {[
              { value: "99.2%", label: "Recognition Accuracy" },
              { value: "<1s", label: "Detection Speed" },
              { value: "100%", label: "Uptime Guarantee" },
              { value: "24/7", label: "System Availability" },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-3xl sm:text-4xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-white/70">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Modernize Your <span className="text-primary">Attendance System</span>?
          </h2>
          <p className={`mb-8 ${dark ? "text-gray-400" : "text-gray-500"}`}>
            Join the future of attendance management with AI-powered face recognition.
          </p>
          <Link
            href="/register"
            className="inline-block px-10 py-4 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition shadow-xl shadow-primary/30 text-lg"
          >
            Get Started Now →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-8 px-4 border-t ${dark ? "border-border-dark" : "border-border"}`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
              <span className="text-white text-sm">🔐</span>
            </div>
            <span className="font-bold">FaceRec AI</span>
          </div>
          <p className={`text-sm ${dark ? "text-gray-500" : "text-gray-400"}`}>
            © 2024 FaceRec AI. Built with Next.js, InsightFace & OpenCV.
          </p>
        </div>
      </footer>
    </div>
  );
}
