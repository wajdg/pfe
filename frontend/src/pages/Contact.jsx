import React from 'react'

export default function Contact() {
  return (
    <div className="container py-28 min-h-screen">
      <div className="max-w-4xl mx-auto rounded-[32px] border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Contact Us</h1>
        <p className="text-lg text-slate-600 mb-8">Need help choosing the perfect car? Reach out and our team will contact you as soon as possible.</p>
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Visit Us</h2>
            <p className="mt-3 text-slate-600">123 Premium Avenue<br/>Auto City, 90001</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Contact</h2>
            <p className="mt-3 text-slate-600">Email: contact@carsales.com<br/>Phone: +1 234 567 890</p>
          </div>
        </div>
      </div>
    </div>
  )
}
