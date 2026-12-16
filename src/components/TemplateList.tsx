/**
 * Saved workouts ("Leg day", "Chest day") on the Plan tab: rename or delete
 * them here. Saving one, and putting one on a day, happen in the day editor
 * (see ../pages/DayEditPage.tsx).
 */
import { Pencil, Trash2 } from 'lucide-react'
import { deleteTemplate, renameTemplate } from '../db/actions'
import { useTemplates } from '../db/hooks'
import { dayTitle } from '../lib/labels'
import { IconButton, Row } from './ui'

export function TemplateList() {
  const templates = useTemplates()
  if (!templates) return null

  if (templates.length === 0) {
    return (
      <p className="text-sm text-soft">
        Save a day you like (tap a day, then "Save as a workout") and you can put it on any day in one step.
      </p>
    )
  }

  const rename = (id: string, current: string) => {
    // A browser prompt is plain, but renaming is rare enough not to need more.
    const name = window.prompt('Rename saved workout', current)?.trim()
    if (name && name !== current) void renameTemplate(id, name)
  }

  const remove = (id: string, name: string) => {
    if (window.confirm(`Delete the saved workout "${name}"? Days already using it are not changed.`)) {
      void deleteTemplate(id)
    }
  }

  return (
    <div>
      {templates.map((template) => (
        <Row key={template.id}>
          <div className="min-w-0 flex-1">
            <div className="truncate">{template.name}</div>
            <div className="truncate text-sm text-soft">
              {dayTitle(template.types)} · {template.picks.length}{' '}
              {template.picks.length === 1 ? 'exercise' : 'exercises'}
            </div>
          </div>
          <IconButton label={`Rename ${template.name}`} onClick={() => rename(template.id, template.name)}>
            <Pencil size={18} />
          </IconButton>
          <IconButton label={`Delete ${template.name}`} className="-mr-2" onClick={() => remove(template.id, template.name)}>
            <Trash2 size={18} />
          </IconButton>
        </Row>
      ))}
    </div>
  )
}
