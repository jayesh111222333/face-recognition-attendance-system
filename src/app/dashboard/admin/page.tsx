"use client";

import { useEffect, useState, useRef } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ReportData {
  summary: {
    totalStudents: number;
    presentToday: number;
    absentToday: number;
    attendancePercentage: number;
  };
  weeklyData: Array<{ date: string; day: string; count: number; total: number }>;
  departmentStats: Array<{ department: string | null; total: number }>;
}

export default function AdminDashboard() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
          <div className="text-center">
            <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const summary = data?.summary || {
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    attendancePercentage: 0,
  };

  const statCards = [
    { label: "Total Students", value: summary.totalStudents, icon: "👥", color: "from-blue-500 to-blue-600", bgColor: "bg-blue-50" },
    { label: "Present Today", value: summary.presentToday, icon: "✅", color: "from-emerald-500 to-emerald-600", bgColor: "bg-emerald-50" },
    { label: "Absent Today", value: summary.absentToday, icon: "❌", color: "from-red-500 to-red-600", bgColor: "bg-red-50" },
    { label: "Attendance Rate", value: `${summary.attendancePercentage}%`, icon: "📊", color: "from-violet-500 to-violet-600", bgColor: "bg-violet-50" },
  ];

  const weeklyChartData = {
    labels: data?.weeklyData?.map((d) => d.day) || [],
    datasets: [
      {
        label: "Present",
        data: data?.weeklyData?.map((d) => d.count) || [],
        backgroundColor: "rgba(99, 102, 241, 0.8)",
        borderRadius: 8,
        borderSkipped: false as const,
      },
      {
        label: "Total",
        data: data?.weeklyData?.map((d) => d.total) || [],
        backgroundColor: "rgba(99, 102, 241, 0.15)",
        borderRadius: 8,
        borderSkipped: false as const,
      },
    ],
  };

  const attendanceLineData = {
    labels: data?.weeklyData?.map((d) => d.day) || [],
    datasets: [
      {
        label: "Attendance %",
        data: data?.weeklyData?.map((d) => (d.total > 0 ? (d.count / d.total) * 100 : 0)) || [],
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#6366f1",
        pointRadius: 4,
      },
    ],
  };

  const deptData = {
    labels: data?.departmentStats?.map((d) => d.department || "Unassigned") || [],
    datasets: [
      {
        data: data?.departmentStats?.map((d) => d.total) || [],
        backgroundColor: ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
        borderWidth: 0,
      },
    ],
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Overview of attendance management system
          </p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {statCards.map((card, i) => (
            <div
              key={i}
              className="bg-white dark:bg-surface-dark rounded-2xl p-5 border border-gray-100 dark:border-border-dark shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-11 h-11 rounded-xl ${card.bgColor} dark:bg-gray-800 flex items-center justify-center text-xl`}>
                  {card.icon}
                </div>
              </div>
              <div className="text-2xl font-bold mb-1">{card.value}</div>
              <div className="text-sm text-gray-500">{card.label}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Weekly Attendance */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <h3 className="font-semibold text-lg mb-4">Weekly Attendance</h3>
            <div className="h-64">
              <Bar
                data={weeklyChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: "bottom" as const } },
                  scales: {
                    y: { beginAtZero: true, grid: { color: "rgba(0,0,0,0.05)" } },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          </div>

          {/* Attendance Trend */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <h3 className="font-semibold text-lg mb-4">Attendance Trend</h3>
            <div className="h-64">
              <Line
                data={attendanceLineData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: "bottom" as const } },
                  scales: {
                    y: { beginAtZero: true, max: 100, grid: { color: "rgba(0,0,0,0.05)" } },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Department Distribution */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <h3 className="font-semibold text-lg mb-4">Students by Department</h3>
            <div className="h-56 flex items-center justify-center">
              <Doughnut
                data={deptData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "65%",
                  plugins: {
                    legend: { position: "bottom" as const, labels: { padding: 15, usePointStyle: true } },
                  },
                }}
              />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark lg:col-span-2">
            <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: "Start Recognition", desc: "Open webcam for attendance", icon: "🔍", href: "/dashboard/admin/recognize" },
                { label: "View Students", desc: "Manage student records", icon: "👥", href: "/dashboard/admin/students" },
                { label: "Export Report", desc: "Download attendance data", icon: "📥", href: "/dashboard/admin/reports" },
                { label: "View Attendance", desc: "Browse attendance log", icon: "📋", href: "/dashboard/admin/attendance" },
              ].map((action, i) => (
                <a
                  key={i}
                  href={action.href}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-primary/30 hover:bg-primary/5 transition group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{action.icon}</span>
                  <div>
                    <div className="font-medium text-sm">{action.label}</div>
                    <div className="text-xs text-gray-500">{action.desc}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
