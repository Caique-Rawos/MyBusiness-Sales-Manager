import logo from '../../../assets/logo.png'
import { cn } from '../../lib/utils'

interface LogoProps {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return <img src={logo} alt="" aria-hidden="true" className={cn('h-8 w-8 object-contain', className)} />
}
