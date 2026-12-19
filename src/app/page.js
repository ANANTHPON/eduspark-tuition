"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
  Users,
  Video,
  X
} from "lucide-react";

export default function EduSparkHome() {
  const [courses, setCourses] = useState([]);
  const [category, setCategory] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [inquiryReceipt, setInquiryReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [demoForm, setDemoForm] = useState({
    name: "",
    phone: "",
    email: "",
    interest: "School Tuition",
    message: ""
  });
  const [demoMsg, setDemoMsg] = useState("");
  const [mindsetTab, setMindsetTab] = useState("stress");
  const [contactInfo, setContactInfo] = useState({
    phone: "+91 63834 00160",
    whatsapp: "916383400160",
    email: "pananth848@gmail.com",
    location: "Chennai, Tamil Nadu (Online Worldwide)"
  });

  useEffect(() => {
    fetch("/api/courses", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.status) setCourses(json.data);
      });
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.status && json.data) setContactInfo(json.data);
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

  async function handleInquirySubmit(e) {
    e.preventDefault();
    if (!selectedCourse) return;
    setSubmitting(true);

    const res = await fetch("/api/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "inquiry",
        courseId: selectedCourse.id,
        studentName: inquiryForm.name,
        studentEmail: inquiryForm.email,
        studentPhone: inquiryForm.phone,
        message: inquiryForm.message
      })
    }).then((r) => r.json());

    setSubmitting(false);
    if (res.status) {
      setInquiryReceipt(res.data);
      setInquiryForm({ name: "", email: "", phone: "", message: "" });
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
      setDemoMsg("Query submitted! Our mentor will contact you on WhatsApp / Phone shortly.");
      setDemoForm({ name: "", phone: "", email: "", interest: "School Tuition", message: "" });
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
            <a href="#mindset" className="hover:text-indigo-600">Stress &amp; Motivation</a>
            <a href="#contact" className="hover:text-indigo-600">Raise Query / Contact</a>
            <Link href="/student" className="hover:text-indigo-600">Student Portal</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="#contact"
              className="hidden sm:inline-flex px-4 py-2 rounded-full border border-slate-200 hover:border-indigo-600 text-xs font-semibold transition"
            >
              Contact Us
            </a>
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
            <Flame className="w-3.5 h-3.5" /> Live Online Tuition, Stress Relief &amp; Motivation
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
            Build Strong <span className="text-indigo-600">Concept Clarity</span> &amp; Unstoppable{" "}
            <span className="text-indigo-600">Confidence</span>.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
            Interactive small-batch online tuition for school subjects, coding, stress management, and motivation classes for students and age 35+ / 50+ learners.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#courses"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition"
            >
              Explore Live Batches <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-slate-200 hover:border-indigo-600 text-xs font-semibold transition"
            >
              Raise a Query / Free Demo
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
            <p className="font-extrabold text-lg">All Ages</p>
            <p className="text-xs text-slate-400">Students, working pros &amp; 35+ / 50+ motivation</p>
          </div>
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-2">
            <BookOpen className="w-6 h-6 text-emerald-600" />
            <p className="font-extrabold text-lg">Stress Relief</p>
            <p className="text-xs text-slate-500">Practical calm focus &amp; burnout recovery</p>
          </div>
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <p className="font-extrabold text-lg">Small Batches</p>
            <p className="text-xs text-slate-500">Personal mentor attention for everyone</p>
          </div>
        </div>
      </section>

      {/* Inquiry Confirmation Banner */}
      {inquiryReceipt && (
        <div className="max-w-6xl mx-auto px-6 pb-8">
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Query Submitted: {inquiryReceipt.enrollCode}
              </p>
              <p className="text-xs mt-0.5">
                {inquiryReceipt.courseTitle} • Our mentor will contact you at{" "}
                <strong>{inquiryReceipt.studentPhone || inquiryReceipt.studentEmail}</strong> shortly.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={`https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent(
                  `Hi Mentor! I raised query ${inquiryReceipt.enrollCode} for ${inquiryReceipt.courseTitle}. Name: ${inquiryReceipt.studentName}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
              >
                Send on WhatsApp →
              </a>
              <button
                type="button"
                onClick={() => setInquiryReceipt(null)}
                className="text-xs font-bold underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Courses Section */}
      <section id="courses" className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-200/70">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">BATCHES</p>
            <h2 className="text-3xl font-extrabold mt-1">Tuition, Stress &amp; Motivation Programs</h2>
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
                  <MessageSquare className="w-3.5 h-3.5" /> Raise Query / Join
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Stress Relief & All-Age Motivation Section */}
      <section id="mindset" className="max-w-6xl mx-auto px-6 py-12">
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

      {/* Raise a Query & Contact Details Section */}
      <section id="contact" className="max-w-6xl mx-auto px-6 py-14">
        <div className="p-8 sm:p-10 rounded-3xl bg-[#0B0F17] text-white grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">
                CONTACT &amp; INQUIRY
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
                Have Questions? Raise a Query!
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                Interested in our tuition, stress relief, or senior motivation batches? Leave your contact details or reach out directly.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-3">
                <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-slate-400">WhatsApp / Call</p>
                  <p className="font-bold text-white">{contactInfo.phone}</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-3">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-slate-400">Email</p>
                  <p className="font-bold text-white">{contactInfo.email}</p>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-3">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-slate-400">Location</p>
                  <p className="font-bold text-white">{contactInfo.location}</p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleDemoSubmit} className="md:col-span-7 space-y-3.5">
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Your Name*"
                value={demoForm.name}
                onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-slate-400"
              />
              <input
                required
                placeholder="WhatsApp / Phone Number*"
                value={demoForm.phone}
                onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-slate-400"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="email"
                placeholder="Email Address (optional)"
                value={demoForm.email}
                onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-slate-400"
              />
              <select
                value={demoForm.interest}
                onChange={(e) => setDemoForm({ ...demoForm, interest: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
              >
                <option>School Tuition</option>
                <option>Stress &amp; Pressure Relief</option>
                <option>Senior Motivation (Age 35+ / 50+)</option>
                <option>Motivation &amp; Mindset</option>
                <option>Coding &amp; Career</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Write your query or preferred timing..."
              value={demoForm.message}
              onChange={(e) => setDemoForm({ ...demoForm, message: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-slate-400"
            />
            {demoMsg && <p className="text-xs font-semibold text-emerald-400">{demoMsg}</p>}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold transition"
            >
              <Send className="w-3.5 h-3.5" /> Submit Query &amp; Request Callback
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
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

      {/* Batch Query Modal (No Payment Required) */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setSelectedCourse(null)}
        >
          <form
            onSubmit={handleInquirySubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md p-7 rounded-3xl bg-white shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-indigo-600 uppercase">RAISE BATCH QUERY</p>
                <h3 className="text-lg font-extrabold mt-0.5">{selectedCourse.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fee: ₹{selectedCourse.price} • {selectedCourse.schedule}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedCourse(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <input
              required
              placeholder="Your Name*"
              value={inquiryForm.name}
              onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              required
              placeholder="WhatsApp / Phone Number*"
              value={inquiryForm.phone}
              onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Email Address*"
              value={inquiryForm.email}
              onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <textarea
              rows={3}
              placeholder="Any question or preferred timing? (optional)"
              value={inquiryForm.message}
              onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              {submitting ? "Submitting..." : "Submit Inquiry & Request Callback"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
