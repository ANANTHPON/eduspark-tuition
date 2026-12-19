"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CheckCircle2,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Users
} from "lucide-react";

export default function MentorAdmin() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [demos, setDemos] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({
    title: "",
    category: "School Tuition",
    schedule: "",
    duration: "4 Weeks Live",
    price: "",
    meetLink: "https://meet.google.com/new",
    description: ""
  });

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadAll() {
    const [cRes, eRes, nRes] = await Promise.all([
      fetch("/api/courses").then((r) => r.json()),
      fetch("/api/enroll").then((r) => r.json()),
      fetch("/api/notifications").then((r) => r.json())
    ]);
    if (cRes.status) setCourses(cRes.data);
    if (eRes.status) {
      setEnrollments(eRes.data.enrollments || []);
      setDemos(eRes.data.demos || []);
    }
    if (nRes.status) {
      setNotifications(nRes.data || []);
      setUnreadCount(nRes.unreadCount || 0);
    }
  }

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  useEffect(() => {
    if (sessionStorage.getItem("eduspark_admin") === "1") {
      setUnlocked(true);
      loadAll();
    }
  }, []);

  // Poll every 5 seconds for new student payment notifications
  useEffect(() => {
    if (!unlocked) return;
    const timer = setInterval(async () => {
      try {
        const nRes = await fetch("/api/notifications").then((r) => r.json());
        if (nRes.status) {
          setNotifications(nRes.data || []);
          setUnreadCount((prev) => {
            if (nRes.unreadCount > prev) {
              loadAll();
            }
            return nRes.unreadCount || 0;
          });
        }
      } catch {
        // ignore transient poll error
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [unlocked]);

  async function handleLogin(e) {
    e.preventDefault();
    setPinError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin })
    }).then((r) => r.json());
    if (res.status) {
      sessionStorage.setItem("eduspark_admin", "1");
      setUnlocked(true);
      loadAll();
    } else {
      setPinError(res.message || "Invalid PIN");
    }
  }

  async function handleAddCourse(e) {
    e.preventDefault();
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    }).then((r) => r.json());
    if (res.status) {
      setForm({
        title: "",
        category: "School Tuition",
        schedule: "",
        duration: "4 Weeks Live",
        price: "",
        meetLink: "https://meet.google.com/new",
        description: ""
      });
      await loadAll();
      notify("Batch published!");
    }
  }

  async function handleDeleteCourse(id) {
    await fetch(`/api/courses?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadAll();
    notify("Batch removed");
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-5 text-center"
        >
          <span className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold">Mentor Admin Login</h1>
            <p className="font-mono text-xs text-slate-400 mt-1">Default PIN: 1234</p>
          </div>
          <input
            type="password"
            required
            placeholder="Enter Mentor PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-center font-mono tracking-widest"
          />
          {pinError && <p className="text-xs font-semibold text-rose-600">{pinError}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            Unlock Mentor Portal
          </button>
          <Link href="/" className="block text-xs text-slate-500">
            ← Back to Site
          </Link>
        </form>
      </div>
    );
  }

  const revenue = enrollments.reduce((s, e) => s + Number(e.amount || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="font-extrabold text-base">EduSpark Mentor Dashboard</h1>
          </div>
          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={() => setShowNotifs((v) => !v)}
              className="relative p-2.5 rounded-full border border-slate-200 hover:border-indigo-600 text-slate-700 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                sessionStorage.removeItem("eduspark_admin");
                setUnlocked(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-12 w-80 sm:w-96 p-4 rounded-2xl bg-white border border-slate-200 shadow-2xl z-50 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-extrabold text-xs uppercase tracking-wider text-slate-700">
                    Payment Alerts ({unreadCount} new)
                  </span>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 rounded-xl border text-xs space-y-1 ${
                          n.read
                            ? "bg-slate-50 border-slate-100 text-slate-600"
                            : "bg-emerald-50 border-emerald-200 text-emerald-900"
                        }`}
                      >
                        <p className="font-bold">{n.title}</p>
                        <p>{n.message}</p>
                        <p className="text-[10px] opacity-70 font-mono">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {toast && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <p className="text-xs text-slate-400 font-bold uppercase">Total Revenue</p>
            <p className="text-2xl font-extrabold mt-1">₹{revenue.toLocaleString()}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <p className="text-xs text-slate-400 font-bold uppercase">Enrolled Students</p>
            <p className="text-2xl font-extrabold mt-1">{enrollments.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <p className="text-xs text-slate-400 font-bold uppercase">Demo Requests</p>
            <p className="text-2xl font-extrabold mt-1">{demos.length}</p>
          </div>
        </div>

        {/* Add Course */}
        <form
          onSubmit={handleAddCourse}
          className="p-6 rounded-3xl bg-white border border-slate-200 space-y-4"
        >
          <h2 className="font-extrabold text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" /> Add New Tuition / Motivation Batch
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Batch Title*"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              <option>School Tuition</option>
              <option>Stress &amp; Pressure</option>
              <option>Senior Motivation</option>
              <option>Motivation</option>
              <option>Coding &amp; Career</option>
            </select>
            <input
              required
              type="number"
              placeholder="Fee (₹)*"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="Schedule (e.g. Mon-Fri 6 PM)"
              value={form.schedule}
              onChange={(e) => setForm({ ...form, schedule: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="Google Meet / Zoom Link"
              value={form.meetLink}
              onChange={(e) => setForm({ ...form, meetLink: e.target.value })}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> Publish Batch
            </button>
          </div>
        </form>

        {/* Courses List */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base">Active Batches ({courses.length})</h3>
          {courses.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between"
            >
              <div>
                <p className="font-bold text-sm">{c.title}</p>
                <p className="text-xs text-slate-500">
                  {c.category} • {c.schedule} • ₹{c.price}
                </p>
              </div>
              <button
                onClick={() => handleDeleteCourse(c.id)}
                className="p-2 text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Enrollments */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-3">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" /> Enrolled Students ({enrollments.length})
          </h3>
          {enrollments.map((enr) => (
            <div
              key={enr.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-bold text-sm">
                  {enr.studentName} ({enr.studentEmail})
                </p>
                <p className="text-slate-500">
                  {enr.courseTitle} • {enr.enrollCode}
                </p>
              </div>
              <span className="font-extrabold text-sm text-emerald-600">
                ₹{enr.amount} ({enr.status})
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
