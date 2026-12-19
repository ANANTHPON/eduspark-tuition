"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Lock,
  LogOut,
  UserCheck,
  Video
} from "lucide-react";

export default function StudentPortalPage() {
  const [student, setStudent] = useState(null);
  const [authMode, setAuthMode] = useState("login"); // "login" | "signup"
  const [authForm, setAuthForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadMyClasses(email) {
    setLoading(true);
    const res = await fetch(`/api/enroll?email=${encodeURIComponent(email)}`).then((r) =>
      r.json()
    );
    if (res.status) {
      setEnrollments(res.data || []);
      setCourses(res.courses || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("eduspark_student");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setStudent(parsed);
        loadMyClasses(parsed.email);
      } catch {
        sessionStorage.removeItem("eduspark_student");
      }
    }
  }, []);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: authMode, ...authForm })
    }).then((r) => r.json());

    if (res.status) {
      sessionStorage.setItem("eduspark_student", JSON.stringify(res.data));
      setStudent(res.data);
      loadMyClasses(res.data.email);
    } else {
      setAuthError(res.message || "Authentication failed");
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("eduspark_student");
    setStudent(null);
    setEnrollments([]);
    setCourses([]);
    setAuthForm({ name: "", email: "", phone: "", password: "" });
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111827] flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <span className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <GraduationCap className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-extrabold">Student Portal</h1>
            <p className="text-xs text-slate-500">
              Sign in or sign up with your subscribed email ID to attend your classes.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-slate-100">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
              className={`py-2 rounded-full text-xs font-semibold transition ${
                authMode === "login" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setAuthError("");
              }}
              className={`py-2 rounded-full text-xs font-semibold transition ${
                authMode === "signup" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {authMode === "signup" && (
              <>
                <input
                  required
                  placeholder="Full Name*"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <input
                  required
                  placeholder="WhatsApp / Phone*"
                  value={authForm.phone}
                  onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </>
            )}
            <input
              type="email"
              required
              placeholder="Email Address*"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="password"
              required
              placeholder="Password*"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />

            {authError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
            >
              {authMode === "login" ? "Sign In to My Classes" : "Create Student Account"}
            </button>
          </form>

          <Link
            href="/"
            className="block text-center text-xs text-slate-500 hover:text-indigo-600"
          >
            ← Back to EduSpark Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft className="w-4 h-4" /> Back to EduSpark
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <UserCheck className="w-4 h-4 text-emerald-600" /> {student.name} ({student.email})
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 hover:border-rose-500 text-xs font-semibold text-slate-600"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
            MY SUBSCRIBED BATCHES
          </p>
          <h1 className="text-2xl font-extrabold mt-1">Welcome, {student.name}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Only classes linked to <strong>{student.email}</strong> are shown here.
          </p>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading your classes...</p>
        ) : enrollments.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700">
              No subscribed classes found for {student.email}.
            </p>
            <p className="text-xs text-slate-500">
              Raise a query on our homepage using this same email ID, and your mentor will activate your batch!
            </p>
            <Link
              href="/#courses"
              className="inline-block px-5 py-2.5 rounded-full bg-indigo-600 text-white text-xs font-semibold"
            >
              Browse Batches
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {enrollments.map((enr) => {
              const course = courses.find((c) => c.id === enr.courseId);
              const isSubscribed = enr.status === "Enrolled" || enr.status === "Paid";

              return (
                <div
                  key={enr.id}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        isSubscribed
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isSubscribed ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Lock className="w-3 h-3" />
                      )}
                      {enr.enrollCode} • {enr.status}
                    </span>
                    <h2 className="text-lg font-extrabold">{enr.courseTitle}</h2>
                    {course && (
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> {course.schedule}
                      </p>
                    )}
                  </div>

                  {isSubscribed && course?.meetLink ? (
                    <a
                      href={course.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                    >
                      <Video className="w-4 h-4" /> Join Live Class <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="px-4 py-2 rounded-full bg-slate-100 text-slate-500 text-xs font-semibold">
                      Waiting for Mentor Approval
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
