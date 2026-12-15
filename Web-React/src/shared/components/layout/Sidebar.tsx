import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, Package, ShoppingCart,
  TrendingDown, TrendingUp, CreditCard, CheckSquare,
  FileText, Store, ChevronDown, ChevronRight,
  Boxes, Wallet, Tag, WarehouseIcon, UserCog, CircleUser, Clock,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { Logo } from '../ui/Logo'
import { traduzirTextoSistema } from '../../lib/system-text'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from 'react-i18next'

const topNav = [
  { to: '/', icon: LayoutDashboard, labelKey: 'nav.dashboard', exact: true },
  { to: '/clientes', icon: Users, labelKey: 'nav.customers', permission: 'cliente:listar' },
]

const produtosNav = [
  { to: '/produtos', icon: Package, labelKey: 'nav.products', permission: 'produto:listar' },
  { to: '/categorias', icon: Tag, labelKey: 'nav.categories', permission: 'categoria:listar' },
  { to: '/estoque', icon: WarehouseIcon, labelKey: 'nav.stock', permission: 'estoque:listar' },
  { to: '/regras-fiscais', icon: FileText, labelKey: 'nav.taxRules', permission: 'regra-fiscal:listar' },
]

const financeiroNav = [
  { to: '/contas-pagar', icon: TrendingDown, labelKey: 'nav.accountsPayable', permission: 'contas-pagar:listar' },
  { to: '/contas-receber', icon: TrendingUp, labelKey: 'nav.accountsReceivable', permission: 'contas-receber:listar' },
  { to: '/pagamentos', icon: CreditCard, labelKey: 'nav.paymentMethods', permission: 'pagamento:listar' },
  { to: '/status-pagamento', icon: CheckSquare, labelKey: 'nav.paymentStatus', permission: 'status-pagamento:listar' },
]

function NavItem({
  to, icon: Icon, label, exact, onNavigate,
}: { to: string; icon: React.ElementType; label: string; exact?: boolean; onNavigate?: () => void }) {
  return (
    <NavLink
      to={to}
      end={exact}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white',
        )
      }
    >
      <Icon size={18} className="shrink-0" />
      <span className="truncate">{label}</span>
    </NavLink>
  )
}

interface NavGroupProps {
  label: string
  icon: React.ElementType
  items: typeof produtosNav
  defaultOpen?: boolean
  onNavigate?: () => void
}

function NavGroup({ label, icon: Icon, items, defaultOpen = false, onNavigate }: NavGroupProps) {
  const [open, setOpen] = useState(defaultOpen)
  const { t } = useTranslation()

  if (items.length === 0) return null

  return (
    <div>
      <button
        onClick={() => setOpen(v => !v)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-3">
          <Icon size={18} />
          {label}
        </span>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
      {open && (
        <div className="mt-1 space-y-1 pl-4">
          {items.map(item => (
            <NavItem key={item.to} to={item.to} icon={item.icon} label={t(item.labelKey)} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  )
}

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user, hasPermission } = useAuth()
  const { t } = useTranslation()

  const visibleTopNav = topNav.filter(item => !item.permission || hasPermission(item.permission))
  const visibleProdutosNav = produtosNav.filter(item => hasPermission(item.permission))
  const visibleFinanceiroNav = financeiroNav.filter(item => hasPermission(item.permission))
  const showVendas = hasPermission('venda:listar')
  const showControlePonto = hasPermission('controle-ponto:listar') && hasPermission('cracha-rfid:listar')
  const showLoja = hasPermission('loja:listar')
  const showUsuarios = hasPermission('usuario:listar')

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-gray-900 transition-transform duration-200 ease-in-out',
          'lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b border-gray-800 px-4">
          <Logo />
          <span className="text-sm font-semibold text-white leading-tight">
            MyBusiness<br />
            <span className="text-xs font-normal text-gray-400">Sales Manager</span>
          </span>
        </div>

        <nav className="flex flex-col flex-1 overflow-y-auto p-3">
          <div className="space-y-1 flex-1">
            {visibleTopNav.map(item => (
              <NavItem key={item.to} to={item.to} icon={item.icon} label={t(item.labelKey)} exact={item.exact} onNavigate={onClose} />
            ))}
            <NavGroup label={t('nav.products')} icon={Boxes} items={visibleProdutosNav} onNavigate={onClose} />
            {showVendas && <NavItem to="/vendas" icon={ShoppingCart} label={t('nav.sales')} onNavigate={onClose} />}
            <NavGroup label={t('nav.finance')} icon={Wallet} items={visibleFinanceiroNav} onNavigate={onClose} />
            {showControlePonto && (
              <NavItem to="/controle-ponto" icon={Clock} label={t('nav.timeClock')} onNavigate={onClose} />
            )}
          </div>

          <div className="space-y-1 border-t border-gray-800 pt-3 mt-3">
            {showLoja && <NavItem to="/loja" icon={Store} label={t('nav.store')} onNavigate={onClose} />}
            {showUsuarios && <NavItem to="/usuarios" icon={UserCog} label={t('nav.users')} onNavigate={onClose} />}
            <NavItem to="/minha-conta" icon={CircleUser} label={user?.nome ? traduzirTextoSistema(user.nome) : t('nav.myAccount')} onNavigate={onClose} />
          </div>
        </nav>
      </aside>
    </>
  )
}
