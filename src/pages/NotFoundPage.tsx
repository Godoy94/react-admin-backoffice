import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="state">
      <h1>Página não encontrada</h1>
      <p>O endereço que você acessou não existe.</p>
      <Link to="/" className="btn btn--primary">
        Voltar ao dashboard
      </Link>
    </div>
  )
}
