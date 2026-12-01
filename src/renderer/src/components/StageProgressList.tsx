import { STAGE_LABELS, type BackupSnapshot } from '@shared/api'

const TICKS = 21

/** A scale of 21 ticks, filled up to `percent`, with a red index at the current position. */
function Ticks({ percent, current }: { percent: number; current: boolean }): React.JSX.Element {
  const filled = Math.round(percent / 5)
  return (
    <span className="ticks" aria-hidden="true">
      {Array.from({ length: TICKS }, (_, i) => {
        const marker = current && percent < 100 && i === filled
        const classes = [
          'tick',
          i % 10 === 0 && 'major',
          (i < filled || percent === 100) && 'on',
          marker && 'marker'
        ]
        return <span key={i} className={classes.filter(Boolean).join(' ')} />
      })}
    </span>
  )
}

type StageState = 'done' | 'current' | 'failed' | 'pending'

const STATUS_TEXT: Partial<Record<StageState, string>> = {
  done: 'Completed',
  failed: 'Failed',
  pending: 'Not started'
}

function stageState(
  index: number,
  currentIndex: number,
  percent: number,
  failed: boolean
): StageState {
  if (currentIndex === -1) return percent === 0 ? 'pending' : 'done'
  if (index < currentIndex) return 'done'
  if (index > currentIndex) return 'pending'
  return failed ? 'failed' : 'current'
}

/**
 * Each stage of the backup and its % completed. When the backup has failed, each stage is
 * also marked completed, failed or not started (the failed one is the run's current stage).
 */
export function StageProgressList({ snapshot }: { snapshot: BackupSnapshot }): React.JSX.Element {
  const failed = snapshot.status === 'failed'
  const currentIndex = snapshot.stages.findIndex((s) => s.id === snapshot.currentStage)
  return (
    <ol className={`stage-rows${failed ? ' with-status' : ''}`}>
      {snapshot.stages.map((stage, index) => {
        const current = index === currentIndex
        const state = stageState(index, currentIndex, stage.percent, failed)
        const labelId = `stage-${stage.id}`
        return (
          <li
            key={stage.id}
            className={`stage-row ${state}`}
            aria-current={current ? 'step' : undefined}
          >
            <span id={labelId} className="stage-label">
              {STAGE_LABELS[stage.id]}
            </span>
            <span
              role="progressbar"
              aria-labelledby={labelId}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stage.percent}
            >
              <Ticks percent={stage.percent} current={current} />
            </span>
            {failed ? (
              <span className="stage-status">{STATUS_TEXT[state]}</span>
            ) : (
              <span className="stage-pct">{stage.percent}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** The current stage's % in large numerals, with its name. */
export function StageHero({ snapshot }: { snapshot: BackupSnapshot }): React.JSX.Element {
  const stage = snapshot.stages.find((s) => s.id === snapshot.currentStage)
  return (
    <div className="hero">
      <span className="hero-number">
        {stage?.percent ?? 0}
        <span className="hero-unit">%</span>
      </span>
      <span className="hero-label">{stage ? STAGE_LABELS[stage.id] : 'Starting'}</span>
    </div>
  )
}
