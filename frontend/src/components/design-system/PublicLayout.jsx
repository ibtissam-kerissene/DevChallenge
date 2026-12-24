import { Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import PublicNavbar from './PublicNavbar'
import PublicFooter from './PublicFooter'

export default function PublicLayout() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar scrolled={scrolled} />
      <main className="flex-1 relative overflow-x-hidden">{<Outlet />}</main>
      <PublicFooter />
    </div>
  )
}
