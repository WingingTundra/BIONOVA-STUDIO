import {canAdmin,canOpenAdminTab} from '@/lib/adminPermissions'
import {normalizeBankDetails} from '@/lib/bankDetails'
import {RecycleBin,NotificationManager} from '@/components/admin/ArchiveControls'
import {PersianDateTimeField} from '@/components/PersianDateTimeField'
import {CourseMediaManager} from '@/components/admin/CourseMediaManager'
import {validateSquareFile,persianDateLabel} from '@/lib/mediaPresentation'
import {validateResearchCoverFile} from '@/components/ResearchCover'
import {EducationalProductsManager} from '@/components/admin/EducationalProductsManager'
import {AccountingPanel} from '@/components/admin/AccountingPanel'
import {NotesLibrary} from '@/components/admin/NotesLibrary'
import {ContactInbox} from '@/components/admin/ContactInbox'
import {PlatformStats} from '@/components/admin/PlatformStats'
import {TeamDirectory} from '@/components/admin/TeamDirectory'
import {StorageManager} from '@/components/admin/StorageManager'
import {PodcastManager,ResearchAlertManager,RecordingsManager} from '@/components/admin/ContentLibraries'
import { AssetUpload } from '@/components/AssetUpload'
import { apiFetch } from '@/lib/api'
import { useState, useEffect } from 'react'
import { Navigate, Link } from 'react-router-dom'
import {
  FileAudio,
  FileText,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  ShoppingBag,
  Bot,
  Lock,
  RefreshCw,
  Key,
  Download,
  Copy,
  Check,
  Server,
  Globe,
  Terminal,
  ExternalLink,
  BookOpen,
  AlertTriangle,
  CreditCard,
  CheckCircle2,
  XCircle,
  Eye,
  Send,
  Radio,
  Smartphone,
  Mail,
  X,
  ZoomIn,
  AlertCircle,
  Banknote,
  Star,
  Share2,
  FileSpreadsheet,
  Award,
  HelpCircle,
  LifeBuoy,
  MessageSquare,
  Shield,
  SlidersHorizontal
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { useContent } from '@/context/ContentContext'
import { PaymentManagement } from '@/components/admin/PaymentManagement'
import { EventManager } from '@/components/admin/EventManager'
import { EventFilesManager } from '@/components/admin/EventFilesManager'
import { ReviewsManager } from '@/components/admin/ReviewsManager'
import { SocialLinksManager } from '@/components/admin/SocialLinksManager'
import { AbandonedCheckoutsManager } from '@/components/admin/AbandonedCheckoutsManager'
import { AttendanceManager } from '@/components/admin/AttendanceManager'
import { CertificatesManager } from '@/components/admin/CertificatesManager'
import { TicketsManager } from '@/components/admin/TicketsManager'
import { SmsMessagingManager } from '@/components/admin/SmsMessagingManager'
import { AdminChatWidget } from '@/components/admin/AdminChatWidget'
import { UsersManager } from '@/components/admin/UsersManager'
import { SiteContentManager } from '@/components/admin/SiteContentManager'
import { EventQuestionsManager } from '@/components/admin/EventQuestionsManager'
import { PermissionsMatrixManager } from '@/components/admin/PermissionsMatrixManager'
import { DepartmentResourcesManager } from '@/components/admin/DepartmentResourcesManager'
import AdminQuestions from '@/pages/AdminQuestions'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Menu, GraduationCap } from 'lucide-react'
import type { Department, DiscountCode, ManagedCourse } from '@/lib/content'

type Tab =
  | 'recycle_bin'
  | 'overview'
  | 'financial'
  | 'payments'
  | 'events_mgmt'
  | 'session_files'
  | 'attendance'
  | 'certificates'
  | 'event_questions'
  | 'users_mgmt'
  | 'permissions_matrix'
  | 'tickets'
  | 'sms_messaging'
  | 'admin_chat'
  | 'site_cms'
  | 'resources_mgmt'
  | 'dept_questions'
  | 'reviews'
  | 'abandoned'
  | 'social'
  | 'staff'
  | 'orders'
  | 'bot'
  | 'storage'
  | 'security'
  | 'podcasts'
  | 'recordings'
  | 'media'
  | 'courses'
  | 'products'
  | 'notes'
  | 'departments'
  | 'about'
  | 'site'

const fieldClass = 'h-10 w-full border border-slate-200 bg-white px-3 text-sm rounded focus:outline-none focus:ring-1 focus:ring-primary'

