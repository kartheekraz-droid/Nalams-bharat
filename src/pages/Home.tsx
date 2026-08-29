import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import FlagBar from '../components/FlagBar'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import { useLanguage } from '../context/LanguageContext'

const NAV = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.features', to: '/#features' },
  { key: 'nav.howItWorks', to: '/#how-it-works' },
  { key: 'nav.pricing', to: '/#pricing' },
  { key: 'nav.blog', to: '/#blog' },
  { key: 'nav.about', to: '/#about-us' },
]

const PORTALS = [
  { title: 'Central Government', desc: 'National command centre, state performance grid, cross-state corridors.', to: '/central/gis', btn: 'btn-navy' },
  { title: 'State Government', desc: 'State-level command centre and district performance grid.', to: '/state/gis', btn: 'btn-navy' },
  { title: 'District / Collector', desc: 'GIS war room, risk-scored approvals queue, individual case files.', to: '/collector/map', btn: 'btn-navy' },
  { title: 'Project Implementing Agency', desc: 'Projects, land identification, landowners, documents, grievances.', to: '/pia/land', btn: 'btn-saffron' },
  { title: 'Field Officer', desc: 'Verification queue, geo-tagged inspection, boundary map.', to: '/field/map', btn: 'btn-saffron' },
  { title: 'Citizen / Landowner', desc: 'Track your case, compensation breakdown, documents, grievances.', to: '/citizen', btn: 'btn-green' },
]

