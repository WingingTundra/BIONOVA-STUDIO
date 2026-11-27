import { apiFetch } from '@/lib/api'
import { useState, useEffect, useRef } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  LogOut,
  PlayCircle,
  ShieldCheck,
  CreditCard,
  FileCheck2,
  Clock,
  AlertCircle,
  BookOpen,
  Download,
  Radio,
  Link as LinkIcon,
  MessageSquare,
  Ticket,
  CalendarCheck2,
  GraduationCap,
  User as UserIcon,
  Camera,
  Plus,
  Send,
  ExternalLink,
  ChevronLeft,
  FileText,
  HelpCircle,
  Video
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { useContent } from '@/context/ContentContext'
import { toPersianDigits, formatToPersianDate } from '@/lib/persianDate'

type DashboardTab =
  | 'courses'
  | 'attendance'
  | 'certificates'
  | 'tickets'
  | 'questions'
  | 'profile'
  | 'orders'

export default function Dashboard() {
  const { user, logout, login, promoteToAdmin, elevate } = useAuth()
  const { content } = useContent()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<DashboardTab>('courses')

  // Live Orders
  const [orders, setOrders] = useState<any[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)

  // Live Attendance
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([])
  const [attendanceStats, setAttendanceStats] = useState({ total: 0, present: 0, rate: 0 })

  // Live Certificates & Documents
  const [certificates, setCertificates] = useState<any[]>([])

  // Live Support Tickets
  const [tickets, setTickets] = useState<any[]>([])
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null)
  const [isCreatingTicket, setIsCreatingTicket] = useState(false)
  const [ticketSubject, setTicketSubject] = useState('')
  const [ticketCategory, setTicketCategory] = useState('courses')
  const [ticketPriority, setTicketPriority] = useState('medium')
  const [ticketMessage, setTicketMessage] = useState('')
  const [ticketReplyText, setTicketReplyText] = useState('')
  const [submittingTicket, setSubmittingTicket] = useState(false)

  // Live Event Questions
  const [userQuestions, setUserQuestions] = useState<any[]>([])

  // Profile Avatar Upload
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Receipt modal state
  const [viewingReceiptModal, setViewingReceiptModal] = useState<string | null>(null)

  // Fetch all user dashboard data
  const fetchDashboardData = () => {
    if (!user) return

    // 1. Orders
    setLoadingOrders(true)
    apiFetch(`/api/orders?userId=${user.id}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setOrders(data)
      })
      .catch(() => {})
      .finally(() => setLoadingOrders(false))

    // 2. Attendance
    apiFetch(`/api/user/attendance?userId=${user.id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('bionova_auth_token_v1') || ''}` }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.records) {
          setAttendanceRecords(data.records)
          setAttendanceStats({
            total: data.totalRecords || 0,
            present: data.presentCount || 0,
            rate: data.attendanceRate || 0
          })
        }
      })
      .catch(() => {})

    // 3. Certificates
    apiFetch(`/api/user/certificates?userId=${user.id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('bionova_auth_token_v1') || ''}` }
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setCertificates(data)
      })
      .catch(() => {})

    // 4. Support Tickets
    apiFetch(`/api/tickets?userId=${user.id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('bionova_auth_token_v1') || ''}` }
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setTickets(data)
      })
      .catch(() => {})
  }

  useEffect(() => {
    fetchDashboardData()
  }, [user?.id])

  if (!user) return <Navigate to="/login" replace />

  // Filter approved enrolled courses
  const enrolledCourseIds = new Set(
    orders
      .filter((o) => o.status === 'تأیید و پرداخت شد' && o.serviceId)
      .map((o) => o.serviceId)
  )

  const enrolledCourses = content.courses.filter((c) => enrolledCourseIds.has(c.id))

  // Profile image upload handler with client-side canvas downscale/compression
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('لطفاً یک فایل تصویری (PNG یا JPEG) انتخاب فرمایید.')
      return
    }

    if (file.size > 1 * 1024 * 1024) {
      toast.error('حجم فایل تصویر نباید بیشتر از ۱ مگابایت باشد.')
      return
    }

    setUploadingAvatar(true)
    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = async () => {
        // Downscale image to max 256x256 for fast loading & small size
        const canvas = document.createElement('canvas')
        const MAX_DIM = 256
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width)
            width = MAX_DIM
          }
        } else {
          if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height)
            height = MAX_DIM
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          setUploadingAvatar(false)
          return
        }

        ctx.drawImage(img, 0, 0, width, height)
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85)

        try {
          const res = await apiFetch('/api/user/profile-photo', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('bionova_auth_token_v1') || ''}`,
              'x-user-email': user.email
            },
            body: JSON.stringify({ photoDataUrl: compressedDataUrl })
          })

          const data = await res.json()
          if (res.ok) {
            toast.success('تصویر پروفایل شما با موفقیت به‌روزرسانی شد.')
            // Update auth state in localStorage
            const savedUser = JSON.parse(localStorage.getItem('bionova_user') || '{}')
            savedUser.avatarUrl = compressedDataUrl
            localStorage.setItem('bionova_user', JSON.stringify(savedUser))
            window.location.reload()
          } else {
            toast.error(data.error || 'خطا در بارگذاری تصویر')
          }
        } catch {
          toast.error('خطای شبکه در ذخیره تصویر')
        } finally {
          setUploadingAvatar(false)
        }
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  // Create Support Ticket
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      toast.error('لطفاً موضوع و پیام تیکت را کامل فرمایید.')
      return
    }

    setSubmittingTicket(true)
    try {
      const res = await apiFetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          userPhone: user.phone,
          subject: ticketSubject.trim(),
          category: ticketCategory,
          priority: ticketPriority,
          message: ticketMessage.trim()
        })
      })

      const data = await res.json()
      if (res.ok) {
        toast.success(`تیکت شما با شماره پیگیری ${data.ticket.ticketNumber} ثبت شد.`)
        setIsCreatingTicket(false)
        setTicketSubject('')
        setTicketMessage('')
        setTickets((prev) => [data.ticket, ...prev])
      } else {
        toast.error(data.error || 'خطا در ثبت تیکت')
      }
    } catch {
      toast.error('خطای شبکه')
    } finally {
      setSubmittingTicket(false)
    }
  }

  // Reply to active ticket
  const handleReplyTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket || !ticketReplyText.trim()) return

    try {
      const res = await apiFetch(`/api/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: ticketReplyText.trim(),
          senderType: 'user',
          senderName: user.name
        })
      })

      const data = await res.json()
      if (res.ok) {
        toast.success('پاسخ شما با موفقیت ارسال شد.')
        setTicketReplyText('')
        setSelectedTicket(data.ticket)
        setTickets((prev) => prev.map((t) => (t.id === data.ticket.id ? data.ticket : t)))
      }
    } catch {
      toast.error('خطای شبکه در ارسال پاسخ')
    }
  }

  const isStaff = user.role === 'admin' || user.role === 'superadmin' || user.isStaff

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50/50 py-10 dark:bg-slate-950">
      <div className="container-x">
        <Link to="/departments/questions?mode=reviews" className="learning-dashboard-link">مرورهای شخصی من <span>بازگشت به سؤال‌هایی که نیاز به تمرین دارند ←</span></Link>
        {/* User Profile Header Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {/* Avatar with Upload Hover Button */}
              <div className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-primary bg-navy text-white shadow">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-violet-300">
                    {user.name.charAt(0) || 'ک'}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  title="تغییر تصویر پروفایل"
                >
                  <Camera className="h-5 w-5" />
                  <span className="text-[9px] mt-0.5">ویرایش</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileChange}
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-navy dark:text-white">{user.name}</h1>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                      isStaff
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {user.role === 'superadmin'
                      ? 'مدیر ارشد سیستم'
                      : user.role === 'admin'
                      ? 'مدیر پنل'
                      : 'دانش‌پژوه بایونوا'}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span dir="ltr" className="font-mono">
                    {user.email}
                  </span>
                  {user.phone && <span>· {user.phone}</span>}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isStaff && (
                <Button asChild size="sm" className="bg-navy hover:bg-navy/90 text-white text-xs font-bold shadow dark:bg-primary">
                  <Link to={user.role==='superadmin'?'/superadmin':'/admin'}>{user.role==='superadmin'?'ورود به پنل مدیر کل':'ورود به پنل ادمین'}</Link>
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 gap-1"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>خروج از حساب</span>
              </Button>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/40">
              <span className="font-mono text-lg font-bold text-navy dark:text-white">
                {toPersianDigits(enrolledCourses.length)}
              </span>
              <p className="text-[11px] text-slate-500">دوره‌های فعال</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/40">
              <span className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {toPersianDigits(attendanceStats.rate)}٪
              </span>
              <p className="text-[11px] text-slate-500">درصد حضور در جلسات</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/40">
              <span className="font-mono text-lg font-bold text-primary">
                {toPersianDigits(certificates.length)}
              </span>
              <p className="text-[11px] text-slate-500">مدارک و گواهی‌ها</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/40">
              <span className="font-mono text-lg font-bold text-amber-600 dark:text-amber-400">
                {toPersianDigits(tickets.filter((t) => t.status !== 'closed').length)}
              </span>
              <p className="text-[11px] text-slate-500">تیکت‌های در جریان</p>
            </div>
          </div>
        </div>

        <Link to="/account" className="inline-flex rounded-xl bg-primary text-white px-5 py-3 mt-5 text-sm font-bold">ویرایش اطلاعات حساب و رمز عبور</Link>
        {/* Dashboard Navigation Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <button
            onClick={() => setActiveTab('courses')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'courses'
                ? 'bg-navy text-white shadow dark:bg-primary'
                : 'text-slate-600 hover:text-navy dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>دوره‌ها و فایل‌های جلسات</span>
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'attendance'
                ? 'bg-navy text-white shadow dark:bg-primary'
                : 'text-slate-600 hover:text-navy dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <CalendarCheck2 className="h-3.5 w-3.5" />
            <span>سوابق حضور و غیاب من</span>
          </button>

          <button
            onClick={() => setActiveTab('certificates')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'certificates'
                ? 'bg-navy text-white shadow dark:bg-primary'
                : 'text-slate-600 hover:text-navy dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>مدارک و گواهی‌نامه‌ها</span>
          </button>

          <button
            onClick={() => setActiveTab('tickets')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'tickets'
                ? 'bg-navy text-white shadow dark:bg-primary'
                : 'text-slate-600 hover:text-navy dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>تیکت‌ها و پشتیبانی</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'orders'
                ? 'bg-navy text-white shadow dark:bg-primary'
                : 'text-slate-600 hover:text-navy dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>تراکنش‌ها و فیش‌ها</span>
          </button>
        </div>

        {/* Tab 1: Enrolled Courses, Recordings & Materials */}
        {activeTab === 'courses' && (
          <div className="mt-6 space-y-6">
            {enrolledCourses.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {enrolledCourses.map((course: any) => (
                  <div
                    key={course.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="rounded bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        ثبت‌نام تأیید شده
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        {course.duration}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-navy dark:text-white leading-7">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {course.description}
                    </p>

                    {/* Online Platform Access Link */}
                    {course.onlineAccessUrl && (
                      <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs dark:border-blue-900/40 dark:bg-blue-950/30">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                            <Radio className="h-3.5 w-3.5 text-blue-600" />
                            <span>محیط آنلاین: {course.onlinePlatform || 'پلتفرم وبینار'}</span>
                          </span>
                          {course.onlineLinkReleased ? (
                            <a
                              href={course.onlineAccessUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-blue-700 hover:underline flex items-center gap-1"
                            >
                              ورود مستقیم به جلسه
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-slate-500 text-[11px]">
                              لینک ۳ ساعت قبل از جلسه فعال می‌شود
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Recorded Course Videos (Requirements 5 & 19) */}
                    {course.recordings && course.recordings.length > 0 && (
                      <div className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                        <div className="flex items-center gap-1.5 font-bold text-navy dark:text-white">
                          <Video className="h-4 w-4 text-primary" />
                          <span>ویدیوهای ضبط‌شده و آرشیو جلسات:</span>
                        </div>
                        <div className="space-y-1.5 mt-2">
                          {course.recordings.map((rec: any) => (
                            <div
                              key={rec.id}
                              className="flex items-center justify-between rounded-lg bg-white p-2.5 border border-slate-200 dark:bg-slate-900 dark:border-slate-800"
                            >
                              <div className="space-y-0.5">
                                <p className="font-semibold text-slate-800 dark:text-slate-200">
                                  {rec.title}
                                </p>
                                {rec.notes && (
                                  <p className="text-[10px] text-slate-400">{rec.notes}</p>
                                )}
                              </div>
                              {rec.url ? <a
                                href={rec.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline shrink-0 mr-2"
                              >
                                مشاهده ضبط
                                <ExternalLink className="h-3 w-3" />
                              </a> : <span className="text-xs text-amber-700">فایل هنوز آپلود نشده</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Supplementary Session Files */}
                    {course.sessionFiles && course.sessionFiles.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                          کتابچه‌ها و فایل‌های تکمیلی ({toPersianDigits(course.sessionFiles.length)} فایل):
                        </p>
                        <div className="space-y-1.5">
                          {course.sessionFiles.map((sf: any) => (
                            <div
                              key={sf.id}
                              className="flex items-center justify-between text-xs rounded-lg bg-slate-50 p-2 dark:bg-slate-800/50"
                            >
                              <span className="truncate max-w-[220px] font-medium text-slate-700 dark:text-slate-300">
                                📄 {sf.title} ({sf.fileSize || 'نمونه'})
                              </span>
                              <a
                                href={sf.fileUrl}
                                download
                                className="text-xs text-primary font-bold hover:underline"
                              >
                                دانلود
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <BookOpen className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                <h3 className="mt-4 text-base font-bold text-navy dark:text-white">
                  هنوز در دوره‌ای ثبت‌نام نکرده‌اید
                </h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  برای شروع یادگیری و دسترسی به فایل‌های آموزشی، از کاتالوگ دوره‌های تخصصی دیدن فرمایید.
                </p>
                <Button asChild size="sm" className="mt-5 text-xs font-bold bg-navy text-white dark:bg-primary">
                  <Link to="/courses">مشاهده دوره‌ها و کارگاه‌های علمی</Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Attendance Records (Critical Requirement 6) */}
        {activeTab === 'attendance' && (
          <div className="mt-6 space-y-6">
            {/* Participation Metrics Banner */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    <span>سیستم نظارت و کنترل کیفی آکادمیک</span>
                  </div>
                  <h3 className="text-xl font-black text-navy dark:text-white">
                    کارنامه و سوابق حضور و غیاب
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    حضور در جلسات جهت صدور مدارک معتبر و دسترسی به فایل‌های ضبط‌شده بررسی و احراز می‌گردد.
                  </p>
                </div>

                <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shrink-0">
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">نرخ مشارکت شما:</span>
                    <span className="font-mono text-3xl font-black text-emerald-600 dark:text-emerald-400">
                      {toPersianDigits(attendanceStats.rate)}٪
                    </span>
                  </div>
                  <div className="w-24">
                    <Progress value={attendanceStats.rate} className="h-2.5 bg-slate-200 dark:bg-slate-700" />
                  </div>
                </div>
              </div>

              {/* 4 Quick Stat Counters */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/40 p-3.5 border border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">کل جلسات ارزیابی‌شده</span>
                  <span className="mt-1 font-mono text-xl font-black text-navy dark:text-white">
                    {toPersianDigits(attendanceStats.total)}
                  </span>
                </div>

                <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 block">جلسات حاضر (تأییدشده)</span>
                  <span className="mt-1 font-mono text-xl font-black text-emerald-600 dark:text-emerald-400">
                    {toPersianDigits(attendanceStats.present)}
                  </span>
                </div>

                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 p-3.5 border border-amber-200 dark:border-amber-800">
                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 block">مرخصی موجه</span>
                  <span className="mt-1 font-mono text-xl font-black text-amber-600 dark:text-amber-400">
                    {toPersianDigits(attendanceRecords.filter((a) => a.status === 'excused').length)}
                  </span>
                </div>

                <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 p-3.5 border border-rose-200 dark:border-rose-800">
                  <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 block">غیبت غیرموجه</span>
                  <span className="mt-1 font-mono text-xl font-black text-rose-600 dark:text-rose-400">
                    {toPersianDigits(attendanceRecords.filter((a) => a.status === 'absent').length)}
                  </span>
                </div>
              </div>
            </div>

            {/* Attendance Records List */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h4 className="text-sm font-bold text-navy dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>ریز گزارش جلسات و کارنامه مستند</span>
              </h4>

              {attendanceRecords.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 pb-3 text-slate-400 dark:border-slate-800">
                        <th className="py-3 font-bold">عنوان رویداد / وبینار</th>
                        <th className="py-3 font-bold">جلسه</th>
                        <th className="py-3 font-bold">وضعیت حضور</th>
                        <th className="py-3 font-bold">توضیحات و مرجع ثبت</th>
                        <th className="py-3 font-bold">تاریخ و ساعت ثبت</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {attendanceRecords.map((att) => (
                        <tr key={att.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 font-bold text-navy dark:text-white">
                            {att.eventTitle}
                          </td>
                          <td className="py-3.5 font-mono text-slate-600 dark:text-slate-300">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold dark:bg-slate-800">
                              جلسه {toPersianDigits(att.sessionNumber)}
                            </span>
                          </td>
                          <td className="py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                att.status === 'present'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : att.status === 'excused'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                              }`}
                            >
                              {att.status === 'present' ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>حاضر در جلسه</span>
                                </>
                              ) : att.status === 'excused' ? (
                                <>
                                  <Clock className="h-3 w-3" />
                                  <span>مرخصی موجه</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="h-3 w-3" />
                                  <span>غیبت</span>
                                </>
                              )}
                            </span>
                          </td>
                          <td className="py-3.5 text-slate-600 dark:text-slate-400 max-w-xs">
                            <span className="truncate block">
                              {att.notes || 'حضور تأیید شد'} ({att.markedBy || 'آموزش'})
                            </span>
                          </td>
                          <td className="py-3.5 font-mono text-slate-400 text-[11px]">
                            {formatToPersianDate(att.markedAt, { showTime: true })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-400">
                  <CalendarCheck2 className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600 mb-2" />
                  <p className="font-semibold text-slate-500 dark:text-slate-400">
                    هنوز جلسه حضور و غیابی برای حساب کاربری شما ثبت نشده است.
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    با شروع دوره‌ها و وبینارهای ثبت‌نام شده، گزارش هفتگی حضور در این بخش به‌روزرسانی خواهد شد.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Certificates & Course Documents (Requirement 6) */}
        {activeTab === 'certificates' && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-navy dark:text-white mb-2">
                مدارک رسمی، گواهی‌نامه‌ها و کارنامه‌ها
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                مدارک صادر شده با شماره استعلام رسمی، بارکد اصالت و امضای هیئت مؤسس بایونوا قابل دانلود و پرینت است.
              </p>

              {certificates.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="rounded bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                            {cert.docType === 'certificate' ? 'گواهی رسمی پایان دوره' : 'کارنامه علمی'}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {cert.fileSize || '1.2 MB'}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-navy dark:text-white leading-6">
                          {cert.title}
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">دوره: {cert.courseTitle}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">صادرکننده: {cert.issuedBy}</p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <span className="font-mono text-[10px] text-slate-400">
                          {formatToPersianDate(cert.issuedAt)}
                        </span>

                        <a
                          href={cert.fileUrl}
                          download={cert.fileName}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-navy/90 dark:bg-primary"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>دانلود فایل مدرک</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-400">
                  تاکنون مدرک یا گواهی جدیدی برای شما صادر نشده است. پس از پایان دوره‌ها و تأیید حضور، مدارک در این بخش قرار می‌گیرند.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Support Tickets (Requirement 8) */}
        {activeTab === 'tickets' && (
          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-navy dark:text-white">
                  سیستم تیکت‌های پشتیبانی
                </h3>
                <p className="text-xs text-slate-500">
                  ارتباط مستقیم با کارشناسان آموزشی، مالی و فنی بایونوا.
                </p>
              </div>

              <Button
                size="sm"
                onClick={() => setIsCreatingTicket(true)}
                className="text-xs font-bold bg-navy text-white hover:bg-navy/90 dark:bg-primary gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>ثبت تیکت جدید</span>
              </Button>
            </div>

            {tickets.length > 0 ? (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-primary dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {t.ticketNumber}
                        </span>
                        <h4 className="text-xs font-bold text-navy dark:text-white">
                          {t.subject}
                        </h4>
                      </div>

                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          t.status === 'open'
                            ? 'bg-blue-100 text-blue-800'
                            : t.status === 'in_progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {t.status === 'open'
                          ? 'در صف بررسی'
                          : t.status === 'in_progress'
                          ? 'در حال پیگیری'
                          : 'پاسخ داده شد'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>دسته: {({technical:'فنی',courses:'آموزشی',financial:'مالی',certificates:'مدارک'} as Record<string,string>)[t.category] || t.category} · پیام‌ها: {toPersianDigits(t.messages?.length || 1)}</span>
                      <span className="font-mono">{formatToPersianDate(t.updatedAt, { showTime: true })}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                شما تاکنون تیکت پشتیبانی ثبت نکرده‌اید.
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Orders & Financial Transactions */}
        {activeTab === 'orders' && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-navy dark:text-white mb-4">
                تاریخچه پرداخت‌ها و سفارشات
              </h3>

              {orders.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {orders.map((o) => (
                    <div key={o.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-navy dark:text-white">{o.serviceTitle}</span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              o.status === 'تأیید و پرداخت شد'
                                ? 'bg-emerald-100 text-emerald-800'
                                : o.status === 'در انتظار تأیید رسید'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-slate-400 font-mono text-[11px]">
                          <span>شماره سفارش: {o.id}</span>
                          {o.receipt?.trackingCode && <span>کد پیگیری: {o.receipt.trackingCode}</span>}
                          <span>{formatToPersianDate(o.createdAt)}</span>
                        </div>
                      </div>

                      <div className="text-left font-mono font-bold text-navy dark:text-white">
                        {toPersianDigits((o.amount / 10).toLocaleString('fa-IR'))} تومان
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-xs text-slate-400">سفارشی ثبت نشده است.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* New Ticket Modal */}
      <Dialog open={isCreatingTicket} onOpenChange={setIsCreatingTicket}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-navy dark:text-white">
              ثبت تیکت پشتیبانی جدید
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateTicket} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">موضوع تیکت</Label>
              <Input
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="مثال: سوال در خصوص نرم‌افزار R جلسه سوم"
                className="text-xs h-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">دسته‌بندی</Label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:bg-slate-900 dark:border-slate-800"
                >
                  <option value="courses">آموزش و دوره‌ها</option>
                  <option value="finance">مالی و فیش بانکی</option>
                  <option value="technical">پشتیبانی فنی و سرور</option>
                  <option value="research">مشاوره پژوهشی</option>
                  <option value="general">عمومی</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">اولویت</Label>
                <select
                  value={ticketPriority}
                  onChange={(e) => setTicketPriority(e.target.value)}
                  className="w-full h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:bg-slate-900 dark:border-slate-800"
                >
                  <option value="low">عادی</option>
                  <option value="medium">متوسط</option>
                  <option value="high">بالا</option>
                  <option value="urgent">فوری</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">شرح پیام</Label>
              <Textarea
                required
                rows={4}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="مشکل، سوال یا درخواست خود را به تفصیل بیان فرمایید..."
                className="text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreatingTicket(false)}
                className="text-xs"
              >
                انصراف
              </Button>
              <Button
                type="submit"
                disabled={submittingTicket}
                size="sm"
                className="text-xs font-bold bg-navy text-white hover:bg-navy/90 dark:bg-primary"
              >
                {submittingTicket ? 'در حال ارسال...' : 'ارسال تیکت به پشتیبانی'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Ticket Details & Thread Conversation Modal */}
      <Dialog open={!!selectedTicket} onOpenChange={(open) => !open && setSelectedTicket(null)}>
        <DialogContent dir="rtl" className="max-w-lg max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-navy dark:text-white flex items-center justify-between">
              <span>تیکت {selectedTicket?.ticketNumber}: {selectedTicket?.subject}</span>
              <span className="text-xs text-slate-400 font-normal">
                وضعیت: {selectedTicket?.status}
              </span>
            </DialogTitle>
          </DialogHeader>

          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto space-y-3 p-1 my-2">
            {selectedTicket?.messages?.map((msg: any) => (
              <div
                key={msg.id}
                className={`p-3 rounded-xl text-xs space-y-1 ${
                  msg.sender === 'user'
                    ? 'bg-slate-100 text-slate-800 mr-auto max-w-[85%] dark:bg-slate-800 dark:text-slate-200'
                    : 'bg-primary/10 text-primary border border-primary/20 ml-auto max-w-[85%]'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-[11px]">
                  <span>{msg.senderName}</span>
                  <span className="font-mono text-slate-400 font-normal text-[10px]">
                    {formatToPersianDate(msg.timestamp, { showTime: true })}
                  </span>
                </div>
                <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
              </div>
            ))}
          </div>

          {/* Reply Form */}
          <form onSubmit={handleReplyTicket} className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-2">
            <Textarea
              rows={2}
              required
              value={ticketReplyText}
              onChange={(e) => setTicketReplyText(e.target.value)}
              placeholder="پاسخ خود را اینجا بنویسید..."
              className="text-xs"
            />
            <div className="flex justify-end">
              <Button size="sm" type="submit" className="text-xs font-bold bg-navy text-white dark:bg-primary gap-1">
                <Send className="h-3 w-3" />
                <span>ارسال پاسخ</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
