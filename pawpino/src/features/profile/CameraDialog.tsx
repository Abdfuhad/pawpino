import { useEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog'

type Props = { petName: string; open: boolean; onClose: () => void; onCapture: (file: File) => void }

/** Live camera preview; the shutter grabs one frame as a JPEG File. */
export function CameraDialog({ petName, open, onClose, onCapture }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    let stream: MediaStream | undefined
    let stopped = false
    setError('')
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } }).then(
      (s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop())
        stream = s
        if (video.current) video.current.srcObject = s
      },
      () => setError('Pawpino can’t reach your camera. Allow camera access in your browser, or pick a photo from your gallery instead.'),
    ) ?? setError('This browser can’t open a camera. Pick a photo from your gallery instead.')
    return () => { stopped = true; stream?.getTracks().forEach((t) => t.stop()) }
  }, [open])

  const shoot = () => {
    const v = video.current
    if (!v?.videoWidth) return
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    c.getContext('2d')?.drawImage(v, 0, 0)
    c.toBlob((b) => { if (b) onCapture(new File([b], 'camera.jpg', { type: 'image/jpeg' })) }, 'image/jpeg', 0.9)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[342px] gap-3 rounded-[28px] border-[2.5px] border-ink bg-cream p-5 font-display text-ink">
        <DialogTitle className="text-[22px] font-semibold">Say cheese, {petName}!</DialogTitle>
        <DialogDescription className="text-[15px] text-brown">Line {petName} up in the frame, then tap the button to take the shot.</DialogDescription>
        {error ? <p role="alert" className="text-[15px] text-coral">{error}</p> : <video ref={video} autoPlay playsInline muted className="aspect-square w-full rounded-2xl border-2 border-ink bg-ink object-cover" />}
        {!error && <button type="button" onClick={shoot} className="h-12 rounded-3xl border-[2.5px] border-ink bg-yellow text-base font-semibold shadow-[0_3px_0_#111]">Take the shot</button>}
        <button type="button" onClick={onClose} className="min-h-11 text-[15px] font-medium underline">Not now</button>
      </DialogContent>
    </Dialog>
  )
}
