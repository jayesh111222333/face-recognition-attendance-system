"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">My Profile</h1>
          <p className="text-gray-500 mt-1">Your account information</p>
        </div>

        <div className="max-w-2xl">
          {/* Profile Header */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-100 dark:border-border-dark overflow-hidden mb-6">
            <div className="h-32 gradient-bg relative">
              <div className="absolute -bottom-12 left-8">
                <div className="w-24 h-24 rounded-2xl bg-white dark:bg-surface-dark border-4 border-white dark:border-surface-dark shadow-lg flex items-center justify-center text-4xl font-bold gradient-bg text-white">
                  {user.name?.charAt(0)}
                </div>
              </div>
            </div>
            <div className="pt-16 px-8 pb-8">
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <p className="text-gray-500">{user.email}</p>
              <div className="flex items-center gap-3 mt-3">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium capitalize">
                  {user.role}
                </span>
                {user.faceRegistered ? (
                  <span className="px-3 py-1 rounded-full bg-success/10 text-success text-xs font-medium">
                    ✓ Face Registered
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-warning/10 text-warning text-xs font-medium">
                    ⚠ Face Not Registered
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-100 dark:border-border-dark p-6">
            <h3 className="font-semibold text-lg mb-4">Account Details</h3>
            <div className="space-y-4">
              {[
                { label: "Full Name", value: user.name, icon: "👤" },
                { label: "Email", value: user.email, icon: "✉️" },
                { label: "Role", value: user.role, icon: "🔑" },
                { label: "Department", value: user.department || "Not set", icon: "🏢" },
                { label: "Year", value: user.year || "Not set", icon: "📅" },
                { label: "Roll Number", value: user.rollNumber || "Not set", icon: "🎫" },
              ].map((field, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{field.icon}</span>
                    <span className="text-sm text-gray-500">{field.label}</span>
                  </div>
                  <span className="font-medium text-sm capitalize">{field.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
