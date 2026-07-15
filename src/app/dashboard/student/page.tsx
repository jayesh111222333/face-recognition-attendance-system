"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Link from "next/link";

interface StudentReport {
  summary: {
    totalDaysPresent: number;
    attendancePercentage: number;
  };
  monthlyData: Array<{ date: string; present: boolean }>;
}

export default function StudentDashboard() {
  const [data, setData] = useState<StudentReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch { /* ignore */ }
    setLoading(false);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </DashboardLayout>
    );
  }

  const currentMonth = new Date().toLocaleString("default", { month: "long", year: "numeric" });

  // Build calendar grid
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const calendarDays = [];
  for (let i = 0; i < startDayOfWeek; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  const presentDates = new Set(
    data?.monthlyData?.filter((d) => d.present).map((d) => new Date(d.date).getDate()) || []
  );

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">
            Welcome, {user?.name || "Student"} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here&apos;s your attendance overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center text-xl">✅</div>
              <span className="text-sm text-gray-500">Days Present</span>
            </div>
            <div className="text-3xl font-bold">{data?.summary?.totalDaysPresent || 0}</div>
          </div>

          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl">📊</div>
              <span className="text-sm text-gray-500">Attendance Rate</span>
            </div>
            <div className="text-3xl font-bold">
              {data?.summary?.attendancePercentage || 0}%
            </div>
            <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{ width: `${Math.min(100, data?.summary?.attendancePercentage || 0)}%` }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-xl">📸</div>
              <span className="text-sm text-gray-500">Face Status</span>
            </div>
            <div className="text-lg font-bold">
              {user?.faceRegistered ? (
                <span className="text-success">✓ Registered</span>
              ) : (
                <span className="text-warning">⚠ Not Setup</span>
              )}
            </div>
            {!user?.faceRegistered && (
              <Link href="/dashboard/student/face-setup" className="text-sm text-primary hover:underline mt-1 inline-block">
                Setup now →
              </Link>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Calendar View */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <h3 className="font-semibold text-lg mb-4">📅 {currentMonth}</h3>
            <div className="grid grid-cols-7 gap-1">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-400 py-2">
                  {day}
                </div>
              ))}
              {calendarDays.map((day, i) => {
                if (!day) return <div key={`empty-${i}`} />;
                const isToday = day === today.getDate();
                const isPresent = presentDates.has(day);
                const isFuture = day > today.getDate();

                return (
                  <div
                    key={day}
                    className={`aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition ${
                      isToday
                        ? "bg-primary text-white"
                        : isPresent
                        ? "bg-success/15 text-success"
                        : isFuture
                        ? "text-gray-300 dark:text-gray-600"
                        : "text-gray-500 bg-red-50 dark:bg-red-900/10"
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-3 h-3 rounded bg-success/15"></div> Present
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-3 h-3 rounded bg-red-50 dark:bg-red-900/10"></div> Absent
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-3 h-3 rounded bg-primary"></div> Today
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
              <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {[
                  { label: "Mark Attendance", desc: "Use face recognition", icon: "🔍", href: "/dashboard/student/recognize", color: "bg-primary/10" },
                  { label: "Setup Face", desc: "Register your face", icon: "📸", href: "/dashboard/student/face-setup", color: "bg-accent/10" },
                  { label: "View History", desc: "See past attendance", icon: "📋", href: "/dashboard/student/attendance", color: "bg-success/10" },
                  { label: "My Profile", desc: "View your details", icon: "👤", href: "/dashboard/student/profile", color: "bg-warning/10" },
                ].map((action, i) => (
                  <Link
                    key={i}
                    href={action.href}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-primary/30 hover:bg-primary/5 transition group"
                  >
                    <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center text-xl group-hover:scale-110 transition-transform`}>
                      {action.icon}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{action.label}</div>
                      <div className="text-xs text-gray-500">{action.desc}</div>
                    </div>
                    <span className="text-gray-300">→</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
