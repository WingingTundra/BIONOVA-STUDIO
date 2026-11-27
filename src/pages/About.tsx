import {TeamChart} from '@/components/TeamChart'
import {sortTeam,type TeamMember} from '@/lib/team'
import {siteCopy} from '@/lib/sitePresentation'
import { AssetUpload } from '@/components/AssetUpload'
import { apiFetch } from '@/lib/api'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Award,
  Sparkles,
  Users,
  Target,
  Edit,
  GraduationCap,
  Layers,
  HeartHandshake,
  Stethoscope,
  Briefcase,
  Cpu,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Camera,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  X
} from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { useContent } from '@/context/ContentContext'
import { EditableText } from '@/components/EditableText'
import { site as defaultSite } from '@/data/site'
import { toast } from 'sonner'

function TeamAvatar({
  name,
  image,
  featured = false,
  focalPoint,
}: {
  name: string
  image?: string
  featured?: boolean
  focalPoint?: 'auto' | 'top' | 'center' | 'bottom'
}) {
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    setImageError(false)
  }, [image])

  return (
    <div
      className={`
        relative shrink-0 overflow-hidden rounded-full
        border-4 border-violet-100 bg-navy
        shadow-md transition-all duration-500
        group-hover:border-primary
        group-hover:shadow-lg
        ${featured ? 'h-32 w-32' : 'h-24 w-24'}
      `}
    >
      {image && !imageError ? (
        <img
          src={image}
          alt={`تصویر ${name}`}
          loading="lazy"
          style={{ objectPosition: focalPoint === 'top' ? 'center top' : focalPoint === 'bottom' ? 'center bottom' : 'center' }}
          className="
            h-full w-full object-cover object-center
            transition-transform duration-700
          "
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-violet-300">
          {name.trim().charAt(0) || 'ب'}
        </div>
      )}
    </div>
  )
}



const LOCAL_TEAM_AVATARS = defaultSite.team.map(member => ({ label: member.name, path: member.image }))

type FilterGroup = 'all' | 'ceo' | 'faculty' | 'managers' | 'researchers'

