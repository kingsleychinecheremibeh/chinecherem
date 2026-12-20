import { Reveal } from "@/components/Reveal";
import { CopyEmail } from "@/components/CopyEmail";
import { NowPlaying } from "@/components/NowPlaying";
import { LiveFeed } from "@/components/LiveFeed";
import { ThemeToggle } from "@/components/ThemeToggle";
import { site, about, projects, education } from "@/lib/site";

const link = "underline decoration-line underline-offset-4 transition-colors hover:decoration-accent";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-muted">{children}</h2>;
}

export default function Home() {
  return (
    <div className="mx-auto max-w-xl px-6">
      <header className="flex items-center justify-between py-6 font-mono text-xs text-muted">
        <a href="#main" className="text-sm text-foreground">
          {site.name.toLowerCase()}.dev
        </a>
        <ThemeToggle />
      </header>

      <main id="main" className="pb-16">
        {/* Intro */}
        <section className="pb-12 pt-10 sm:pt-16">
          <Reveal>
            {site.available && (
              <p className="mb-5 flex items-center gap-2 font-mono text-xs text-muted">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                Available for work · {site.location}
              </p>
            )}
            <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">{site.name}.</h1>
            <p className="mt-4 text-muted">{site.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
              <a href={site.links.github} target="_blank" rel="noreferrer" className={link}>GitHub</a>
              <a href={site.links.linkedin} target="_blank" rel="noreferrer" className={link}>LinkedIn</a>
              <a href={site.links.whatsapp} target="_blank" rel="noreferrer" className={link}>WhatsApp</a>
              <a href={`mailto:${site.email}`} className={link}>Email</a>
              <a href={site.links.cv} className={link}>CV</a>
            </div>
          </Reveal>
          <Reveal delay={150} className="mt-6">
            <NowPlaying />
          </Reveal>
        </section>

        {/* About */}
        <section className="py-8">
          <SectionLabel>About</SectionLabel>
          <Reveal className="space-y-4 leading-relaxed">
            {about.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="text-sm text-muted">{education}</p>
          </Reveal>
        </section>

        {/* Work */}
        <section id="work" className="py-8">
          <SectionLabel>Work</SectionLabel>
          <Reveal>
            <ul className="space-y-3">
              {projects.map((p) => (
                <li key={p.title}>
                  <p>
                    {p.logo && (
                      <span
                        aria-hidden
                        className="mr-2 inline-block h-5 w-5 bg-current align-[-4px]"
                        style={{ mask: `url(${p.logo}) center / contain no-repeat`, WebkitMask: `url(${p.logo}) center / contain no-repeat` }}
                      />
                    )}
                    {p.href ? (
                      <a href={p.href} target="_blank" rel="noreferrer" className={`font-medium ${link}`}>
                        {p.title}
                      </a>
                    ) : (
                      <span className="font-medium">{p.title}</span>
                    )}
                    <span className="text-muted"> · {p.tagline}</span>
                    {p.note && <span className="font-mono text-xs text-accent"> {p.note}</span>}
                    {p.live && (
                      <span className="ml-2">
                        <LiveFeed id={p.live} />
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Contact */}
        <section id="contact" className="py-8">
          <SectionLabel>Get in touch</SectionLabel>
          <Reveal>
            <p className="mb-4 text-muted">Open to backend and full-stack roles, and freelance builds.</p>
            <CopyEmail email={site.email} />
          </Reveal>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 font-mono text-xs text-muted">
        <span>© {site.fullName}</span>
        <a href="#main" className="hover:text-foreground">Back to top ↑</a>
      </footer>
    </div>
  );
}
