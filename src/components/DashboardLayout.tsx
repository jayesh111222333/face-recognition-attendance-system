"use client";

import { useState, useEffect, ReactNode } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  department?: string;
  faceRegistered?: boolean;
}

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(stored));
  }, [router]);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const adminNav: NavItem[] = [
    { label: "Dashboard", href: "/dashboard/admin", icon: "📊" },
    { label: "Students", href: "/dashboard/admin/students", icon: "👥" },
    { label: "Attendance", href: "/dashboard/admin/attendance", icon: "📋" },
    { label: "Recognition", href: "/dashboard/admin/recognize", icon: "🔍" },
    { label: "Reports", href: "/dashboard/admin/reports", icon: "📈" },
  ];

  const studentNav: NavItem[] = [
    { label: "Dashboard", href: "/dashboard/student", icon: "📊" },
    { label: "My Attendance", href: "/dashboard/student/attendance", icon: "📋" },
    { label: "Face Setup", href: "/dashboard/student/face-setup", icon: "📸" },
    { label: "Recognition", href: "/dashboard/student/recognize", icon: "🔍" },
    { label: "Profile", href: "/dashboard/student/profile", icon: "👤" },
  ];

  const nav = user.role === "admin" ? adminNav : studentNav;

  return (
    <div className={`min-h-screen ${dark ? "bg-bg-dark text-text-dark" : "bg-bg text-text"} transition-colors duration-300`}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 z-50 transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${dark ? "bg-surface-dark border-border-dark" : "bg-white border-gray-100"} border-r`}
      >
        <div className="p-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center">
              <span className="text-white text-lg">🔐</span>
            </div>
            <span className="font-bold text-lg">FaceRec AI</span>
          </Link>
        </div>

        <nav className="px-3 mt-4">
          <div className={`px-3 mb-2 text-xs font-semibold uppercase tracking-wider ${dark ? "text-gray-500" : "text-gray-400"}`}>
            Menu
          </div>
          {nav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all text-sm font-medium ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : dark
                    ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-inherit">
          <div className={`flex items-center gap-3 p-3 rounded-xl ${dark ? "bg-gray-800/50" : "bg-gray-50"}`}>
            <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-sm">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className={`text-xs ${dark ? "text-gray-500" : "text-gray-400"} capitalize`}>{user.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className={`sticky top-0 z-30 ${dark ? "bg-bg-dark/80 border-border-dark" : "bg-bg/80 border-gray-100"} backdrop-blur-lg border-b`}>
          <div className="flex items-center justify-between px-4 sm:px-6 h-16">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex-1 lg:flex-none" />

            <div className="flex items-center gap-3">
              <button
                onClick={() => setDark(!dark)}
                className={`p-2 rounded-lg ${dark ? "bg-gray-800 hover:bg-gray-700" : "bg-gray-100 hover:bg-gray-200"} transition`}
              >
                {dark ? "☀️" : "🌙"}
              </button>
              <button
                onClick={handleLogout}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${dark ? "bg-gray-800 hover:bg-gray-700 text-gray-300" : "bg-gray-100 hover:bg-gray-200 text-gray-600"} transition`}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
