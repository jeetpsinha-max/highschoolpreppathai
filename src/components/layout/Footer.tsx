import { Link } from "react-router-dom";
import { GraduationCap, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="on-navy bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-10 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <Link to="/" className="flex min-h-11 items-center gap-2 md:min-h-0">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
              <span className="font-display text-2xl font-bold">PrepPath</span>
            </Link>
            <p className="text-sm text-primary-foreground/80 max-w-xs">
              Helping students discover their perfect high school match with school data and AI tools.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h2 className="mb-3 text-lg font-bold">Explore</h2>
            <ul className="text-sm md:space-y-1 text-primary-foreground/80">
              <li><Link to="/schools" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">Find Schools</Link></li>
              <li><Link to="/sports-rankings" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">Sports Rankings</Link></li>
              <li><Link to="/ai-tools" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">AI Tools</Link></li>
              <li><Link to="/about" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">About Us</Link></li>
            </ul>
          </div>

          {/* AI Tools */}
          <div>
            <h2 className="mb-3 text-lg font-bold">AI Tools</h2>
            <ul className="text-sm md:space-y-1 text-primary-foreground/80">
              <li><Link to="/ai-tools/school-matcher" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">School Matcher</Link></li>
              <li><Link to="/ai-tools/interview" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">Interview Coach</Link></li>
              <li><Link to="/ai-tools/ssat" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">SSAT Practice</Link></li>
              <li><Link to="/ai-tools/assistant" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">Application Assistant</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 md:col-span-1">
            <h2 className="mb-3 text-lg font-bold">Get in touch</h2>
            <ul className="text-sm md:space-y-1 text-primary-foreground/80">
              <li>
                <Link to="/contact" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">Contact us</Link>
              </li>
              <li>
                <Link to="/pilot-program" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">Join the pilot</Link>
              </li>
              <li>
                <Link to="/beta-for-schools" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">Beta for schools</Link>
              </li>
              <li className="flex items-center gap-2 md:pt-1">
                <Mail className="h-4 w-4 shrink-0" />
                <a href="mailto:jeetpsinha@gmail.com" className="inline-flex min-h-11 items-center underline-offset-4 md:min-h-0 md:py-1 hover:text-white hover:underline">
                  jeetpsinha@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 md:mt-12 pt-6 md:pt-8 border-t border-primary-foreground/20 flex flex-col md:flex-row justify-between items-center gap-3 text-sm text-primary-foreground/80">
          <p>© {new Date().getFullYear()} PrepPath AI. All rights reserved.</p>
          <p className="text-xs">Built with care for students &amp; families.</p>
        </div>
      </div>
    </footer>
  );
}
