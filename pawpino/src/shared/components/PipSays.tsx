import { Pip, type PipPose } from '@/shared/pip/Pip'

/** Pip in a mint circle beside a speech bubble, as on the setup and auth screens. */
export function PipSays({ pose = 'hello', children, size = 84 }: { pose?: PipPose; children: React.ReactNode; size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex flex-none items-center justify-center rounded-full bg-mint" style={{ width: size, height: size }}>
        <Pip pose={pose} size={size - 12} />
      </div>
      <div className="rounded-[20px] rounded-bl-[4px] border-[2.5px] border-ink bg-white px-3.5 py-2.5 text-[15px] font-medium leading-snug">
        {children}
      </div>
    </div>
  )
}
