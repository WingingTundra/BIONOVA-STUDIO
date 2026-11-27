import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mic, FileText, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { HexField } from '@/components/HexField'
import { SectionHeading } from '@/components/SectionHeading'
import { pillars } from '@/data/site'
import { useContent } from '@/context/ContentContext'
import { research } from '@/data/research'
import { episodes } from '@/data/podcasts'
import { courses } from '@/data/courses'
import { saveLead, validateEmail } from '@/lib/auth'
import { notes } from '@/data/novanotes'

export default function Home() {
  const { content } = useContent()
  const site = content.site
  const [email, setEmail] = useState('')
  const [lead, setLead] = useState({ name: '', phone: '', goal: '' })
  const latestEpisode = episodes[0]

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className="bio-grid border-b">
        <div className="container-x grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="font-latin mb-6 inline-flex items-center gap-3 border border-primary/30 bg-accent px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-accent-foreground">
              <span className="h-2 w-2 bg-primary" />
              MEDICAL RESEARCH & EDUCATION PLATFORM
            </p>
            <h1 className="text-5xl leading-[1.25] text-navy md:text-7xl">
              {site.name}
              <span className="font-latin mt-2 block text-3xl font-bold tracking-tight text-primary md:text-4xl">
                {site.nameEn}
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-lg text-muted-foreground">{site.description}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" className="font-bold">
                <Link to="/research">
                  آخرین خبرهای پژوهشی
                  <ArrowLeft className="ms-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-navy font-bold text-navy hover:bg-navy hover:text-white">
                <Link to="/about">درباره بایونوا</Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="clip-corner relative z-10 aspect-[5/6] bg-navy p-6 md:aspect-square lg:aspect-[5/6]">
              <HexField />
              <div className="absolute inset-x-0 bottom-0 bg-navy px-6 pb-6 pt-4 text-white">
                <div>
                  <p className="font-latin text-xs uppercase tracking-[0.3em] text-violet-300">
                    Research · Learn · Grow
                  </p>
                  <p className="mt-1 text-lg font-bold">{site.tagline}</p>
                </div>
              </div>
            </div>
            <div className="absolute -start-3 -top-3 z-0 h-full w-full border-2 border-primary" />
          </div>
        </div>
      </section>

      {/* ───────── Pillars ───────── */}
      <section className="container-x py-20 md:py-28">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <SectionHeading kicker="What we do" title="بایونوا چه می‌کند؟" />
          <p className="max-w-md text-muted-foreground">
            پنج بخش اصلی که یک مسیر کامل از «خبر علمی» تا «آمادگی آزمون» را می‌سازند.
          </p>
        </div>

        <div className="grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-6">
          {pillars.map((p, i) => (
            <Link
              key={p.to}
              to={p.to}
              className={`group relative flex flex-col justify-between gap-10 bg-white p-7 transition-colors hover:bg-navy hover:text-white ${
                i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
              }`}
            >
              <span className="font-latin text-sm font-bold text-primary group-hover:text-violet-300">
                {p.no}
              </span>
              <div>
                <h3 className="text-xl">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground group-hover:text-white/70">{p.text}</p>
              </div>
              <ArrowLeft className="absolute end-6 top-6 h-5 w-5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── About strip ───────── */}
      <section className="border-y bg-secondary/60">
        <div className="container-x grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading kicker="Identity" title="هویت و ماموریت" />
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="border-t-4 border-primary pt-4">
              <h3 className="mb-2 text-lg text-navy">ماموریت</h3>
              <p className="text-sm text-muted-foreground">{site.mission}</p>
            </div>
            <div className="border-t-4 border-navy pt-4">
              <h3 className="mb-2 text-lg text-navy">چشم‌انداز</h3>
              <p className="text-sm text-muted-foreground">{site.vision}</p>
              <Link to="/about" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
                بیشتر بخوانید <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Research + Podcast ───────── */}
      <section className="container-x grid gap-14 py-20 md:py-28 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="mb-8 flex items-end justify-between">
            <SectionHeading kicker="Research Alert" title="تازه‌ترین خبرهای پژوهشی" />
            <Link to="/research" className="hidden text-sm font-bold text-primary sm:block">
              همه خبرها
            </Link>
          </div>
          <div className="divide-y border-y">
            {research.slice(0, 3).map((r) => (
              <article key={r.id} className="group py-6">
                <div className="mb-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="bg-accent px-2 py-0.5 font-semibold text-accent-foreground">{r.category}</span>
                  <span>{r.date}</span>
                </div>
                <h3 className="text-lg text-navy group-hover:text-primary">{r.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{r.summary}</p>
              </article>
            ))}
          </div>
        </div>

        <aside className="bg-navy p-8 text-white">
          <p className="font-latin mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
            <Mic className="h-4 w-4" /> Latest Episode
          </p>
          <p className="text-sm text-white/60">قسمت {latestEpisode.no.toLocaleString('fa-IR')}</p>
          <h3 className="mt-1 text-2xl leading-snug">{latestEpisode.title}</h3>
          <p className="mt-3 text-sm text-white/70">{latestEpisode.description}</p>
          <div className="mt-6 flex items-center gap-4 text-xs text-white/60">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {latestEpisode.duration}
            </span>
            <span>{latestEpisode.date}</span>
          </div>
          <Button asChild className="mt-8 w-full font-bold">
            <Link to="/podcasts">همه قسمت‌ها</Link>
          </Button>
        </aside>
      </section>

      {/* ───────── Courses ───────── */}
      <section className="bg-navy text-white">
        <div className="container-x py-20 md:py-28">
          <div className="mb-12 flex items-end justify-between">
            <SectionHeading kicker="Courses & Services" title="دوره‌ها و خدمات" light />
            <Link to="/courses" className="hidden text-sm font-bold text-violet-300 sm:block">
              مشاهده همه
            </Link>
          </div>
          <div className="grid gap-px bg-white/15 md:grid-cols-2 lg:grid-cols-4">
            {courses.map((c) => (
              <div key={c.id} className="flex flex-col justify-between gap-8 bg-navy p-6">
                <div>
                  <span className="font-latin text-[11px] font-semibold uppercase tracking-widest text-violet-300">
                    {c.level} · {c.format}
                  </span>
                  <h3 className="mt-3 text-lg">{c.title}</h3>
                </div>
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span>{c.duration}</span>
                  <span className="bg-primary px-2 py-0.5 font-semibold text-white">{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── NovaNotes preview ───────── */}
      <section className="container-x py-20 md:py-28">
        <div className="mb-10 flex items-end justify-between">
          <SectionHeading kicker="NovaNotes" title="جدیدترین جزوات" />
          <Link to="/novanotes" className="hidden text-sm font-bold text-primary sm:block">
            همه جزوات
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {notes.slice(0, 3).map((n) => (
            <Link
              key={n.id}
              to="/novanotes"
              className="group flex gap-5 border p-5 transition-colors hover:border-primary"
            >
              <div className="flex h-24 w-20 shrink-0 items-center justify-center bg-navy text-violet-300">
                <FileText className="h-8 w-8" />
              </div>
              <div>
                <p className="text-xs font-semibold text-primary">{n.subject}</p>
                <h3 className="mt-1 text-base text-navy group-hover:text-primary">{n.title}</h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  {n.pages.toLocaleString('fa-IR')} صفحه · {n.level}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── Lead capture ───────── */}
      <section className="border-t bg-accent">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div><p className="font-latin text-xs font-bold uppercase tracking-[0.2em] text-primary">START YOUR PATH</p><h2 className="mt-2 text-2xl text-navy md:text-3xl">مسیر مناسب شما را پیدا کنیم</h2><p className="mt-2 text-muted-foreground">برای دریافت پیشنهاد دوره و خبرهای علمی، اطلاعات کوتاه خود را ثبت کنید.</p></div>
          <form className="grid gap-3 border bg-white p-5 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); if (!lead.name || !validateEmail(email) || !lead.phone) return toast.error('نام، ایمیل معتبر و موبایل را کامل کنید.'); saveLead({ ...lead, email: email.trim().toLowerCase(), source: 'landing-home', createdAt: new Date().toISOString() }); toast.success('اطلاعات شما ثبت شد؛ به‌زودی با شما تماس می‌گیریم.'); setLead({ name: '', phone: '', goal: '' }); setEmail('') }}><Input placeholder="نام و نام خانوادگی" value={lead.name} onChange={e => setLead({ ...lead, name: e.target.value })} required /><Input dir="ltr" type="email" placeholder="ایمیل" value={email} onChange={e => setEmail(e.target.value)} required /><Input dir="ltr" inputMode="tel" placeholder="شماره موبایل" value={lead.phone} onChange={e => setLead({ ...lead, phone: e.target.value })} required /><Input placeholder="هدف شما (مثلاً آمادگی آزمون)" value={lead.goal} onChange={e => setLead({ ...lead, goal: e.target.value })} /><Button type="submit" className="font-bold sm:col-span-2">دریافت پیشنهاد اختصاصی</Button><p className="text-[11px] text-muted-foreground sm:col-span-2">اطلاعات شما فقط برای ارتباط درباره خدمات بایونوا استفاده می‌شود.</p></form>
        </div>
      </section>
    </>
  )
}
