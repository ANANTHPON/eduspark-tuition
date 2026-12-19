"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, GraduationCap, Search, Video } from "lucide-react";

function StudentPortalContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "divya@example.com";

  const [email, setEmail] = useState(initialEmail);
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);

  async function lookup(targetEmail) {
    const res = await fetch(`/api/enroll?email=${encodeURIComponent(targetEmail)}`).then((r) =>
      r.json()
    );
    if (res.status) {
      setEnrollments(res.data);
      setCourses(res.courses || []);
    }
  }

  useEffect(() => {
    if (initialEmail) lookup(initialEmail);
  }, [initialEmail]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-indigo-600">
            <ArrowLeft className="w-4 h-4" /> Back to EduSpark
          </Link>
          <span className="font-extrabold text-sm flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-indigo-600" /> Student Portal
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup(email);
          }}
          className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3"
        >
          <h1 className="text-xl font-extrabold">Access Your Enrolled Live Classes</h1>
          <div className="flex gap-2">
            <input
              type="email"
              required
              placeholder="Enter enrolled student email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              <Search className="w-3.5 h-3.5" /> Find Classes
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {enrollments.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              No enrollments found for this email.
            </p>
          ) : (
            enrollments.map((enr) => {
              const course = courses.find((c) => c.id === enr.courseId);
              return (
                <div
                  key={enr.id}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold text-indigo-600">
                      {enr.enrollCode} • {enr.status}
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
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      <Video className="w-4 h-4" /> Join Live Class <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}

export default function StudentPortalPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading portal...</div>}>
      <StudentPortalContent />
    </Suspense>
  );
}
