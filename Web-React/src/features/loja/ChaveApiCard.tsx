import { Copy, KeyRound } from 'lucide-react'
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
  return (
    <Card title="Integração externa" titleIcon={<OwnerCrown />}>
      <div className="space-y-4">
        <p className="text-sm text-fg-muted">
          Chave usada pelos dispositivos externos para cadastrar crachás, bater ponto e contar clientes. Ela não
          expira e deve ser enviada no cabeçalho <code>X-API-Key</code>.
        </p>

        {isError && <p className="text-sm text-red-600">Não foi possível consultar a chave atual.</p>}

        {chaveApi === null && <p className="text-sm text-fg-soft">Nenhuma chave gerada.</p>}

        {chaveApi && (
          <p className="text-sm text-fg-soft">
            Chave ativa: <code>{chaveApi.prefixo}…</code>, criada em{' '}
            {new Date(chaveApi.criadoEm).toLocaleString('pt-BR')}
          </p>
        )}

        {chaveGerada && (
          <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
              Copie a chave agora. Por segurança, ela não será exibida novamente.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input
                  label="Nova chave"
                  className="font-mono"
                  value={chaveGerada}
                  readOnly
                  onFocus={(e) => e.target.select()}
                />
              </div>
              <Button type="button" variant="secondary" onClick={onCopiar}>
                <Copy size={16} />
                Copiar
              </Button>
            </div>
          </div>
        )}

        <Button type="button" onClick={onGerar} disabled={isPending || chaveApi === undefined}>
          <KeyRound size={16} />
          {isPending ? 'Gerando...' : chaveApi ? 'Gerar nova chave' : 'Gerar chave'}
        </Button>
      </div>
    </Card>
  )
}
