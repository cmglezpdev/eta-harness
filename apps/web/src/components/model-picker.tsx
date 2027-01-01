import { BrainIcon, CheckIcon, SearchIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { ClaudeIcon } from '@/components/claude-icon'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { EFFORT_LABELS, modelEffort } from '@/lib/models'
import type { Effort, ModelChoice, ModelInfo } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ModelPicker({
  models,
  current,
  effort,
  onChange,
  footer,
}: {
  models: ModelInfo[]
  current: ModelInfo
  effort: Effort
  onChange: (next: ModelChoice) => void
  footer?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const visible = models.filter((m) => m.label.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="flex h-8 items-center gap-1.5 rounded-md px-2 text-sm hover:bg-muted data-popup-open:bg-muted">
        <ClaudeIcon />
        <span className="font-medium">{current.label}</span>
        <span className="text-muted-foreground">{EFFORT_LABELS[effort]}</span>
      </PopoverTrigger>

      <PopoverContent
        side="top"
        align="end"
        sideOffset={8}
        className="w-[min(32rem,calc(100vw-2rem))] gap-0 overflow-hidden p-0"
      >
        <div className="flex h-80 min-h-0">
          <div className="flex min-w-0 flex-1 flex-col border-r">
            <label className="flex items-center gap-2 border-b px-3 py-2.5">
              <SearchIcon className="size-4 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search models…"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </label>
            <ul className="min-h-0 flex-1 overflow-y-auto p-1.5" role="listbox" aria-label="Models">
              {visible.map((m) => {
                const selected = m.id === current.id
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => onChange({ model: m.id, effort: modelEffort(m, effort) })}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm hover:bg-muted',
                        selected && 'bg-muted',
                      )}
                    >
                      <ClaudeIcon />
                      <span className="truncate">{m.label}</span>
                      {selected && <CheckIcon className="size-4 text-muted-foreground" />}
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
                        ${m.price.input} / ${m.price.output}
                      </span>
                    </button>
                  </li>
                )
              })}
              {visible.length === 0 && (
                <li className="px-2.5 py-6 text-center text-sm text-muted-foreground">No models match.</li>
              )}
            </ul>
          </div>

          <div className="flex w-44 shrink-0 flex-col">
            <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5 text-sm">
              <span title="Reasoning" className="text-muted-foreground">
                <BrainIcon aria-hidden="true" className="size-4" />
                <span className="sr-only">Reasoning</span>
              </span>
              <span className="truncate text-xs text-muted-foreground">{current.label}</span>
            </div>
            <ul className="flex-1 overflow-y-auto p-1.5" role="listbox" aria-label="Reasoning effort">
              {current.efforts.map((e) => (
                <li key={e}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={e === effort}
                    onClick={() => {
                      onChange({ model: current.id, effort: e })
                      setOpen(false)
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm hover:bg-muted"
                  >
                    {EFFORT_LABELS[e]}
                    {e === effort && <CheckIcon className="size-4" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {footer && (
          <div className="flex items-center justify-between border-t px-3 py-2">
            <span className="text-xs text-muted-foreground">Prices: USD per 1M tokens, in / out</span>
            {footer}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
