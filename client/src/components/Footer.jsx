import { Link } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';
import Logo from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#142D5E] text-blue-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo light size="md" showTagline />
            <p className="mt-4 text-sm leading-relaxed text-blue-100/80">
              A student-first career and internship portal connecting undergraduates, freshers, and
              verified employers through transparent skill matching and live application tracking.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Explore
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-white">
                  Find Jobs
                </Link>
              </li>
              <li>
                <Link to="/internships" className="hover:text-white">
                  Browse Internships
                </Link>
              </li>
              <li>
                <Link to="/companies" className="hover:text-white">
                  Verified Companies
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white">
                  About CareerBridge
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Portals
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/register" className="hover:text-white">
                  Candidate Registration
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Employer Onboarding
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-white">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Contact & Trust
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-blue-100/85">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-blue-300" />
                <span>support@careerbridge.dev</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-blue-300" />
                <span>Campus Innovation Hub, India</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Verified Employer Screening</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-blue-100/70 sm:flex-row">
          <p>© {new Date().getFullYear()} CareerBridge. Built with the MERN Stack.</p>
          <p>Capstone Project — Job & Internship Portal</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
