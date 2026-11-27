import { useState, useEffect } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowRight, CheckCircle2, FileText, ChevronDown } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { createOrder } from '@/lib/auth'
import { services, type Service } from '@/data/courses'

export default function ServiceOrder() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  // Find service or fallback to first service (s1) if none selected
  const initialService = services.find((item) => item.id === serviceId) || services[0]
  const [selectedServiceId, setSelectedServiceId] = useState<string>(initialService?.id || 's1')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (serviceId && services.some((s) => s.id === serviceId)) {
      setSelectedServiceId(serviceId)
    }
  }, [serviceId])

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  const currentService: Service =
    services.find((s) => s.id === selectedServiceId) || services[0]

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!note.trim()) {
      toast.error('لطفاً توضیحات یا خلاصه درخواست خود را بنویسید.')
      return
    }
    setBusy(true)
    try { await createOrder({
      userId: user.id,
      serviceId: currentService.id,
      serviceTitle: currentService.title,
      price: currentService.price || 'برآورد پس از بررسی',
      note: note.trim()
    })
    toast.success('درخواست شما با موفقیت ثبت شد. تیم مشاوران علمی بایونوا به زودی با شما تماس خواهند گرفت.')
    setBusy(false)
    navigate('/dashboard')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'ثبت سفارش انجام نشد.') } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader
        no="03"
        titleEn="Service Order"
        title="ثبت سفارش خدمت و مشاوره پژوهشی"
        description="اطلاعات درخواست خود را ثبت کنید تا در سریع‌ترین زمان برای هماهنگی و بررسی پروژه با شما تماس بگیریم."
      />
      <div className="container-x max-w-4xl py-12" dir="rtl">
        <Link
          to="/courses"
          className="mb-6 inline-flex items-center gap-2 text-xs md:text-sm font-bold text-primary hover:underline"
        >
          <ArrowRight className="h-4 w-4" /> بازگشت به فهرست خدمات و دوره‌ها
        </Link>

        <p className="mb-6 rounded-xl border bg-slate-50 dark:bg-slate-900 p-4 text-xs leading-7">این درخواست برای آموزش و مشاوره پژوهشی است. پرداخت هزینه به معنی خرید جایگاه نویسندگی یا تضمین پذیرش و چاپ نیست. دامنه خدمات و هزینه پیش از شروع به تأیید شما می‌رسد.</p>
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
          <form
            onSubmit={submit}
            className="border border-slate-200 bg-white p-6 md:p-8 rounded-3xl dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-6"
          >
            <div>
              <Label htmlFor="service-select" className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                انتخاب خدمت مورد نظر:
              </Label>
              <select
                id="service-select"
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs md:text-sm font-bold text-navy dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:outline-hidden focus:border-primary"
              >
                {services.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.title} — ({srv.price || 'پس از بررسی'})
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <h3 className="text-sm font-bold text-navy dark:text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                {currentService.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {currentService.description}
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="order-note"
                className="text-xs font-bold text-navy dark:text-slate-200 block"
              >
                توضیحات و نیازمندی‌های پروژه <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="order-note"
                required
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="موضوع پژوهش، مقطع تحصیلی، مهلت مورد نظر، زمان مناسب برای تماس و هر توضیح تکمیلی..."
                className="text-xs"
              />
            </div>

            <Button disabled={busy} className="w-full font-bold text-xs md:text-sm py-6" size="lg">
              {busy ? 'در حال ثبت درخواست…' : 'ثبت قطعی درخواست مشاوره'}
            </Button>
          </form>

          {/* Service details sidebar */}
          <aside className="h-fit rounded-3xl border border-slate-800 bg-navy p-6 md:p-8 text-white dark:bg-slate-950 dark:border-slate-800 shadow-md space-y-6">
            <div>
              <span className="font-latin text-[10px] uppercase tracking-widest text-violet-300 font-bold">
                BIONOVA RESEARCH ADVISORY
              </span>
              <p className="mt-2 text-xs text-violet-200">هزینه و برآورد خدمت:</p>
              <p className="mt-1 text-2xl font-black text-emerald-400">
                {currentService.price || 'برآورد پس از بررسی'}
              </p>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3">
              <p className="text-xs font-bold text-slate-200">ویژگی‌های این خدمت:</p>
              <div className="space-y-2.5 text-xs text-white/80">
                {currentService.items.map((item, idx) => (
                  <p key={idx} className="flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white/5 p-3.5 text-[11px] text-slate-300 leading-relaxed border border-white/10">
              💡 پس از ثبت درخواست، پرونده پروژه شما توسط مدیر بخش مشاوره بررسی شده و ظرف کمتر از ۲۴ ساعت جهت هماهنگی جلسه با شما تماس گرفته می‌شود.
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
