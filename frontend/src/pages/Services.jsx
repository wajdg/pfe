import React from 'react'
import { Link } from 'react-router-dom'

export default function Services() {
  return (
    <div className="container py-28 min-h-screen">
      <div className="max-w-4xl mx-auto rounded-[32px] border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Our Services</h1>
        <p className="text-lg text-slate-600 mb-6">Explore premium automotive services designed for buyers who want style, performance, and a seamless purchase experience.</p>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Financing Support</h2>
            <p className="mt-3 text-slate-600">Get personalized finance offers, transparent plans, and expert advice tailored to your budget.</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Vehicle Consulting</h2>
            <p className="mt-3 text-slate-600">Choose the best model for your needs with support from our automotive consultants.</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Delivery & Setup</h2>
            <p className="mt-3 text-slate-600">We handle transportation, delivery scheduling, and first-use setup for a seamless handover.</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">After-sales Support</h2>
            <p className="mt-3 text-slate-600">Continued support after purchase, from warranty advice to service appointments.</p>
          </div>
        </div>
        <div className="mt-8">
          <Link to="/quote" className="inline-flex items-center rounded-full bg-red-600 px-6 py-3 text-white font-semibold hover:bg-red-700">Request a quote</Link>
        </div>
      </div>
    </div>
  )
}