export default function Admin() {
  const { user,refreshUser } = useAuth()
  const {
    content,
    saveSite,
    saveTeam,
    saveDepartments,
    saveMedia,
    addMedia,
    saveCourses,
    saveNotes,
    saveDiscounts,
    reloadCms
  } = useContent()

  useEffect(()=>{const visible=()=>{if(!document.hidden)void refreshUser()};document.addEventListener('visibilitychange',visible);return()=>document.removeEventListener('visibilitychange',visible)},[user?.id])
  const [requestedTab,setTab]=useState<Tab>(()=>(new URLSearchParams(window.location.hash.split('?')[1]||'').get('tab')||'overview') as Tab)
  const tab=canOpenAdminTab(user,requestedTab)?requestedTab:'overview'
  const [courseStartsAt, setCourseStartsAt] = useState('')
  const activeRole: string = user?.role === 'superadmin' ? 'superadmin' : 'admin'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Overview and Staff state from API
  const [metrics, setMetrics] = useState<any>(null)
  const [staffData, setStaffData] = useState<{ staffUsers: any[]; allowlist: any[]; elevationCodes: any[] }>({
    staffUsers: [],
    allowlist: [],
    elevationCodes: []
  })
  const [auditLogs, setAuditLogs] = useState<any[]>([])
  const [serverOrders, setServerOrders] = useState<any[]>([])
  const [apiKeys, setApiKeys] = useState<any[]>([])
  const [loadingStaff, setLoadingStaff] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  // Forms
  const [newAllowlist, setNewAllowlist] = useState({ email: '', role: 'admin', notes: '' })
  const [newCodeForm, setNewCodeForm] = useState({ role: 'admin', maxUses: 5, expiresAt: '2027-12-31' })
  const [newApiKeyForm, setNewApiKeyForm] = useState({ name: 'کلید ربات تلگرام', role: 'bot_sync' })
  const [generatedRawKey, setGeneratedRawKey] = useState<string | null>(null)

  // Webhook Tester
  const [testSimMessage, setTestSimMessage] = useState('سلام، مایل به ثبت نام در دوره سرچ پیشرفته هستم.')
  const [testSenderName, setTestSenderName] = useState('دکتر حسینی (کاربر تلگرام)')
  const [testResult, setTestResult] = useState<any>(null)
  const [testingWebhook, setTestingWebhook] = useState(false)

  // Content forms
  const [siteForm, setSiteForm] = useState({
    name: content.site.name,
    nameEn: content.site.nameEn,
    tagline: content.site.tagline,
    description: content.site.description,
    mission: content.site.mission,
    vision: content.site.vision,
    email: content.site.contact.email
  })
  const [mediaForm, setMediaForm] = useState({
    type: 'podcast' as 'podcast' | 'news',
    title: '',
    description: '',
    fileName: '',
    fileSize: 0,
    category: '',
    season: 'فصل اول',
    podcastKind: 'research' as 'research' | 'educational',
    sourceUrl: '',
    copyright: '',
    tags: [] as string[],
    bannerUrl: '',
    avatarUrl: '',
    audioUrl: '',
    published: true
  })
  const [noteForm, setNoteForm] = useState({
    title: '',
    subject: '',
    pages: 0,
    level: 'کارشناسی',
    description: '',
    fileName: '',
    fileUrl: '',
    fileSize: 0,
    free: true
  })
  const [courseForm, setCourseForm] = useState({
    title: '',
    level: 'مقدماتی تا پیشرفته',
    imageUrl: '', bannerUrl: '',
    duration: '',
    format: 'آنلاین تعاملی',
    description: '',
    price: '',
    priceAmount: 0,
    status: 'درحال ثبت‌نام',
    seasons: ''
  })
  const [discountForm, setDiscountForm] = useState({ code: '', percent: 15, expiresAt: '' })
  const [newDept, setNewDept] = useState({ title: '', slug: '', description: '' })

  // Bank details settings
  const [bankSettings, setBankSettings] = useState(normalizeBankDetails())

  // Receipts and transfer verification state
  const [receiptFilter, setReceiptFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [viewingReceiptImage, setViewingReceiptImage] = useState<string | null>(null)
  const [rejectingOrder, setRejectingOrder] = useState<{ id: string; client: string; title: string } | null>(null)
  const [rejectionReasonInput, setRejectionReasonInput] = useState('')

  // Event category & multi-channel broadcast
  const [eventType, setEventType] = useState('دوره آموزشی جامع')
  const [broadcastChannels, setBroadcastChannels] = useState({
    website: true,
    inApp: true,
    telegram: false,
    sms: false,
    email: false
  })

  // Refresh server metrics
  const fetchOverview = () => {
    apiFetch('/api/admin/overview')
      .then((res) => res.json())
      .then(setMetrics)
      .catch(() => {})
  }

  const fetchStaff = () => {
    setLoadingStaff(true)
    apiFetch('/api/admin/staff')
      .then((res) => res.json())
      .then(setStaffData)
      .catch(() => {})
      .finally(() => setLoadingStaff(false))
  }

  const fetchOrders = () => {
    apiFetch('/api/orders')
      .then((res) => res.json())
      .then(setServerOrders)
      .catch(() => {})
  }

  const fetchBankDetails = () => {
    apiFetch('/api/company/bank-details')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.cardNumber) setBankSettings(normalizeBankDetails(data))
      })
      .catch(() => {})
  }

  const fetchAudit = () => {
    apiFetch('/api/admin/audit-logs')
      .then((res) => res.json())
      .then(setAuditLogs)
      .catch(() => {})
  }

  const fetchKeys = () => {
    apiFetch('/api/bot/api-keys')
      .then((res) => res.json())
      .then(setApiKeys)
      .catch(() => {})
  }

  useEffect(() => {
    fetchOverview()
    if(user?.role==='superadmin')fetchStaff()
    if(canAdmin(user,'finance'))fetchOrders()
    fetchBankDetails()
    fetchAudit()
    if(user?.role==='superadmin')fetchKeys()
  }, [user?.id,JSON.stringify(user?.adminPermissions)])

  // Verify or reject receipt
  const handleVerifyReceipt = async (orderId: string, decision: 'approved' | 'rejected', reason?: string) => {
    try {
      const res = await apiFetch(`/api/orders/${orderId}/verify-receipt`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, rejectionReason: reason })
      })
      const data = await res.json()
      if (res.ok) {
        if (decision === 'approved') {
          toast.success('فیش واریزی با موفقیت تأیید شد و اعلان قبولی به کاربر ارسال گردید 🎉')
        } else {
          toast.success('فیش واریزی رد شد و دلیل آن به کاربر ابلاغ گردید.')
        }
        setRejectingOrder(null)
        setRejectionReasonInput('')
        fetchOrders()
        fetchOverview()
        fetchAudit()
      } else {
        toast.error(data.error || 'خطایی در تغییر وضعیت فیش رخ داد.')
      }
    } catch {
      toast.error('خطای شبکه در ارتباط با سرور')
    }
  }

  // Save CEO bank card details
  const handleSaveBankSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await apiFetch('/api/company/bank-details', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bankSettings)
      })
      if (res.ok) {
        toast.success('اطلاعات حساب بانکی شرکت با موفقیت به‌روزرسانی شد.')
        fetchAudit()
      } else {
        toast.error('خطا در ذخیره اطلاعات کارت')
      }
    } catch {
      toast.error('خطای شبکه')
    }
  }

  if (!user || !['superadmin','admin'].includes(user.role)) return <Navigate to="/login" replace />

  interface NavCluster {
    id: string
    title: string
    color: string
    items: { id: Tab; label: string; icon: any }[]
  }

  const navClusters: NavCluster[] = [
    {
      id: 'cluster_events',
      title: 'رویدادها و آموزش',
      color: 'text-indigo-600 dark:text-indigo-400',
      items: [
        { id: 'events_mgmt', label: 'برگزاری رویداد و لینک جلسات', icon: Radio },
        { id: 'attendance', label: 'حضور و غیاب و ارزیابی جلسات', icon: CheckCircle2 },
        { id: 'certificates', label: 'صدور مدارک و کارنامه‌ها', icon: Award },
        { id: 'session_files', label: 'کتابچه‌ها و اسلایدهای جلسات', icon: BookOpen },
        { id: 'event_questions', label: 'پرسش‌های رویدادهای زنده', icon: HelpCircle },
        { id: 'courses', label: 'مدیریت سیلابس و دوره‌ها', icon: BookOpen }
      ]
    },
    {
      id: 'cluster_users',
      title: 'کاربران و پرسنل',
      color: 'text-violet-600 dark:text-violet-400',
      items: [
        { id: 'recycle_bin', label: 'بازیابی حذف‌شده‌ها', icon: Trash2 },
        { id: 'permissions_matrix', label: 'ماتریس دسترسی‌ها (RBAC)', icon: ShieldCheck },
        { id: 'users_mgmt', label: 'مدیران، کاربران و مسدودی' , icon: Shield },
        { id: 'staff', label: 'پرسنل و کدهای ارتقای امنیتی', icon: Users },
        { id: 'tickets', label: 'کنسول تیکت‌های پشتیبانی', icon: LifeBuoy },
        { id: 'sms_messaging', label: 'ارسال پیامک و اطلاع‌رسانی', icon: Smartphone },
        { id: 'admin_chat', label: 'چت درون‌سازمانی پرسنل', icon: MessageSquare }
      ]
    },
    {
      id: 'cluster_content',
      title: 'محتوا و وب‌سایت',
      color: 'text-teal-600 dark:text-teal-400',
      items: [
        { id: 'resources_mgmt', label: 'منابع دپارتمان‌ها و بیماران', icon: GraduationCap },
        { id: 'dept_questions', label: 'مدیریت آزمون‌های دپارتمان‌ها', icon: HelpCircle },
        { id: 'site_cms', label: 'مدیریت محتوای سایت و تیم', icon: Globe },
        { id: 'social', label: 'شبکه‌های اجتماعی پویا', icon: Share2 },
        { id: 'reviews', label: 'نظرات و بازخورد رویدادها', icon: Star },
        { id: 'media', label: 'ریسرچ‌الر‌ت و مقالات', icon: FileText },
        {id:'podcasts',label:'پادکست‌ها و فایل صوتی',icon:FileAudio},
        {id:'recordings',label:'فایل ضبط‌شده جلسات',icon:FileAudio},
        {id:'products',label:'فروش فایل‌های آموزشی',icon:FileText},
        { id: 'notes', label: 'نوانوت‌ها (جزوات آموزشی)', icon: FileText },
        
      ]
    },
    {
      id: 'cluster_finance',
      title: 'پیشخوان و مالی',
      color: 'text-emerald-600 dark:text-emerald-400',
      items: [
        { id: 'overview', label: 'پیشخوان و آمار کلیدی', icon: Server },
        { id: 'financial', label: 'دپارتمان مالی و درآمد', icon: Banknote },
        { id: 'payments', label: 'مدیریت پرداخت‌ها و فیش‌ها', icon: CreditCard },
        { id: 'abandoned', label: 'سبدهای رهاشده و پیگیری', icon: ShoppingBag },
        { id: 'orders', label: 'سفارشات و تراکنش‌ها', icon: ShoppingBag }
      ]
    },
    {
      id: 'cluster_security',
      title: 'امنیت و سیستم',
      color: 'text-rose-600 dark:text-rose-400',
      items: [
        {id:'storage',label:'ذخیره‌سازی و پشتیبان کامل',icon:Download},
        { id: 'security', label: 'امنیت و استقرار کلودفلر', icon: Lock },
        { id: 'bot', label: 'یکپارچه‌سازی ربات و API', icon: Bot }
      ]
    }
  ]

  const allTabs: Tab[] = [
      'products',
      'overview',
      'permissions_matrix',
      'financial',
      'payments',
      'events_mgmt',
      'session_files',
      'attendance',
      'certificates',
      'event_questions',
      'users_mgmt',
      'tickets',
      'sms_messaging',
      'admin_chat',
      'resources_mgmt',
      'dept_questions',
      'site_cms',
      'reviews',
      'abandoned',
      'social',
      'orders',
      'staff',
      'bot',
      'security',
      'storage',
      'media',
      'podcasts',
      'recordings',
      'courses',
      'notes',
      'departments',
      'about',
      'site'
    ]
  const actualTabs = [...allTabs,'recycle_bin' as Tab].filter(item=>item!=='staff'&&canOpenAdminTab(user,item))
  const allowedSet = new Set(actualTabs)


  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(id)
    toast.success('در کلیپ‌بورد کپی شد.')
    setTimeout(() => setCopiedKey(null), 2500)
  }

  // Allowlist Handler
  const handleAddAllowlist = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newAllowlist.email.trim()) return toast.error('ایمیل را وارد کنید.')
    try {
      const res = await apiFetch('/api/admin/staff/allowlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newAllowlist, requesterEmail: user.email })
      })
      if (res.ok) {
        toast.success(`دسترسی برای ${newAllowlist.email} ایجاد شد.`)
        setNewAllowlist({ email: '', role: 'admin', notes: '' })
        fetchStaff()
        fetchOverview()
      } else {
        const data = await res.json()
        toast.error(data.error || 'خطا در ثبت ایمیل')
      }
    } catch {
      toast.error('خطای شبکه')
    }
  }

  const handleRemoveAllowlist = async (email: string) => {
    if (!confirm(`آیا از لغو دسترسی پرسنل برای ${email} اطمینان دارید؟`)) return
    try {
      const res = await apiFetch(`/api/admin/staff/allowlist/${encodeURIComponent(email)}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        toast.success(`دسترسی ${email} لغو شد.`)
        fetchStaff()
      } else {
        const data = await res.json()
        toast.error(data.error || 'خطا در حذف دسترسی')
      }
    } catch {
      toast.error('خطای شبکه')
    }
  }

  // Generate Elevation Code Handler
  const handleGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await apiFetch('/api/admin/staff/generate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newCodeForm, requesterEmail: user.email })
      })
      if (res.ok) {
        const data = await res.json()
        toast.success(`کد امنیتی ${data.code.code} ساخته شد.`)
        fetchStaff()
      } else { const data = await res.json(); toast.error(data.error || 'تولید کد انجام نشد.') }
    } catch {
      toast.error('خطا در تولید کد')
    }
  }

  // Update Order Status
  const handleOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await apiFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      if (res.ok) {
        toast.success('وضعیت سفارش به‌روزرسانی شد.')
        fetchOrders()
        fetchOverview()
      }
    } catch {
      toast.error('خطا در تغییر وضعیت')
    }
  }

  // Clean Ping Webhook Handler (no fake records created)
  const handlePingWebhook = async () => {
    setTestingWebhook(true)
    try {
      const res = await apiFetch('/api/bot/ping', { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        toast.success(`پینگ موفقیت‌آمیز سرور وب‌هوک (${data.latencyMs}ms) - وضعیت: فعال (بدون ایجاد داده تست)`)
      } else {
        toast.error('پاسخ ناموفق از سرور وب‌هوک')
      }
    } catch {
      toast.error('خطا در برقراری ارتباط با سرور وب‌هوک')
    } finally {
      setTestingWebhook(false)
    }
  }

  // Delete Telegram Lead
  const handleDeleteLead = async (leadId: string) => {
    try {
      const res = await apiFetch(`/api/bot/leads/${leadId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('سرنخ تلگرام با موفقیت حذف شد.')
        fetchOverview()
        reloadCms()
      } else {
        toast.error('خطا در حذف سرنخ')
      }
    } catch {
      toast.error('خطا در برقراری ارتباط با سرور')
    }
  }

  // Webhook Test Handler
  const handleTestWebhook = async () => {
    setTestingWebhook(true)
    try {
      const res = await apiFetch('/api/bot/test-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          simulatedMessage: testSimMessage,
          senderName: testSenderName
        })
      })
      if (res.ok) {
        const data = await res.json()
        setTestResult(data)
        toast.success(`وب‌هوک با موفقیت پاسخ داد (تاخیر: ${data.latencyMs}ms)`)
        fetchOverview()
        reloadCms()
      }
    } catch {
      toast.error('خطا در اجرای تست وب‌هوک')
    } finally {
      setTestingWebhook(false)
    }
  }

  // Create API Key
  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await apiFetch('/api/bot/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newApiKeyForm)
      })
      if (res.ok) {
        const data = await res.json()
        setGeneratedRawKey(data.rawSecretKey)
        toast.success('کلید امنیتی جدید ایجاد شد!')
        fetchKeys()
      }
    } catch {
      toast.error('خطا در تولید کلید')
    }
  }

  const handleRevokeApiKey = async (id: string) => {
    if (!confirm('آیا از ابطال این کلید API اطمینان دارید؟')) return
    try {
      const res = await apiFetch(`/api/bot/api-keys/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('کلید ابطال شد.')
        fetchKeys()
      }
    } catch {
      toast.error('خطا در ابطال کلید')
    }
  }

  // Content actions
  const saveSettings = async () => {
    if (!await saveSite({
      name: siteForm.name,
      nameEn: siteForm.nameEn,
      tagline: siteForm.tagline,
      description: siteForm.description,
      mission: siteForm.mission,
      vision: siteForm.vision,
      contact: { ...content.site.contact, email: siteForm.email }
    })) return
    toast.success('تنظیمات سایت ذخیره شد.')
  }

  const uploadMedia = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mediaForm.title) return toast.error('عنوان الزامی است.')
    if (!await addMedia(mediaForm)) return
    setMediaForm({ ...mediaForm, title: '', description: '', fileName: '', fileSize: 0 })
    toast.success('محتوای جدید ثبت و منتشر شد.')
  }

  const uploadNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteForm.title) return toast.error('عنوان نوانوت را وارد کنید.')
    if (!await saveNotes([{ id: crypto.randomUUID(), ...noteForm }, ...content.notes])) return
    setNoteForm({ ...noteForm, title: '', description: '', fileName: '', fileSize: 0 })
    toast.success('نوانوت با موفقیت ذخیره شد.')
  }

  const addCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseForm.title) return toast.error('عنوان رویداد یا دوره الزامی است.')
    if(!courseStartsAt)return toast.error('تاریخ خورشیدی و ساعت شروع را کامل کنید.')
    if(!courseForm.imageUrl||!courseForm.bannerUrl)return toast.error('تصویر مربعی کارت و بنر کارگاه را بارگذاری کنید.')
    const courseId = `course-${Date.now()}`
    const fullTitle = `[${eventType}] ${courseForm.title}`
    const course: ManagedCourse = {
      id: courseId,
      ...courseForm,
      title: fullTitle,
      startsAt: courseStartsAt ? new Date(courseStartsAt).toISOString() : undefined,
      seasons: courseForm.seasons.split(',').map((s) => s.trim()).filter(Boolean)
    }
    if (!await saveCourses([course, ...content.courses])) return

    // Multi-channel broadcast dispatch if requested
    if (broadcastChannels.inApp || broadcastChannels.telegram || broadcastChannels.sms || broadcastChannels.email) {
      try {
        const res = await apiFetch('/api/admin/events/broadcast', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: fullTitle,
            message: courseForm.description || `رویداد جدید ${fullTitle} با موفقیت در بایونوا منتشر شد.`,
            channels: broadcastChannels,
            link: `/checkout/${courseId}`
          })
        })
        const data = await res.json()
        if (res.ok) {
          toast.success(`رویداد با موفقیت در سایت ثبت و به (${data.dispatchedChannels.join('، ')}) ارسال شد!`)
        } else {
          toast.success('رویداد در کاتالوگ ثبت گردید.')
        }
      } catch {
        toast.success('رویداد در کاتالوگ ثبت گردید.')
      }
    } else {
      toast.success('رویداد در کاتالوگ سایت ثبت گردید.')
    }

    setCourseStartsAt('')
    setCourseForm({
      title: '',
      level: 'مقدماتی تا پیشرفته',
    imageUrl: '', bannerUrl: '',
      duration: '',
      format: 'آنلاین تعاملی',
      description: '',
      price: '',
      priceAmount: 0,
      status: 'درحال ثبت‌نام',
      seasons: ''
    })
  }

  const addDiscount = async () => {
    if (!discountForm.code) return toast.error('کد تخفیف را وارد کنید.')
    const discount: DiscountCode = {
      id: crypto.randomUUID(),
      code: discountForm.code.trim().toUpperCase(),
      percent: discountForm.percent,
      expiresAt: discountForm.expiresAt,
      active: true
    }
    if (!await saveDiscounts([discount, ...content.discountCodes])) return
    setDiscountForm({ code: '', percent: 15, expiresAt: '' })
    toast.success('کد تخفیف ساخته شد.')
  }

  const addDepartment = async () => {
    if (!newDept.title || !newDept.slug) return toast.error('عنوان و slug را وارد کنید.')
    const department: Department = { id: crypto.randomUUID(), ...newDept }
    if (!await saveDepartments([...content.departments, department])) return
    setNewDept({ title: '', slug: '', description: '' })
    toast.success('دپارتمان ثبت شد.')
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-10 min-h-screen text-slate-900 dark:text-slate-100 transition-colors">
      <div className="container-x" dir="rtl">
        <a href="#/admin/operations" className="block rounded-xl bg-primary p-4 text-white mb-6 font-bold">مرکز فرمان، وضعیت سرور، حضور QR و اشتراک‌های مستقل</a>{/* Top Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-7 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold tracking-widest text-primary uppercase">BIONOVA ENTERPRISE</span>
              <span className="rounded bg-navy dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                {activeRole === 'superadmin' ? 'مدیر کل' : 'ادمین'}
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-extrabold text-navy dark:text-white">{activeRole === 'superadmin' ? 'پنل مدیر کل' : 'پنل ادمین'}</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              مدیریت سؤال‌ها، فایل‌ها، پادکست، مقالات، دوره‌ها و سفارش‌ها
            </p>

            <div className="mt-4 flex gap-3 text-xs"><Link to="/dashboard" className="rounded-xl border px-4 py-2">پنل دانشجو / حساب من</Link><Link to="/admin/questions" className="rounded-xl bg-primary text-white px-4 py-2 font-bold">ثبت و مدیریت سؤال‌ها</Link></div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Top Quick-Chat Button -> Dedicated Chat Page */}
            <Button
              asChild
              size="sm"
              className="gap-2 text-xs font-bold rounded-xl transition-all shadow-sm bg-primary text-white hover:bg-primary/90"
            >
              <Link to="/admin/chat">
                <div className="relative flex items-center justify-center">
                  <MessageSquare className="h-4 w-4 text-white" />
                  <span className="absolute -top-1 -right-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </div>
                <span>اتاق گفت‌وگوی پرسنل (صفحه اختصاصی)</span>
              </Link>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fetchOverview()
                if(user.role==='superadmin')fetchStaff()
                if(canAdmin(user,'finance'))fetchOrders()
                void refreshUser()
                toast.success('اطلاعات پیشخوان تازه‌سازی شد.')
              }}
              className="gap-1.5 text-xs font-semibold rounded-xl dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              تازه‌سازی
            </Button>
            <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              نشست امن سرور فعال است
            </div>
          </div>
        </div>

        {/* Mobile Navigation Bar & Drawer Trigger (< lg) */}
        <div className="lg:hidden mb-6 space-y-3">
          {/* Active Section Header & Drawer Trigger */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 truncate">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              <div className="truncate">
                <span className="text-[10px] text-slate-400 block font-bold">بخش فعال پنل مدیریت</span>
                <span className="text-xs font-black text-navy dark:text-white truncate block">
                  {(() => {
                    for (const c of navClusters) {
                      const found = c.items.find((i) => i.id === tab)
                      if (found) return found.label
                    }
                    return 'پیشخوان مدیریت'
                  })()}
                </span>
              </div>
            </div>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  size="sm"
                  className="gap-1.5 min-h-[44px] px-3.5 text-xs font-bold bg-primary text-white hover:bg-primary/90 rounded-xl shrink-0"
                >
                  <Menu className="h-4 w-4" />
                  <span>منوی بخش‌ها</span>
                </Button>
              </SheetTrigger>

              <SheetContent side="right" className="w-[88vw] sm:max-w-md overflow-y-auto p-4" dir="rtl">
                <SheetHeader className="text-right pb-3 border-b border-slate-200 dark:border-slate-800">
                  <SheetTitle className="text-base font-bold text-navy dark:text-white flex items-center justify-between">
                    <span>دسته‌بندی بخش‌های اداری</span>
                    <span className="text-[10px] font-mono text-primary font-bold">BioNOVA Mobile</span>
                  </SheetTitle>
                </SheetHeader>

                <div className="mt-4 space-y-4">
                  {navClusters.map((cluster) => {
                    const visibleItems = cluster.items.filter((item) => allowedSet.has(item.id))
                    if (visibleItems.length === 0) return null
                    return (
                      <div key={cluster.id} className="space-y-1.5">
                        <div className={`px-2 py-1 text-[11px] font-black uppercase tracking-wider ${cluster.color} flex items-center gap-1.5`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          <span>{cluster.title}</span>
                        </div>
                        {visibleItems.map((item) => {
                          const Icon = item.icon
                          const isActive = tab === item.id
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setTab(item.id)
                                setMobileMenuOpen(false)
                              }}
                              className={`flex w-full min-h-[44px] items-center justify-between rounded-xl px-3 py-2.5 text-right text-xs font-bold transition-all ${
                                isActive
                                  ? 'bg-navy text-white shadow-xs dark:bg-primary'
                                  : 'text-slate-700 hover:bg-slate-100 hover:text-navy dark:text-slate-300 dark:hover:bg-slate-800'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 truncate">
                                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                                <span className="truncate">{item.label}</span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Quick Horizontal Scroll Pill Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-bold no-scrollbar">
            {[
              { id: 'overview' as Tab, label: 'پیشخوان' },
              { id: 'permissions_matrix' as Tab, label: 'ماتریس دسترسی' },
              { id: 'users_mgmt' as Tab, label: 'کاربران' },
              { id: 'payments' as Tab, label: 'فیش‌های بانکی' },
              { id: 'events_mgmt' as Tab, label: 'رویدادها' },
              { id: 'admin_chat' as Tab, label: 'چت پرسنل' },
              { id: 'site_cms' as Tab, label: 'محتوای سایت' }
            ].filter(shortcut=>actualTabs.includes(shortcut.id)).map((shortcut) => (
              <button
                key={shortcut.id}
                type="button"
                onClick={() => setTab(shortcut.id)}
                className={`min-h-[38px] whitespace-nowrap rounded-xl px-3.5 py-1.5 transition-all text-xs shrink-0 ${
                  tab === shortcut.id
                    ? 'bg-navy text-white shadow-xs dark:bg-primary'
                    : 'bg-white text-slate-700 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {shortcut.label}
              </button>
            ))}
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
          {/* Desktop Sidebar Navigation (Hidden on mobile) */}
          <aside className="hidden lg:block h-fit border border-slate-200 bg-white p-3 shadow-sm rounded-2xl dark:border-slate-800 dark:bg-slate-900 sticky top-24">
            <div className="px-2 pb-2 text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 dark:border-slate-800 mb-2">
              <span>دسته‌بندی بخش‌های اداری</span>
              <span className="text-[10px] font-mono text-primary font-bold">BioNOVA Hub</span>
            </div>
            <nav className="space-y-4 max-h-[calc(100vh-180px)] overflow-y-auto pr-1">
              {navClusters.map((cluster) => {
                const visibleItems = cluster.items.filter((item) => allowedSet.has(item.id))
                if (visibleItems.length === 0) return null
                return (
                  <div key={cluster.id} className="space-y-1">
                    <div className={`px-2 py-1 text-[11px] font-black uppercase tracking-wider ${cluster.color} flex items-center gap-1.5`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      <span>{cluster.title}</span>
                    </div>
                    {visibleItems.map((item) => {
                      const Icon = item.icon
                      const isActive = tab === item.id
                      const pendingPaymentsCount =
                        item.id === 'payments'
                          ? serverOrders.filter(
                              (o) =>
                                (o.receipt || o.trackingCode) &&
                                (o.status === 'در انتظار تأیید رسید' || o.status === 'در حال بررسی')
                            ).length
                          : 0
                      const pendingOrdersCount =
                        item.id === 'orders'
                          ? serverOrders.filter((o) => o.status === 'در حال بررسی').length
                          : 0

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTab(item.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-right text-xs font-semibold transition-all ${
                            isActive
                              ? 'bg-navy text-white shadow-sm dark:bg-primary'
                              : 'text-slate-700 hover:bg-slate-100 hover:text-navy dark:text-slate-300 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                isActive ? 'text-violet-300 dark:text-white' : 'text-slate-500'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>

                          {pendingPaymentsCount > 0 && (
                            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white font-mono animate-pulse">
                              {pendingPaymentsCount}
                            </span>
                          )}
                          {pendingOrdersCount > 0 && (
                            <span className="rounded-full bg-slate-500 px-1.5 py-0.2 text-[10px] font-bold text-white font-mono">
                              {pendingOrdersCount}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </nav>

            <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
              <Link
                to="/admin/questions"
                className="flex items-center justify-between px-2.5 py-2 text-xs font-semibold text-primary hover:underline rounded-lg hover:bg-primary/5 transition-colors"
              >
                <span>بانک سوالات تخصصی</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="min-w-0 space-y-6">
            {/* RBAC PERMISSIONS MATRIX TAB */}
            {tab === 'permissions_matrix' && <PermissionsMatrixManager />}

            {/* DEPARTMENT RESOURCES & PATIENT EDUCATION CMS TAB */}
            {tab === 'resources_mgmt' && <DepartmentResourcesManager />}

            {/* 1. OVERVIEW TAB */}
            {false && tab === 'overview' && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'کاربران ثبت‌نام شده', value: metrics?.totalUsers ?? '...', icon: Users },
                    { label: 'پرسنل و مدیران', value: metrics?.totalStaff ?? staffData.allowlist.length, icon: ShieldCheck },
                    { label: 'سفارشات خدمات', value: metrics?.totalOrders ?? serverOrders.length, icon: ShoppingBag },
                    { label: 'سفارشات در انتظار بررسی', value: metrics?.pendingOrders ?? '۰', icon: AlertTriangle, alert: true },
                    { label: 'سرنخ‌های ربات تلگرام', value: metrics?.totalLeads ?? content.telegramLeads.length, icon: Bot },
                    { label: 'دوره‌های فعال', value: content.courses.length, icon: BookOpen },
                    { label: 'مقالات ریسرچ الرت', value: content.media.filter((m) => m.type === 'news').length, icon: FileText },
                    { label: 'پادکست‌های منتشر شده', value: content.media.filter((m) => m.type === 'podcast' && m.published).length, icon: FileAudio }
                  ].map((stat, idx) => (
                    <div key={idx} className="border border-slate-200 bg-white p-5 shadow-sm rounded">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                        <stat.icon className={`h-4 w-4 ${stat.alert ? 'text-amber-500' : 'text-slate-400'}`} />
                      </div>
                      <p className="mt-2 text-2xl font-extrabold font-mono text-navy">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Quick Shortcuts */}
                {user?.role==='superadmin' && <div className="grid gap-4 md:grid-cols-3">
                  <div className="border border-slate-200 bg-white p-5 rounded">
                    <h3 className="font-bold text-navy flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-primary" />
                      مدیریت پرسنل و دسترسی‌ها
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-5">
                      ایمیل همکاران جدید را در لیست مجاز وارد کرده یا کدهای ارتقا تولید نمایید.
                    </p>
                    <Button onClick={() => setTab('staff')} size="sm" variant="outline" className="mt-4 w-full text-xs font-bold">
                      تنظیم سطوح دسترسی
                    </Button>
                  </div>

                  <div className="border border-slate-200 bg-white p-5 rounded">
                    <h3 className="font-bold text-navy flex items-center gap-2 text-sm">
                      <Bot className="h-4 w-4 text-primary" />
                      همگام‌سازی ربات و وب‌هوک
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-5">
                      سرنخ‌های ثبت‌نامی تلگرام را مشاهده کرده یا ارتباط وب‌هوک را تست نمایید.
                    </p>
                    <Button onClick={() => setTab('bot')} size="sm" variant="outline" className="mt-4 w-full text-xs font-bold">
                      مرکز عملیات ربات
                    </Button>
                  </div>

                  <div className="border border-slate-200 bg-white p-5 rounded">
                    <h3 className="font-bold text-navy flex items-center gap-2 text-sm">
                      <Lock className="h-4 w-4 text-primary" />
                      مرکز امنیت و کلودفلر
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-5">
                      تنظیمات WAF، هدرهای امنیتی HSTS و بکاپ کامل پایگاه داده را دریافت کنید.
                    </p>
                    <Button onClick={() => setTab('security')} size="sm" variant="outline" className="mt-4 w-full text-xs font-bold">
                      ابزارهای استقرار
                    </Button>
                  </div>
                </div>

                }
                {user?.role==='admin'&&<div className="flex flex-wrap gap-3"><Button onClick={()=>setTab('dept_questions')}>ثبت سؤال</Button><Button onClick={()=>setTab('podcasts')}>پادکست‌ها</Button><Button onClick={()=>setTab('media')}>ریسرچ‌الر‌ت</Button></div>}
                {/* Live Audit Log Preview */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <div className="flex items-center justify-between border-b pb-4">
                    <h2 className="text-base font-bold text-navy flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-primary" />
                      آخرین فعالیت‌های ثبت‌شده در سیستم (Audit Trail)
                    </h2>
                    <span className="text-xs text-muted-foreground font-mono">Real-time log recorder</span>
                  </div>

                  <div className="mt-4 divide-y divide-slate-100">
                    {auditLogs.slice(0, 5).map((log) => (
                      <div key={log.id} className="py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold">
                            {log.action}
                          </span>
                          <span className="font-semibold text-navy">{log.performedBy}</span>
                          <span className="text-muted-foreground">→ {log.target}</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
                          <span>IP: {log.ip}</span>
                          <span>{new Date(log.timestamp).toLocaleTimeString('fa-IR')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* FINANCIAL DEPARTMENT TAB */}
            {tab==='overview'&&(canAdmin(user,'analytics')||canAdmin(user,'finance'))&&<PlatformStats finance={canAdmin(user,'finance')}/>}
            {tab==='financial'&&canAdmin(user,'finance')&&<AccountingPanel/>}
            {tab === 'financial' && canAdmin(user,'finance') && <button className="border rounded-xl px-4 py-3" onClick={() => setTab('payments')}>بررسی رسیدها و پرداخت‌های مشتریان</button>}

            {/* PAYMENT MANAGEMENT TAB */}
            {(tab === 'payments'||tab === 'orders') && canAdmin(user,'finance') && (
              false ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-xs dark:border-rose-900/50 dark:bg-rose-950/20">
                  <ShieldCheck className="mx-auto h-12 w-12 text-rose-500 mb-3" />
                  <h3 className="font-extrabold text-rose-800 dark:text-rose-300 text-sm">
                    محدودیت دسترسی امنیتی (سطح ۳: هماهنگی رویداد و محتوا)
                  </h3>
                  <p className="mt-2 text-rose-700 dark:text-rose-400 max-w-md mx-auto leading-6">
                    بررسی رسیدها و اطلاعات مالی کاربران در اختیار مدیر کل و ادمین است.
                  </p>
                </div>
              ) : (
                <PaymentManagement
                  orders={serverOrders}
                  onRefresh={() => {
                    fetchOrders()
                    fetchOverview()
                    fetchAudit()
                  }}
                  bankSettings={bankSettings}
                  canEditBank={user.role==='superadmin'}
                  onSaveBankSettings={async (newSettings) => {
                    if (activeRole !== 'superadmin') {
                      toast.error('تنها مدیر ارشد / مدیرعامل مجاز به ویرایش شماره کارت است.')
                      return
                    }
                    const res=await apiFetch('/api/company/bank-details',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(newSettings)})
                    const data=await res.json()
                    if(!res.ok)throw new Error(data.error||'ذخیره مشخصات کارت بانکی انجام نشد.')
                    setBankSettings(normalizeBankDetails(data.bankDetails))

                  }}
                  onVerifyReceipt={handleVerifyReceipt}
                />
              )
            )}

            {/* EVENTS & MEETING LINKS RELEASE TAB */}
            {tab === 'events_mgmt' && (
              <EventManager
                courses={content.courses}
                onRefresh={fetchOverview}
                onSelectEventForFiles={() => setTab('session_files')}
              />
            )}

            {/* SUPPLEMENTARY FILES & BOOKLETS TAB */}
            {tab === 'session_files' && (
              <EventFilesManager
                courses={content.courses}
                onRefresh={fetchOverview}
              />
            )}

            {/* REVIEWS & FEEDBACK TAB */}
            {tab === 'reviews' && (
              <ReviewsManager />
            )}

            {/* ABANDONED CHECKOUTS & FUNNEL AUDIT TAB */}
            {tab === 'abandoned' && canAdmin(user,'finance') && (
              <AbandonedCheckoutsManager />
            )}

            {/* DYNAMIC SOCIAL MEDIA LINKS TAB */}
            {tab === 'social' && (
              <SocialLinksManager />
            )}



            {/* 4. TELEGRAM BOT & API TAB */}
            {tab === 'bot' && (
              <div className="space-y-6">
                {/* Bot Sync Status Banner */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                          ● سرور وب‌هوک فعال
                        </span>
                        <span className="font-mono text-xs text-slate-400">API Endpoint: /api/bot/webhook</span>
                      </div>
                      <h2 className="mt-2 text-lg font-bold text-navy">مرکز ارتباط و یکپارچه‌سازی با ربات تلگرام</h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        اطلاعات متقاضیان دوره‌ها در تلگرام مستقیماً از طریق وب‌هوک و API در این سامانه همگام‌سازی می‌شود.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePingWebhook}
                        disabled={testingWebhook}
                        className="gap-2 text-xs font-bold"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${testingWebhook ? 'animate-spin' : ''}`} />
                        {testingWebhook ? 'ارسال درخواست...' : 'تست پینگ وب‌هوک'}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Interactive Webhook Simulator */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <h3 className="font-bold text-navy text-sm flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-primary" />
                    شبیه‌ساز پیام و تست وب‌هوک تلگرام
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    یک پیام نمونه ارسالی از ربات را تست کنید تا ببینید سیستم چگونه لید را پردازش و ثبت می‌کند.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label className="text-xs">نام کاربر در تلگرام</Label>
                      <Input
                        value={testSenderName}
                        onChange={(e) => setTestSenderName(e.target.value)}
                        placeholder="نام مخاطب"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">پیام یا درخواست ثبت‌نام</Label>
                      <Input
                        value={testSimMessage}
                        onChange={(e) => setTestSimMessage(e.target.value)}
                        placeholder="متن پیام دریافتی از بات"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleTestWebhook}
                    disabled={testingWebhook}
                    className="mt-4 font-bold text-xs gap-1.5"
                  >
                    شبیه‌سازی دریافت وب‌هوک و پاسخ آنی
                  </Button>

                  {testResult && (
                    <div className="mt-4 rounded bg-slate-900 p-4 text-xs font-mono text-emerald-400" dir="ltr">
                      <div className="text-slate-400 mb-1">// HTTP 200 OK — Latency: {testResult.latencyMs}ms</div>
                      <pre className="overflow-x-auto">{JSON.stringify(testResult.responsePayload, null, 2)}</pre>
                    </div>
                  )}
                </div>

                {/* Telegram Inbound Leads Table */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <h3 className="font-bold text-navy text-sm">سرنخ‌های ورودی از بات تلگرام (Leads Stream)</h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="border-b bg-slate-50 text-slate-500">
                          <th className="p-3">شناسه تلگرام</th>
                          <th className="p-3">نام و مشخصات</th>
                          <th className="p-3">رشته و مقطع</th>
                          <th className="p-3">ترم</th>
                          <th className="p-3">تماس</th>
                          <th className="p-3">زمان ثبت</th>
                          <th className="p-3 text-center">عملیات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {content.telegramLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-mono text-primary font-bold">{lead.telegramUserId || lead.id}</td>
                            <td className="p-3 font-bold text-navy">{lead.name}</td>
                            <td className="p-3">{lead.field} ({lead.education})</td>
                            <td className="p-3 font-mono">{lead.semester}</td>
                            <td className="p-3 font-mono text-slate-600" dir="ltr">{lead.phone || lead.email}</td>
                            <td className="p-3 font-mono text-muted-foreground">{new Date(lead.createdAt).toLocaleDateString('fa-IR')}</td>
                            <td className="p-3 text-center">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteLead(lead.id)}
                                className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                title="حذف لید"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* API Keys Manager */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <h3 className="font-bold text-navy text-sm">کلیدهای API جهت احراز هویت سرویس‌های خارجی و بات</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    این کلیدها را در تنظیمات ربات یا اسکریپت‌های سرور خود به‌عنوان <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">Authorization: Bearer &lt;TOKEN&gt;</code> قرار دهید.
                  </p>

                  <form onSubmit={handleCreateApiKey} className="mt-4 flex flex-wrap gap-2">
                    <Input
                      placeholder="عنوان کلید (مثلاً: سرور ربات تلگرام)"
                      className="w-64"
                      value={newApiKeyForm.name}
                      onChange={(e) => setNewApiKeyForm({ ...newApiKeyForm, name: e.target.value })}
                    />
                    <Button type="submit" className="font-bold text-xs gap-1.5">
                      <Plus className="h-4 w-4" /> تولید کلید جدید
                    </Button>
                  </form>

                  {generatedRawKey && (
                    <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-4 text-xs">
                      <p className="font-bold text-amber-900">کلید تولید شده (فقط یک‌بار نمایش داده می‌شود، آن را ذخیره کنید):</p>
                      <div className="mt-2 flex items-center justify-between rounded bg-white p-2 font-mono text-xs border">
                        <span>{generatedRawKey}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(generatedRawKey, 'raw-key')}
                          className="h-7 gap-1"
                        >
                          <Copy className="h-3 w-3" /> کپی
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 divide-y divide-slate-100">
                    {apiKeys.map((key) => (
                      <div key={key.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                        <div>
                          <b className="text-navy">{key.name}</b>
                          <p className="font-mono text-slate-400 mt-0.5">Prefix: {key.prefix}••••••••</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400 font-mono">آخرین استفاده: {key.lastUsedAt}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRevokeApiKey(key.id)}
                            className="h-7 text-rose-600 hover:bg-rose-50"
                          >
                            ابطال
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. SECURITY & CLOUDFLARE DEPLOYMENT TAB */}
            {tab === 'security' && (
              <div className="space-y-6">
                {/* Database Backup & SQL Migration Download Card */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                      <h2 className="text-base font-bold text-navy flex items-center gap-2">
                        <Download className="h-5 w-5 text-primary" />
                        پایگاه داده امن و دانلود خروجی‌های Production
                      </h2>
                      <p className="mt-1 text-xs text-muted-foreground leading-5">
                        دیتابیس سیستم به‌صورت مستحکم و Atomic ذخیره شده است. شما می‌توانید فایل اسکریپت مهاجرت SQL یا نسخه کامل پشتیبان JSON را مستقیماً دریافت کنید.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs font-bold border-navy text-navy">
                        <a href="/api/admin/security/export-sql" download="bionova_schema_dump.sql">
                          <Download className="h-3.5 w-3.5" />
                          دانلود اسکریپت SQL (schema.sql)
                        </a>
                      </Button>

                      <Button asChild size="sm" className="gap-1.5 text-xs font-bold bg-navy text-white hover:bg-navy/90">
                        <a href="/api/admin/security/backup" download="bionova_database_backup.json">
                          <Download className="h-3.5 w-3.5" />
                          دانلود نسخه پشتیبان JSON
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Cloudflare Configuration & WAF Guide */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <h3 className="font-bold text-navy text-base flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    راهنمای استقرار پشت کلودفلر (Cloudflare WAF & DNS Setup)
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-6">
                    برای اتصال دامنه اختصاصی (مانند <code className="font-mono text-primary">bionova.ir</code>) و فعال‌سازی بالاترین سطح امنیت WAF و مقابله با حملات DDoS:
                  </p>

                  <div className="mt-5 space-y-4 text-xs">
                    <div className="rounded border border-slate-200 bg-slate-50 p-4">
                      <h4 className="font-bold text-navy">۱. تنظیمات رکورد DNS در Cloudflare</h4>
                      <p className="mt-1 text-slate-600">
                        یک رکورد A به آی‌پی سرور خصوصی خود و یک رکورد CNAME برای www اضافه کرده و علامت ابر نارنجی (Proxied) را روشن بگذارید.
                      </p>
                    </div>

                    <div className="rounded border border-slate-200 bg-slate-50 p-4">
                      <h4 className="font-bold text-navy">۲. تنظیم SSL/TLS Encryption Mode</h4>
                      <p className="mt-1 text-slate-600">
                        در تب SSL/TLS کلودفلر، حالت را روی <b>Full (strict)</b> قرار دهید تا ترافیک بین کلودفلر و سرور شما رمزنگاری شود.
                      </p>
                    </div>

                    <div className="rounded border border-slate-200 bg-slate-50 p-4">
                      <h4 className="font-bold text-navy">۳. قوانین WAF و محافظت از پنل پرسنل</h4>
                      <p className="mt-1 text-slate-600">
                        یک Custom WAF Rule برای مسیر <code className="font-mono text-primary">/admin*</code> تعریف کنید و آن را به Cloudflare Zero Trust یا اعتبارسنجی دو مرحله‌ای متصل نمایید.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Nginx & Real-IP Reverse Proxy Generator */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-navy text-base flex items-center gap-2">
                        <Server className="h-5 w-5 text-primary" />
                        کانفیگ Nginx اختصاصی (Real-IP & Security Headers)
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        این کانفیگ را در <code className="font-mono">/etc/nginx/sites-available/bionova</code> قرار دهید تا IP واقعی کاربران پشت کلودفلر ثبت شود.
                      </p>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(
                          `server {
    server_name bionova.ir www.bionova.ir;
    # Cloudflare Real IP restoration
    set_real_ip_from 173.245.48.0/20;
    set_real_ip_from 103.21.244.0/22;
    real_ip_header CF-Connecting-IP;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}`,
                          'nginx-config'
                        )
                      }
                      className="gap-1.5 text-xs"
                    >
                      {copiedKey === 'nginx-config' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      کپی کانفیگ Nginx
                    </Button>
                  </div>

                  <div className="mt-4 rounded bg-slate-900 p-4 text-xs font-mono text-slate-200 overflow-x-auto" dir="ltr">
                    <pre>{`server {
    server_name bionova.ir www.bionova.ir;

    # Cloudflare Real-IP Restoration
    set_real_ip_from 173.245.48.0/20;
    set_real_ip_from 103.21.244.0/22;
    set_real_ip_from 104.16.0.0/13;
    real_ip_header CF-Connecting-IP;

    # Enterprise Hardening Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}`}</pre>
                  </div>
                </div>

                {/* Audit Logs Table */}
                <div className="border border-slate-200 bg-white p-6 shadow-sm rounded">
                  <div className="flex items-center justify-between border-b pb-4">
                    <h3 className="font-bold text-navy text-sm">گزارش کامل وقایع امنیتی و تغییرات پرسنل (Audit Logs)</h3>
                    <Button size="sm" variant="outline" onClick={fetchAudit} className="gap-1 text-xs">
                      <RefreshCw className="h-3 w-3" /> تازه‌سازی لاگ‌ها
                    </Button>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="border-b bg-slate-50 text-slate-500">
                          <th className="p-3">رویداد</th>
                          <th className="p-3">انجام‌دهنده</th>
                          <th className="p-3">جزئیات / هدف</th>
                          <th className="p-3">آدرس IP</th>
                          <th className="p-3">زمان</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-mono font-bold text-navy">{log.action}</td>
                            <td className="p-3 font-semibold">{log.performedBy}</td>
                            <td className="p-3 text-slate-600">{log.target}</td>
                            <td className="p-3 font-mono text-[11px] text-slate-400" dir="ltr">{log.ip}</td>
                            <td className="p-3 font-mono text-muted-foreground">{new Date(log.timestamp).toLocaleString('fa-IR')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab==='storage'&&<StorageManager/>}
            {tab==='media'&&<ResearchAlertManager/>}
            {tab==='podcasts'&&<PodcastManager/>}
            {tab==='recordings'&&<RecordingsManager/>}

            {/* 7. COURSES & EVENTS TAB WITH MULTI-CHANNEL BROADCAST */}
            {tab === 'courses' && (
              <section className="space-y-6">
                <CourseMediaManager/>
                <form onSubmit={addCourse} className="border border-slate-200 bg-white p-6 rounded-xl shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b pb-4 dark:border-slate-800">
                    <div>
                      <h2 className="text-base font-extrabold text-navy dark:text-white flex items-center gap-2">
                        <Radio className="h-5 w-5 text-primary" />
                        انتشار رویداد جدید و اطلاع‌رسانی چندکاناله (Multi-Channel Event Broadcast)
                      </h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        رویداد، وبینار یا کارگاه را منتشر کنید و کانال‌های اعلان خودکار (سایت، زنگوله، ربات تلگرام، پیامک و ایمیل) را مشخص نمایید.
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 my-5"><div><p className="text-xs mb-2">تصویر کارت ۱:۱ (اجباری)</p><AssetUpload purpose="square-cover" validateFile={validateSquareFile} accept=".png,.jpg,.jpeg,.webp" onUploaded={f=>setCourseForm({...courseForm,imageUrl:f.url})}/>{courseForm.imageUrl&&<img className="w-28 aspect-square object-cover rounded-xl" src={courseForm.imageUrl} alt="تصویر کارت دوره"/>}</div><div><p className="text-xs mb-2">بنر کارگاه ۱۶:۹ (اجباری)</p><AssetUpload purpose="research-cover" validateFile={validateResearchCoverFile} accept=".png,.jpg,.jpeg,.webp" onUploaded={f=>setCourseForm({...courseForm,bannerUrl:f.url})}/>{courseForm.bannerUrl&&<img className="w-44 aspect-video object-cover rounded-xl" src={courseForm.bannerUrl} alt="بنر کارگاه"/>}</div></div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">دسته‌بندی و نوع رویداد *</Label>
                      <select
                        className="mt-1.5 h-10 w-full border border-slate-200 bg-white px-3 text-xs rounded-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                      >
                        <option value="دوره جامع">دوره جامع آموزشی (Comprehensive Course)</option>
                        <option value="کارگاه تخصصی">کارگاه عملی و تخصصی (Specialized Workshop)</option>
                        <option value="وبینار آنلاین">وبینار و سخنرانی آنلاین (Online Webinar)</option>
                        <option value="رویداد حضوری">رویداد و همایش حضوری (In-Person Event)</option>
                      </select>
                    </div>

                    <div>
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">عنوان رویداد یا دوره *</Label>
                      <Input
                        className="mt-1.5 text-xs"
                        required
                        placeholder="مثلاً: کارگاه طراحی پرایمر و بیوانفورماتیک کاربردی"
                        value={courseForm.title}
                        onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      />
                    </div>

                    <div><Label htmlFor="course-starts-at" className="text-xs font-bold">تاریخ و ساعت شروع دوره *</Label><PersianDateTimeField value={courseStartsAt} onChange={setCourseStartsAt}/><p className="text-xs mt-2">{courseStartsAt?persianDateLabel(courseStartsAt,true):''}</p></div>
                    <div>
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">مدت زمان آموزش</Label>
                      <Input
                        className="mt-1.5 text-xs"
                        placeholder="مثلاً: ۲۰ ساعت (۴ جلسه)"
                        value={courseForm.duration}
                        onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">فرمت برگزاری</Label>
                      <Input
                        className="mt-1.5 text-xs"
                        placeholder="مثلاً: آنلاین تعاملی در اسکای‌روم + ویدیو کامل"
                        value={courseForm.format}
                        onChange={(e) => setCourseForm({ ...courseForm, format: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">شهریه به ریال (جهت کارت‌به‌کارت) *</Label>
                      <Input
                        className="mt-1.5 text-xs font-mono"
                        type="number"
                        placeholder="مثلاً: 25000000 (۲,۵۰۰,۰۰۰ تومان)"
                        value={courseForm.priceAmount || ''}
                        onChange={(e) => {
                          const val = Number(e.target.value)
                          setCourseForm({
                            ...courseForm,
                            priceAmount: val,
                            price: val ? `${(val / 10).toLocaleString('fa-IR')} تومان` : ''
                          })
                        }}
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">متن نمایشی قیمت</Label>
                      <Input
                        className="mt-1.5 text-xs"
                        placeholder="مثلاً: ۲,۵۰۰,۰۰۰ تومان"
                        value={courseForm.price}
                        onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">
                        سرفصل‌ها و مباحث رویداد (با کاما جدا کنید)
                      </Label>
                      <Input
                        className="mt-1.5 text-xs"
                        placeholder="مفاهیم پایه، آنالیز NGS، مدل‌سازی با هوش مصنوعی، پرسش و پاسخ"
                        value={courseForm.seasons}
                        onChange={(e) => setCourseForm({ ...courseForm, seasons: e.target.value })}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Label className="text-xs font-bold text-navy dark:text-slate-200">توضیح کامل رویداد و اهداف آموزشی</Label>
                      <Textarea
                        className="mt-1.5 text-xs leading-6"
                        rows={3}
                        placeholder="توضیحات تکمیلی، پیش‌نیازها، مدرسان و گواهی پایان دوره..."
                        value={courseForm.description}
                        onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Multi-Channel Broadcast Checkboxes (Like inside the bot) */}
                  <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
                    <h3 className="text-xs font-bold text-navy dark:text-white flex items-center gap-2">
                      <Send className="h-4 w-4 text-primary" />
                      کانال‌های ارسال اعلان و بازنشر همزمان رویداد:
                    </h3>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      مشخص کنید این رویداد همزمان با انتشار، به کدام کانال‌های ارتباطی کاربران و ربات‌ها ارسال گردد:
                    </p>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={broadcastChannels.website}
                          onChange={(e) =>
                            setBroadcastChannels({ ...broadcastChannels, website: e.target.checked })
                          }
                          className="h-4 w-4 rounded text-primary focus:ring-primary"
                        />
                        <div>
                          <p className="font-bold text-navy dark:text-white">۱. انتشار در کاتالوگ وب‌سایت</p>
                          <p className="text-[10px] text-muted-foreground">نمایش در صفحات رویدادها و دوره‌ها</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={broadcastChannels.inApp}
                          onChange={(e) =>
                            setBroadcastChannels({ ...broadcastChannels, inApp: e.target.checked })
                          }
                          className="h-4 w-4 rounded text-primary focus:ring-primary"
                        />
                        <div>
                          <p className="font-bold text-navy dark:text-white flex items-center gap-1">
                            ۲. زنگوله اعلانات سایت
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          </p>
                          <p className="text-[10px] text-muted-foreground">نوتیفیکیشن پاپ‌آپ در هدر کاربران</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={broadcastChannels.telegram}
                          onChange={(e) =>
                            setBroadcastChannels({ ...broadcastChannels, telegram: e.target.checked })
                          }
                          className="h-4 w-4 rounded text-primary focus:ring-primary"
                        />
                        <div>
                          <p className="font-bold text-navy dark:text-white flex items-center gap-1">
                            <Bot className="h-3.5 w-3.5 text-primary" />
                            ۳. ربات تلگرام و بله
                          </p>
                          <p className="text-[10px] text-muted-foreground">ارسال وب‌هوک به اعضای کانال بات</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={broadcastChannels.sms}
                          onChange={(e) =>
                            setBroadcastChannels({ ...broadcastChannels, sms: e.target.checked })
                          }
                          className="h-4 w-4 rounded text-primary focus:ring-primary"
                        />
                        <div>
                          <p className="font-bold text-navy dark:text-white flex items-center gap-1">
                            <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
                            ۴. پیامک به متقاضیان (SMS)
                          </p>
                          <p className="text-[10px] text-muted-foreground">ارسال پیامک از طریق درگاه وب‌سرویس</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={broadcastChannels.email}
                          onChange={(e) =>
                            setBroadcastChannels({ ...broadcastChannels, email: e.target.checked })
                          }
                          className="h-4 w-4 rounded text-primary focus:ring-primary"
                        />
                        <div>
                          <p className="font-bold text-navy dark:text-white flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-amber-500" />
                            ۵. خبرنامه ایمیلی
                          </p>
                          <p className="text-[10px] text-muted-foreground">ارسال خبرنامه به لیست اعضا</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-end">
                    <Button type="submit" className="gap-2 bg-navy px-6 py-5 text-xs font-extrabold text-white hover:bg-navy/90 shadow-md">
                      <Radio className="h-4 w-4 text-emerald-400" />
                      انتشار رویداد و ارسال اعلان به کانال‌های انتخابی
                    </Button>
                  </div>
                </form>

                <div className="border border-slate-200 bg-white p-6 rounded shadow-sm">
                  <h3 className="text-sm font-bold text-navy">دوره‌های کاتالوگ</h3>
                  <div className="mt-4 space-y-2">
                    {content.courses.map((course) => (
                      <div key={course.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-3 text-xs">
                        <div>
                          <span className="font-bold text-navy">{course.title}</span>
                          <span className="text-muted-foreground mr-2 font-mono">({course.duration})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-primary">
                            {course.priceAmount ? `${course.priceAmount.toLocaleString('fa-IR')} ریال` : course.price}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => saveCourses(content.courses.filter((c) => c.id !== course.id))}
                            className="h-7 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 8. NOVANOTES TAB */}
            {tab==='products'&&<EducationalProductsManager/>}
            {tab==='notes'&&<NotesLibrary/>}
            {false && tab === 'notes' && (
              <section className="space-y-6">
                <form onSubmit={uploadNote} className="border border-slate-200 bg-white p-6 rounded shadow-sm">
                  <h2 className="text-base font-bold text-navy">افزودن نوانوت جدید (خلاصه و جزوه هوشمند)</h2><div className="mt-4"><AssetUpload accept=".pdf" onUploaded={file => setNoteForm({ ...noteForm, fileName: file.fileName, fileSize: file.fileSize, fileUrl: file.url })}/></div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Input
                      placeholder="عنوان جزوه"
                      value={noteForm.title}
                      onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                    />
                    <Input
                      placeholder="موضوع تخصصی"
                      value={noteForm.subject}
                      onChange={(e) => setNoteForm({ ...noteForm, subject: e.target.value })}
                    />
                    <Input
                      type="number"
                      placeholder="تعداد صفحات"
                      value={noteForm.pages}
                      onChange={(e) => setNoteForm({ ...noteForm, pages: Number(e.target.value) })}
                    />
                    <Input
                      placeholder="سطح (مثلاً کاربردی، آزمایشگاهی)"
                      value={noteForm.level}
                      onChange={(e) => setNoteForm({ ...noteForm, level: e.target.value })}
                    />
                    <Textarea
                      className="sm:col-span-2"
                      placeholder="توضیح و مباحث پوشش داده شده"
                      value={noteForm.description}
                      onChange={(e) => setNoteForm({ ...noteForm, description: e.target.value })}
                    />
                    <Input
                      className="sm:col-span-2 font-mono text-xs"
                      dir="ltr"
                      placeholder="نام فایل PDF پیوست (مثلاً protocol_extraction.pdf)"
                      value={noteForm.fileName}
                      onChange={(e) => setNoteForm({ ...noteForm, fileName: e.target.value })}
                    />
                  </div>

                  <Button type="submit" className="mt-4 font-bold text-xs gap-1.5">
                    <Plus className="h-4 w-4" /> ذخیره نوانوت
                  </Button>
                </form>

                <div className="border border-slate-200 bg-white p-6 rounded shadow-sm">
                  <h3 className="text-sm font-bold text-navy">جزوات ثبت شده</h3>
                  <div className="mt-4 space-y-2">
                    {content.notes.map((note) => (
                      <div key={note.id} className="flex items-center justify-between border-b border-slate-100 py-3 text-xs">
                        <div>
                          <b className="text-navy">{note.title}</b>
                          <p className="text-muted-foreground">{note.subject} · {note.pages} صفحه</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => saveNotes(content.notes.filter((n) => n.id !== note.id))}
                          className="h-7 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 9. DEPARTMENTS TAB */}
            {tab === 'departments' && (
              <section className="space-y-6">
                <div className="border border-slate-200 bg-white p-6 rounded shadow-sm">
                  <h2 className="text-base font-bold text-navy">دپارتمان‌های علمی استارتاپ</h2>
                  <div className="mt-4 space-y-3">
                    {content.departments.map((item) => (
                      <div key={item.id} className="grid gap-2 border-b border-slate-100 pb-3 sm:grid-cols-[1fr_1fr_2fr_auto] items-center">
                        <Input
                          value={item.title}
                          onChange={(e) =>
                            saveDepartments(content.departments.map((row) => (row.id === item.id ? { ...row, title: e.target.value } : row)))
                          }
                        />
                        <Input
                          dir="ltr"
                          value={item.slug}
                          onChange={(e) =>
                            saveDepartments(content.departments.map((row) => (row.id === item.id ? { ...row, slug: e.target.value } : row)))
                          }
                        />
                        <Input
                          value={item.description}
                          onChange={(e) =>
                            saveDepartments(content.departments.map((row) => (row.id === item.id ? { ...row, description: e.target.value } : row)))
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => saveDepartments(content.departments.filter((row) => row.id !== item.id))}
                          className="text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <Input
                      placeholder="عنوان دپارتمان جدید"
                      value={newDept.title}
                      onChange={(e) => setNewDept({ ...newDept, title: e.target.value })}
                    />
                    <Input
                      dir="ltr"
                      placeholder="slug (مثلاً stem-cells)"
                      value={newDept.slug}
                      onChange={(e) => setNewDept({ ...newDept, slug: e.target.value })}
                    />
                    <Input
                      placeholder="توضیح کوتاه دپارتمان"
                      value={newDept.description}
                      onChange={(e) => setNewDept({ ...newDept, description: e.target.value })}
                    />
                  </div>

                  <Button onClick={addDepartment} className="mt-4 font-bold text-xs gap-1.5">
                    <Plus className="h-4 w-4" /> افزودن دپارتمان
                  </Button>
                </div>
              </section>
            )}

            {/* 10. ABOUT & TEAM TAB */}
            {tab === 'about' && <TeamDirectory/>}

            {/* 11. SITE IDENTITY TAB */}
            {tab === 'site' && (
              <section className="border border-slate-200 bg-white p-6 rounded shadow-sm">
                <h2 className="text-base font-bold text-navy">متغیرهای هویت برند و تماس</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs">نام فارسی برند</Label>
                    <Input
                      value={siteForm.name}
                      onChange={(e) => setSiteForm({ ...siteForm, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">نام انگلیسی</Label>
                    <Input
                      dir="ltr"
                      value={siteForm.nameEn}
                      onChange={(e) => setSiteForm({ ...siteForm, nameEn: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">شعار اصلی</Label>
                    <Input
                      value={siteForm.tagline}
                      onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">ایمیل رسمی</Label>
                    <Input
                      dir="ltr"
                      value={siteForm.email}
                      onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs">توضیح کامل شرکت</Label>
                    <Textarea
                      value={siteForm.description}
                      onChange={(e) => setSiteForm({ ...siteForm, description: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">ماموریت (Mission)</Label>
                    <Textarea
                      value={siteForm.mission}
                      onChange={(e) => setSiteForm({ ...siteForm, mission: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">چشم‌انداز (Vision)</Label>
                    <Textarea
                      value={siteForm.vision}
                      onChange={(e) => setSiteForm({ ...siteForm, vision: e.target.value })}
                    />
                  </div>
                </div>

                <Button onClick={saveSettings} className="mt-5 font-bold text-xs gap-1.5">
                  <Save className="h-4 w-4" /> ذخیره اطلاعات برند
                </Button>
              </section>
            )}

            {/* NEW ENHANCED MODULES */}
            {tab === 'attendance' && <AttendanceManager />}
            {tab === 'certificates' && <CertificatesManager />}
            {tab === 'event_questions' && <EventQuestionsManager />}
            {tab === 'users_mgmt' && <UsersManager />}
            {tab === 'tickets' && <><ContactInbox/><TicketsManager /></>}
            {tab==='recycle_bin'&&<RecycleBin/>}
            {tab === 'sms_messaging' && <><SmsMessagingManager /><NotificationManager/></>}
            {tab === 'admin_chat' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-primary/10 border border-primary/20 rounded-2xl dark:bg-primary/20">
                  <div className="flex items-center gap-2 text-xs font-bold text-primary dark:text-violet-300">
                    <MessageSquare className="h-4 w-4 shrink-0" />
                    <span>تالار گفت‌وگوی آنلاین و تبادل فایل پرسنل و کادر علمی بایونوا</span>
                  </div>
                  <Button asChild size="sm" className="text-xs font-bold gap-1.5 shadow-sm">
                    <Link to="/admin/chat">
                      <span>انتقال به صفحه اختصاصی تمام‌صفحه</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
                <AdminChatWidget />
              </div>
            )}
            {tab === 'site_cms' && <SiteContentManager />}
            {tab === 'dept_questions' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-primary/10 border border-primary/20 rounded-2xl dark:bg-primary/20">
                  <div className="flex items-center gap-2 text-xs font-bold text-primary dark:text-violet-300">
                    <BookOpen className="h-4 w-4 shrink-0" />
                    <span>بانک سوالات تخصصی، بالینی و برونر دپارتمان‌های پزشکی و پرستاری</span>
                  </div>
                  <Button asChild size="sm" className="text-xs font-bold gap-1.5 shadow-sm">
                    <Link to="/admin/questions">
                      <span>انتقال به صفحه اختصاصی تمام‌صفحه</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
                <AdminQuestions embedded={true} />
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Full Resolution Receipt Image Modal */}
      {viewingReceiptImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setViewingReceiptImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-white p-4 shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3 mb-3 dark:border-slate-800">
              <span className="text-xs font-bold text-navy dark:text-white flex items-center gap-2">
                <ZoomIn className="h-4 w-4 text-primary" />
                تصویر فیش واریزی ارسالی کاربر (کیفیت اصلی)
              </span>
              <button
                type="button"
                onClick={() => setViewingReceiptImage(null)}
                className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-auto max-h-[75vh]">
              <img
                src={viewingReceiptImage}
                alt="Receipt Full Preview"
                className="mx-auto rounded object-contain max-h-[70vh] w-auto border border-slate-200 dark:border-slate-800"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setViewingReceiptImage(null)} className="text-xs">
                بستن پنجره
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Receipt Reason Modal */}
      {rejectingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setRejectingOrder(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertCircle className="h-5 w-5" />
                <h3 className="text-sm font-bold">ثبت علت رد فیش واریزی</h3>
              </div>
              <button
                type="button"
                onClick={() => setRejectingOrder(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-5">
              شما در حال رد فیش سفارش <b>{rejectingOrder.id}</b> متعلق به <b>{rejectingOrder.client}</b> برای رویداد «{rejectingOrder.title}» هستید. علت رد را انتخاب یا بنویسید تا بلافاصله به کاربر اعلان شود:
            </p>

            {/* Quick Reason Presets */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                'مغایرت مبلغ واریزی با شهریه دوره',
                'شماره پیگیری در صورتحساب بانکی یافت نشد',
                'تصویر رسید ناخوانا یا ناقص است',
                'واریزی به حساب اشتباه انجام شده است'
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setRejectionReasonInput(reason)}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition-colors dark:bg-slate-800 dark:text-slate-300"
                >
                  {reason}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <Label className="text-xs font-bold text-navy dark:text-slate-200">
                توضیحات تکمیلی علت رد (جهت نمایش به کاربر):
              </Label>
              <Textarea
                className="mt-1.5 text-xs leading-6"
                rows={3}
                placeholder="توضیح دهید کاربر چه اقدامی باید انجام دهد..."
                value={rejectionReasonInput}
                onChange={(e) => setRejectionReasonInput(e.target.value)}
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 border-t pt-4 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRejectingOrder(null)}
                className="text-xs"
              >
                انصراف
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  handleVerifyReceipt(
                    rejectingOrder.id,
                    'rejected',
                    rejectionReasonInput.trim() || 'مغایرت اطلاعات فیش یا عدم تأیید بانکی'
                  )
                }
                className="bg-rose-600 text-xs font-bold text-white hover:bg-rose-700 shadow"
              >
                ثبت رد فیش و ارسال نوتیفیکیشن به کاربر
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
