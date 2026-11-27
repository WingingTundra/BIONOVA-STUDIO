const LearningHub=lazy(()=>import('@/pages/LearningHub'))
const TimedExam=lazy(()=>import('@/pages/TimedExam'))
const Operations=lazy(()=>import('@/pages/Operations'))
const Attendance=lazy(()=>import('@/pages/Attendance'))
const PasswordRecovery=lazy(()=>import('@/pages/PasswordRecovery'))
import {lazy} from 'react'
const EducationalShop = lazy(() => import('@/pages/EducationalShop'))
const Account = lazy(() => import('@/pages/Account'))
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import Home from '@/pages/Home'
const Research = lazy(() => import('@/pages/Research'))
const ResearchArticle = lazy(() => import('@/pages/ResearchArticle'))
const Podcasts = lazy(() => import('@/pages/Podcasts'))
const Courses = lazy(() => import('@/pages/Courses'))
const NovaNotes = lazy(() => import('@/pages/NovaNotes'))
const Training = lazy(() => import('@/pages/Training'))
const About = lazy(() => import('@/pages/About'))
const Contact = lazy(() => import('@/pages/Contact'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const Auth = lazy(() => import('@/pages/Auth'))
const Dashboard = lazy(() => import('@/pages/Dashboard'))
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ContentProvider } from '@/context/ContentContext'
import { SiteContentProvider } from '@/context/SiteContentContext'
const Admin = lazy(() => import('@/pages/Admin'))
const AdminQuestions = lazy(() => import('@/pages/AdminQuestions'))
const AdminChatPage = lazy(() => import('@/pages/AdminChatPage'))
const Departments = lazy(() => import('@/pages/Departments'))
const DepartmentResourceDetail = lazy(() => import('@/pages/DepartmentResourceDetail'))
const DepartmentQuestions = lazy(() => import('@/pages/DepartmentQuestions'))
const DepartmentExams = lazy(() => import('@/pages/DepartmentExams'))
const PatientEducation = lazy(() => import('@/pages/PatientEducation'))
const PatientResourceDetail = lazy(() => import('@/pages/PatientResourceDetail'))
const ResearchEducation = lazy(() => import('@/pages/ResearchEducation'))
const QuestionSubscriptions = lazy(() => import('@/pages/QuestionSubscriptions'))
const Checkout = lazy(() => import('@/pages/Checkout'))
const ServiceOrder = lazy(() => import('@/pages/ServiceOrder'))

function SuperAdminPanel(){const {user}=useAuth();return user?.role==='superadmin'?<Admin/>:<Navigate to={user?'/dashboard':'/login'} replace/>}

export default function App() {
  return (
    <AuthProvider>
      <ContentProvider>
        <SiteContentProvider>
          <HashRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="admin/operations" element={<Operations/>}/><Route path="attendance/:token" element={<Attendance/>}/><Route path="forgot-password" element={<PasswordRecovery/>}/><Route path="account" element={<Account/>}/>

                {/* Branch A: Patient & Family Education */}
                <Route path="patient-education" element={<PatientEducation />} />
                <Route path="patient-education/:resourceId" element={<PatientResourceDetail />} />

                {/* Branch B: Healthcare Professional Education */}
                <Route path="departments/shop" element={<EducationalShop/>}/>
                <Route path="departments" element={<Departments />} />
                <Route path="departments/questions" element={<DepartmentQuestions />} />
                <Route path="departments/subscriptions" element={<QuestionSubscriptions />} />
                <Route path="departments/timed-exam" element={<TimedExam/>}/><Route path="departments/exams" element={<LearningHub />} /><Route path="departments/learn" element={<LearningHub />} /><Route path="departments/atlas" element={<DepartmentExams />} />
                <Route path="departments/:slug/exams/:examId" element={<DepartmentQuestions />} />
                <Route path="departments/:slug/questions" element={<DepartmentQuestions />} />
                <Route path="departments/:slug/resources/:resourceId" element={<DepartmentResourceDetail />} />
                <Route path="departments/:slug" element={<Departments />} />

                {/* Branch C: Research Education Hub & Core Pillars */}
                <Route path="research-education" element={<ResearchEducation />} />
                <Route path="research" element={<Research />} />
                <Route path="research/:id" element={<ResearchArticle />} />
                <Route path="podcasts" element={<Podcasts />} />
                <Route path="novanotes" element={<NovaNotes />} />
                <Route path="courses" element={<Courses />} />

                {/* Legacy /training redirect to /departments/questions */}
                <Route path="training" element={<Training />} />

                {/* Institutional & Support Pages */}
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="login" element={<Auth />} />
                <Route path="register" element={<Auth />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="checkout/:courseId" element={<Checkout />} />
                <Route path="service-order" element={<ServiceOrder />} />
                <Route path="service-order/:serviceId" element={<ServiceOrder />} />

                {/* Administration Panel */}
                <Route path="superadmin" element={<SuperAdminPanel/>} />
                <Route path="admin" element={<Admin />} />
                <Route path="admin/questions" element={<AdminQuestions />} />
                <Route path="admin/chat" element={<AdminChatPage />} />

                {/* Fallback 404 */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </HashRouter>
        </SiteContentProvider>
      </ContentProvider>
    </AuthProvider>
  )
}
