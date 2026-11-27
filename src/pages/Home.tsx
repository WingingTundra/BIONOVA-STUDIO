import {HomeExperience} from '@/components/HomeExperience'
import {CourseCard} from '@/components/CourseCard'
import {podcastDuration,persianDateLabel} from '@/lib/mediaPresentation'
import {apiJson} from '@/lib/api'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mic, FileText, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SectionHeading } from '@/components/SectionHeading'
import { useContent } from '@/context/ContentContext'
import { episodes } from '@/data/podcasts'
import { validateEmail } from '@/lib/auth'

export default function Home() {
  const { content } = useContent()
  const site = content.site
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [lead, setLead] = useState({ name: '', phone: '', goal: '' })

  const latestEpisode: any =
    content.media.find((item) => item.type === 'podcast' && item.published) ||
    episodes[0]

  const homeNews =
    content.researchArticles && content.researchArticles.length > 0
      ? content.researchArticles.filter((a: any) => a.status === 'published').slice(0, 3)
      : content.media.filter((item: any) => item.type === 'news' && item.published).slice(0, 3)

  return (
    <div className="nova-home">
      <HomeExperience />

      {/* ───────── About strip ───────── */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-secondary/60 dark:bg-slate-900/40">
        <div className="container-x grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading kicker="Identity" title="هویت و رسالت بایونوا" />
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="border-t-4 border-primary pt-4">
              <h3 className="mb-2 text-lg font-bold text-navy dark:text-white">ماموریت ما</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {site.mission || 'ارتقای سطح علمی و پژوهشی دانشجویان علوم پزشکی از طریق آموزش‌های مهارت‌محور، راهنمایی تخصصی و دسترسی به منابع استاندارد جهانی.'}
              </p>
            </div>
            <div className="border-t-4 border-navy dark:border-primary pt-4">
              <h3 className="mb-2 text-lg font-bold text-navy dark:text-white">چشم‌انداز</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {site.vision || 'تبدیل شدن به مرجع اول آموزش‌های پژوهشی و توانمندسازی دانشگاهی در حوزه‌ی علوم پزشکی و سلامت در سطح کشور و منطقه.'}
              </p>
              <Link to="/about" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
                آشنایی بیشتر با تیم ما <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Research + Podcast ───────── */}
      <section className="container-x grid gap-14 py-20 md:py-28 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="mb-8 flex items-end justify-between">
            <SectionHeading kicker="Research Alert" title="ریسرچ‌الرت؛ تازه‌های پژوهش پزشکی" />
            <Link to="/research" className="hidden text-sm font-bold text-primary sm:block">
              مشاهده آرشیو پژوهشی
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {homeNews.length === 0 ? <div className="flex min-h-48 flex-col items-center justify-center gap-3 px-6 py-10 text-center"><p className="text-sm text-muted-foreground">هنوز خبر پژوهشی منتشر نشده است.</p><Link to="/research" className="text-sm font-bold text-primary">مشاهده صفحه ریسرچ الرت</Link></div> : homeNews.slice(0, 3).map((r: any) => (
              <Link to={`/research/${r.id}`} key={r.id} className="group block py-6">
                <div className="mb-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="bg-accent px-2 py-0.5 font-semibold text-accent-foreground">{r.category || 'پژوهش بالینی'}</span>
                  <span>{r.createdAt ? new Date(r.createdAt).toLocaleDateString('fa-IR') : '۱۴۰۳/۰۸/۰۱'}</span>
                </div>
                <h3 className="text-lg font-bold text-navy dark:text-white group-hover:text-primary transition-colors">{r.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{r.description || r.summary}</p>
              </Link>
            ))}
          </div>
        </div>

        {content.media.some(item => item.type === 'podcast' && item.published) && <aside className="bg-navy dark:bg-slate-900 border border-transparent dark:border-slate-800 p-8 text-white rounded-2xl">
          <p className="font-latin mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
            <Mic className="h-4 w-4" /> Bionova Podcast
          </p>
          <p className="text-sm text-white/60">قسمت {(latestEpisode?.episodeNumber || latestEpisode?.no || 1).toLocaleString('fa-IR')}</p>
          <h3 className="mt-1 text-2xl font-bold leading-snug">{latestEpisode?.title}</h3>
          <p className="mt-3 text-sm text-white/70">{latestEpisode?.description}</p>
          <div className="mt-6 flex items-center gap-4 text-xs text-white/60">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {podcastDuration(latestEpisode) || 'مدت ثبت نشده'}
            </span>
            <span>{persianDateLabel(latestEpisode?.createdAt)}</span>
          </div>
          <Button asChild className="mt-8 w-full font-bold">
            <Link to="/podcasts">شنیدن همه قسمت‌ها</Link>
          </Button>
        </aside>}
      </section>

      {/* ───────── Courses ───────── */}
      {content.courses.length > 0 && <section className="bg-navy dark:bg-slate-950 text-white border-y border-slate-800">
        <div className="container-x py-20 md:py-28">
          <div className="mb-12 flex items-end justify-between">
            <SectionHeading kicker="Academy & Bootcamps" title="دوره‌های فشرده و دوره‌های تخصصی" light />
            <Link to="/courses" className="hidden text-sm font-bold text-violet-300 sm:block">
              مشاهده همه دوره‌ها
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {content.courses.slice(0,4).map(c=><CourseCard key={c.id} course={c}/>)}
          </div>
        </div>
      </section>}

      {/* ───────── NovaNotes preview ───────── */}
      <section className="container-x py-20 md:py-28">
        <div className="mb-10 flex items-end justify-between">
          <SectionHeading kicker="NovaNotes" title="نوانوت؛ جزوات و خلاصه‌درس‌های هوشمند" />
          <Link to="/novanotes" className="hidden text-sm font-bold text-primary sm:block">
            مشاهده همه نوانوت‌ها
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {content.notes.slice(0, 3).map((n) => (
            <Link
              key={n.id}
              to="/novanotes"
              className="group flex gap-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors hover:border-primary rounded-xl"
            >
              <div className="flex h-24 w-20 shrink-0 items-center justify-center bg-navy dark:bg-slate-800 text-violet-300 rounded-lg">
                <FileText className="h-8 w-8" />
              </div>
              <div>
                <p className="text-xs font-semibold text-primary">{n.subject}</p>
                <h3 className="mt-1 text-base font-bold text-navy dark:text-white group-hover:text-primary transition-colors">{n.title}</h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  {n.pages.toLocaleString('fa-IR')} صفحه · {n.level}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── Lead capture ───────── */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-accent dark:bg-slate-900/60">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="font-latin text-xs font-bold uppercase tracking-[0.2em] text-primary">
              START YOUR RESEARCH JOURNEY
            </p>
            <h2 className="mt-2 text-2xl font-bold text-navy dark:text-white md:text-3xl">
              مشاوره و نقشه راه اختصاصی شما در بایونوا
            </h2>
            <p className="mt-2 text-muted-foreground">
              اگر نمی‌دانید از کدام دوره یا مهارت پژوهشی شروع کنید، اطلاعات خود را ثبت کنید تا تیم بایونوا بهترین مسیر را به شما پیشنهاد دهد.
            </p>
          </div>
          <form
            className="grid gap-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:grid-cols-2 rounded-xl"
            onSubmit={async (event) => {
              event.preventDefault()
              if (submitting) return
              if (!lead.name.trim() || !validateEmail(email.trim()) || !lead.phone.trim())
                return toast.error('نام، ایمیل معتبر و موبایل را کامل کنید.')
              setSubmitting(true)
              try { await apiJson('/api/contact/messages', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject:'درخواست مشاوره صفحه نخست',message:lead.goal||'درخواست تماس برای مشاوره',
                ...lead,
                email: email.trim().toLowerCase(),
                source: 'landing-home',
                createdAt: new Date().toISOString(),
              })})
              toast.success('اطلاعات شما ثبت شد؛ به‌زودی با شما تماس می‌گیریم.')
              setLead({ name: '', phone: '', goal: '' })
              setEmail('')
              } catch (error) { toast.error(error instanceof Error ? error.message : 'ثبت درخواست انجام نشد.') } finally { setSubmitting(false) }
            }}
          >
            <Input
              aria-label="نام و نام خانوادگی"
              maxLength={120}
              autoComplete="name"
              placeholder="نام و نام خانوادگی"
              value={lead.name}
              onChange={(e) => setLead({ ...lead, name: e.target.value })}
              required
            />
            <Input
              dir="ltr"
              type="email"
              aria-label="ایمیل"
              maxLength={254}
              autoComplete="email"
              placeholder="ایمیل (مثلاً user@gmail.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              dir="rtl"
              inputMode="tel"
              aria-label="شماره موبایل"
              maxLength={32}
              autoComplete="tel"
              placeholder="شماره موبایل"
              value={lead.phone}
              onChange={(e) => setLead({ ...lead, phone: e.target.value })}
              required
            />
            <Input
              aria-label="هدف آموزشی یا پژوهشی شما"
              maxLength={2000}
              placeholder="هدف شما (مثلاً نگارش مقاله، یادگیری آمار...)"
              value={lead.goal}
              onChange={(e) => setLead({ ...lead, goal: e.target.value })}
            />
            <Button type="submit" disabled={submitting} className="font-bold sm:col-span-2">
              {submitting ? 'در حال ثبت درخواست…' : 'دریافت مشاوره و مسیر پیشنهادی'}
            </Button>
            <p className="text-[11px] text-muted-foreground sm:col-span-2">
              اطلاعات شما نزد بایونوا محفوظ است و تنها برای راهنمایی آموزشی و پژوهشی استفاده می‌شود.
            </p>
          </form>
        </div>
      </section>
    </div>
  )
}
