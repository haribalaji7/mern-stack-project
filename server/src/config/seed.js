import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createSampleResumePDF = async () => {
  const resumesDir = path.join(__dirname, '../../uploads/resumes');
  await fs.mkdir(resumesDir, { recursive: true });
  const filePath = path.join(resumesDir, 'alex_johnson_resume.pdf');

  // Minimal valid single-page PDF so in-browser iframe preview renders cleanly
  const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 214 >>
stream
BT
/F1 18 Tf 50 720 Td (Alex Johnson - Resume) Tj
/F1 12 Tf 0 -30 Td (B.Tech Computer Science | CGPA: 8.7 | Graduation: 2026) Tj
0 -24 Td (Skills: React, Node.js, TypeScript, MongoDB, Tailwind CSS) Tj
0 -24 Td (College ID: CS-2023-042 | Email: student@college.edu) Tj
ET
endstream
endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000505 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
573
%%EOF`;

  await fs.writeFile(filePath, pdfContent, 'utf8');
  return '/uploads/resumes/alex_johnson_resume.pdf';
};

export const seedDemoDataIfEmpty = async () => {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const sampleResumeUrl = await createSampleResumePDF();
  const passwordHash = await bcrypt.hash('password123', 10);

  const [admin, student, studentTwo] = await User.create([
    {
      name: 'Placement Admin',
      email: 'admin@college.edu',
      passwordHash,
      role: 'admin',
      department: 'Training & Placement Cell',
    },
    {
      name: 'Alex Johnson',
      email: 'student@college.edu',
      passwordHash,
      role: 'student',
      collegeId: 'CS-2023-042',
      department: 'Computer Science',
      cgpa: 8.7,
      graduationYear: 2026,
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'Tailwind CSS'],
      resumeUrl: sampleResumeUrl,
      links: {
        github: 'https://github.com/alexjohnson',
        linkedin: 'https://linkedin.com/in/alexjohnson',
        portfolio: 'https://alexjohnson.dev',
      },
    },
    {
      name: 'Priya Nair',
      email: 'priya@college.edu',
      passwordHash,
      role: 'student',
      collegeId: 'EC-2023-018',
      department: 'Electronics & Communication',
      cgpa: 9.1,
      graduationYear: 2026,
      skills: ['Python', 'SQL', 'Machine Learning', 'React'],
      resumeUrl: sampleResumeUrl,
      links: {
        github: 'https://github.com/priyanair',
        linkedin: 'https://linkedin.com/in/priyanair',
      },
    },
  ]);

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const jobs = await Job.create([
    {
      title: 'Frontend Developer Intern',
      companyName: 'TechCorp India',
      postedBy: admin._id,
      type: 'Internship',
      category: 'Web Development',
      workplaceType: 'Remote',
      location: 'Bengaluru, India',
      duration: '6 Months',
      stipend: { amount: 25000, currency: 'INR', period: 'per month' },
      minCgpa: 7.5,
      requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'TypeScript'],
      openings: 3,
      deadline: new Date(now + 18 * day),
      status: 'Active',
      applicantCount: 2,
      description:
        'Join TechCorp’s product engineering team to build responsive web dashboards, reusable component libraries, and accessible user workflows in React and Tailwind CSS.',
    },
    {
      title: 'Full Stack MERN Intern',
      companyName: 'CloudScale Labs',
      postedBy: admin._id,
      type: 'Internship',
      category: 'Software Engineering',
      workplaceType: 'Hybrid',
      location: 'Hyderabad, India',
      duration: '4 Months',
      stipend: { amount: 30000, currency: 'INR', period: 'per month' },
      minCgpa: 8.0,
      requiredSkills: ['MongoDB', 'Express', 'React', 'Node.js'],
      openings: 2,
      deadline: new Date(now + 12 * day),
      status: 'Active',
      applicantCount: 1,
      description:
        'Collaborate with senior engineers on REST APIs, MongoDB aggregations, and interactive React analytics views with pre-placement offer (PPO) potential.',
    },
    {
      title: 'Associate Data Analyst',
      companyName: 'FinMetrics',
      postedBy: admin._id,
      type: 'Full-time',
      category: 'Data Science',
      workplaceType: 'On-site',
      location: 'Pune, India',
      duration: 'Full-time',
      stipend: { amount: 55000, currency: 'INR', period: 'per month' },
      minCgpa: 8.8,
      requiredSkills: ['Python', 'SQL', 'Power BI'],
      openings: 2,
      deadline: new Date(now + 24 * day),
      status: 'Active',
      applicantCount: 1,
      description:
        'Analyze financial datasets, automate reporting pipelines in Python & SQL, and deliver executive dashboards for institutional clients.',
    },
    {
      title: 'UI/UX Product Design Intern',
      companyName: 'Studio Meridian',
      postedBy: admin._id,
      type: 'Internship',
      category: 'Product Design',
      workplaceType: 'Remote',
      location: 'Mumbai, India',
      duration: '3 Months',
      stipend: { amount: 20000, currency: 'INR', period: 'per month' },
      minCgpa: 7.0,
      requiredSkills: ['Figma', 'Design Systems', 'Prototyping', 'Tailwind CSS'],
      openings: 2,
      deadline: new Date(now + 9 * day),
      status: 'Active',
      applicantCount: 0,
      description:
        'Craft user flows, interactive prototypes, and design tokens alongside frontend engineers for consumer SaaS products.',
    },
    {
      title: 'Backend Platform Engineer',
      companyName: 'Veloce Systems',
      postedBy: admin._id,
      type: 'Full-time',
      category: 'Cloud & Backend',
      workplaceType: 'Hybrid',
      location: 'Chennai, India',
      duration: 'Full-time',
      stipend: { amount: 65000, currency: 'INR', period: 'per month' },
      minCgpa: 7.8,
      requiredSkills: ['Node.js', 'Docker', 'PostgreSQL', 'MongoDB'],
      openings: 4,
      deadline: new Date(now + 28 * day),
      status: 'Active',
      applicantCount: 0,
      description:
        'Design resilient backend services, authentication gateways, and observability tooling for high-throughput campus applications.',
    },
    {
      title: 'QA Automation Intern',
      companyName: 'Apex Digital',
      postedBy: admin._id,
      type: 'Internship',
      category: 'Quality Engineering',
      workplaceType: 'On-site',
      location: 'Noida, India',
      duration: '6 Months',
      stipend: { amount: 18000, currency: 'INR', period: 'per month' },
      minCgpa: 6.5,
      requiredSkills: ['JavaScript', 'Playwright', 'CI/CD'],
      openings: 2,
      deadline: new Date(now - 2 * day),
      status: 'Closed',
      applicantCount: 0,
      description:
        'Build automated end-to-end test suites and integrate regression checks into CI pipelines.',
    },
  ]);

  student.savedJobs = [jobs[3]._id, jobs[4]._id];
  await student.save();

  await Application.create([
    {
      jobId: jobs[0]._id,
      studentId: student._id,
      resumeUrl: sampleResumeUrl,
      coverNote: 'Built multiple React + Tailwind dashboards during university hackathons.',
      status: 'Shortlisted',
      adminFeedback: 'Strong React & TypeScript portfolio. Technical round scheduled for Friday at 3 PM.',
      timeline: [
        { status: 'Submitted', timestamp: new Date(now - 5 * day), notes: 'Application successfully lodged.' },
        { status: 'Under Review', timestamp: new Date(now - 3 * day), notes: 'Resume screened by Placement Cell.' },
        { status: 'Shortlisted', timestamp: new Date(now - 1 * day), notes: 'Shortlisted for Technical Round 1.' },
      ],
    },
    {
      jobId: jobs[1]._id,
      studentId: student._id,
      resumeUrl: sampleResumeUrl,
      coverNote: 'Experienced with MongoDB aggregations and Express REST APIs.',
      status: 'Under Review',
      adminFeedback: 'Profile forwarded to CloudScale hiring panel.',
      timeline: [
        { status: 'Submitted', timestamp: new Date(now - 2 * day), notes: 'Application successfully lodged.' },
        { status: 'Under Review', timestamp: new Date(now - 1 * day), notes: 'Under evaluation by technical lead.' },
      ],
    },
    {
      jobId: jobs[0]._id,
      studentId: studentTwo._id,
      resumeUrl: sampleResumeUrl,
      coverNote: 'Top 5% in department with strong frontend fundamentals.',
      status: 'Interview',
      adminFeedback: 'Final round scheduled with Engineering Manager.',
      timeline: [
        { status: 'Submitted', timestamp: new Date(now - 6 * day), notes: 'Application successfully lodged.' },
        { status: 'Under Review', timestamp: new Date(now - 4 * day), notes: 'Screened.' },
        { status: 'Shortlisted', timestamp: new Date(now - 2 * day), notes: 'Cleared assignment.' },
        { status: 'Interview', timestamp: new Date(now - 1 * day), notes: 'Final interview invite sent.' },
      ],
    },
    {
      jobId: jobs[2]._id,
      studentId: studentTwo._id,
      resumeUrl: sampleResumeUrl,
      coverNote: 'Published data modeling project using Python and SQL.',
      status: 'Accepted',
      adminFeedback: 'Congratulations! Offer letter shared with Placement Cell.',
      timeline: [
        { status: 'Submitted', timestamp: new Date(now - 10 * day), notes: 'Application lodged.' },
        { status: 'Under Review', timestamp: new Date(now - 8 * day), notes: 'Shortlisted for assessment.' },
        { status: 'Shortlisted', timestamp: new Date(now - 6 * day), notes: 'Top score in SQL challenge.' },
        { status: 'Interview', timestamp: new Date(now - 3 * day), notes: 'Panel interview completed.' },
        { status: 'Accepted', timestamp: new Date(now - 1 * day), notes: 'Offer extended.' },
      ],
    },
  ]);

  console.log('Seeded rich demo data (student@college.edu / admin@college.edu, password: password123).');
};
