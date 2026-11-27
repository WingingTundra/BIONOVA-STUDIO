import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Compass,
  FileText,
  Headphones,
  BookMarked,
  GraduationCap,
  Sparkles,
  ArrowLeft,
  ChevronLeft,
  ExternalLink,
  Award,
  Users,
  Search,
  CheckCircle2,
  TrendingUp,
  Microscope
} from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { useContent } from '@/context/ContentContext'
import { services } from '@/data/courses'

export default function ResearchEducation() {
  const { content } = useContent()
  const [activeTab, setActiveTab] = useState<'all' | 'alert' | 'podcasts' | 'notes' | 'courses'>('all')

  const coursesList = content.courses || []
  const notesList = content.notes || []
  const podcastsList = (content.media || []).filter((m) => m.type === 'podcast')
  const newsList = (content.media || []).filter((m) => m.type === 'news')

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20 dark:bg-slate-950">
      <PageHeader
        no="03"
        titleEn="Research Education Hub"
        title="مرکز جامع آموزش و توانمندسازی پژوهشی"
        description="سامانه یکپارچه ریسرچ الرت، پادکست‌های علمی، نوانوت‌های آزمایشگاهی و دوره‌های فشرده تخصصی نگارش مقاله و بیوانفورماتیک بایونوا."
      />

      {/* Top Breadcrumb */}
      <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="container-x py-3 flex items-center gap-2 text-xs text-muted-foreground dark:text-slate-400">
          <Link to="/" className="hover:text-primary transition">خانه</Link>
          <ChevronLeft className="h-3 w-3" />
          <span className="font-semibold text-navy dark:text-white">مرکز آموزش پژوهش (Branch C)</span>
        </div>
      </div>

      <div className="container-x py-10 space-y-12">
        {/* Hub Hero Banner */}
        <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-primary/5 p-6 md:p-10 shadow-xs dark:border-slate-800 dark:from-slate-900 dark:via-slate-900/95 dark:to-primary/10">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary dark:bg-primary/20 dark:text-primary-foreground">
              <Microscope className="h-4 w-4" />
              قطب شتاب‌دهی پژوهش‌های زیست‌پزشکی و هوش مصنوعی سلامت
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-navy tracking-tight leading-snug dark:text-white">
              آموزش روش تحقیق، مشاوره علمی و پشتیبانی شفاف از پژوهش مستقل
            </h2>
            <p className="text-sm md:text-base text-slate-600 leading-8 dark:text-slate-300">
              مرکز آموزش پژوهش بایونوا تمامی ابزارها، پروتکل‌های مستند آزمایشگاهی، تحلیل‌های داوری‌شده مقالات روز و دوره‌های کاربردی را در یک محیط جامع در اختیار پژوهشگران، اعضای هیئت علمی و دانشجویان قرار می‌دهد.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#/research-education#services" onClick={(event) => { event.preventDefault(); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }) }}
                className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-primary-dark transition shadow-xs flex items-center gap-1.5"
              >
                <Sparkles className="h-4 w-4" />
                <span>خدمات پژوهشی و پایان‌نامه</span>
              </a>
              <Link
                to="/research"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition shadow-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                مشاهده ریسرچ الرت
              </Link>
              <Link
                to="/courses"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition shadow-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                دوره‌ها و دوره‌های فشرده
              </Link>
            </div>
          </div>
        </section>

        {/* 4 Core Pillars Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-navy dark:text-white">۵ ستون اصلی مرکز پژوهشی</h2>
              <p className="text-xs text-muted-foreground mt-0.5 dark:text-slate-400">زیرساخت‌های یکپارچه مقالات، آموزش، پادکست و خدمات تخصصی پایان‌نامه</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* Pillar 1: Research Alert */}
            <article className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:border-primary hover:shadow-md transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-4 group-hover:bg-primary group-hover:text-white transition dark:bg-blue-950/60 dark:text-blue-400">
                  <FileText className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-primary transition dark:text-white dark:group-hover:text-primary">
                  ریسرچ الرت (Research Alert)
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-6 dark:text-slate-300">
                  خلاصه‌های تحلیلی مقالات داوری‌شده در نیچر، لنست و سل؛ تحلیل نتایج بالینی با استانداردهای نشر بین‌المللی.
                </p>
              </div>
              <Link
                to="/research"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:underline"
              >
                <span>ورود به ریسرچ الرت</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </Link>
            </article>

            {/* Pillar 2: Podcasts */}
            <article className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:border-primary hover:shadow-md transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 mb-4 group-hover:bg-amber-600 group-hover:text-white transition dark:bg-amber-950/60 dark:text-amber-400">
                  <Headphones className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-amber-700 transition dark:text-white dark:group-hover:text-amber-400">
                  پادکست‌های بایونوا
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-6 dark:text-slate-300">
                  گفت‌وگوهای عمیق با پژوهشگران برجسته، استادهای دانشگاه و انتقال تجربه پیرامون چالش‌های آزمایشگاهی و مسیر علمی.
                </p>
              </div>
              <Link
                to="/podcasts"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:underline dark:text-amber-400"
              >
                <span>شنیدن قسمت‌ها</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </Link>
            </article>

            {/* Pillar 3: NovaNotes */}
            <article className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:border-primary hover:shadow-md transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4 group-hover:bg-emerald-600 group-hover:text-white transition dark:bg-emerald-950/60 dark:text-emerald-400">
                  <BookMarked className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-emerald-700 transition dark:text-white dark:group-hover:text-emerald-400">
                  نوانوت‌ها (NovaNotes)
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-6 dark:text-slate-300">
                  راهنماهای آزمایشگاهی، جداول رفع اشکال استخراج DNA/RNA، پروتکل‌های PCR و راهنماهای کاربردی بیوانفورماتیک.
                </p>
              </div>
              <Link
                to="/novanotes"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                <span>مشاهده و دانلود نوانوت‌ها</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </Link>
            </article>

            {/* Pillar 4: Courses */}
            <article className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:border-primary hover:shadow-md transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition dark:bg-indigo-950/60 dark:text-indigo-400">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-indigo-700 transition dark:text-white dark:group-hover:text-indigo-400">
                  دوره‌ها و کارگاه‌های تخصصی
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-6 dark:text-slate-300">
                  دوره‌های فشرده صفر تا صد روش‌شناسی پژوهش، مقاله‌نویسی ISI، تحلیل داده‌های ژنومی در R و سرورهای محاسباتی اختصاصی.
                </p>
              </div>
              <Link
                to="/courses"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <span>مشاهده دوره‌ها و ثبت‌نام</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </Link>
            </article>

            {/* Pillar 5: Research Services */}
            <article className="group rounded-3xl border border-amber-200/80 bg-amber-50/40 p-6 shadow-xs hover:border-amber-500 hover:shadow-md transition flex flex-col justify-between dark:border-amber-900/60 dark:bg-amber-950/20">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mb-4 group-hover:bg-amber-600 group-hover:text-white transition dark:bg-amber-900/50 dark:text-amber-300">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-amber-200/70 text-amber-900 px-2 py-0.5 text-[10px] font-extrabold dark:bg-amber-900/80 dark:text-amber-200">خدمات مشاوره‌ای</span>
                </div>
                <h3 className="text-lg font-bold text-navy group-hover:text-amber-800 transition dark:text-white dark:group-hover:text-amber-300">
                  خدمات پژوهش و پایان‌نامه
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-6 dark:text-slate-300">
                  مشاوره طرح پژوهش، همراهی فصل‌به‌فصل پایان‌نامه، تحلیل آماری در SPSS و ویرایش مقالات جهت ارسال در ژورنال‌های ISI.
                </p>
              </div>
              <a
                href="#/research-education#services" onClick={(event) => { event.preventDefault(); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }) }}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:underline dark:text-amber-400"
              >
                <span>مشاهده خدمات و تعرفه‌ها</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </a>
            </article>
          </div>
        </section>

        {/* Featured Research Courses Preview */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-navy dark:text-white">دوره‌های فشرده و دوره‌های پژوهشی فعال</h2>
              <p className="text-xs text-muted-foreground mt-0.5 dark:text-slate-400">ثبت‌نام مستقیم با امکان شرکت آنلاین و دریافت گواهینامه معتبر</p>
            </div>
            <Link to="/courses" className="text-xs font-bold text-primary hover:underline">
              مشاهده تمامی دوره‌ها
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {coursesList.slice(0, 3).map((c) => (
              <article
                key={c.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary dark:bg-primary/20 dark:text-primary-foreground">
                      {c.level}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{c.duration}</span>
                  </div>
                  <h3 className="font-extrabold text-navy text-base leading-snug line-clamp-2 dark:text-white">
                    {c.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-6 dark:text-slate-300">
                    {c.description}
                  </p>
                </div>
                <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between dark:border-slate-800">
                  <span className="text-xs font-bold text-navy dark:text-white">{c.price}</span>
                  <Link
                    to={`/checkout/${c.id}`}
                    className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-primary-dark transition"
                  >
                    ثبت‌نام دوره
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="container-x pb-8" dir="rtl"><div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100"><h2 className="font-extrabold mb-3">چارچوب خدمات و مسئولیت علمی</h2><p className="text-sm leading-8">هزینه خدمات بابت زمان آموزش، مشاوره، تحلیل و ویراستاریِ توافق‌شده است. فروش یا خرید نام و جایگاه نویسندگی، انجام تکلیف یا پایان‌نامه به‌جای دانشجو، جعل داده و تضمین پذیرش یا چاپ مقاله جزو خدمات بایونوا نیست. درج نام نویسندگان فقط بر پایه مشارکت واقعی، مسئولیت علمی و ضوابط مؤسسه و مجله انجام می‌شود. پیش از شروع، دامنه خدمات، خروجی، هزینه و شرایط لغو به‌صورت مکتوب توافق می‌شود.</p><a className="text-xs underline font-bold" href="https://www.icmje.org/recommendations/browse/roles-and-responsibilities/defining-the-role-of-authors-and-contributors.html" target="_blank" rel="noreferrer">معیارهای مشارکت و نویسندگی ICMJE</a></div></section>
        {/* Dedicated Research & Thesis Services Section (خدمات تخصصی پژوهش و پایان‌نامه) */}
        <section id="services" className="space-y-6 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-600 dark:text-amber-400 font-mono uppercase tracking-wider mb-1">
                RESEARCH & THESIS CONSULTING SERVICES
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-navy dark:text-white">
                خدمات تخصصی و مشاوره‌ای پژوهش (پایان‌نامه، طرح پژوهش، آمار و ویرایش)
              </h2>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
                خدمات بایونوا شامل آموزش، مشاوره روش‌شناسی، راهنمایی تحلیل داده و ویراستاری آثار خود پژوهشگر است. مسئولیت پژوهش و تأیید نهایی محتوا با پژوهشگر می‌ماند.
              </p>
            </div>
            <Link
              to="/service-order/s1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy/90 transition shadow-xs self-start md:self-auto shrink-0 dark:bg-primary dark:hover:bg-primary-dark"
            >
              <span>فرم ثبت درخواست سفارشی</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Service 1: Thesis */}
            <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs hover:border-primary hover:shadow-lg transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                    پایان‌نامه و رساله
                  </span>
                  <span className="text-xs font-extrabold text-navy dark:text-emerald-400 font-mono">
                    ۳٬۰۰۰٬۰۰۰ تومان / فصل
                  </span>
                </div>
                <h3 className="text-lg font-bold text-navy dark:text-white mb-2">
                  مشاوره ساختار و روش‌شناسی پایان‌نامه
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-6 mb-4">
                  ویژه دانشجویان پزشکی، داروسازی، دندان‌پزشکی و کارشناسی ارشد. بازبینی ساختاری، روش‌شناسی، نگارش علمی، اعتبارسنجی ارجاعات و آماده‌سازی برای دفاع.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>برنامه‌ریزی گام‌به‌گام و بازبینی ساختار هر فصل</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>راهنمایی نگارشی، روش‌شناسی و تحلیل یافته‌ها</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>آموزش تبدیل یافته‌های پایان‌نامه خود پژوهشگر به گزارش علمی</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Link
                  to="/service-order/s3"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white hover:bg-primary-dark transition shadow-xs"
                >
                  <span>ثبت سفارش مشاوره پایان‌نامه</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {/* Service 2: Proposal */}
            <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs hover:border-primary hover:shadow-lg transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-800 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800">
                    طرح پژوهش دانشگاهی
                  </span>
                  <span className="text-xs font-extrabold text-navy dark:text-blue-400 font-mono">
                    ۳٬۹۰۰٬۰۰۰ تومان
                  </span>
                </div>
                <h3 className="text-lg font-bold text-navy dark:text-white mb-2">
                  راهنمایی و مشاوره تدوین طرح پژوهش پزشکی
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-6 mb-4">
                  همراهی تخصصی در تدوین طرح پژوهش‌های علوم پزشکی؛ تدوین بیان مسئله، بررسی نوآوری و پیشینه پژوهش تا رسیدن به نسخه آماده تصویب در شورای پژوهشی.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    <span>بررسی ایده، سوال پژوهش و گپ علمی (Literature Gap)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    <span>طراحی روش‌شناسی (Methodology) و فرمول حجم نمونه</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    <span>تطبیق با آیین‌نامه اخلاق در پژوهش‌های زیست‌پزشکی</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Link
                  to="/service-order/s1"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white hover:bg-primary-dark transition shadow-xs"
                >
                  <span>ثبت سفارش طرح پژوهش</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {/* Service 3: Biostatistics & Bioinformatics */}
            <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs hover:border-primary hover:shadow-lg transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-800 border border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800">
                    تحلیل آماری و دیتا
                  </span>
                  <span className="text-xs font-extrabold text-navy dark:text-violet-400 font-mono">
                    ۴٬۹۰۰٬۰۰۰ تومان
                  </span>
                </div>
                <h3 className="text-lg font-bold text-navy dark:text-white mb-2">
                  مشاوره و تحلیل آمار زیستی و بیوانفورماتیک
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-6 mb-4">
                  پاکسازی داده‌ها، انتخاب مناسب‌ترین آزمون‌های آماری، آنالیز در SPSS و R، رسم نمودارهای باکیفیت و گزارش تخصصی در فرمت ژورنال‌های معتبر.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                    <span>اجرای آزمون‌های پارامتریک، ناپارامتریک، رگرسیون و بقا</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                    <span>تفسیر علمی نتایج، جداول استاندارد APA و P-value</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                    <span>تحلیل داده‌های بیان ژن، میکرواری و RNA-seq</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Link
                  to="/service-order/s2"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white hover:bg-primary-dark transition shadow-xs"
                >
                  <span>ثبت سفارش تحلیل آماری</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {/* Service 4: Paper Editing & Submission */}
            <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs hover:border-primary hover:shadow-lg transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
                    ویراستاری و نشر ISI
                  </span>
                  <span className="text-xs font-extrabold text-navy dark:text-amber-400 font-mono">
                    ۲٬۵۰۰٬۰۰۰ تومان
                  </span>
                </div>
                <h3 className="text-lg font-bold text-navy dark:text-white mb-2">
                  ویراستاری و آموزش فرایند ارسال مقاله
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-6 mb-4">
                  بازخورد ساختاری و زبانی، بررسی ارجاعات و آموزش تهیه نامه همراه و پاسخ به داوران؛ ارسال و تأیید نهایی با نویسندگان است.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span>ویرایش زبانی متن تهیه‌شده توسط پژوهشگر</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span>تطبیق کامل با دستورالعمل نویسندگان (Guide for Authors)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span>راهنمایی انتخاب ژورنال‌های هدف در نمایه PubMed و Scopus</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Link
                  to="/service-order/s4"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white hover:bg-primary-dark transition shadow-xs"
                >
                  <span>ثبت سفارش ویرایش و ارسال</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {/* Service 5: Primer Design & Lab Bioinformatics */}
            <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs hover:border-primary hover:shadow-lg transition flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-extrabold text-cyan-800 border border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800">
                    آزمایشگاه و بیوانفورماتیک
                  </span>
                  <span className="text-xs font-extrabold text-navy dark:text-cyan-400 font-mono">
                    ۱٬۸۰۰٬۰۰۰ تومان
                  </span>
                </div>
                <h3 className="text-lg font-bold text-navy dark:text-white mb-2">
                  طراحی تخصصی پرایمر و بیوانفورماتیک محاسباتی
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-6 mb-4">
                  طراحی پرایمرهای اختصاصی Real-Time PCR، کلونینگ و توالی‌یابی، بررسی ساختارهای ثانویه، همولوژی BLAST و گزارش فنی به همراه تاییدیه‌ها.
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                    <span>طراحی پرایمر و پروب اختصاصی ژن‌های انسانی و جانوری</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                    <span>بررسی هترودایمرها، دمای ذوب و سازگاری آنزیمی</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                    <span>ارائه دفترچه گزارش پروتکل PCR به همراه سفارش</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Link
                  to="/service-order/s1"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-white hover:bg-primary-dark transition shadow-xs"
                >
                  <span>ثبت سفارش طراحی پرایمر</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </div>
        </section>

        
        {/* Mentorship & Publishing Consultation CTA Banner */}
        <section className="rounded-3xl border border-primary/20 bg-gradient-to-r from-navy via-navy to-slate-900 text-white p-8 md:p-12 shadow-lg dark:border-primary/40 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl text-right">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                راهنمایی پژوهشی اختصاصی بایونوا
              </span>
              <h3 className="text-xl md:text-3xl font-extrabold text-white">
                نیازمند راهبری تخصصی در آنالیز آماری، بیوانفورماتیک یا ویرایش مقاله هستید؟
              </h3>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                استادها و پژوهشگران بایونوا برای یادگیری روش پژوهش، تحلیل داده و ویرایش علمی به شما راهنمایی می‌دهند. مسئولیت انجام پژوهش و تصمیم درباره پذیرش مقاله بر عهده پژوهشگر و نشریه است.
              </p>
            </div>
            <Link
              to="/service-order/s1"
              className="shrink-0 rounded-2xl bg-primary px-6 py-3.5 text-xs md:text-sm font-extrabold text-white hover:bg-primary-light transition shadow-md"
            >
              درخواست مشاوره و هدایت پروژه
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
