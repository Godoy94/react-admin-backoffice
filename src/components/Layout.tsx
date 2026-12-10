import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const links = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/clientes', label: 'Clientes', icon: '☺', end: false },
  { to: '/pedidos', label: 'Pedidos', icon: '▤', end: false },
]

export function Layout() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast.info('Sessão encerrada')
    navigate('/login', { replace: true })
  }

  return (
    <div className="shell">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Menu lateral">
        <div className="sidebar__brand">
          <span className="logo" aria-hidden="true">B</span>
          <strong>Backoffice Varejo</strong>
        </div>
        <nav>
          <ul>
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
                  <span aria-hidden="true">{l.icon}</span> {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" />}
      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="btn btn--ghost menu-btn"
            aria-label="Abrir menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            ☰
          </button>
          <div className="topbar__user">
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.role}</small>
            </div>
            <button type="button" className="btn btn--ghost" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </header>
        <main id="conteudo" className="content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