export default function Home() {
  const { t } = useLanguage()
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const el = document.querySelector(hash)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  return (
    <>
      <FlagBar />
      <SiteHeader activeTo="/" links={NAV} />

      <section className="bg-white border-b border-line bg-[linear-gradient(90deg,#ff9933_0_10px,transparent_10px)]">
        <div className="wrap grid grid-cols-[1.15fr_0.85fr] gap-12 items-center py-16 max-[900px]:grid-cols-1 max-[900px]:py-9">
          <div>
            <p className="kicker">{t('home.kicker')}</p>
            <h1>{t('home.title')}</h1>
            <p className="text-lg max-w-[46ch]">{t('home.desc')}</p>
            <div className="flex flex-wrap gap-2.5 mt-2">
              <Link className="btn btn-navy" to="/collector">{t('home.openCommand')}</Link>
              <Link className="btn btn-saffron" to="/citizen">{t('home.trackLand')}</Link>
              <Link className="btn btn-line" to="/collector/map">{t('home.viewMap')}</Link>
            </div>
          </div>
          <aside className="bg-paper border border-line rounded-[20px] p-[22px] shadow-card">
            <h3 className="text-base font-sans">{t('home.snapshotTitle')}</h3>
            <p className="mb-3.5">{t('home.snapshotDesc')}</p>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white rounded-xl p-3.5 border-l-4 border-navy">
                <b className="block text-2xl text-ink">47</b>
                <span className="text-[13px] text-muted">{t('home.stat.parcels')}</span>
              </div>
              <div className="bg-white rounded-xl p-3.5 border-l-4 border-saffron">
                <b className="block text-2xl text-ink">12</b>
                <span className="text-[13px] text-muted">{t('home.stat.objection')}</span>
              </div>
              <div className="bg-white rounded-xl p-3.5 border-l-4 border-green">
                <b className="block text-2xl text-ink">18</b>
                <span className="text-[13px] text-muted">{t('home.stat.paid')}</span>
              </div>
              <div className="bg-white rounded-xl p-3.5 border-l-4 border-saffron">
                <b className="block text-2xl text-ink">9</b>
                <span className="text-[13px] text-muted">{t('home.stat.sla')}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-16 scroll-mt-20">
        <div className="wrap">
          <p className="kicker">{t('home.features.kicker')}</p>
          <h2>{t('home.features.title')}</h2>
          <p className="max-w-[64ch]">{t('home.features.desc')}</p>
          <div className="grid grid-cols-4 gap-4 mt-6 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
            <article className="card">
              <h3 className="text-lg">{t('home.features.f1.title')}</h3>
              <p className="mb-0 text-sm">{t('home.features.f1.desc')}</p>
            </article>
            <article className="card">
              <h3 className="text-lg">{t('home.features.f2.title')}</h3>
              <p className="mb-0 text-sm">{t('home.features.f2.desc')}</p>
            </article>
            <article className="card">
              <h3 className="text-lg">{t('home.features.f3.title')}</h3>
              <p className="mb-0 text-sm">{t('home.features.f3.desc')}</p>
            </article>
            <article className="card">
              <h3 className="text-lg">{t('home.features.f4.title')}</h3>
              <p className="mb-0 text-sm">{t('home.features.f4.desc')}</p>
            </article>
          </div>
        </div>
      </section>

      {/* PORTALS */}
      <section className="py-16 bg-white border-y border-line">
        <div className="wrap">
          <p className="kicker">{t('home.portals.kicker')}</p>
          <h2>{t('home.portals.title')}</h2>
          <p>{t('home.portals.desc')}</p>
          <div className="grid grid-cols-3 gap-4 max-[900px]:grid-cols-1">
            {PORTALS.map((p) => (
              <article key={p.to} className="card flex flex-col">
                <h3 className="text-xl">{p.title}</h3>
                <p className="flex-1">{p.desc}</p>
                <Link className={`btn ${p.btn}`} to={p.to}>{t('home.portals.openBtn')}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 scroll-mt-20">
        <div className="wrap">
          <p className="kicker">{t('home.howItWorks.kicker')}</p>
          <h2>{t('home.howItWorks.title')}</h2>
          <p>{t('home.howItWorks.desc')}</p>
          <div className="grid grid-cols-6 gap-2 max-[900px]:grid-cols-1">
            <div className="step step-n"><b>1</b>{t('home.step.identified')}</div>
            <div className="step step-n"><b>2</b>{t('home.step.surveyed')}</div>
            <div className="step step-s"><b>3</b>{t('home.step.notified')}</div>
            <div className="step step-s"><b>4</b>{t('home.step.objection')}</div>
            <div className="step step-g"><b>5</b>{t('home.step.awarded')}</div>
            <div className="step step-g"><b>6</b>{t('home.step.possession')}</div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-16 bg-white border-y border-line scroll-mt-20">
        <div className="wrap">
          <p className="kicker">{t('home.pricing.kicker')}</p>
          <h2>{t('home.pricing.title')}</h2>
          <p className="max-w-[64ch]">{t('home.pricing.desc')}</p>
          <div className="grid grid-cols-3 gap-4 mt-6 max-[900px]:grid-cols-1">
            <article className="card flex flex-col">
              <span className="kicker">{t('home.pricing.p1.price')}</span>
              <h3 className="text-xl">{t('home.pricing.p1.name')}</h3>
              <p className="flex-1 mb-0">{t('home.pricing.p1.desc')}</p>
            </article>
            <article className="card flex flex-col">
              <span className="kicker">{t('home.pricing.p2.price')}</span>
              <h3 className="text-xl">{t('home.pricing.p2.name')}</h3>
              <p className="flex-1 mb-0">{t('home.pricing.p2.desc')}</p>
            </article>
            <article className="card flex flex-col">
              <span className="kicker">{t('home.pricing.p3.price')}</span>
              <h3 className="text-xl">{t('home.pricing.p3.name')}</h3>
              <p className="flex-1 mb-0">{t('home.pricing.p3.desc')}</p>
            </article>
          </div>
        </div>
      </section>

      {/* BLOG */}
      <section id="blog" className="py-16 scroll-mt-20">
        <div className="wrap">
          <p className="kicker">{t('home.blog.kicker')}</p>
          <h2>{t('home.blog.title')}</h2>
          <p className="max-w-[64ch]">{t('home.blog.desc')}</p>
          <div className="grid grid-cols-3 gap-4 mt-6 max-[900px]:grid-cols-1">
            <article className="card">
              <h3 className="text-lg">{t('home.blog.b1.title')}</h3>
              <p className="mb-0 text-sm">{t('home.blog.b1.excerpt')}</p>
            </article>
            <article className="card">
              <h3 className="text-lg">{t('home.blog.b2.title')}</h3>
              <p className="mb-0 text-sm">{t('home.blog.b2.excerpt')}</p>
            </article>
            <article className="card">
              <h3 className="text-lg">{t('home.blog.b3.title')}</h3>
              <p className="mb-0 text-sm">{t('home.blog.b3.excerpt')}</p>
            </article>
          </div>
        </div>
      </section>

      {/* ABOUT US */}
      <section id="about-us" className="py-16 bg-white border-y border-line scroll-mt-20">
        <div className="wrap max-w-[860px]">
          <p className="kicker">{t('home.about.kicker')}</p>
          <h2>{t('home.about.title')}</h2>
          <p className="text-lg">{t('home.about.desc')}</p>
        </div>
      </section>

      <SiteFooter />
    </>
  )
}
