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
  Mail,
  Phone,
  UserCheck,
  Video
} from "lucide-react";

export default function StudentPortalPage() {
  const [student, setStudent] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [notPaidContact, setNotPaidContact] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadMyClasses(studentEmail) {
    setLoading(true);
    const res = await fetch(`/api/enroll?email=${encodeURIComponent(studentEmail)}`).then((r) =>
      r.json()
    );
    if (res.status) {
      // Only show paid / enrolled batches
      const activeOnly = (res.data || []).filter(
        (e) => e.status === "Enrolled" || e.status === "Paid"
      );
      setEnrollments(activeOnly);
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

  async function handleSignIn(e) {
    e.preventDefault();
    setAuthError("");
    setNotPaidContact(null);

    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    }).then((r) => r.json());

    if (res.status) {
      sessionStorage.setItem("eduspark_student", JSON.stringify(res.data));
      setStudent(res.data);
      loadMyClasses(res.data.email);
    } else {
      setAuthError(res.message || "Sign in failed");
      if (res.notPaid && res.contact) {
        setNotPaidContact(res.contact);
      }
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("eduspark_student");
    setStudent(null);
    setEnrollments([]);
    setCourses([]);
    setEmail("");
    setPassword("");
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111827] flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <span className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <GraduationCap className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-extrabold">Student Sign In</h1>
            <p className="text-xs text-slate-500">
              Only paid &amp; enrolled students can sign in to attend live classes.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-3.5">
            <input
              type="email"
              required
              placeholder="Enrolled Email Address*"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-indigo-600"
            />
            <input
              type="password"
              required
              placeholder="Password (provided by Admin)*"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-indigo-600"
            />

            {authError && (
              <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3.5 py-2.5 rounded-xl space-y-2">
                <p>{authError}</p>
                {notPaidContact && (
                  <div className="pt-2 border-t border-rose-200 text-slate-700 font-normal space-y-1">
                    <p className="font-bold text-slate-900">Contact Admin to Enroll:</p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-indigo-600" /> {notPaidContact.phone}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-indigo-600" /> {notPaidContact.email}
                    </p>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
            >
              Sign In to My Classes
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-center space-y-2">
            <p className="text-[11px] text-slate-500">
              Haven&apos;t paid yet?{" "}
              <Link href="/#contact" className="font-bold text-indigo-600 hover:underline">
                Contact Admin / Raise Query
              </Link>
            </p>
            <Link href="/" className="block text-xs text-slate-400 hover:text-indigo-600">
              ← Back to EduSpark Home
            </Link>
          </div>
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
            MY PAID &amp; ENROLLED BATCHES
          </p>
          <h1 className="text-2xl font-extrabold mt-1">Welcome, {student.name}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Only your active paid classes for <strong>{student.email}</strong> are shown below.
          </p>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading your classes...</p>
        ) : enrollments.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
            <Lock className="w-8 h-8 text-amber-500 mx-auto" />
            <p className="text-sm font-bold text-slate-800">
              No active paid classes found. Please contact Admin.
            </p>
            <Link
              href="/#contact"
              className="inline-block px-5 py-2.5 rounded-full bg-indigo-600 text-white text-xs font-semibold"
            >
              Contact Admin
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {enrollments.map((enr) => {
              const course = courses.find((c) => c.id === enr.courseId);
              return (
                <div
                  key={enr.id}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      <CheckCircle2 className="w-3 h-3" /> {enr.enrollCode} • {enr.status}
                    </span>
                    <h2 className="text-lg font-extrabold">{enr.courseTitle}</h2>
                    {course && (
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> {course.schedule}
                      </p>
                    )}
                  </div>

                  {course?.meetLink && (
                    <a
                      href={course.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                    >
                      <Video className="w-4 h-4" /> Join Live Class <ExternalLink className="w-3.5 h-3.5" />
                    </a>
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
