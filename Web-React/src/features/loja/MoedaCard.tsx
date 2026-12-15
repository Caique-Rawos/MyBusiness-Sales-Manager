import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '../../shared/components/ui/Card'
import Button from '../../shared/components/ui/Button'
import Select from '../../shared/components/ui/Select'
import { OwnerCrown } from '../../shared/components/ui/OwnerCrown'
import { isMoeda, MOEDAS, type Moeda } from '../../shared/lib/moeda'

interface MoedaCardProps {
  moeda: Moeda
  isPending: boolean
  onSalvar: (moeda: Moeda) => void
}

export function MoedaCard({ moeda, isPending, onSalvar }: MoedaCardProps) {
  const { t } = useTranslation('loja')
  const [selecionada, setSelecionada] = useState<Moeda>(moeda)

  return (
    <Card title={t('currency.title')} titleIcon={<OwnerCrown />}>
      <div className="max-w-sm space-y-4">
        <p className="text-sm text-fg-muted">{t('currency.description')}</p>
        <Select
          label={t('currency.label')}
          value={selecionada}
          onChange={event => isMoeda(event.target.value) && setSelecionada(event.target.value)}
          options={MOEDAS.map(value => ({ value, label: t(`currency.options.${value}`) }))}
        />
        <p className="text-sm text-fg-muted">{t('currency.notConverted')}</p>
        <Button type="button" disabled={isPending || selecionada === moeda} onClick={() => onSalvar(selecionada)}>
          {isPending ? t('currency.saving') : t('currency.save')}
        </Button>
      </div>
    </Card>
  )
}
