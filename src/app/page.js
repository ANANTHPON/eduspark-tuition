"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  Flame,
  GraduationCap,
  Lock,
  Sparkles,
  Users,
  Video,
  X
} from "lucide-react";
import RazorpayModal, { loadRazorpayScript } from "@/components/RazorpayModal";

export default function EduSparkHome() {
  const [courses, setCourses] = useState([]);
  const [category, setCategory] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollForm, setEnrollForm] = useState({ name: "", email: "", phone: "" });
  const [enrolledReceipt, setEnrolledReceipt] = useState(null);
  const [rzpSimOpen, setRzpSimOpen] = useState(false);
  const [pendingEnrollment, setPendingEnrollment] = useState(null);

  const [demoForm, setDemoForm] = useState({ name: "", phone: "", interest: "School Tuition" });
  const [demoMsg, setDemoMsg] = useState("");
  const [mindsetTab, setMindsetTab] = useState("stress");

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((json) => {
        if (json.status) setCourses(json.data);
      });
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(courses.map((c) => c.category)))],
    [courses]
  );

  const filtered = useMemo(
    () => (category === "All" ? courses : courses.filter((c) => c.category === category)),
    [courses, category]
  );

  async function handleEnrollSubmit(e) {
    e.preventDefault();
    if (!selectedCourse) return;

    const enrRes = await fetch("/api/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: selectedCourse.id,
        studentName: enrollForm.name,
        studentEmail: enrollForm.email,
        studentPhone: enrollForm.phone
      })
    }).then((r) => r.json());

    if (!enrRes.status) return;
    const enrollment = enrRes.data;

    const rzpRes = await fetch("/api/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: selectedCourse.price, receipt: enrollment.enrollCode })
    }).then((r) => r.json());

    if (!rzpRes.status) return;

    if (rzpRes.mode === "razorpay") {
      const loaded = await loadRazorpayScript();
      if (!loaded) return;
      const rzp = new window.Razorpay({
        key: rzpRes.keyId,
        amount: rzpRes.order.amount,
        currency: "INR",
        name: "EduSpark Classes",
        description: selectedCourse.title,
        order_id: rzpRes.order.id,
        handler: async (response) => {
          const verify = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "razorpay", enrollmentId: enrollment.id, ...response })
          }).then((r) => r.json());
          if (verify.status) {
            setEnrolledReceipt({ ...enrollment, paymentId: verify.paymentId });
            setSelectedCourse(null);
          }
        },
        prefill: { name: enrollForm.name, email: enrollForm.email, contact: enrollForm.phone },
        theme: { color: "#4F46E5" }
      });
      rzp.open();
    } else {
      setPendingEnrollment(enrollment);
      setRzpSimOpen(true);
    }
  }

  async function confirmSimPayment() {
    if (!pendingEnrollment) return;
    const verify = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "simulator", enrollmentId: pendingEnrollment.id })
    }).then((r) => r.json());
    setRzpSimOpen(false);
    if (verify.status) {
      setEnrolledReceipt({ ...pendingEnrollment, paymentId: verify.paymentId });
      setPendingEnrollment(null);
      setSelectedCourse(null);
    }
  }

  async function handleDemoSubmit(e) {
    e.preventDefault();
    const res = await fetch("/api/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "demo", ...demoForm })
    }).then((r) => r.json());
    if (res.status) {
      setDemoMsg("Free demo booked! Our mentor will contact you shortly.");
      setDemoForm({ name: "", phone: "", interest: "School Tuition" });
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-lg">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span>
              Edu<span className="text-indigo-600">Spark</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600">
            <a href="#courses" className="hover:text-indigo-600">Live Batches</a>
            <a href="#demo" className="hover:text-indigo-600">Free Demo</a>
            <Link href="/student" className="hover:text-indigo-600">Student Portal</Link>
            <Link href="/policies" className="hover:text-indigo-600">Policies</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/student"
              className="hidden sm:inline-flex px-4 py-2 rounded-full border border-slate-200 hover:border-indigo-600 text-xs font-semibold transition"
            >
              Join Class
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold transition"
            >
              <Lock className="w-3.5 h-3.5" /> Mentor Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-14 pb-16 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <Flame className="w-3.5 h-3.5" /> Live Online Tuition &amp; Motivation Classes
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
            Build Strong <span className="text-indigo-600">Concept Clarity</span> &amp; Unstoppable{" "}
            <span className="text-indigo-600">Confidence</span>.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
            Interactive small-batch online tuition for school subjects, coding, and weekend student motivation &amp; exam mindset workshops.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#courses"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition"
            >
              Explore Live Batches <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-slate-200 hover:border-indigo-600 text-xs font-semibold transition"
            >
              Book Free Demo Class
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-2">
            <Video className="w-6 h-6 text-indigo-600" />
            <p className="font-extrabold text-lg">Live 2-Way</p>
            <p className="text-xs text-slate-500">Interactive Google Meet / Zoom batches</p>
          </div>
          <div className="p-5 rounded-3xl bg-[#0B0F17] text-white space-y-2">
            <Sparkles className="w-6 h-6 text-amber-400" />
            <p className="font-extrabold text-lg">Motivation</p>
            <p className="text-xs text-slate-400">Weekly mindset &amp; discipline sessions</p>
          </div>
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-2">
            <BookOpen className="w-6 h-6 text-emerald-600" />
            <p className="font-extrabold text-lg">Study Notes</p>
            <p className="text-xs text-slate-500">Weekly tests &amp; PDF revision sheets</p>
          </div>
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <p className="font-extrabold text-lg">Small Batches</p>
            <p className="text-xs text-slate-500">Personal attention for every student</p>
          </div>
        </div>
      </section>

      {/* Enrollment Success Banner */}
      {enrolledReceipt && (
        <div className="max-w-6xl mx-auto px-6 pb-8">
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Enrollment Confirmed: {enrolledReceipt.enrollCode}
              </p>
              <p className="text-xs mt-0.5">
                {enrolledReceipt.courseTitle} • Paid ₹{enrolledReceipt.amount} • Payment ID: {enrolledReceipt.paymentId}
              </p>
            </div>
            <Link
              href={`/student?email=${encodeURIComponent(enrolledReceipt.studentEmail)}`}
              className="px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold"
            >
              Open Student Portal →
            </Link>
          </div>
        </div>
      )}

      {/* Courses Section */}
      <section id="courses" className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-200/70">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">BATCHES</p>
            <h2 className="text-3xl font-extrabold mt-1">Tuition &amp; Motivation Programs</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  category === cat
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-slate-200 text-slate-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-lg transition flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                    {c.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {c.schedule}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold">{c.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{c.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-2xl font-extrabold">₹{c.price}</span>
                  <span className="text-xs text-slate-500 ml-1">/ {c.duration}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(c)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                >
                  <CreditCard className="w-3.5 h-3.5" /> Enroll Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Stress Relief & All-Age Motivation Section */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                MINDSET &amp; WELLNESS
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
                Stress Relief &amp; Motivation for Every Age
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "stress", label: "Beat Stress & Pressure" },
                { id: "senior", label: "Age 35+ / 50+ Confidence" },
                { id: "student", label: "Student Focus" }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMindsetTab(t.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                    mindsetTab === t.id
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {mindsetTab === "stress" && (
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">1. 2-Minute Calm Reset</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Use 4-7-8 breathing before meetings or exams to lower cortisol and restore clear thinking immediately.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">2. Break Work Pressure</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Separate urgent tasks from noise using simple 25-minute focus sprints without burnout.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">3. Emotional Resilience</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Guided live sessions to handle workplace pressure, family expectations, and self-doubt calmly.
                </p>
              </div>
            </div>
          )}

          {mindsetTab === "senior" && (
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">1. Age Is Just a Number</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Whether you are 35, 50, or 65+, your life experience is a superpower — start new skills with zero hesitation.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">2. Second-Innings Purpose</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Build confidence for career restarts, small business ideas, and digital literacy at your own comfortable pace.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">3. Supportive Community</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Friendly weekend group sessions where elders and senior professionals motivate and uplift each other.
                </p>
              </div>
            </div>
          )}

          {mindsetTab === "student" && (
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">1. Zero Exam Fear</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Turn syllabus overwhelm into a calm daily checklist with weekly mock tests and mentor feedback.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">2. Beat Distractions</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Practical phone-free study blocks that improve memory retention and concentration.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-sm text-indigo-600">3. Career Clarity</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  1-on-1 guidance on choosing college streams, coding skills, and interview confidence.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Free Demo Booking */}
      <section id="demo" className="max-w-4xl mx-auto px-6 py-14">
        <div className="p-8 sm:p-10 rounded-3xl bg-[#0B0F17] text-white grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">
              FREE TRIAL
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Book a Free 1-on-1 Demo &amp; Counselling Session
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Not sure which batch fits? Attend a free 30-minute trial class and roadmap session.
            </p>
          </div>

          <form onSubmit={handleDemoSubmit} className="md:col-span-6 space-y-3">
            <input
              required
              placeholder="Student / Parent Name*"
              value={demoForm.name}
              onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-slate-400"
            />
            <input
              required
              placeholder="WhatsApp / Phone Number*"
              value={demoForm.phone}
              onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-slate-400"
            />
            <select
              value={demoForm.interest}
              onChange={(e) => setDemoForm({ ...demoForm, interest: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
            >
              <option>School Tuition</option>
              <option>Stress &amp; Pressure Relief</option>
              <option>Senior Motivation (Age 35+ / 50+)</option>
              <option>Motivation &amp; Mindset</option>
              <option>Coding &amp; Career</option>
            </select>
            {demoMsg && <p className="text-xs font-semibold text-emerald-400">{demoMsg}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold transition"
            >
              Book Free Demo
            </button>
          </form>
        </div>
      </section>

      {/* Footer with Razorpay KYC Policy Links */}
      <footer className="bg-white border-t border-slate-200/80 py-8 px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} EduSpark Online Tuition &amp; Motivation. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/policies" className="hover:text-indigo-600">Terms &amp; Conditions</Link>
            <Link href="/policies#privacy" className="hover:text-indigo-600">Privacy Policy</Link>
            <Link href="/policies#refund" className="hover:text-indigo-600">Refund Policy</Link>
            <Link href="/policies#contact" className="hover:text-indigo-600">Contact Us</Link>
          </div>
        </div>
      </footer>

      {/* Enrollment Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setSelectedCourse(null)}
        >
          <form
            onSubmit={handleEnrollSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md p-7 rounded-3xl bg-white shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-indigo-600 uppercase">ENROLL IN BATCH</p>
                <h3 className="text-lg font-extrabold mt-0.5">{selectedCourse.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedCourse(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <input
              required
              placeholder="Student Name*"
              value={enrollForm.name}
              onChange={(e) => setEnrollForm({ ...enrollForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Student Email* (for Student Portal access)"
              value={enrollForm.email}
              onChange={(e) => setEnrollForm({ ...enrollForm, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              required
              placeholder="WhatsApp / Phone*"
              value={enrollForm.phone}
              onChange={(e) => setEnrollForm({ ...enrollForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Pay ₹{selectedCourse.price} with Razorpay
            </button>
          </form>
        </div>
      )}

      <RazorpayModal
        open={rzpSimOpen}
        merchantName="EduSpark Classes"
        description={selectedCourse?.title || "Batch Enrollment"}
        amountInr={pendingEnrollment?.amount || 0}
        onClose={() => setRzpSimOpen(false)}
        onConfirmTestPayment={confirmSimPayment}
      />
    </div>
  );
}
