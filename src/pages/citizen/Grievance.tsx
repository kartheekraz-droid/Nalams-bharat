import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import FlagBar from '../../components/FlagBar'
import SiteHeader from '../../components/SiteHeader'
import SiteFooter from '../../components/SiteFooter'
import { supabase } from '../../lib/supabaseClient'

const NAV = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.myCase', to: '/citizen' },
  { key: 'nav.login', to: '/login', cta: true },
]

const CATEGORIES = [
  'Compensation too low',
  'Wrong land measurement',
  'Delay in payment',
  'R&R not provided',
  'Other',
]

export default function CitizenGrievance() {
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [category, setCategory] = useState(CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSending(true)
    setError(null)

    const grievanceNo = `GRV-${Date.now().toString().slice(-8)}`

    const { data, error: insertError } = await supabase
      .from('grievances')
      .insert({ grievance_no: grievanceNo, category, description })
      .select('grievance_no')
      .single()

    if (insertError) {
      setError(insertError.message)
      setSending(false)
      return
    }

    setSubmitted(data.grievance_no)
    setSending(false)
  }

  return (
    <>
      <FlagBar />
      <SiteHeader activeTo="/citizen" subtitle="PUBLIC PORTAL" links={NAV} />

      <section className="py-16">
        <div className="wrap max-w-[600px]">
          <p className="kicker">Raise a grievance</p>
          <h1>Report an issue</h1>
          <p>No middlemen. No lawyer fees. Just direct digital redressal.</p>

          {submitted ? (
            <div className="card">
              <p className="tag tag-g inline-block mb-2">Submitted</p>
              <h3>Grievance #{submitted} registered</h3>
              <p>Track its status any time from your notifications.</p>
              <Link className="btn btn-navy" to="/citizen">Back to my lands</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card">
              <label className="block text-[13px] font-bold my-2">Category</label>
              <select
                className="w-full px-3 py-3 border border-line rounded-[10px] bg-paper"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>

              <label className="block text-[13px] font-bold my-2">Describe the issue</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-3 border border-line rounded-[10px] bg-paper"
                placeholder="Tell us what happened"
              />

              <label className="block border-2 border-dashed border-line rounded-xl p-5 text-center text-muted text-sm cursor-pointer mt-3">
                Upload supporting documents (demo UI — storage wiring is next)
                <input type="file" multiple className="hidden" />
              </label>

              {error && <p className="text-sm text-red-700 mt-3">Could not submit: {error}</p>}

              <button className="btn btn-saffron w-full mt-4" type="submit" disabled={sending}>
                {sending ? 'Submitting…' : 'Submit grievance'}
              </button>
            </form>
          )}
        </div>
      </section>

      <SiteFooter noteKey="footer.noteCitizen" />
    </>
  )
}
