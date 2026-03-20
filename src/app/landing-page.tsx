import Link from "next/link";
import { Zap, Shield, BarChart3, Layers, RefreshCw, FileText, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-0 overflow-x-hidden">
      <nav className="border-b border-border px-12 py-4 flex items-center justify-between sticky top-0 bg-bg-0/80 backdrop-blur-sm z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
            <Zap size={14} className="text-bg-0" />
          </div>
          <span className="font-display font-extrabold text-[17px] tracking-tight">CodeSentinel</span>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="btn-ghost text-sm py-2">Sign In</Link>
          <Link href="/login" className="btn-primary text-sm py-2">Get Started</Link>
        </div>
      </nav>
      <section className="text-center px-12 pt-24 pb-16 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-accent/8 border border-accent/20 rounded-full px-4 py-1.5 text-xs font-semibold text-accent mb-8">
          <Zap size={11} /> Powered by Advanced ML Models
        </div>
        <h1 className="font-display font-extrabold text-[52px] leading-[1.1] tracking-[-1.5px] mb-6">
          Enterprise-Grade<br />
          <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">Static Code Analysis</span><br />
          for Modern Teams
        </h1>
        <p className="text-lg text-txt-2 leading-relaxed max-w-xl mx-auto mb-10">
          Detect vulnerabilities, logic flaws, and security issues across your codebase with AI-powered analysis.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/login" className="btn-primary py-3 px-7 text-base">Start Free Trial <ArrowRight size={16} /></Link>
          <Link href="/login" className="btn-secondary py-3 px-7 text-base">View Live Demo</Link>
        </div>
      </section>
      <div className="grid grid-cols-4 border-y border-border bg-bg-1">
        {[{value:"2.4M+",label:"Vulnerabilities Found"},{value:"500+",label:"Enterprise Customers"},{value:"99.2%",label:"Detection Accuracy"},{value:"18ms",label:"Avg Scan Latency"}].map((s) => (
          <div key={s.label} className="text-center py-10 border-r border-border last:border-0">
            <p className="font-display font-extrabold text-4xl text-accent mb-1">{s.value}</p>
            <p className="text-sm text-txt-2">{s.label}</p>
          </div>
        ))}
      </div>
      <section className="px-12 py-20 max-w-6xl mx-auto">
        <h2 className="font-display font-bold text-3xl text-center mb-12">Everything your security team needs</h2>
        <div className="grid grid-cols-3 gap-5">
          {[
            {icon:Shield,title:"SAST & Logic Flow",desc:"Deep static analysis covering SQL injection, XSS, buffer overflows, and business logic vulnerabilities."},
            {icon:Zap,title:"ML-Powered Detection",desc:"Custom models trained on millions of patterns. Finance, Healthcare, and General Security models."},
            {icon:BarChart3,title:"Rich Visualizations",desc:"Control flow graphs, data flow diagrams, and interactive dashboards."},
            {icon:Layers,title:"Multi-Tenant Spaces",desc:"Organize repos into isolated spaces with role-based access control."},
            {icon:RefreshCw,title:"CI/CD Integration",desc:"Block PRs on critical findings. GitHub Actions, Jenkins, GitLab CI support."},
            {icon:FileText,title:"Compliance Reports",desc:"Auto-generated reports for SOC 2, ISO 27001, OWASP Top 10."},
          ].map((f) => (
            <div key={f.title} className="card-base p-6 hover:border-border-2 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <f.icon size={20} className="text-accent" />
              </div>
              <h3 className="font-display font-bold text-[15px] mb-2">{f.title}</h3>
              <p className="text-sm text-txt-2 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="text-center px-12 py-20 border-t border-border">
        <h2 className="font-display font-bold text-3xl mb-3">Ready to secure your codebase?</h2>
        <p className="text-txt-2 mb-8">Start your 14-day free trial. No credit card required.</p>
        <Link href="/login" className="btn-primary py-3 px-8 text-base">Get Started Free</Link>
      </section>
    </div>
  );
}
