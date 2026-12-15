import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Printer, ArrowLeft } from 'lucide-react'
import QRCode from 'qrcode'
import http from '../../../shared/api/http'
import Button from '../../../shared/components/ui/Button'
import { getApiErrorMessage } from '../../../shared/lib/api-error'
import { formatCurrency } from '../../../shared/lib/utils'

const BITCOIN_ADDRESS = 'bc1q0a9gnhf0h4chfmtvjrj33eu3mtszryxyyead84'

interface CupomItem {
  descricao: string
  quantidade: string
  precounitario: string
  desconto: string
  subtotal: string
  ncm: string
  icms: string
  pis: string
  cofins: string
  ipi: string
}

interface CupomData {
  cupomItens: CupomItem[]
  totalVendas: number
  tributosAproximados: number
  loja: {
    nomeFantasia: string
    cpfCnpj: string
    ie?: string
    endereco: string
  } | null
}

function formatPct(valor: string | number, idioma: string): string {
  const n = typeof valor === 'string' ? parseFloat(valor) : valor
  const casas = Number.isInteger(n) ? 0 : 2
  return new Intl.NumberFormat(idioma, { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(n)
}

function gerarNfce(): string {
  const q4 = () => Math.floor(1000 + Math.random() * 9000)
  const q2 = () => Math.floor(10 + Math.random() * 90)
  return `${q4()}${q2()}`
}

function gerarChaveAcesso(): string {
  const q4 = () => Math.floor(1000 + Math.random() * 9000)
  const q2 = () => Math.floor(10 + Math.random() * 90)
  return Array.from({ length: 11 }, q4).join(' ') + ' ' + q2()
}

function formatarDataHora(data: Date, idioma: string): string {
  const dia = new Intl.DateTimeFormat(idioma, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(data)
  const hora = new Intl.DateTimeFormat(idioma, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(data)
  return `${dia} ${hora}`
}

export function CupomFiscalPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation('vendas')
  const [cupom, setCupom] = useState<CupomData | null>(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<{ tipo: 'noItems' | 'noStore' | 'loadError'; causa?: unknown } | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [nfce] = useState(gerarNfce)
  const [chaveAcesso] = useState(gerarChaveAcesso)
  const [emitidoEm] = useState(() => new Date())

  useEffect(() => {
    if (!id) return
    setLoading(true)
    http
      .get<CupomData>(`/venda-relatorio/cupom_fiscal/${id}`)
      .then(r => {
        if (!r.data.cupomItens?.length) {
          setErro({ tipo: 'noItems' })
        } else if (!r.data.loja) {
          setErro({ tipo: 'noStore' })
        } else {
          setCupom(r.data)
          const uri = `bitcoin:${BITCOIN_ADDRESS}?amount=${parseFloat(String(r.data.totalVendas)).toFixed(2)}`
          QRCode.toDataURL(uri, { width: 150, margin: 1 }).then(setQrDataUrl)
        }
      })
      .catch(causa => setErro({ tipo: 'loadError', causa }))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    )
  }

  if (erro) {
    return (
      <div className="space-y-4">
        <Button type="button" variant="ghost" size="sm" onClick={() => navigate('/vendas')} className="print:hidden">
          <ArrowLeft size={16} /> {t('cupom.back')}
        </Button>
        <p className="text-center text-red-500">
          {erro.tipo === 'loadError' ? getApiErrorMessage(erro.causa, t('cupom.loadError')) : t(`cupom.${erro.tipo}`)}
        </p>
      </div>
    )
  }

  if (!cupom) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 print:hidden">
        <Button type="button" variant="ghost" size="sm" onClick={() => navigate('/vendas')}>
          <ArrowLeft size={16} /> {t('cupom.back')}
        </Button>
        <Button type="button" variant="secondary" onClick={() => window.print()}>
          <Printer size={16} /> {t('cupom.print')}
        </Button>
      </div>

      <div id="cupomFiscal" className="mx-auto max-w-sm border border-gray-200 bg-white p-5 font-mono text-xs text-gray-900 shadow-sm">
        <h3 className="text-center text-sm font-bold uppercase">{cupom.loja!.nomeFantasia}</h3>
        <p className="text-center">
          CNPJ: {cupom.loja!.cpfCnpj}<br />
          {cupom.loja!.ie && <>IE: {cupom.loja!.ie}<br /></>}
          {cupom.loja!.endereco}
        </p>

        <hr className="my-2 border-dashed border-gray-400" />

        {cupom.cupomItens.map((item, i) => (
          <div key={i} className="mb-3">
            <p>{parseFloat(item.quantidade).toFixed(0)}x {item.descricao}</p>
            <p>NCM: {item.ncm}</p>
            <p>
              {t('cupom.receipt.unitPrice')}: {formatCurrency(item.precounitario)} | {t('cupom.receipt.total')}: {formatCurrency(item.subtotal)}
            </p>
            <p>
              ICMS: {formatPct(item.icms, i18n.language)}% | PIS: {formatPct(item.pis, i18n.language)}% | COFINS: {formatPct(item.cofins, i18n.language)}% | IPI: {formatPct(item.ipi, i18n.language)}%
            </p>
          </div>
        ))}

        <hr className="my-2 border-dashed border-gray-400" />
        <p><strong>{t('cupom.receipt.subtotal')}:</strong> {formatCurrency(cupom.totalVendas)}</p>
        <hr className="my-2 border-dashed border-gray-400" />

        <p>
          <strong>{t('cupom.receipt.approxTaxes')}:</strong> {formatCurrency(cupom.tributosAproximados)} {t('cupom.receipt.taxSource')}
        </p>

        <p className="mt-2">{t('cupom.receipt.nfce', { number: nfce })}</p>
        <p>{t('cupom.receipt.accessKey')}: {chaveAcesso}</p>

        {qrDataUrl && (
          <div className="my-3 flex justify-center">
            <img src={qrDataUrl} alt={t('cupom.receipt.qrCode')} width={150} height={150} />
          </div>
        )}

        <p className="text-center">{t('cupom.receipt.issuedAt', { date: formatarDataHora(emitidoEm, i18n.language) })}</p>
      </div>
    </div>
  )
}
