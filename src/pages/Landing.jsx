import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import YogiMascot from '../components/YogiMascot'
import FeatureCard from '../components/FeatureCard'
import { features } from '../data/features'

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary-50 to-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-24">
            <div>
              <h1 className="text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
                Yogi Babu: <span className="text-primary-600">Your All-in-One Study Companion</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-slate-600">
                Topic-wise notes, a focused question bank and last-minute exam revision, all in one place and
                built for engineering students.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/signup" className="btn-primary">Get Started</Link>
                <Link to="/signin" className="btn-outline">Sign in</Link>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="rounded-full bg-primary-100 p-6 shadow-soft">
                <YogiMascot className="h-64 w-64 sm:h-80 sm:w-80" />
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
          <h2 className="text-center text-3xl font-extrabold text-slate-900">Explore Learning with Yogi Babu</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
            Pick how you want to study today.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <FeatureCard key={f.id} {...f} />
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-primary-100 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Yogi Babu. Happy studying!
      </footer>
    </>
  )
}
