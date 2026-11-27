import {apiJson} from '@/lib/api'
import {PasswordField,PASSWORD_REQUIREMENTS} from '@/components/PasswordField'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import type { UserRole } from '@/lib/auth'

const initialForm = { name: '', email: '', phone: '', password: '', role: 'student' as UserRole, interests: '', persianFirstName: '', persianLastName: '', englishFirstName: '', englishLastName: '', educationLevel: '', educationOther: '', semester: '', major: '' }

export default function Auth() {
  const location = useLocation(); const navigate = useNavigate(); const { login, register } = useAuth(); const isRegister = location.pathname === '/register'
  const [form, setForm] = useState(initialForm); const [busy, setBusy] = useState(false)
  const [captcha,setCaptcha]=useState<any>(null),[answer,setAnswer]=useState(''),[code,setCode]=useState(''),[emailRequired,setEmailRequired]=useState(false)
  const refreshCaptcha=()=>{setAnswer('');apiJson('/api/auth/captcha').then(setCaptcha).catch(e=>toast.error(e.message))}
  useEffect(()=>{refreshCaptcha();apiJson('/api/app/config').then(v=>setEmailRequired(v.emailLoginRequired)).catch(()=>{})},[isRegister])
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: event.target.value })
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setBusy(true); try { if (isRegister) { if (!form.persianFirstName || !form.persianLastName || !form.educationLevel || !form.major) throw new Error('نام فارسی، وضعیت تحصیلی و رشته را کامل کنید.'); await register({ ...form, captchaId:captcha?.id,captcha:answer, name: `${form.persianFirstName} ${form.persianLastName}`, interests: form.interests.split(',').map((item) => item.trim()).filter(Boolean) }) } else await login(form.email, form.password,{captchaId:captcha?.id,captcha:answer,code}); toast.success(isRegister ? 'حساب شما ساخته شد.' : 'خوش آمدید.'); navigate((location.state as {from?:string}|null)?.from?.startsWith('/')&&!(location.state as any).from.startsWith('//')?(location.state as any).from:'/dashboard',{replace:true}) } catch (error) { toast.error(error instanceof Error ? error.message : 'خطایی رخ داد.') } finally { setBusy(false);refreshCaptcha() } }
  return (
    <div className="bio-grid min-h-[calc(100vh-72px)] py-14 dark:bg-slate-950">
      <div className="container-x max-w-2xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-md md:p-10 dark:border-slate-800 dark:bg-slate-900" dir="rtl">
          <p className="font-latin text-xs font-bold uppercase tracking-[0.25em] text-primary">BIONOVA / ACCOUNT</p>
          <h1 className="mt-3 text-3xl font-extrabold text-navy dark:text-white">
            {isRegister ? 'ساخت حساب کاربری' : 'ورود به پنل کاربری'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {isRegister
              ? 'اطلاعات پروفایل را یک‌بار ثبت کنید تا سفارش‌ها و خدمات شما دقیق‌تر پیگیری شود.'
              : 'برای سفارش خدمات و دیدن فعالیت‌های خود وارد شوید.'}
          </p>

          {!isRegister&&<Link to="/forgot-password" className="block mt-4 text-primary">رمز عبور را فراموش کرده‌اید؟</Link>}
          <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
            {!isRegister&&emailRequired&&<div className="sm:col-span-2 space-y-3"><button type="button" onClick={async()=>{try{const v=await apiJson('/api/auth/email-code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.email,password:form.password})});toast.success(v.message)}catch(e:any){toast.error(e.message)}}}>ارسال کد تأیید به ایمیل</button><Input aria-label="کد تأیید ایمیل" inputMode="numeric" value={code} onChange={e=>setCode(e.target.value)} placeholder="کد شش‌رقمی ایمیل" required/></div>}
            <div className="sm:col-span-2 space-y-2">{captcha&&<img src={captcha.image} alt="کد امنیتی عددی" width={180} height={60}/>}<button type="button" onClick={refreshCaptcha}>کد جدید</button><Input aria-label="کد امنیتی" required inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="کد داخل تصویر"/></div>
            {isRegister && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="reg-persianFirstName" className="text-xs font-bold text-slate-700 dark:text-slate-200">نام فارسی</Label>
                  <Input id="reg-persianFirstName" required value={form.persianFirstName} onChange={set('persianFirstName')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-persianLastName" className="text-xs font-bold text-slate-700 dark:text-slate-200">نام خانوادگی فارسی</Label>
                  <Input id="reg-persianLastName" required value={form.persianLastName} onChange={set('persianLastName')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-englishFirstName" className="text-xs font-bold text-slate-700 dark:text-slate-200">نام انگلیسی</Label>
                  <Input id="reg-englishFirstName" dir="ltr" value={form.englishFirstName} onChange={set('englishFirstName')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-englishLastName" className="text-xs font-bold text-slate-700 dark:text-slate-200">نام خانوادگی انگلیسی</Label>
                  <Input id="reg-englishLastName" dir="ltr" value={form.englishLastName} onChange={set('englishLastName')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-educationLevel" className="text-xs font-bold text-slate-700 dark:text-slate-200">وضعیت تحصیلی</Label>
                  <select
                    id="reg-educationLevel"
                    required
                    value={form.educationLevel}
                    onChange={set('educationLevel')}
                    className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-navy dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:outline-hidden focus:border-primary"
                  >
                    <option value="">انتخاب کنید</option>
                    <option value="bachelor">کارشناسی</option>
                    <option value="master">کارشناسی ارشد</option>
                    <option value="phd">دکتری</option>
                    <option value="medical">پزشکی / دندان‌پزشکی / داروسازی</option>
                    <option value="resident">رزیدنت / دستیار تخصصی</option>
                    <option value="faculty">عضو هیئت علمی</option>
                    <option value="graduate">فارغ‌التحصیل</option>
                    <option value="other">سایر</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-semester" className="text-xs font-bold text-slate-700 dark:text-slate-200">ترم</Label>
                  <Input id="reg-semester" value={form.semester} onChange={set('semester')} placeholder="مثلاً ۵ یا ندارد" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="reg-major" className="text-xs font-bold text-slate-700 dark:text-slate-200">رشته یا حوزه تحصیلی</Label>
                  <Input id="reg-major" required value={form.major} onChange={set('major')} placeholder="مثلاً پرستاری، پزشکی یا آمار زیستی" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="reg-interests" className="text-xs font-bold text-slate-700 dark:text-slate-200">حوزه‌های مورد علاقه</Label>
                  <Input id="reg-interests" value={form.interests} onChange={set('interests')} placeholder="با ویرگول جدا کنید" />
                </div>
              </>
            )}

            <div className={`space-y-2 ${isRegister?'':'sm:col-span-2'}`}>
              <Label htmlFor="auth-email" className="text-xs font-bold text-slate-700 dark:text-slate-200">ایمیل</Label>
              <Input className="h-10" id="auth-email" required type="email" dir="ltr" value={form.email} onChange={set('email')} placeholder="name@example.com" />
            </div>
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="auth-phone" className="text-xs font-bold text-slate-700 dark:text-slate-200">شماره موبایل</Label>
                <Input id="auth-phone" required dir="ltr" inputMode="tel" value={form.phone} onChange={set('phone')} placeholder="09123456789" />
              </div>
            )}
            <div className="space-y-2 sm:col-span-2">
              {isRegister&&<p className="text-xs leading-7">{PASSWORD_REQUIREMENTS}</p>}<Label htmlFor="auth-password" className="text-xs font-bold text-slate-700 dark:text-slate-200">رمز عبور</Label>
              <PasswordField id="auth-password" required className="h-10" dir="ltr" minLength={isRegister?12:8} maxLength={128} value={form.password} onChange={set('password')} placeholder="••••••••" />
              <p className="text-xs text-muted-foreground dark:text-slate-400">{isRegister?'برای حساب خود رمز اختصاصی انتخاب کنید.':'رمز فعلی حساب خود را وارد کنید.'}</p>
            </div>

            <Button disabled={busy} className="w-full font-bold sm:col-span-2" size="lg">
              {busy ? 'در حال بررسی…' : isRegister ? 'ساخت حساب' : 'ورود'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            {isRegister ? 'حساب دارید؟ ' : 'حساب ندارید؟ '}
            <Link className="font-bold text-primary hover:underline" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'وارد شوید' : 'ثبت‌نام کنید'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
