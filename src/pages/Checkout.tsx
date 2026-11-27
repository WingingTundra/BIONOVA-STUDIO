import {normalizeBankDetails,validBankCard} from '@/lib/bankDetails'
import {persianDateLabel} from '@/lib/mediaPresentation'
import { apiFetch } from '@/lib/api'
import { useState, useEffect, useRef } from 'react'
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom'
import {
  CreditCard,
  Copy,
  Check,
  Upload,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Tag,
  Clock,
  User,
  Phone,
  Mail,
  FileCheck2,
  FileImage,
  X,
  ExternalLink,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useContent } from '@/context/ContentContext'
import { useAuth } from '@/context/AuthContext'
import { recordBrowsingHistory } from '@/lib/history'

type BankDetails = {
  cardNumber: string
  cardHolder: string
  bankName: string
  sheba: string
  accountNumber?: string
}

export default function Checkout() {
  const { courseId: paramCourseId } = useParams()
  const [searchParams] = useSearchParams()
  const queryCourseId = searchParams.get('courseId')
  const effectiveCourseId = paramCourseId || queryCourseId

  const navigate = useNavigate()
  const { content } = useContent()
  const { user } = useAuth()

  // Find course or build fallback event from params
  const matchedCourse = content.courses.find(
    (item) => String(item.id) === String(effectiveCourseId)
  )

  const course = matchedCourse || {
    id: effectiveCourseId || 'event-custom',
    title: searchParams.get('title') || 'رویداد و وبینار تخصصی بایونوا',
    description: searchParams.get('desc') || 'کارگاه و دوره آموزشی تخصصی در حوزه زیست‌فناوری و علوم داده',
    price: searchParams.get('price') || '۲,۸۰۰,۰۰۰ تومان',
    priceAmount: Number(searchParams.get('amount')) || 28000000, // 28,000,000 Rials
    level: 'تخصصی',
    format: 'آنلاین + ضبط ویدیو',
    duration: '۱۲ ساعت',
    status: 'در حال ثبت‌نام',
    seasons: [],
  }

  // Record in browsing history
  useEffect(() => {
    if (course.title) {
      recordBrowsingHistory({
        id: course.id,
        title: course.title,
        category: 'course',
        url: `/checkout/${course.id}`,
      })
    }
  }, [course.id, course.title])

  // Bank info state
  const [bankDetails, setBankDetails] = useState<BankDetails>(normalizeBankDetails())
  const [bankError,setBankError]=useState('')
  const [bankLoading,setBankLoading]=useState(true)

  // Discount code state
  const [code, setCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [appliedCode, setAppliedCode] = useState('')

  // Step state: 1 = review & discount, 2 = card transfer & submit receipt, 3 = success confirmation
  const [step, setStep] = useState<1 | 2 | 3>(1)

  // Receipt & transfer form
  const [copiedCard, setCopiedCard] = useState(false)
  const [copiedSheba, setCopiedSheba] = useState(false)
  const [payerName, setPayerName] = useState(user?.name || '')
  const [payerPhone, setPayerPhone] = useState(user?.phone || '')
  const [payerEmail, setPayerEmail] = useState(user?.email || '')
  const [payerCardEnd, setPayerCardEnd] = useState('')
  const [trackingCode, setTrackingCode] = useState('')
  const [notes, setNotes] = useState('')
  const [receiptImage, setReceiptImage] = useState<string | null>(null)
  const [receiptFileName, setReceiptFileName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedOrder, setSubmittedOrder] = useState<any>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadBank=async()=>{setBankLoading(true);setBankError('');try{const res=await apiFetch('/api/company/bank-details');if(!res.ok)throw new Error('دریافت حساب بانکی انجام نشد.');const data=normalizeBankDetails(await res.json());if(!validBankCard(data)||!data.cardHolder)throw new Error('اطلاعات حساب بانکی هنوز تکمیل نشده است.');setBankDetails(data)}catch(e:any){setBankError(e.message)}finally{setBankLoading(false)}}
  useEffect(()=>{loadBank()},[])

  // Update user form fields if user logs in
  useEffect(() => {
    if (user) {
      if (!payerName) setPayerName(user.name)
      if (!payerPhone) setPayerPhone(user.phone)
      if (!payerEmail) setPayerEmail(user.email)
    }
  }, [user])

  // Calculation
  const originalPrice = course.priceAmount || 28000000
  const discountAmount = Math.round((originalPrice * discountPercent) / 100)
  const finalPriceRials = Math.max(0, originalPrice - discountAmount)
  const finalPriceTomans = Math.round(finalPriceRials / 10)

  // Apply discount code
  const handleApplyCode = () => {
    const clean = code.trim().toUpperCase()
    if (!clean) {
      toast.error('لطفاً کد تخفیف را وارد کنید.')
      return
    }

    const found = content.discountCodes.find(
      (item) =>
        item.active &&
        item.code === clean &&
        (!item.expiresAt || item.expiresAt >= new Date().toISOString().slice(0, 10))
    )

    if (!found) {
      // Check hardcoded promo fallback
      if (clean === 'BIONOVA' || clean === 'BIO20') {
        setDiscountPercent(20)
        setAppliedCode(clean)
        toast.success('کد تخفیف ویژه ۲۰٪ اعمال گردید.')
        return
      }
      toast.error('کد تخفیف نامعتبر یا منقضی شده است.')
      return
    }

    setDiscountPercent(found.percent)
    setAppliedCode(found.code)
    toast.success(`${found.percent}٪ تخفیف با موفقیت اعمال گردید.`)
  }

  const handleCopyCard = () => {
    if(!validBankCard(bankDetails))return;
    const rawNumber = bankDetails.cardNumber.replace(/[\s-]/g, '')
    navigator.clipboard.writeText(rawNumber)
    setCopiedCard(true)
    toast.success('شماره کارت با موفقیت کپی شد.')
    setTimeout(() => setCopiedCard(false), 2500)
  }

  const handleCopySheba = () => {
    const rawSheba = bankDetails.sheba.replace(/[\s-]/g, '')
    navigator.clipboard.writeText(rawSheba)
    setCopiedSheba(true)
    toast.success('شماره شبا با موفقیت کپی شد.')
    setTimeout(() => setCopiedSheba(false), 2500)
  }

  // Handle Receipt Image Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('لطفاً فقط فایل تصویری (JPG، PNG) فیش واریز را انتخاب کنید.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.')
      return
    }

    setReceiptFileName(file.name)
    const reader = new FileReader()
    reader.onload = (event) => {
      setReceiptImage(event.target?.result as string)
      toast.success('تصویر فیش واریزی بارگذاری شد.')
    }
    reader.readAsDataURL(file)
  }

  // Handle Cancel & Abandoned Checkout Audit
  const handleCancelCheckout = async (currentStep: number) => {
    try {
      await apiFetch('/api/audit/abandoned-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'guest',
          userName: payerName || user?.name || 'مشتری بالقوه',
          userPhone: payerPhone || user?.phone || '',
          userEmail: payerEmail || user?.email || '',
          courseId: course.id,
          courseTitle: course.title,
          stepReached: currentStep === 2 ? 'مرحله ۲: انصراف در صفحه اطلاعات کارت بانکی و بارگذاری فیش' : 'مرحله ۱: انصراف در صفحه پیش‌فاکتور دوره',
          amount: finalPriceRials,
          reason: 'انصراف کاربر از تکمیل فرایند ثبت‌نام و پرداخت'
        })
      })
    } catch {
      // Best-effort audit logging
    }
    toast.info('فرایند ثبت‌نام لغو شد. دوره در سبد مرور شما ذخیره شده است.')
    navigate('/courses')
  }

  // Submit Bank Transfer Receipt
  const handleSubmitTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    if(!validBankCard(bankDetails)||bankError){toast.error('ابتدا اطلاعات بانکی را دوباره دریافت کنید.');return}

    if (!trackingCode.trim()) {
      toast.error('وارد کردن شماره پیگیری یا ارجاع بانکی الزامی است.')
      return
    }

    if (!payerName.trim() || !payerPhone.trim()) {
      toast.error('لطفاً نام و نام خانوادگی و شماره موبایل خود را وارد کنید.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        userId: user?.id || 'guest',
        userName: payerName.trim(),
        userEmail: payerEmail.trim(),
        userPhone: payerPhone.trim(),
        courseId: course.id,
        courseTitle: course.title,
        amount: finalPriceRials,
        discountApplied: appliedCode || null,
        trackingCode: trackingCode.trim(),
        payerCardEnd: payerCardEnd.trim(),
        payerName: payerName.trim(),
        receiptImageUrl: receiptImage,
        notes: notes.trim(),
      }

      const res = await apiFetch('/api/orders/card-transfer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('bionova_auth_token_v1')
            ? { Authorization: `Bearer ${localStorage.getItem('bionova_auth_token_v1')}` }
            : {}),
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'خطایی در ثبت فیش واریز رخ داد.')
      }

      setSubmittedOrder(data.order)
      setStep(3) // Success confirmation screen
      toast.success('فیش واریزی با موفقیت ثبت شد و در صف بررسی قرار گرفت!')
    } catch (err: any) {
      toast.error(err.message || 'خطا در ثبت اطلاعات پرداخت.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {(bankLoading||bankError)&&<div role="status" className="container-x my-4 border rounded-xl p-4 text-sm">{bankLoading?'در حال دریافت اطلاعات بانکی…':bankError}{bankError&&<button type="button" className="text-primary underline mr-3" onClick={loadBank}>تلاش مجدد</button>}</div>}
      <PageHeader
        no="03"
        titleEn="Checkout & Registration"
        title="ثبت‌نام و تسویه حساب"
        description="انتقال امن کارت‌به‌کارت و ارسال فیش واریزی جهت فعال‌سازی فوری دسترسی"
      />
      {course?.bannerUrl&&<div className="container-x pt-8"><img className="w-full max-h-[480px] aspect-video object-contain rounded-2xl border bg-slate-50" src={course.bannerUrl} alt={`بنر ${course.title}`}/><p className="text-sm mt-3 text-primary">شروع دوره: {persianDateLabel(course.startsAt,true)}</p></div>}

      <div className="container-x max-w-4xl py-12" dir="rtl">
        {/* Step Indicator */}
        <div className="mb-10 flex items-center justify-center gap-3 text-xs sm:text-sm font-bold">
          <div
            className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${
              step === 1
                ? 'bg-navy text-white shadow-md'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
              {step > 1 ? '✓' : '۱'}
            </span>
            <span>بررسی دوره و تخفیف</span>
          </div>

          <span className="text-slate-300">←</span>

          <div
            className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${
              step === 2
                ? 'bg-navy text-white shadow-md'
                : step === 3
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
              {step > 2 ? '✓' : '۲'}
            </span>
            <span>واریز کارت‌به‌کارت و ارسال فیش</span>
          </div>

          <span className="text-slate-300">←</span>

          <div
            className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${
              step === 3 ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-100 text-slate-500'
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
              ۳
            </span>
            <span>تأیید و دریافت کد</span>
          </div>
        </div>

        {/* ================= STEP 1: REVIEW & DISCOUNT ================= */}
        {step === 1 && (
          <div className="grid gap-8 md:grid-cols-[1fr_340px]">
            {/* Left: Course Card Details */}
            <div className="border border-slate-200 bg-white p-7 shadow-sm rounded-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <span className="rounded bg-primary/10 px-3 py-1 text-xs font-bold text-primary dark:text-violet-300">
                  {course.level} · {course.format}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  مدت آموزش: {course.duration}
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-extrabold text-navy dark:text-white leading-9">
                {course.title}
              </h1>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{course.description}</p>

              {course.seasons && course.seasons.length > 0 && (
                <div className="mt-6 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-navy dark:text-slate-200">سرفصل‌های آموزشی:</h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {course.seasons.map((s, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Discount Code Section */}
              <div className="mt-8 border-t border-slate-100 dark:border-slate-800 pt-6">
                <label className="flex items-center gap-1.5 text-xs font-bold text-navy dark:text-slate-200">
                  <Tag className="h-4 w-4 text-primary" />
                  آیا کد تخفیف دارید؟
                </label>
                <div className="mt-2.5 flex gap-2">
                  <Input
                    dir="ltr"
                    placeholder="مثال: BIO30 یا NOROOZ"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="font-mono text-sm tracking-wider uppercase"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleApplyCode}
                    className="shrink-0 font-bold border-primary text-primary hover:bg-primary hover:text-white"
                  >
                    اعمال تخفیف
                  </Button>
                </div>

                {discountPercent > 0 && (
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <span>کد تخفیف {appliedCode} فعال شد:</span>
                    <span>{discountPercent}٪ تخفیف اعمال گردید</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Price Summary & Next Button */}
            <aside className="h-fit space-y-4">
              <div className="border border-slate-200 bg-white p-6 shadow-sm rounded-xl dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold text-navy dark:text-white border-b pb-3 dark:border-slate-800">
                  خلاصه فاکتور ثبت‌نام
                </h3>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>شهریه پایه:</span>
                    <span className="font-mono font-semibold">
                      {originalPrice.toLocaleString('fa-IR')} ریال
                    </span>
                  </div>

                  {discountPercent > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>تخفیف ({discountPercent}٪):</span>
                      <span className="font-mono">
                        - {discountAmount.toLocaleString('fa-IR')} ریال
                      </span>
                    </div>
                  )}

                  <div className="border-t border-dashed border-slate-200 dark:border-slate-700 pt-3">
                    <div className="flex items-center justify-between text-base font-extrabold text-navy dark:text-white">
                      <span>مبلغ قابل پرداخت:</span>
                      <span className="font-mono text-primary text-lg">
                        {finalPriceRials.toLocaleString('fa-IR')} ریال
                      </span>
                    </div>
                    <div className="mt-1 text-left text-xs text-slate-500 font-mono">
                      (معادل {finalPriceTomans.toLocaleString('fa-IR')} تومان)
                    </div>
                  </div>
                </div>

                <Button
                  disabled={bankLoading||!!bankError||!validBankCard(bankDetails)}
                  onClick={() => setStep(2)}
                  className="mt-6 w-full gap-2 bg-navy py-6 text-sm font-extrabold text-white hover:bg-navy/90 shadow-lg hover:shadow-xl transition-all"
                >
                  ادامه و مشاهده اطلاعات کارت بانکی
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <button
                  type="button"
                  onClick={() => handleCancelCheckout(1)}
                  className="mt-3 block w-full text-center text-xs text-rose-500 hover:text-rose-600 font-semibold transition-colors py-1"
                >
                  ✕ انصراف از ثبت‌نام و بازگشت به لیست دوره‌ها
                </button>

                <p className="mt-2 text-center text-[11px] text-muted-foreground">
                  واریز مستقیم از تمامی بانک‌های کشور با کارت‌به‌کارت
                </p>
              </div>

              {/* Safety notice */}
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-xs text-indigo-950 dark:border-indigo-900/50 dark:bg-indigo-950/20 dark:text-indigo-200 flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="leading-5">
                  تمام واریزی‌ها توسط تیم مالی بایونوا اعتبارسنجی شده و رسید تأییدیه رسمی صادر می‌شود.
                </p>
              </div>
            </aside>
          </div>
        )}

        {/* ================= STEP 2: BANK CARD & RECEIPT SUBMISSION ================= */}
        {step === 2 && (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            {/* Left: Form to submit receipt */}
            <form
              onSubmit={handleSubmitTransfer}
              className="border border-slate-200 bg-white p-7 shadow-sm rounded-xl dark:border-slate-800 dark:bg-slate-900 space-y-6"
            >
              <div>
                <h2 className="text-xl font-extrabold text-navy dark:text-white">
                  مشخصات واریز و ثبت فیش
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  پس از انتقال وجه به کارت مدیرعامل، اطلاعات زیر را جهت بررسی سریع و فعال‌سازی ثبت‌نام
                  تکمیل کنید.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navy dark:text-slate-200 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-primary" />
                    نام و نام خانوادگی واریزکننده *
                  </label>
                  <Input
                    required
                    placeholder="مثال: سارا محمدی"
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navy dark:text-slate-200 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    شماره موبایل جهت پیامک و هماهنگی *
                  </label>
                  <Input
                    required
                    dir="ltr"
                    type="tel"
                    placeholder="09123456789"
                    value={payerPhone}
                    onChange={(e) => setPayerPhone(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navy dark:text-slate-200 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    ایمیل (جهت ارسال لینک رویداد و دسترسی)
                  </label>
                  <Input
                    dir="ltr"
                    type="email"
                    placeholder="sara@example.com"
                    value={payerEmail}
                    onChange={(e) => setPayerEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navy dark:text-slate-200 flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-primary" />
                    ۴ رقم آخر کارت واریزکننده (اختیاری)
                  </label>
                  <Input
                    dir="ltr"
                    maxLength={4}
                    placeholder="مثال: 5678"
                    value={payerCardEnd}
                    onChange={(e) => setPayerCardEnd(e.target.value)}
                    className="font-mono"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-navy dark:text-slate-200 flex items-center gap-1.5">
                    <FileCheck2 className="h-4 w-4 text-primary" />
                    شماره پیگیری / شماره ارجاع بانکی *
                  </label>
                  <Input
                    required
                    dir="ltr"
                    placeholder="کد پیگیری مندرج روی رسید (مثال: 82947163)"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    className="font-mono text-sm tracking-wider font-bold"
                  />
                </div>

                {/* Receipt Image Upload */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-navy dark:text-slate-200 flex items-center gap-1.5">
                    <FileImage className="h-4 w-4 text-primary" />
                    تصویر فیش یا اسکرین‌شات واریزی (پیشنهاد می‌شود)
                  </label>

                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {receiptImage ? (
                    <div className="relative rounded-lg border border-emerald-300 bg-emerald-50/50 p-4 dark:border-emerald-800 dark:bg-emerald-950/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={receiptImage}
                            alt="Receipt Preview"
                            className="h-16 w-16 rounded object-cover border border-slate-200"
                          />
                          <div>
                            <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                              تصویر فیش بارگذاری شد
                            </p>
                            <p className="text-[11px] text-slate-500 font-mono truncate max-w-xs">
                              {receiptFileName || 'receipt_screenshot.png'}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setReceiptImage(null)
                            setReceiptFileName('')
                          }}
                          className="rounded p-1 text-slate-400 hover:text-rose-500"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-6 text-center transition-colors hover:border-primary hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/40"
                    >
                      <Upload className="h-8 w-8 text-primary/70 animate-bounce" />
                      <p className="mt-2 text-xs font-bold text-navy dark:text-white">
                        برای انتخاب تصویر رسید یا اسکرین‌شات کلیک کنید
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        فرمت‌های JPG، PNG یا WEBP (حداکثر ۵ مگابایت)
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-navy dark:text-slate-200">
                    توضیحات تکمیلی (اختیاری)
                  </label>
                  <Textarea
                    placeholder="هرگونه یادداشت یا توضیحات خاص درباره نحوه واریز یا هماهنگی..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-6">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="font-bold text-xs"
                  >
                    ← بازگشت به فاکتور
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleCancelCheckout(2)}
                    className="font-bold text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                  >
                    انصراف از پرداخت
                  </Button>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="gap-2 bg-emerald-600 px-6 py-6 text-sm font-extrabold text-white hover:bg-emerald-700 shadow-lg"
                >
                  {submitting ? 'در حال ثبت رسید...' : 'تأیید نهایی و ارسال فیش واریز'}
                  <Check className="h-4 w-4" />
                </Button>
              </div>
            </form>

            {/* Right: CEO Bank Card Visual & Copy Box */}
            <aside className="space-y-5">
              {/* Realistic Iranian Bank Card Preview */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-navy p-6 text-white shadow-2xl border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-violet-300">
                    {bankDetails.bankName}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                    <span className="h-3 w-3 rounded-full bg-rose-500 opacity-80" />
                  </div>
                </div>

                {/* EMV Chip & Contactless */}
                <div className="my-6 flex items-center justify-between">
                  <div className="h-8 w-11 rounded bg-amber-400/80 border border-amber-300/50 shadow-inner" />
                  <span className="font-latin text-[10px] tracking-widest text-white/50 uppercase">
                    BIONOVA VIP PAY
                  </span>
                </div>

                {/* 16-Digit Card Number */}
                <div className="text-center" dir="ltr">
                  <p className="font-mono text-xl sm:text-2xl font-bold tracking-[0.2em] text-white drop-shadow">
                    <bdi dir="ltr">{normalizeBankDetails(bankDetails).formattedCard}</bdi>
                  </p>
                </div>

                {/* Cardholder Name & Amount */}
                <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-4 text-xs">
                  <div>
                    <p className="text-[10px] text-white/60">نام دارنده حساب:</p>
                    <p className="mt-0.5 font-bold text-white">{bankDetails.cardHolder}</p>
                  </div>
                  <div className="text-left" dir="ltr">
                    <p className="text-[10px] text-white/60">مبلغ واریزی:</p>
                    <p className="mt-0.5 font-mono font-bold text-emerald-400">
                      {finalPriceTomans.toLocaleString()} تومان
                    </p>
                  </div>
                </div>
              </div>

              {/* 1-Click Copy Buttons */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <Button
                  type="button"
                  disabled={bankLoading||!!bankError||!validBankCard(bankDetails)}
                  onClick={handleCopyCard}
                  className={`w-full gap-2 py-5 font-bold transition-all ${
                    copiedCard
                      ? 'bg-emerald-600 text-white'
                      : 'bg-primary text-white hover:bg-primary/90'
                  }`}
                >
                  {copiedCard ? (
                    <>
                      <Check className="h-4 w-4" /> شماره کارت ۱۶ رقمی کپی شد
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" /> کپی شماره کارت جهت انتقال
                    </>
                  )}
                </Button>

                {bankDetails.accountNumber&&<p className="text-xs border rounded-lg p-3 flex flex-wrap justify-between gap-2"><span>شماره حساب</span><bdi dir="ltr" className="font-mono select-all">{bankDetails.accountNumber}</bdi></p>}
                {bankDetails.sheba && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopySheba}
                    className="w-full gap-2 text-xs font-bold border-slate-300 dark:border-slate-700"
                  >
                    {copiedSheba ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> شماره شبا کپی شد
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> کپی شماره شبا (پایا / ساتنا)
                      </>
                    )}
                  </Button>
                )}

                <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 dark:bg-slate-800/50 dark:text-slate-400 space-y-1">
                  <p className="font-bold text-navy dark:text-slate-200">راهنمای انتقال:</p>
                  <p>۱. اپلیکیشن بانکی خود (بلوبانک، آپ، رسالت، ملی و ...) را باز کنید.</p>
                  <p>۲. مبلغ دقیق ({finalPriceTomans.toLocaleString('fa-IR')} تومان) را واریز نمایید.</p>
                  <p>۳. کد پیگیری را در کادر فرم ثبت و ارسال کنید.</p>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* ================= STEP 3: SUBMITTED CONFIRMATION ================= */}
        {step === 3 && (
          <div className="mx-auto max-w-xl text-center border border-emerald-200 bg-white p-10 rounded-2xl shadow-xl dark:border-emerald-900/60 dark:bg-slate-900">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-10 w-10 animate-in zoom-in-50 duration-300" />
            </div>

            <h2 className="mt-6 text-2xl font-black text-navy dark:text-white">
              رسید پرداخت شما با موفقیت ثبت شد!
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              اطلاعات واریز شما برای رویداد «{course.title}» دریافت شد و هم‌اکنون در صف بررسی و
              اعتبارسنجی کارشناسان مالی بایونوا قرار دارد.
            </p>

            <div className="my-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 text-right space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">کد پیگیری ثبت‌شده:</span>
                <span className="font-mono font-bold text-navy dark:text-white">{trackingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">شماره سفارش:</span>
                <span className="font-mono font-bold text-primary">
                  {submittedOrder?.id || 'ord-pending'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">مبلغ واریزی:</span>
                <span className="font-mono font-bold text-navy dark:text-white">
                  {finalPriceTomans.toLocaleString('fa-IR')} تومان
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">وضعیت:</span>
                <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                  در انتظار تأیید رسید توسط ادمین
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-indigo-50/70 p-4 text-xs leading-6 text-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200 text-right flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p>
                به محض اینکه ادمین رسید شما را تأیید کند، یک اعلان فوری در <b>زنگوله بالای سایت</b> برای
                شما ارسال می‌شود و دوره بلافاصله در پنل کاربری شما آزاد می‌گردد.
              </p>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild className="w-full sm:w-auto bg-navy font-bold text-white hover:bg-navy/90">
                <Link to="/dashboard">مشاهده وضعیت در پنل کاربری</Link>
              </Button>
              <Button asChild variant="outline" className="w-full sm:w-auto font-bold border-slate-300">
                <Link to="/courses">بازگشت به فهرست دوره‌ها</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
