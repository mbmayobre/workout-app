/**
 * Weekly plan: the seven days at a glance. Tap a day to edit it.
 *
 * Workouts can be dragged to a different day. The weekday names stay fixed
 * in the left column; the workouts move between them, and the ones in
 * between shift by a day (see movePlanDay in ../db/actions.ts). That makes
 * it quick to start the week on another day, or to bunch workouts together
 * when you only have a few days.
 */
import { ChevronRight, Shuffle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Page } from '../components/Layout'
import { SortableList } from '../components/SortableList'
import { TemplateList } from '../components/TemplateList'
import { Button, PageHeader, SectionLabel, cx } from '../components/ui'
import { movePlanDay, reshuffleWeek } from '../db/actions'
import { useAllExercises, usePlanDays } from '../db/hooks'
import { WEEKDAY_NAMES, WEEK_ORDER } from '../lib/dates'
import { dayTitle } from '../lib/labels'

export function PlanPage() {
  const navigate = useNavigate()
  const days = usePlanDays()
  const exercises = useAllExercises()
  const todayWeekday = new Date().getDay()

  if (!days || !exercises) {
    return (
      <Page>
        <PageHeader title="Weekly plan" />
      </Page>
    )
  }

  const workoutDays = days.filter((day) => day.types.length > 0).length
  // Monday first, even though the database numbers Sunday as 0.
  const week = WEEK_ORDER.flatMap((weekday) => days.filter((day) => day.weekday === weekday))
  // Changes whenever any day's workout changes; see SortableList's `revision`.
  const revision = week.map((day) => `${day.types.join(',')}:${day.picks.map((pick) => pick.exerciseId).join(',')}`).join('|')

  return (
    <Page>
      <PageHeader
        title="Weekly plan"
        subtitle={`${workoutDays} workout ${workoutDays === 1 ? 'day' : 'days'} · ${7 - workoutDays} rest`}
      />

      <div className="flex">
        {/* Fixed column of weekday names. Each row matches a workout row's height (h-16 plus its divider). */}
        <div className="w-12 shrink-0">
          {week.map((day) => {
            const isToday = day.weekday === todayWeekday
            return (
              <div key={day.id} className="flex h-16 flex-col justify-center border-b border-line box-content last:border-b-0">
                <span className={cx('text-sm', isToday ? 'font-semibold text-accent' : 'text-soft')}>
                  {WEEKDAY_NAMES[day.weekday].slice(0, 3)}
                </span>
                {isToday && <span className="text-xs text-accent">Today</span>}
              </div>
            )
          })}
        </div>

        {/* The workouts, which can be dragged to another weekday. */}
        <div className="min-w-0 flex-1">
          <SortableList
            ids={week.map((day) => day.id)}
            revision={revision}
            onMove={(from, to) => movePlanDay(WEEK_ORDER, from, to)}
            renderItem={(dayId, handle) => {
              const day = week.find((candidate) => candidate.id === dayId)
              if (!day) return null
              const isRest = day.types.length === 0
              const pinned = day.picks.filter((pick) => pick.pinned).length
              return (
                <div className="flex h-16 items-center">
                  {handle}
                  <button
                    type="button"
                    onClick={() => navigate(`/plan/${day.weekday}`)}
                    className="flex h-full min-w-0 flex-1 items-center gap-2 text-left active:bg-raised"
                  >
                    <span className="min-w-0 flex-1">
                      <span className={cx('block truncate', isRest && 'text-faint')}>{dayTitle(day.types)}</span>
                      {!isRest && (
                        <span className="block truncate text-sm text-soft">
                          {day.picks.length} {day.picks.length === 1 ? 'exercise' : 'exercises'}
                          {pinned > 0 && ` · ${pinned} pinned`}
                        </span>
                      )}
                    </span>
                    <ChevronRight size={18} className="text-faint" />
                  </button>
                </div>
              )
            }}
          />
        </div>
      </div>
      <p className="mt-2 text-sm text-soft">
        Drag ⋮⋮ to move a workout to another day. The days in between shift along with it.
      </p>

      <Button full className="mt-5" onClick={() => reshuffleWeek(days, exercises)}>
        <Shuffle size={18} />
        Shuffle the whole week
      </Button>
      <p className="mt-2 text-center text-sm text-soft">Pinned exercises stay. Everything else is re-rolled.</p>

      <SectionLabel>Saved workouts</SectionLabel>
      <TemplateList />
    </Page>
  )
}
