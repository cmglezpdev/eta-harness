import claude from '@lobehub/icons-static-svg/icons/claude-color.svg?raw'

export function ClaudeIcon() {
  return (
    <span
      aria-hidden
      className="inline-flex size-4 shrink-0 [&>svg]:size-full"
      dangerouslySetInnerHTML={{ __html: claude }}
    />
  )
}
