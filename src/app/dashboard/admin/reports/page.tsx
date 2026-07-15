"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/reports?month=${selectedMonth}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, [selectedMonth]);

  useEffect(() => {
    void fetchReport();
  }, [fetchReport]);

  const handleExport = async (format: string) => {
    const token = localStorage.getItem("token");
    const [year, month] = selectedMonth.split("-");
    const dateFrom = `${year}-${month}-01`;
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    const dateTo = `${year}-${month}-${String(daysInMonth).padStart(2, "0")}`;

    const params = new URLSearchParams({ format, dateFrom, dateTo });
    const res = await fetch(`/api/export?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report_${selectedMonth}.${format === "csv" ? "csv" : "xlsx"}`;
      a.click();
      URL.revokeObjectURL(url);
    }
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

  const monthlyChartData = {
    labels: data?.monthlyData?.map((d: any) => {
      const day = new Date(d.date).getDate();
      return String(day);
    }) || [],
    datasets: [
      {
        label: "Students Present",
        data: data?.monthlyData?.map((d: any) => d.count) || [],
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointBackgroundColor: "#6366f1",
      },
    ],
  };

  const weeklyBarData = {
    labels: data?.weeklyData?.map((d: any) => d.day) || [],
    datasets: [
      {
        label: "Present",
        data: data?.weeklyData?.map((d: any) => d.count) || [],
        backgroundColor: "rgba(16, 185, 129, 0.8)",
        borderRadius: 6,
      },
      {
        label: "Absent",
        data: data?.weeklyData?.map((d: any) => d.total - d.count) || [],
        backgroundColor: "rgba(239, 68, 68, 0.3)",
        borderRadius: 6,
      },
    ],
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Reports & Analytics</h1>
            <p className="text-gray-500 mt-1">Detailed attendance analytics and exports</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              onClick={() => handleExport("xlsx")}
              className="px-4 py-2 rounded-xl bg-success/10 text-success text-sm font-medium hover:bg-success/20 transition"
            >
              📥 Excel
            </button>
            <button
              onClick={() => handleExport("csv")}
              className="px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition"
            >
              📄 CSV
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Students", value: data?.summary?.totalStudents || 0, icon: "👥", color: "bg-blue-50 dark:bg-blue-900/20" },
            { label: "Present Today", value: data?.summary?.presentToday || 0, icon: "✅", color: "bg-green-50 dark:bg-green-900/20" },
            { label: "Absent Today", value: data?.summary?.absentToday || 0, icon: "❌", color: "bg-red-50 dark:bg-red-900/20" },
            { label: "Rate", value: `${data?.summary?.attendancePercentage || 0}%`, icon: "📊", color: "bg-purple-50 dark:bg-purple-900/20" },
          ].map((card, i) => (
            <div
              key={i}
              className="bg-white dark:bg-surface-dark rounded-2xl p-5 border border-gray-100 dark:border-border-dark"
            >
              <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center text-xl mb-3`}>
                {card.icon}
              </div>
              <div className="text-2xl font-bold">{card.value}</div>
              <div className="text-sm text-gray-500">{card.label}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <h3 className="font-semibold text-lg mb-4">Monthly Attendance Trend</h3>
            <div className="h-72">
              <Line
                data={monthlyChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, grid: { color: "rgba(0,0,0,0.05)" } },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
            <h3 className="font-semibold text-lg mb-4">Weekly Present vs Absent</h3>
            <div className="h-72">
              <Bar
                data={weeklyBarData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: "bottom" as const } },
                  scales: {
                    x: { stacked: true, grid: { display: false } },
                    y: { stacked: true, beginAtZero: true, grid: { color: "rgba(0,0,0,0.05)" } },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Department Stats */}
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-border-dark">
          <h3 className="font-semibold text-lg mb-4">Department Distribution</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data?.departmentStats?.map((dept: any, i: number) => {
              const colors = ["bg-primary/10 text-primary", "bg-accent/10 text-accent", "bg-success/10 text-success", "bg-warning/10 text-warning", "bg-danger/10 text-danger"];
              return (
                <div
                  key={i}
                  className={`p-4 rounded-xl ${colors[i % colors.length].split(" ")[0]} border border-transparent`}
                >
                  <div className="text-2xl font-bold">{dept.total}</div>
                  <div className={`text-sm font-medium ${colors[i % colors.length].split(" ")[1]}`}>
                    {dept.department || "Unassigned"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
