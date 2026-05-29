import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 shadow-xl py-3' : 'bg-white/60 py-5 backdrop-blur-xl'}`}>
      <div className="container flex items-center justify-between gap-6">
        <Link to="/" className="text-2xl font-semibold tracking-[0.25em] text-slate-900 uppercase flex items-center gap-2">
          <span className="text-red-600">Car</span>Sales
        </Link>

        <nav className="hidden md:flex items-center justify-center gap-10 text-sm font-semibold text-slate-700">
          <Link to="/" className="hover:text-red-600 transition-colors">Home</Link>
          <Link to="/cars" className="hover:text-red-600 transition-colors">Models</Link>
          <Link to="/services" className="hover:text-red-600 transition-colors">Services</Link>
          <Link to="/contact" className="hover:text-red-600 transition-colors">Contact</Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link to="/quote" className="hidden md:inline-flex rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 transition-colors">
            Request Quote
          </Link>
          <button className="md:hidden text-slate-700 p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
