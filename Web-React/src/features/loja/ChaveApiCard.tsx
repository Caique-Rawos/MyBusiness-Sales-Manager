import { Copy, KeyRound } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import type { ChaveApi } from './types'
import Button from '../../shared/components/ui/Button'
import Input from '../../shared/components/ui/Input'
import { Card } from '../../shared/components/ui/Card'
import { OwnerCrown } from '../../shared/components/ui/OwnerCrown'

interface ChaveApiCardProps {
  chaveApi: ChaveApi | null | undefined
  chaveGerada: string | undefined
  isError: boolean
  isPending: boolean
  onGerar: () => void
  onCopiar: () => void
}

export function ChaveApiCard({ chaveApi, chaveGerada, isError, isPending, onGerar, onCopiar }: ChaveApiCardProps) {
  const { t, i18n } = useTranslation('loja')
  return (
    <Card title={t('apiKey.title')} titleIcon={<OwnerCrown />}>
      <div className="space-y-4">
        <p className="text-sm text-fg-muted">
          <Trans t={t} i18nKey="apiKey.description" components={{ code: <code /> }} />
        </p>

        {isError && <p className="text-sm text-red-600">{t('apiKey.loadError')}</p>}

        {chaveApi === null && <p className="text-sm text-fg-soft">{t('apiKey.none')}</p>}

        {chaveApi && (
          <p className="text-sm text-fg-soft">
            <Trans
              t={t}
              i18nKey="apiKey.active"
              values={{ prefix: chaveApi.prefixo, date: new Date(chaveApi.criadoEm).toLocaleString(i18n.language) }}
              components={{ code: <code /> }}
            />
          </p>
        )}

        {chaveGerada && (
          <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
              {t('apiKey.copyWarning')}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input
                  label={t('apiKey.newKey')}
                  className="font-mono"
                  value={chaveGerada}
                  readOnly
                  onFocus={(e) => e.target.select()}
                />
              </div>
              <Button type="button" variant="secondary" onClick={onCopiar}>
                <Copy size={16} />
                {t('apiKey.copy')}
              </Button>
            </div>
          </div>
        )}

        <Button type="button" onClick={onGerar} disabled={isPending || chaveApi === undefined}>
          <KeyRound size={16} />
          {isPending ? t('apiKey.generating') : chaveApi ? t('apiKey.generateNew') : t('apiKey.generate')}
        </Button>
      </div>
    </Card>
  )
}
