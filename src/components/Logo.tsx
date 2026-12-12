import { Link } from 'react-router-dom'
import { useTheme } from '../context/useTheme'

export function Logo() {
  const { theme } = useTheme()
  return <Link to="/#inicio" className="logo" aria-label="C2T Tecnologia — início">
    <img className="logo-image" src={theme === 'light' ? '/brand/logo-light.png' : '/brand/logo-dark.png'} alt="C2T Tecnologia" />
  </Link>
}
