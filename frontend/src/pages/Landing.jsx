import React from 'react'
import { Link } from 'react-router-dom'
import CarCard from '../components/CarCard'

import ioniq6 from '../assets/IONIQ6.jpg'
import santaFe from '../assets/santa_fe.jpg'
import elantraN from '../assets/elantra_n.jpg'

const featuredCars = [
  {
    id: 1,
    brand: 'Hyundai',
    model: 'IONIQ 6',
    price: 79999,
    year: 2026,
    fuel: 'Electric',
    transmission: 'Automatic',
    image: ioniq6,
  },
  {
    id: 2,
    brand: 'Hyundai',
    model: 'Santa Fe',
    price: 65999,
    year: 2025,
    fuel: 'Hybrid',
    transmission: 'Automatic',
    image: santaFe,
  },
  {
    id: 3,
    brand: 'Hyundai',
    model: 'Elantra N',
    price: 42999,
    year: 2025,
    fuel: 'Gasoline',
    transmission: 'Automatic',
    image: elantraN,
  },
]

export default function Landing() {
  return (
    <div className="bg-white text-slate-950">

      {/* HERO */}
      <section className="relative h-screen overflow-hidden">
        <img
          src={ioniq6}
          alt="Hyundai IONIQ 6"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* DARK OVERLAY */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/25 to-black/10" />

        {/* CONTENT */}
        <div className="relative flex h-full items-center px-6 sm:px-10 lg:px-20">
          <div className="max-w-3xl">

            <p className="text-sm font-semibold uppercase tracking-[0.45em] text-red-300 drop-shadow-xl">
              Automotive Showroom
            </p>

            <h1 className="mt-6 text-5xl font-extrabold leading-tight text-white drop-shadow-[0_5px_25px_rgba(0,0,0,0.95)] sm:text-6xl lg:text-7xl">
              Discover your next
              <br />
              car.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-white drop-shadow-lg">
              Explore selected Hyundai models with refined design,
              premium presentation, and interactive 3D visualization.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">

              <Link
                to="/cars"
                className="rounded-full bg-red-600 px-8 py-4 text-center text-sm font-bold uppercase tracking-[0.18em] text-white transition hover:bg-red-500"
              >
                Explore Cars
              </Link>

              <Link
                to="/quote"
                className="rounded-full border border-white/30 bg-black/60 px-8 py-4 text-center text-sm font-bold uppercase tracking-[0.18em] text-white backdrop-blur transition hover:bg-black"
              >
                Request Quote
              </Link>

            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="px-6 py-20 sm:px-10 lg:px-20">
        <div className="grid gap-6 md:grid-cols-3">

          {[
            {
              tag: 'Explore Cars',
              title: 'Browse premium models.',
              text: 'Discover available vehicles with luxury presentation and refined design.',
            },
            {
              tag: '3D Experience',
              title: 'Interactive visualization.',
              text: 'View supported vehicles in immersive 3D directly in the browser.',
            },
            {
              tag: 'Request Quote',
              title: 'Fast client requests.',
              text: 'Clients can send personalized quote requests in seconds.',
            },
          ].map((item) => (
            <div
              key={item.tag}
              className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-xl"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-red-600">
                {item.tag}
              </p>

              <h2 className="mt-4 text-2xl font-bold text-slate-950">
                {item.title}
              </h2>

              <p className="mt-3 text-slate-600">
                {item.text}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* FEATURED CARS */}
      <section className="px-6 pb-24 sm:px-10 lg:px-20">

        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-4xl font-bold text-slate-950">
              Featured Vehicles
            </h2>

            <p className="mt-2 text-slate-500">
              Hyundai models prepared for the final platform demo.
            </p>
          </div>

          <Link
            to="/cars"
            className="font-semibold text-red-600 transition hover:text-red-700"
          >
            View All →
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {featuredCars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      </section>

      {/* SECOND SECTION */}
      <section className="relative min-h-[500px] overflow-hidden">

        <img
          src={santaFe}
          alt="Hyundai Santa Fe"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />

        <div className="relative flex min-h-[500px] items-center px-6 sm:px-10 lg:px-20">

          <div className="max-w-2xl text-white">

            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-red-300">
              Modern SUV Experience
            </p>

            <h2 className="mt-4 text-4xl font-extrabold drop-shadow-xl lg:text-5xl">
              Comfort, technology,
              and confidence.
            </h2>

            <p className="mt-5 text-lg text-white drop-shadow-lg">
              Present your showroom with a clean luxury interface
              and an immersive automotive experience.
            </p>

          </div>
        </div>
      </section>

    </div>
  )
}