import fs from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "tuition.json");

const INITIAL_DB = {
  settings: {
    phone: "+91 63834 00160",
    whatsapp: "916383400160",
    email: "pananth848@gmail.com",
    location: "Chennai, Tamil Nadu (Online Worldwide)"
  },
  courses: [
    {
      id: "c1",
      title: "10th & 12th Maths + Science Live Tuition",
      category: "School Tuition",
      instructor: "Ananth P",
      schedule: "Mon–Fri • 6:30 PM IST",
      duration: "Monthly Batch",
      price: 999,
      meetLink: "https://meet.google.com/new",
      description: "Concept-first live classes with weekly mock tests, doubt clearing, and board exam paper solving."
    },
    {
      id: "c2",
      title: "Student Motivation & Exam Confidence Bootcamp",
      category: "Motivation",
      instructor: "Ananth P",
      schedule: "Sat–Sun • 10:00 AM IST",
      duration: "4 Weeks Live",
      price: 499,
      meetLink: "https://meet.google.com/new",
      description: "Overcome procrastination, build daily study discipline, manage exam stress, and set clear life goals."
    },
    {
      id: "c3",
      title: "Full-Stack Web & Coding Foundation",
      category: "Coding & Career",
      instructor: "Ananth P",
      schedule: "Tue, Thu, Sat • 8:00 PM IST",
      duration: "8 Weeks Live",
      price: 1999,
      meetLink: "https://meet.google.com/new",
      description: "Learn HTML, CSS, JavaScript, React & Next.js by building real projects for interviews & freelancing."
    },
    {
      id: "c4",
      title: "Public Speaking & Interview Mindset",
      category: "Motivation",
      instructor: "Ananth P",
      schedule: "Sundays • 5:00 PM IST",
      duration: "4 Weeks Live",
      price: 699,
      meetLink: "https://meet.google.com/new",
      description: "Practical communication drills, stage fear removal, and mock interviews for students & job seekers."
    },
    {
      id: "c5",
      title: "Stress & Pressure Mastery (Work & Exam Relief)",
      category: "Stress & Pressure",
      instructor: "Ananth P",
      schedule: "Sundays • 7:00 PM IST",
      duration: "4 Weeks Live",
      price: 599,
      meetLink: "https://meet.google.com/new",
      description: "Overcome daily work pressure, exam anxiety, and burnout using practical mindfulness, time-blocking, and calm focus techniques."
    },
    {
      id: "c6",
      title: "Second-Innings Motivation & Confidence (Age 35+ / 50+)",
      category: "Senior Motivation",
      instructor: "Ananth P",
      schedule: "Sat–Sun • 4:00 PM IST",
      duration: "4 Weeks Live",
      price: 499,
      meetLink: "https://meet.google.com/new",
      description: "Empowering sessions for senior adults and career restarters — breaking age barriers, building tech confidence, and living with purpose."
    }
  ],
  students: [
    {
      id: "stu-1",
      name: "Divya K",
      email: "divya@example.com",
      phone: "9876543210",
      password: "Password123",
      createdAt: "2026-12-19T05:00:00.000Z"
    }
  ],
  enrollments: [
    {
      id: "enr-1",
      enrollCode: "EDU-401928",
      courseId: "c2",
      courseTitle: "Student Motivation & Exam Confidence Bootcamp",
      studentName: "Divya K",
      studentEmail: "divya@example.com",
      studentPhone: "9876543210",
      amount: 499,
      status: "Enrolled",
      paymentId: "pay_demo_edu1",
      createdAt: "2026-12-19T05:00:00.000Z"
    }
  ],
  demos: [],
  notifications: [
    {
      id: "notif-1",
      type: "payment",
      title: "New Payment Received!",
      message: "Divya K paid ₹499 for Student Motivation & Exam Confidence Bootcamp (EDU-401928)",
      read: false,
      createdAt: "2026-12-19T05:00:00.000Z"
    }
  ]
};

export async function readDb() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed.notifications) parsed.notifications = [];
    if (!parsed.settings) parsed.settings = structuredClone(INITIAL_DB.settings);
    if (!parsed.students) parsed.students = structuredClone(INITIAL_DB.students);
    return parsed;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf8");
    return structuredClone(INITIAL_DB);
  }
}

export async function writeDb(db) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}
