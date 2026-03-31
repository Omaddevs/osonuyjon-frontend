import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import ReelsSection from '../components/reels/ReelsSection'

export default function ReelsPage() {
  return (
    <div className="min-h-dvh bg-white">
      <header className="sticky top-0 z-[1000] border-b border-gray-100 bg-white px-5 py-4 shadow-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#1a73e8] transition hover:opacity-80"
        >
          <ArrowLeft className="size-5" strokeWidth={2} />
          Bosh sahifa
        </Link>
      </header>
      <main className="mx-auto max-w-[1600px] px-0 py-8 lg:py-10">
        <ReelsSection />
      </main>
    </div>
  )
}
