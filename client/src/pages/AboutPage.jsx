import { Link } from 'react-router-dom';
import { ShieldCheck, Target, FileText, Users, ArrowRight } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';

export function AboutPage() {
  return (
    <PublicLayout>
      <section className="bg-gradient-to-br from-[#142D5E] to-[#2563EB] py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">About CareerBridge</h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-blue-100">
            Your Career. Your Opportunity. Built on the MERN stack to help college students and
            freshers discover verified internships and entry-level roles with complete transparency.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            {
              icon: Target,
              title: 'Transparent Rule-Based Skill Matching',
              desc: 'CareerBridge compares the exact skills on your candidate profile with each job listing’s required skills and displays a clear percentage, matched skills, and missing skills—never guesswork.',
            },
            {
              icon: ShieldCheck,
              title: 'Admin-Verified Employers',
              desc: 'Every newly registered company starts with a Pending verification status. Only administrators can approve companies before they publish live jobs, protecting student applicants.',
            },
            {
              icon: FileText,
              title: 'Secure Resume Authorization',
              desc: 'Candidate PDF resumes are stored outside public static folders and streamed only to the candidate, administrators, or recruiters who received an application from that candidate.',
            },
            {
              icon: Users,
              title: 'Three Dedicated Role Portals',
              desc: 'Candidates track readiness and timelines, Recruiters manage jobs and schedule interviews, and Administrators verify employers and moderate reports.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-lg font-bold text-[#142D5E]">{card.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{card.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center gap-4">
          <Link to="/jobs" className="btn-primary">
            Explore Jobs & Internships <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/register" className="btn-secondary">
            Create an Account
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}

export default AboutPage;
