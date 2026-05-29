import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Loading from './components/Loading'
import RequireAuth from './components/RequireAuth'

const Landing = lazy(() => import('./pages/Landing'))
const Listing = lazy(() => import('./pages/Listing'))
const Details = lazy(() => import('./pages/Details'))
const Quote = lazy(() => import('./pages/Quote'))
const Services = lazy(() => import('./pages/Services'))
const Contact = lazy(() => import('./pages/Contact'))
const AdminLogin = lazy(() => import('./pages/admin/Login'))
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const CarsAdmin = lazy(() => import('./pages/admin/CarsAdmin'))
const CarsAdminAdd = lazy(() => import('./pages/admin/CarsAdminAdd'))
const CarsAdminEdit = lazy(() => import('./pages/admin/CarsAdminEdit'))
const QuotesAdmin = lazy(() => import('./pages/admin/QuotesAdmin'))
const QuoteDetailAdmin = lazy(() => import('./pages/admin/QuoteDetail'))
const RegisterAdmin = lazy(() => import('./pages/admin/Register'))
const LandingAdmin = lazy(() => import('./pages/admin/LandingAdmin'))
const StatsAdmin = lazy(() => import('./pages/admin/StatsAdmin'))
const ThreeDGeneration = lazy(() => import('./pages/admin/ThreeDGeneration'))
const BackofficeLayout = lazy(() => import('./layouts/BackofficeLayout'))

export default function App(){
  return (
    <Suspense fallback={<Loading/>}>
      <Routes>
        <Route element={<MainLayout/>}>
          <Route path="/" element={<Landing/>} />
          <Route path="/cars" element={<Listing/>} />
          <Route path="/cars/:id" element={<Details/>} />
          <Route path="/quote" element={<Quote/>} />
          <Route path="/quote/:carId" element={<Quote/>} />
          <Route path="/services" element={<Services/>} />
          <Route path="/contact" element={<Contact/>} />
        </Route>

        <Route path="/backoffice/login" element={<AdminLogin/>} />
        <Route path="/backoffice/register" element={<RegisterAdmin/>} />

        <Route element={<RequireAuth><BackofficeLayout/></RequireAuth>}>
          <Route path="/backoffice/dashboard" element={<AdminDashboard/>} />
          <Route path="/backoffice/cars" element={<CarsAdmin/>} />
          <Route path="/backoffice/cars/add" element={<CarsAdminAdd/>} />
          <Route path="/backoffice/cars/edit/:id" element={<CarsAdminEdit/>} />
          <Route path="/backoffice/cars/:id/3d-generation" element={<ThreeDGeneration/>} />
          <Route path="/backoffice/quotes" element={<QuotesAdmin/>} />
          <Route path="/backoffice/quotes/:id" element={<QuoteDetailAdmin/>} />
          <Route path="/backoffice/landing" element={<LandingAdmin/>} />
          <Route path="/backoffice/stats" element={<StatsAdmin/>} />
        </Route>
      </Routes>
    </Suspense>
  )
}
