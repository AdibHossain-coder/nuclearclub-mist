import { lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { cameFromConfirmationLink } from '@/lib/landing'
import Layout from '@/components/layout/Layout'
import MemberRoute from '@/routes/MemberRoute'
import AdminRoute from '@/routes/AdminRoute'
import NotFound from '@/pages/NotFound'
import Home from '@/pages/Home'

// Everything except Home is code-split so the first page load stays small.
const News = lazy(() => import('@/pages/News'))
const NewsDetail = lazy(() => import('@/pages/NewsDetail'))
const Activities = lazy(() => import('@/pages/Activities'))
const People = lazy(() => import('@/pages/People'))
const About = lazy(() => import('@/pages/About'))
const Gallery = lazy(() => import('@/pages/Gallery'))
const Resources = lazy(() => import('@/pages/Resources'))
const Articles = lazy(() => import('@/pages/Articles'))
const ArticleDetail = lazy(() => import('@/pages/ArticleDetail'))
const AdminLayout = lazy(() => import('@/components/admin/AdminLayout'))
const AdminHome = lazy(() => import('@/pages/admin/AdminHome'))
const ModerationQueue = lazy(() => import('@/pages/admin/ModerationQueue'))
const MembershipRequests = lazy(() => import('@/pages/admin/MembershipRequests'))
const EditRequests = lazy(() => import('@/pages/admin/EditRequests'))
const Admins = lazy(() => import('@/pages/admin/Admins'))
const Members = lazy(() => import('@/pages/admin/Members'))
const ManageNews = lazy(() => import('@/pages/admin/ManageNews'))
const ManageActivities = lazy(() => import('@/pages/admin/ManageActivities'))
const ManagePanel = lazy(() => import('@/pages/admin/ManagePanel'))
const ManageAlumni = lazy(() => import('@/pages/admin/ManageAlumni'))
const ManageResources = lazy(() => import('@/pages/admin/ManageResources'))
const ManageGallery = lazy(() => import('@/pages/admin/ManageGallery'))
const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const EmailConfirmed = lazy(() => import('@/pages/EmailConfirmed'))
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'))
const ResetPassword = lazy(() => import('@/pages/ResetPassword'))
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'))
const ArticleEditor = lazy(() => import('@/pages/dashboard/ArticleEditor'))
const Profile = lazy(() => import('@/pages/dashboard/Profile'))

/** If Supabase sent someone to another page after they clicked the sign-up confirmation link, show the confirmation page. */
function ConfirmationRedirect() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => {
    if (cameFromConfirmationLink && pathname !== '/email-confirmed') navigate('/email-confirmed', { replace: true })
    // only on the first page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

export default function App() {
  return (
    <>
      <ConfirmationRedirect />
      <AppRoutes />
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<NewsDetail />} />
        <Route path="articles" element={<Articles />} />
        <Route path="articles/:slug" element={<ArticleDetail />} />
        <Route path="people" element={<People />} />
        <Route path="panel" element={<Navigate to="/people" replace />} />
        <Route path="alumni" element={<Navigate to="/people#alumni" replace />} />
        <Route path="activities" element={<Activities />} />
        <Route path="resources" element={<Resources />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="register" element={<Register />} />
        <Route path="email-confirmed" element={<EmailConfirmed />} />

        <Route element={<MemberRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="dashboard/profile" element={<Profile />} />
          <Route path="dashboard/articles/new" element={<ArticleEditor />} />
          <Route path="dashboard/articles/:id/edit" element={<ArticleEditor />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="moderation" element={<ModerationQueue />} />
            <Route path="requests" element={<MembershipRequests />} />
            <Route path="edit-requests" element={<EditRequests />} />
            <Route path="admins" element={<Admins />} />
            <Route path="members" element={<Members />} />
            <Route path="news" element={<ManageNews />} />
            <Route path="activities" element={<ManageActivities />} />
            <Route path="panel" element={<ManagePanel />} />
            <Route path="alumni" element={<ManageAlumni />} />
            <Route path="resources" element={<ManageResources />} />
            <Route path="gallery" element={<ManageGallery />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
