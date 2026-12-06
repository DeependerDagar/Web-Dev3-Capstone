import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import config from '../config/env.js';
import User from '../models/User.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import SavedJob from '../models/SavedJob.js';
import Report from '../models/Report.js';
import { RESUME_DIR } from '../middleware/upload.js';

function createSamplePdf(filename, candidateName) {
  fs.mkdirSync(RESUME_DIR, { recursive: true });
  const filePath = path.join(RESUME_DIR, filename);
  const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 130 >>
stream
BT
/F1 18 Tf
72 720 Td
(CareerBridge Sample Resume - ${candidateName}) Tj
0 -30 Td
/F1 12 Tf
(B.Tech CSE | React, Node.js, Express, MongoDB, Git) Tj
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
0000000422 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
490
%%EOF`;
  fs.writeFileSync(filePath, pdfContent, 'utf8');
  return filename;
}

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

async function runSeed() {
  if (config.env === 'production') {
    console.error('Refusing to run development seed script in production environment.');
    process.exit(1);
  }

  await connectDB(config.mongoUri);

  console.log('Clearing existing CareerBridge collections...');
  await Promise.all([
    User.deleteMany({}),
    CandidateProfile.deleteMany({}),
    Company.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    Notification.deleteMany({}),
    SavedJob.deleteMany({}),
    Report.deleteMany({}),
  ]);

  const adminPass = await User.hashPassword(process.env.SEED_ADMIN_PASSWORD || 'Admin@12345');
  const recruiterPass = await User.hashPassword('Recruiter@123');
  const candidatePass = await User.hashPassword('Student@123');

  // 1. Seed Users
  const admin = await User.create({
    name: process.env.SEED_ADMIN_NAME || 'CareerBridge Admin',
    email: process.env.SEED_ADMIN_EMAIL || 'admin@careerbridge.dev',
    passwordHash: adminPass,
    role: 'Admin',
  });

  const [recruiter1, recruiter2, recruiter3, recruiterPending] = await User.insertMany([
    {
      name: 'Meera Nair',
      email: 'recruiter@novapulse.dev',
      passwordHash: recruiterPass,
      role: 'Recruiter',
    },
    {
      name: 'Rohan Kulkarni',
      email: 'talent@vervestack.dev',
      passwordHash: recruiterPass,
      role: 'Recruiter',
    },
    {
      name: 'Ananya Verma',
      email: 'careers@cloudkite.dev',
      passwordHash: recruiterPass,
      role: 'Recruiter',
    },
    {
      name: 'Siddharth Rao',
      email: 'hiring@pixelcraft.dev',
      passwordHash: recruiterPass,
      role: 'Recruiter',
    },
  ]);

  const [candidate1, candidate2, candidate3] = await User.insertMany([
    {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@student.edu',
      passwordHash: candidatePass,
      role: 'Candidate',
    },
    {
      name: 'Priya Menon',
      email: 'priya.menon@student.edu',
      passwordHash: candidatePass,
      role: 'Candidate',
    },
    {
      name: 'Kabir Joshi',
      email: 'kabir.joshi@student.edu',
      passwordHash: candidatePass,
      role: 'Candidate',
    },
  ]);

  // 2. Seed Candidate Profiles & Sample PDFs
  const aaravPdf = createSamplePdf('seed-aarav-resume.pdf', 'Aarav Sharma');
  const priyaPdf = createSamplePdf('seed-priya-resume.pdf', 'Priya Menon');

  await CandidateProfile.insertMany([
    {
      userId: candidate1._id,
      headline: 'B.Tech CSE Sophomore | Full-Stack MERN Developer',
      personalDetails: {
        phone: '+91 98765 43210',
        city: 'Bengaluru',
        state: 'Karnataka',
        bio: 'Second-year Computer Science undergraduate passionate about building accessible web applications using React, Node.js, Express, and MongoDB.',
        graduationYear: 2028,
      },
      education: [
        {
          institution: 'National Institute of Technology',
          degree: 'B.Tech',
          fieldOfStudy: 'Computer Science & Engineering',
          startYear: 2024,
          endYear: 2028,
          grade: '8.9 CGPA',
          current: true,
        },
      ],
      skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'Git'],
      experience: [
        {
          company: 'Campus Tech Club',
          role: 'Web Development Lead',
          startDate: 'Jan 2025',
          endDate: 'Present',
          current: true,
          description: 'Built event registration portal for 1,200+ college students using React and Express.',
        },
      ],
      resumePath: aaravPdf,
      resumeOriginalName: 'Aarav_Sharma_Resume.pdf',
      resumeUpdatedAt: new Date(),
      portfolioUrl: 'https://aaravsharma.dev',
      githubUrl: 'https://github.com/aarav-sharma-dev',
      linkedinUrl: 'https://linkedin.com/in/aarav-sharma-cse',
    },
    {
      userId: candidate2._id,
      headline: 'Final-Year B.Tech IT | Frontend & UI Engineering',
      personalDetails: {
        phone: '+91 98111 22334',
        city: 'Pune',
        state: 'Maharashtra',
        bio: 'Focused on responsive React interfaces, design systems, and Python data scripts.',
        graduationYear: 2026,
      },
      education: [
        {
          institution: 'Pune Institute of Engineering',
          degree: 'B.Tech',
          fieldOfStudy: 'Information Technology',
          startYear: 2022,
          endYear: 2026,
          grade: '9.1 CGPA',
          current: true,
        },
      ],
      skills: ['React', 'JavaScript', 'Tailwind CSS', 'Figma', 'HTML', 'CSS', 'Git'],
      experience: [],
      resumePath: priyaPdf,
      resumeOriginalName: 'Priya_Menon_CV.pdf',
      resumeUpdatedAt: new Date(),
      githubUrl: 'https://github.com/priya-menon-ui',
    },
    {
      userId: candidate3._id,
      headline: 'Aspiring Data & Backend Engineer',
      personalDetails: {
        city: 'Hyderabad',
        state: 'Telangana',
      },
      skills: ['Python', 'SQL', 'Node.js', 'MongoDB'],
    },
  ]);

  // 3. Seed Fictional Companies (3 Verified, 1 Pending)
  const [novaPulse, verveStack, cloudKite, pixelCraft] = await Company.insertMany([
    {
      ownerId: recruiter1._id,
      companyName: 'NovaPulse Technologies',
      description:
        'NovaPulse Technologies (demo company) builds modern developer productivity tools and cloud workflow software for growing engineering teams.',
      website: 'https://novapulse.example.com',
      location: 'Bengaluru, Karnataka',
      industry: 'SaaS & Developer Tools',
      companySize: '51-200',
      verificationStatus: 'Verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
    },
    {
      ownerId: recruiter2._id,
      companyName: 'VerveStack Labs',
      description:
        'VerveStack Labs (demo company) partners with startups to design resilient web applications, APIs, and student internship bootcamps.',
      website: 'https://vervestack.example.com',
      location: 'Pune, Maharashtra',
      industry: 'Software Engineering',
      companySize: '11-50',
      verificationStatus: 'Verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
    },
    {
      ownerId: recruiter3._id,
      companyName: 'CloudKite Systems',
      description:
        'CloudKite Systems (demo company) delivers scalable cloud infrastructure analytics, DevOps automation, and entry-level engineering programs.',
      website: 'https://cloudkite.example.com',
      location: 'Hyderabad, Telangana',
      industry: 'Cloud & Infrastructure',
      companySize: '201-500',
      verificationStatus: 'Verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
    },
    {
      ownerId: recruiterPending._id,
      companyName: 'PixelCraft Studio',
      description:
        'PixelCraft Studio (demo company awaiting admin review) is a digital product design and frontend consultancy.',
      website: 'https://pixelcraft.example.com',
      location: 'Mumbai, Maharashtra',
      industry: 'Design & Product',
      companySize: '1-10',
      verificationStatus: 'Pending',
    },
  ]);

  // 4. Seed 18 Realistic Jobs & Internships
  const jobTemplates = [
    {
      companyId: novaPulse._id,
      recruiterId: recruiter1._id,
      title: 'Frontend React Intern',
      category: 'Software Development',
      description:
        'Join NovaPulse Technologies to build responsive dashboard interfaces using React, Tailwind CSS, and REST APIs alongside senior UI mentors.',
      responsibilities: [
        'Build reusable React components with clean JSX and Tailwind CSS.',
        'Integrate frontend views with Express REST APIs using Axios.',
        'Participate in code reviews and weekly sprint demos.',
      ],
      requirements: [
        'Strong fundamentals in HTML, CSS, JavaScript, and React.',
        'Familiarity with Git version control.',
      ],
      educationRequirement: 'Pursuing B.Tech / B.E / BCA / MCA',
      skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
      location: 'Bengaluru, India',
      salaryOrStipend: { min: 18000, max: 25000, currency: 'INR', period: 'month', displayText: '₹18,000 - ₹25,000 / month' },
      jobType: 'Internship',
      workMode: 'Hybrid',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(30),
      status: 'Published',
    },
    {
      companyId: novaPulse._id,
      recruiterId: recruiter1._id,
      title: 'Junior Full-Stack MERN Developer',
      category: 'Software Development',
      description:
        'Develop end-to-end product features across MongoDB, Express.js, React, and Node.js in a supportive entry-level engineering team.',
      responsibilities: [
        'Design Mongoose schemas and RESTful API controllers.',
        'Implement responsive React pages and form validation.',
        'Write unit and integration tests for core workflows.',
      ],
      requirements: [
        'Hands-on academic or personal projects in the MERN stack.',
        'Understanding of JWT authentication and REST conventions.',
      ],
      educationRequirement: 'B.Tech / B.E / MCA (2025-2026 Graduates)',
      skills: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB'],
      location: 'Bengaluru, India',
      salaryOrStipend: { min: 500000, max: 750000, currency: 'INR', period: 'year', displayText: '₹5.0 - ₹7.5 LPA' },
      jobType: 'Full-time',
      workMode: 'On-site',
      experienceLevel: 'Fresher',
      fresherFriendly: true,
      deadline: daysFromNow(40),
      status: 'Published',
    },
    {
      companyId: verveStack._id,
      recruiterId: recruiter2._id,
      title: 'Backend Node.js Intern',
      category: 'Backend Engineering',
      description:
        'Work closely with our platform engineers to build scalable Express APIs, database queries, and authentication services.',
      responsibilities: [
        'Build REST API routes with validation and centralized error handling.',
        'Optimize MongoDB indexes and queries.',
      ],
      requirements: ['Basic knowledge of Node.js, Express, and MongoDB.', 'Good debugging skills.'],
      educationRequirement: 'B.Tech / B.Sc CS / MCA Students',
      skills: ['Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'REST API'],
      location: 'Remote',
      salaryOrStipend: { min: 15000, max: 22000, currency: 'INR', period: 'month', displayText: '₹15,000 - ₹22,000 / month' },
      jobType: 'Internship',
      workMode: 'Remote',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(25),
      status: 'Published',
    },
    {
      companyId: verveStack._id,
      recruiterId: recruiter2._id,
      title: 'UI/UX Design Intern',
      category: 'Design & Creative',
      description:
        'Create user flows, wireframes, and accessible web components in Figma while collaborating directly with frontend developers.',
      responsibilities: [
        'Design clean web & mobile layouts for student-focused SaaS products.',
        'Maintain design tokens, typography, and component libraries.',
      ],
      requirements: ['Portfolio or academic work in Figma.', 'Understanding of responsive grids.'],
      educationRequirement: 'Any Design or Engineering Student',
      skills: ['Figma', 'UI Design', 'Wireframing', 'HTML', 'CSS'],
      location: 'Pune, India',
      salaryOrStipend: { min: 12000, max: 18000, currency: 'INR', period: 'month', displayText: '₹12,000 - ₹18,000 / month' },
      jobType: 'Internship',
      workMode: 'Hybrid',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(35),
      status: 'Published',
    },
    {
      companyId: cloudKite._id,
      recruiterId: recruiter3._id,
      title: 'Cloud & DevOps Graduate Trainee',
      category: 'Cloud & DevOps',
      description:
        'Structured graduate training program covering Linux fundamentals, CI/CD pipelines, Docker containers, and cloud monitoring.',
      responsibilities: [
        'Assist in automating deployment pipelines.',
        'Monitor application health and troubleshoot staging environments.',
      ],
      requirements: ['Basic Linux command line knowledge and Git.', 'Interest in cloud platforms.'],
      educationRequirement: 'B.Tech / B.E in CSE / IT / ECE',
      skills: ['Linux', 'Docker', 'Git', 'CI/CD', 'AWS'],
      location: 'Hyderabad, India',
      salaryOrStipend: { min: 450000, max: 600000, currency: 'INR', period: 'year', displayText: '₹4.5 - ₹6.0 LPA' },
      jobType: 'Full-time',
      workMode: 'On-site',
      experienceLevel: 'Fresher',
      fresherFriendly: true,
      deadline: daysFromNow(45),
      status: 'Published',
    },
    {
      companyId: cloudKite._id,
      recruiterId: recruiter3._id,
      title: 'Data Analytics Intern',
      category: 'Data & Analytics',
      description:
        'Analyze product usage metrics, clean datasets using Python and SQL, and build visual dashboards for engineering stakeholders.',
      responsibilities: [
        'Write SQL queries and Python scripts for exploratory data analysis.',
        'Prepare weekly metric summaries.',
      ],
      requirements: ['Proficiency in Python and SQL.', 'Basic statistics knowledge.'],
      educationRequirement: 'B.Tech / B.Sc / Data Science Undergraduates',
      skills: ['Python', 'SQL', 'Pandas', 'Data Visualization', 'Excel'],
      location: 'Remote',
      salaryOrStipend: { min: 16000, max: 20000, currency: 'INR', period: 'month', displayText: '₹16,000 - ₹20,000 / month' },
      jobType: 'Internship',
      workMode: 'Remote',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(28),
      status: 'Published',
    },
    {
      companyId: novaPulse._id,
      recruiterId: recruiter1._id,
      title: 'QA & Test Automation Intern',
      category: 'Quality Assurance',
      description:
        'Learn end-to-end API testing with Postman and automated browser testing while safeguarding product releases.',
      responsibilities: [
        'Write test cases for REST endpoints and UI workflows.',
        'Log reproducible bug reports and verify fixes.',
      ],
      requirements: ['Attention to detail and basic JavaScript or Python knowledge.'],
      educationRequirement: 'B.Tech / BCA / MCA',
      skills: ['Postman', 'JavaScript', 'API Testing', 'Git'],
      location: 'Bengaluru, India',
      salaryOrStipend: { min: 14000, max: 18000, currency: 'INR', period: 'month', displayText: '₹14,000 - ₹18,000 / month' },
      jobType: 'Internship',
      workMode: 'Hybrid',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(22),
      status: 'Published',
    },
    {
      companyId: verveStack._id,
      recruiterId: recruiter2._id,
      title: 'Associate Software Engineer (React)',
      category: 'Software Development',
      description:
        'Own user-facing web modules built with React, Tailwind CSS, and modern state management patterns.',
      responsibilities: [
        'Implement responsive, accessible UI workflows.',
        'Collaborate with backend engineers on API contracts.',
      ],
      requirements: ['6+ months internship or 1 year project experience with React.'],
      educationRequirement: 'B.Tech / B.E / Equivalent Degree',
      skills: ['React', 'JavaScript', 'Tailwind CSS', 'REST API', 'Git'],
      location: 'Pune, India',
      salaryOrStipend: { min: 550000, max: 800000, currency: 'INR', period: 'year', displayText: '₹5.5 - ₹8.0 LPA' },
      jobType: 'Full-time',
      workMode: 'Hybrid',
      experienceLevel: 'Entry Level',
      fresherFriendly: true,
      deadline: daysFromNow(50),
      status: 'Published',
    },
    {
      companyId: cloudKite._id,
      recruiterId: recruiter3._id,
      title: 'Technical Support & Solutions Associate',
      category: 'Customer Engineering',
      description:
        'Help developer customers debug API integrations, analyze logs, and document common solutions.',
      responsibilities: [
        'Reproduce API issues using Postman and curl.',
        'Escalate product defects with clear diagnostics.',
      ],
      requirements: ['Strong communication skills and familiarity with HTTP/REST.'],
      educationRequirement: 'Any Graduate (CS/IT preferred)',
      skills: ['REST API', 'Postman', 'Linux', 'SQL'],
      location: 'Hyderabad, India',
      salaryOrStipend: { min: 380000, max: 520000, currency: 'INR', period: 'year', displayText: '₹3.8 - ₹5.2 LPA' },
      jobType: 'Full-time',
      workMode: 'On-site',
      experienceLevel: 'Fresher',
      fresherFriendly: true,
      deadline: daysFromNow(38),
      status: 'Published',
    },
    {
      companyId: novaPulse._id,
      recruiterId: recruiter1._id,
      title: 'Part-Time Campus Developer Evangelist',
      category: 'Developer Relations',
      description:
        'Flexible part-time role for college students to organize coding workshops, write tutorials, and gather student feedback.',
      responsibilities: [
        'Host 1-2 campus tech sessions per month.',
        'Publish technical blog guides for student builders.',
      ],
      requirements: ['Active in college tech communities.', 'Basic web dev skills.'],
      educationRequirement: 'Currently Enrolled College Student',
      skills: ['JavaScript', 'Git', 'Technical Writing', 'Public Speaking'],
      location: 'Remote',
      salaryOrStipend: { min: 10000, max: 14000, currency: 'INR', period: 'month', displayText: '₹10,000 - ₹14,000 / month' },
      jobType: 'Part-time',
      workMode: 'Remote',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(33),
      status: 'Published',
    },
    {
      companyId: verveStack._id,
      recruiterId: recruiter2._id,
      title: 'Python Backend Developer',
      category: 'Backend Engineering',
      description:
        'Build data processing microservices and REST endpoints using Python, PostgreSQL, and MongoDB.',
      responsibilities: [
        'Design reliable API endpoints and background jobs.',
        'Maintain database migrations and test coverage.',
      ],
      requirements: ['1-2 years experience in Python web frameworks and databases.'],
      educationRequirement: 'B.Tech / M.Tech / MCA',
      skills: ['Python', 'SQL', 'MongoDB', 'Docker', 'Git'],
      location: 'Pune, India',
      salaryOrStipend: { min: 700000, max: 1050000, currency: 'INR', period: 'year', displayText: '₹7.0 - ₹10.5 LPA' },
      jobType: 'Full-time',
      workMode: 'Hybrid',
      experienceLevel: 'Mid Level',
      fresherFriendly: false,
      deadline: daysFromNow(42),
      status: 'Published',
    },
    {
      companyId: cloudKite._id,
      recruiterId: recruiter3._id,
      title: 'Site Reliability Engineer (SRE)',
      category: 'Cloud & DevOps',
      description:
        'Own observability dashboards, incident response runbooks, and Kubernetes cluster scaling.',
      responsibilities: [
        'Improve service uptime and latency metrics.',
        'Automate infrastructure provisioning.',
      ],
      requirements: ['2+ years managing production Linux and container workloads.'],
      educationRequirement: 'B.Tech / B.E in CS or equivalent',
      skills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'Terraform'],
      location: 'Hyderabad, India',
      salaryOrStipend: { min: 1100000, max: 1500000, currency: 'INR', period: 'year', displayText: '₹11.0 - ₹15.0 LPA' },
      jobType: 'Full-time',
      workMode: 'On-site',
      experienceLevel: 'Mid Level',
      fresherFriendly: false,
      deadline: daysFromNow(48),
      status: 'Published',
    },
    {
      companyId: novaPulse._id,
      recruiterId: recruiter1._id,
      title: 'Product Management Intern',
      category: 'Product Management',
      description:
        'Partner with engineering and design leads to conduct user interviews, write product specs, and track feature adoption.',
      responsibilities: [
        'Draft clear PRDs and user stories.',
        'Analyze funnel metrics and user feedback.',
      ],
      requirements: ['Strong analytical thinking and interest in software products.'],
      educationRequirement: 'B.Tech / BBA / MBA Students',
      skills: ['Product Thinking', 'SQL', 'Figma', 'Communication'],
      location: 'Bengaluru, India',
      salaryOrStipend: { min: 20000, max: 25000, currency: 'INR', period: 'month', displayText: '₹20,000 - ₹25,000 / month' },
      jobType: 'Internship',
      workMode: 'Hybrid',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(27),
      status: 'Published',
    },
    {
      companyId: verveStack._id,
      recruiterId: recruiter2._id,
      title: 'Mobile App Development Intern (React Native)',
      category: 'Mobile Development',
      description:
        'Build cross-platform mobile features using React Native and connect them to RESTful backend APIs.',
      responsibilities: [
        'Implement responsive mobile screens and navigation.',
        'Test builds on Android emulators.',
      ],
      requirements: ['Experience with React or React Native and JavaScript.'],
      educationRequirement: 'B.Tech / BCA / MCA Students',
      skills: ['React', 'React Native', 'JavaScript', 'REST API', 'Git'],
      location: 'Remote',
      salaryOrStipend: { min: 15000, max: 20000, currency: 'INR', period: 'month', displayText: '₹15,000 - ₹20,000 / month' },
      jobType: 'Internship',
      workMode: 'Remote',
      experienceLevel: 'Fresher',
      fresherFriendly: true,
      deadline: daysFromNow(36),
      status: 'Published',
    },
    {
      companyId: cloudKite._id,
      recruiterId: recruiter3._id,
      title: 'Cybersecurity Analyst Trainee',
      category: 'Cyber Security',
      description:
        'Assist the security engineering team with vulnerability assessments, dependency audits, and OWASP security reviews.',
      responsibilities: [
        'Run automated security scans and review findings.',
        'Verify secure coding practices in web applications.',
      ],
      requirements: ['Understanding of OWASP Top 10, HTTP, and networking basics.'],
      educationRequirement: 'B.Tech CSE / IT / Cyber Security',
      skills: ['Network Security', 'Linux', 'OWASP', 'Python'],
      location: 'Hyderabad, India',
      salaryOrStipend: { min: 480000, max: 650000, currency: 'INR', period: 'year', displayText: '₹4.8 - ₹6.5 LPA' },
      jobType: 'Full-time',
      workMode: 'Hybrid',
      experienceLevel: 'Entry Level',
      fresherFriendly: true,
      deadline: daysFromNow(44),
      status: 'Published',
    },
    {
      companyId: novaPulse._id,
      recruiterId: recruiter1._id,
      title: 'Part-Time Frontend Code Reviewer',
      category: 'Software Development',
      description:
        'Review student project submissions, provide constructive accessibility and CSS feedback, and mentor interns.',
      responsibilities: [
        'Review 10-15 pull requests weekly.',
        'Share actionable suggestions on HTML, CSS, and React patterns.',
      ],
      requirements: ['Strong grasp of React, Tailwind CSS, and Git workflows.'],
      educationRequirement: 'Any Graduate / Senior Student',
      skills: ['React', 'HTML', 'CSS', 'Tailwind CSS', 'Git'],
      location: 'Remote',
      salaryOrStipend: { min: 18000, max: 24000, currency: 'INR', period: 'month', displayText: '₹18,000 - ₹24,000 / month' },
      jobType: 'Part-time',
      workMode: 'Remote',
      experienceLevel: 'Entry Level',
      fresherFriendly: true,
      deadline: daysFromNow(31),
      status: 'Published',
    },
    {
      companyId: verveStack._id,
      recruiterId: recruiter2._id,
      title: 'Junior Database Engineer (MongoDB)',
      category: 'Backend Engineering',
      description:
        'Design schema models, indexing strategies, and aggregation pipelines for high-traffic web applications.',
      responsibilities: [
        'Create Mongoose models and compound indexes.',
        'Monitor slow queries and optimize data access.',
      ],
      requirements: ['Hands-on experience with MongoDB and Node.js.'],
      educationRequirement: 'B.Tech / MCA',
      skills: ['MongoDB', 'Node.js', 'Express.js', 'SQL'],
      location: 'Pune, India',
      salaryOrStipend: { min: 520000, max: 720000, currency: 'INR', period: 'year', displayText: '₹5.2 - ₹7.2 LPA' },
      jobType: 'Full-time',
      workMode: 'On-site',
      experienceLevel: 'Fresher',
      fresherFriendly: true,
      deadline: daysFromNow(39),
      status: 'Published',
    },
    {
      companyId: pixelCraft._id,
      recruiterId: recruiterPending._id,
      title: 'Draft: Visual Designer Internship',
      category: 'Design & Creative',
      description:
        'Draft listing created by PixelCraft Studio while awaiting administrator company verification.',
      responsibilities: ['Create marketing graphics and web UI assets.'],
      requirements: ['Figma and typography basics.'],
      educationRequirement: 'Any Student',
      skills: ['Figma', 'Illustrator', 'UI Design'],
      location: 'Mumbai, India',
      salaryOrStipend: { min: 10000, max: 15000, currency: 'INR', period: 'month', displayText: '₹10,000 - ₹15,000 / month' },
      jobType: 'Internship',
      workMode: 'Remote',
      experienceLevel: 'No Experience Required',
      fresherFriendly: true,
      deadline: daysFromNow(30),
      status: 'Draft',
    },
  ];

  const createdJobs = await Job.insertMany(jobTemplates);

  // 5. Seed Sample Applications with realistic timelines & interview schedule
  const frontendInternJob = createdJobs[0];
  const mernJob = createdJobs[1];
  const backendInternJob = createdJobs[2];

  const app1 = await Application.create({
    jobId: frontendInternJob._id,
    candidateId: candidate1._id,
    resumeSnapshot: { path: aaravPdf, originalName: 'Aarav_Sharma_Resume.pdf' },
    coverLetter:
      'I have built full-stack React & Express projects in college and would love to contribute to NovaPulse.',
    status: 'Interview Scheduled',
    recruiterNotes: 'Strong React + Git fundamentals. Schedule technical round.',
    statusHistory: [
      {
        previousStatus: null,
        newStatus: 'Applied',
        updatedBy: candidate1._id,
        updatedByRole: 'Candidate',
        note: 'Application submitted by candidate.',
        timestamp: daysFromNow(-4),
      },
      {
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        updatedBy: recruiter1._id,
        updatedByRole: 'Recruiter',
        note: 'Resume shortlisted for engineering review.',
        timestamp: daysFromNow(-3),
      },
      {
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        updatedBy: recruiter1._id,
        updatedByRole: 'Recruiter',
        note: 'Great fit on core frontend skills.',
        timestamp: daysFromNow(-2),
      },
      {
        previousStatus: 'Shortlisted',
        newStatus: 'Interview Scheduled',
        updatedBy: recruiter1._id,
        updatedByRole: 'Recruiter',
        note: 'Online interview scheduled.',
        timestamp: daysFromNow(-1),
      },
    ],
    interviewDetails: {
      date: daysFromNow(3).toISOString().split('T')[0],
      time: '11:00 AM IST',
      mode: 'Online',
      meetingLinkOrLocation: 'https://meet.example.com/novapulse-frontend-round1',
      instructions: 'Please keep your React project repository ready to walk through.',
      scheduledAt: daysFromNow(-1),
      scheduledBy: recruiter1._id,
    },
    appliedAt: daysFromNow(-4),
  });

  const app2 = await Application.create({
    jobId: backendInternJob._id,
    candidateId: candidate1._id,
    resumeSnapshot: { path: aaravPdf, originalName: 'Aarav_Sharma_Resume.pdf' },
    coverLetter: 'Excited about building Express.js APIs and MongoDB schemas with VerveStack Labs.',
    status: 'Under Review',
    recruiterNotes: 'Good Node.js + MongoDB match.',
    statusHistory: [
      {
        previousStatus: null,
        newStatus: 'Applied',
        updatedBy: candidate1._id,
        updatedByRole: 'Candidate',
        note: 'Application submitted by candidate.',
        timestamp: daysFromNow(-2),
      },
      {
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        updatedBy: recruiter2._id,
        updatedByRole: 'Recruiter',
        note: 'Your application is currently being reviewed by our backend team.',
        timestamp: daysFromNow(-1),
      },
    ],
    appliedAt: daysFromNow(-2),
  });

  await Application.create({
    jobId: mernJob._id,
    candidateId: candidate2._id,
    resumeSnapshot: { path: priyaPdf, originalName: 'Priya_Menon_CV.pdf' },
    coverLetter: 'Passionate about React and Tailwind UI systems.',
    status: 'Applied',
    statusHistory: [
      {
        previousStatus: null,
        newStatus: 'Applied',
        updatedBy: candidate2._id,
        updatedByRole: 'Candidate',
        note: 'Application submitted by candidate.',
        timestamp: daysFromNow(-1),
      },
    ],
    appliedAt: daysFromNow(-1),
  });

  // 6. Seed Saved Jobs
  await SavedJob.insertMany([
    { candidateId: candidate1._id, jobId: createdJobs[4]._id },
    { candidateId: candidate1._id, jobId: createdJobs[7]._id },
  ]);

  // 7. Seed Notifications
  await Notification.insertMany([
    {
      recipientId: candidate1._id,
      title: 'Interview Scheduled',
      message: `Your Online interview for "Frontend React Intern" at NovaPulse Technologies is scheduled for ${app1.interviewDetails.date} at 11:00 AM IST.`,
      notificationType: 'InterviewScheduled',
      relatedEntityId: app1._id,
      link: `/candidate/applications/${app1._id}`,
    },
    {
      recipientId: candidate1._id,
      title: 'Application Under Review',
      message: 'Your application for "Backend Node.js Intern" is now Under Review.',
      notificationType: 'StatusUpdated',
      relatedEntityId: app2._id,
      link: `/candidate/applications/${app2._id}`,
    },
    {
      recipientId: recruiter1._id,
      title: 'New Candidate Application',
      message: 'Priya Menon applied for Junior Full-Stack MERN Developer.',
      notificationType: 'ApplicationSubmitted',
      link: '/recruiter/applicants',
    },
    {
      recipientId: admin._id,
      title: 'Company Verification Pending',
      message: 'PixelCraft Studio is waiting for administrator verification review.',
      notificationType: 'CompanyVerification',
      relatedEntityId: pixelCraft._id,
      link: '/admin/companies',
    },
  ]);

  // 8. Seed a sample Report for Admin moderation demo
  await Report.create({
    reporterId: candidate3._id,
    jobId: createdJobs[9]._id,
    reason: 'Other',
    description: 'Sample demonstration report: verifying how administrators review and dismiss or moderate reported listings.',
    status: 'Pending',
  });

  console.log('Seed completed successfully!');
  console.log('-------------------------------------------');
  console.log('Demo Accounts:');
  console.log(`Admin:     ${admin.email} / ${process.env.SEED_ADMIN_PASSWORD || 'Admin@12345'}`);
  console.log(`Recruiter: ${recruiter1.email} / Recruiter@123 (Verified: NovaPulse Technologies)`);
  console.log(`Recruiter: ${recruiterPending.email} / Recruiter@123 (Pending: PixelCraft Studio)`);
  console.log(`Candidate: ${candidate1.email} / Student@123`);
  console.log('-------------------------------------------');

  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
