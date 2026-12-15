import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal } from '../../../shared/components/ui/Modal'
import { DateInput } from '../../../shared/components/ui/DateInput'
import Select from '../../../shared/components/ui/Select'
import Button from '../../../shared/components/ui/Button'

interface RelatorioModalProps {
  open: boolean
  onClose: () => void
  onGerar: (dataInicio: string, dataFinal: string, tipo: string) => void
}

export function RelatorioModal({ open, onClose, onGerar }: RelatorioModalProps) {
  const { t } = useTranslation('vendas')
  const [dataInicio, setDataInicio] = useState('')
  const [dataFinal, setDataFinal] = useState('')
  const [tipoRelatorio, setTipoRelatorio] = useState('1')

  const tipoOptions = [
    { value: '1', label: t('venda.reportModal.typeSales') },
    { value: '2', label: t('venda.reportModal.typeCustomer') },
    { value: '3', label: t('venda.reportModal.typeDate') },
  ]

  function handleGerar() {
    if (!dataInicio || !dataFinal) return
    onGerar(dataInicio, dataFinal, tipoRelatorio)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('venda.reportModal.title')}>
      <div className="space-y-4">
        <DateInput label={t('venda.reportModal.startDate')} value={dataInicio} onChange={setDataInicio} />
        <DateInput label={t('venda.reportModal.endDate')} value={dataFinal} onChange={setDataFinal} />
        <Select
          label={t('venda.reportModal.type')}
          options={tipoOptions}
          value={tipoRelatorio}
          onChange={e => setTipoRelatorio(e.target.value)}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>{t('venda.reportModal.cancel')}</Button>
          <Button type="button" onClick={handleGerar} disabled={!dataInicio || !dataFinal}>{t('venda.reportModal.generate')}</Button>
        </div>
      </div>
    </Modal>
  )
}