export default function About() {
  const { user } = useAuth()
  const { saveTeam, content } = useContent()
  const [team, setTeam] = useState<TeamMember[]>([])
  const [teamView,setTeamView]=useState<'cards'|'chart'>('cards')
  const [selectedGroup, setSelectedGroup] = useState<FilterGroup>('all')

  const fetchTeam = async () => {
    try {
      const res = await apiFetch('/api/cms/team')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) {
          setTeam(sortTeam(data.filter((m:any)=>m.isActive!==false)))
          return
        }
      }
    } catch {
      // quiet fallback
    }
    // Fallback
    setTeam(
      defaultSite.team.map((m, i) => ({
        id: `team-${i + 1}`,
        name: m.name,
        role: m.role,
        group: m.group,
        tier: (m as any).tier || 3,
        imageUrl: m.image
      }))
    )
  }

  useEffect(() => {
    fetchTeam()
  }, [])

  // Categorized filtering
  const filteredMembers = team.filter((m) => {
    if (selectedGroup === 'all') return true
    if (selectedGroup === 'ceo') {
      return m.group === 'founder' || m.role.includes('مدیرعامل')
    }
    if (selectedGroup === 'faculty') {
      return (
        m.group === 'faculty'
      )
    }
    if (selectedGroup === 'managers') {
      return (
        m.group === 'managers' ||
        m.group === 'deputies' ||
        m.role.includes('مدیر') ||
        m.role.includes('معاون') ||
        m.role.toLowerCase().includes('it') ||
        m.role.includes('فناوری')
      )
    }
    if (selectedGroup === 'researchers') {
      return m.group === 'researchers' || (!m.group && m.tier !== 1 && m.tier !== 2)
    }
    return true
  })

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50/50 dark:bg-slate-950 transition-colors">
      <PageHeader
        no="04"
        titleEn="About Us & Leadership"
        title="درباره شرکت و تیم بایونوا"
        description="بایونوا، زیست اندیشان پرتو فردا؛ آشنایی با اعضای تیم، رسالت آموزشی و مسیر پژوهشی ما."
      />

      <div className="container-x py-10">
        {/* Precision Numeric Indicators */}
        <div className="mb-12 grid gap-4 grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-mono text-2xl font-black text-navy dark:text-white">{team.length.toLocaleString('fa-IR')}</span>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">عضو هیئت علمی، مدیر و پژوهشگر ارشد</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-mono text-2xl font-black text-primary">{content.departments.length.toLocaleString('fa-IR')}</span>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">دپارتمان تحقیقاتی و آموزشی فعال</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">اخلاق پژوهش</span>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">تعهد به شفافیت و مشارکت علمی</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-mono text-2xl font-black text-indigo-600 dark:text-indigo-400">۹ تا ۲۱</span>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">پشتیبانی و راهنمایی متقاضیان</p>
          </div>
        </div>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* TEAM MEMBERS DIRECTORY & CATEGORY FILTER */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className="mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Academic & Executive Directory</span>
              <h2 className="mt-1 text-2xl font-black text-navy dark:text-white">
                هیئت مؤسس، شورای علمی و کادر بایونوا
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                تصاویر رسمی، عناوین تخصصی و سوابق اعضای پیشگام در سلامت و پژوهش
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700/60 text-xs font-bold">
              <button
                type="button"
                onClick={() => setSelectedGroup('all')}
                className={`rounded-lg px-3 py-1.5 transition-all ${
                  selectedGroup === 'all'
                    ? 'bg-white text-navy dark:bg-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-navy dark:hover:text-white'
                }`}
              >
                همه ({team.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedGroup('ceo')}
                className={`rounded-lg px-3 py-1.5 transition-all ${
                  selectedGroup === 'ceo'
                    ? 'bg-white text-navy dark:bg-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-navy dark:hover:text-white'
                }`}
              >
                بنیان‌گذار و مدیرعامل
              </button>
              <button
                type="button"
                onClick={() => setSelectedGroup('faculty')}
                className={`rounded-lg px-3 py-1.5 transition-all ${
                  selectedGroup === 'faculty'
                    ? 'bg-white text-navy dark:bg-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-navy dark:hover:text-white'
                }`}
              >
                هیئت علمی و استادها
              </button>
              <button
                type="button"
                onClick={() => setSelectedGroup('managers')}
                className={`rounded-lg px-3 py-1.5 transition-all ${
                  selectedGroup === 'managers'
                    ? 'bg-white text-navy dark:bg-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-navy dark:hover:text-white'
                }`}
              >
                مدیران و IT
              </button>
              <button
                type="button"
                onClick={() => setSelectedGroup('researchers')}
                className={`rounded-lg px-3 py-1.5 transition-all ${
                  selectedGroup === 'researchers'
                    ? 'bg-white text-navy dark:bg-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-navy dark:hover:text-white'
                }`}
              >
                پژوهشگران
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="نمایش اعضای بایونوا"><button type="button" className={`rounded-xl border px-4 py-2 text-xs font-bold ${teamView==='cards'?'bg-primary text-white':''}`} aria-pressed={teamView==='cards'} onClick={()=>setTeamView('cards')}>نمایش کارت‌ها</button><button type="button" className={`rounded-xl border px-4 py-2 text-xs font-bold ${teamView==='chart'?'bg-primary text-white':''}`} aria-pressed={teamView==='chart'} onClick={()=>setTeamView('chart')}>نمایش چارت</button></div>
          {teamView==='chart'?<TeamChart members={filteredMembers}/>:<>
          {/* Members Grid - 2 columns on mobile, 3-4 on desktop */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-6">
            {filteredMembers.map((member, index) => {
              const photo = member.imageUrl || member.image
              const isCEO = member.group === 'founder' || member.role.includes('مدیرعامل')
              const isFaculty = member.tier === 2 || member.group === 'faculty' || member.name.includes('معینی') || member.name.includes('صمدیه')
              const isIT = member.role.toLowerCase().includes('it') || member.role.includes('فناوری')


              return (
                <article
                  key={member.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-3 sm:p-4 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:bg-slate-900 ${
                    isCEO
                      ? 'border-primary ring-1 ring-primary/30 dark:border-primary/60'
                      : isFaculty
                      ? 'border-indigo-200 dark:border-indigo-900/60 hover:border-indigo-500'
                      : isIT
                      ? 'border-cyan-200 dark:border-cyan-900/60 hover:border-cyan-500'
                      : 'border-slate-200 hover:border-slate-400 dark:border-slate-800'
                  }`}
                >
                  <div>
                    {/* Avatar presentation follows v3; the surrounding card stays unchanged. */}
                    <div className="relative flex w-full justify-center py-2">
                      <TeamAvatar name={member.name} image={photo} featured={isCEO} focalPoint={member.focalPoint} />

                      {/* Role Pill Badge */}
                      <div className="absolute top-2 start-2">
                        {isCEO && (
                          <span className="rounded-md bg-primary text-white px-2 py-0.5 text-[9px] font-bold shadow-xs">
                            مدیرعامل
                          </span>
                        )}
                        {isFaculty && (
                          <span className="rounded-md bg-indigo-600 text-white px-2 py-0.5 text-[9px] font-bold shadow-xs">
                            شورای علمی
                          </span>
                        )}
                        {isIT && (
                          <span className="rounded-md bg-cyan-700 text-white px-2 py-0.5 text-[9px] font-bold shadow-xs">
                            IT & زیرساخت
                          </span>
                        )}
                      </div>

                    </div>

                    {/* Member Name & Role */}
                    <div className="mt-4 space-y-1 text-center">
                      <h3 className="text-sm sm:text-base font-extrabold text-navy dark:text-white group-hover:text-primary transition-colors truncate">
                        {member.name}
                      </h3>
                      <p className="text-xs font-semibold text-primary dark:text-violet-300 leading-snug line-clamp-2">
                        {siteCopy(member.role)}
                      </p>
                      {member.bio && (
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
                          {siteCopy(member.bio)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom Meta */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                    <span>
                      {member.group === 'faculty'
                        ? 'شورای عالی'
                        : member.group === 'managers'
                        ? 'مدیران ارشد'
                        : member.group === 'deputies'
                        ? 'معاونین'
                        : 'کادر علمی'}
                    </span>
                    <span className="font-latin tracking-wider text-[9px] text-slate-400 uppercase">
                      BIONOVA
                    </span>
                  </div>
                </article>
              )
            })}
          </div></>}
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* COMPANY STORY & HISTORY (INLINE EDITABLE) */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className="mb-16 rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Genesis & Purpose</span>
            <h2 className="mt-1 text-2xl font-black text-navy dark:text-white">داستان شکل‌گیری بایونوا</h2>
            <div className="mt-4 text-justify text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-300">
              <EditableText
                contentKey="about_story_lead"
                defaultValue="بایونوا، زیست اندیشان پرتو فردا، مجموعه‌ای فعال در زمینه آموزش و پژوهش است که با هدف توانمندسازی دانشگاهی و مهارت‌آموزی دانشجویان و پژوهشگران حوزه‌ی سلامت فعالیت می‌کند."
                multiline
                label="متن مقدمه داستان بایونوا"
                as="p"
              />
            </div>
            <div className="mt-6 space-y-4 text-justify text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <p>
                جرقه اولیه‌ی شکل‌گیری بایونوا با هدف رفع یک چالش بنیادین در فضای دانشگاهی رقم خورد: وجود فاصله‌ای عمیق میان آموزش‌های نظری دانشگاه و مهارت‌های عملی لازم برای ورود به دنیای پژوهش‌های استاندارد و تولیدات علمی بین‌المللی.
              </p>
              <p>
                بسیاری از دانشجویان مستعد علوم پزشکی، داروسازی، دندان‌پزشکی و پیراپزشکی با وجود انگیزه‌ی بالا، در نقطه شروع پژوهش، ایده‌پردازی، تحلیل‌های آماری و نگارش مقالات تخصصی دچار سردرگمی می‌شدند. مدیران بایونوا با بهره‌گیری از تجربیات نخبگان علمی و فناوری‌های نوین آموزشی، ساختار جامعی را پی‌ریزی کردند.
              </p>
              <p>
                امروز بایونوا با برگزاری دوره‌های فشرده و کارگاه‌های جامع پژوهشی، ارائه‌ی خدمات راهنمایی تخصصی، راه‌اندازی دپارتمان‌های علمی، تولید پادکست و تدوین جزوات هوشمند (نوانوت)، یک مسیر شفاف و کاربردی ساخته است تا هر دانشجو بتواند از «نقطه‌ی صفر» تا «چاپ مقالات در معتبرترین ژورنال‌های جهانی» با اطمینان گام بردارد.
              </p>
            </div>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MISSION & VISION (INLINE EDITABLE) */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className="grid gap-6 md:grid-cols-2 mb-16">
          <div className="relative overflow-hidden rounded-2xl bg-navy p-6 sm:p-8 text-white shadow-md dark:border dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
              <Target className="h-4 w-4" />
              <span>Mission</span>
            </div>
            <h2 className="mt-3 text-xl font-bold">ماموریت ما</h2>
            <div className="mt-4 text-justify text-sm leading-relaxed text-white/90">
              <EditableText
                contentKey="about_mission"
                defaultValue={defaultSite.mission}
                multiline
                label="ماموریت بایونوا"
                as="p"
              />
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-indigo-600 p-6 sm:p-8 text-white shadow-md">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80">
              <Award className="h-4 w-4" />
              <span>Vision 2030</span>
            </div>
            <h2 className="mt-3 text-xl font-bold">چشم‌انداز ما</h2>
            <div className="mt-4 text-justify text-sm leading-relaxed text-white/95">
              <EditableText
                contentKey="about_vision"
                defaultValue={defaultSite.vision}
                multiline
                label="چشم‌انداز بایونوا"
                as="p"
              />
            </div>
          </div>
        </section>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* CORE VALUES */}
        {/* ───────────────────────────────────────────────────────────── */}
        <section className="mb-16">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Foundational Principles
            </span>
            <h2 className="mt-1 text-2xl font-black text-navy dark:text-white">
              ارزش‌های بنیادین بایونوا
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {defaultSite.values.map((v, i) => (
              <div
                key={v.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-primary hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="font-mono text-xs font-bold text-primary">
                  {(i + 1).toString().padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-base font-bold text-navy dark:text-white">
                  {v.title}
                </h3>
                <p className="mt-2 text-justify text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {v.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-navy p-6 sm:p-8 text-white sm:flex-row dark:border dark:border-slate-800 shadow-lg">
          <div>
            <h3 className="text-lg font-bold">تمایل به همکاری علمی یا مشاوره اختصاصی دارید؟</h3>
            <p className="mt-1 text-xs text-white/70">
              تیم راهنمایی و اعضای دپارتمان‌های بایونوا آماده ارزیابی پروژه‌های تحقیقاتی شما هستند.
            </p>
          </div>
          <Button asChild className="shrink-0 bg-primary hover:bg-primary/90 text-white font-bold">
            <Link to="/contact">تماس با شورای علمی بایونوا</Link>
          </Button>
        </div>
      </div>

    </div>
  )
}
