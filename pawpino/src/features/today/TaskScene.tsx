import { Pip, type PipPose } from '@/shared/pip/Pip'
import type { TodayTask } from './tasksApi'

type Prop = 'bubbles' | 'ball' | 'pill' | null

/** Which Pip pose and moving prop go with a task: by kind first, then by keywords in the title. */
export function sceneFor(task: Pick<TodayTask, 'kind' | 'title'>): { pose: PipPose; prop: Prop } {
  if (task.kind === 'walk') return { pose: 'walk', prop: null }
  if (task.kind === 'meal') return { pose: 'yum', prop: null }
  if (task.kind === 'medicine') return { pose: 'hello', prop: 'pill' }
  const t = task.title.toLowerCase()
  if (/bath|wash|shower|groom|brush/.test(t)) return { pose: 'hello', prop: 'bubbles' }
  if (/play|ball|fetch|toy/.test(t)) return { pose: 'done', prop: 'ball' }
  if (/train|learn|trick|sit/.test(t)) return { pose: 'ding', prop: null }
  return { pose: 'hello', prop: null }
}

function PropArt({ prop }: { prop: Exclude<Prop, null> }) {
  if (prop === 'bubbles')
    return (
      <>
        {[[28, 96, 10, '0s'], [168, 70, 8, '0.7s'], [150, 124, 12, '1.4s']].map(([x, y, r, delay]) => (
          <circle key={x} className="pip-rise pip-anim" style={{ animationDelay: String(delay), animationIterationCount: 'infinite' }} cx={x} cy={y} r={r} fill="#fff" fillOpacity="0.85" stroke="#6AB0FF" strokeWidth="3" />
        ))}
      </>
    )
  if (prop === 'ball')
    return <circle className="pip-ball pip-anim" cx="172" cy="160" r="13" fill="#E8534A" stroke="#111" strokeWidth="3" />
  return (
    <g className="pip-float pip-anim" style={{ transformOrigin: '170px 56px' }}>
      <rect x="152" y="46" width="36" height="20" rx="10" fill="#fff" stroke="#111" strokeWidth="3" />
      <path d="M170 46v20" stroke="#111" strokeWidth="3" />
      <rect x="153.5" y="47.5" width="16" height="17" rx="8" fill="#FFC531" />
    </g>
  )
}

/** Pip acting out the task, with a small animated prop (bubbles, ball, pill) where one fits. */
export function TaskScene({ task, size = 84 }: { task: Pick<TodayTask, 'kind' | 'title'>; size?: number }) {
  const { pose, prop } = sceneFor(task)
  return (
    <div className="relative flex-none" style={{ width: size, height: size }}>
      <Pip pose={pose} size={size} />
      {prop && (
        <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute inset-0">
          <PropArt prop={prop} />
        </svg>
      )}
    </div>
  )
}
