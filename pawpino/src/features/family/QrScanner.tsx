import { useEffect, useRef, useState } from 'react'

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> }
type DetectorCtor = new (opts: { formats: string[] }) => Detector

const SCAN_EVERY_MS = 250

/** Live camera that reads one QR code. Uses the browser's built-in BarcodeDetector (Chrome and Android). */
export function QrScanner({ onScan }: { onScan: (text: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const onScanRef = useRef(onScan)
  onScanRef.current = onScan
  const [error, setError] = useState('')

  useEffect(() => {
    const Ctor = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector
    if (!Ctor || !navigator.mediaDevices?.getUserMedia) {
      setError('This browser can’t scan QR codes. Open the link with your phone’s camera app, or paste it below.')
      return
    }
    const detector = new Ctor({ formats: ['qr_code'] })
    let stream: MediaStream | undefined
    let timer: ReturnType<typeof setInterval> | undefined
    let stopped = false
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(
      (s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop())
        stream = s
        if (video.current) video.current.srcObject = s
        timer = setInterval(async () => {
          if (!video.current?.videoWidth) return
          const found = await detector.detect(video.current).catch(() => [])
          if (found[0] && !stopped) { stopped = true; clearInterval(timer); onScanRef.current(found[0].rawValue) }
        }, SCAN_EVERY_MS)
      },
      () => setError('Pawpino can’t reach your camera. Allow camera access in your browser, or paste the invite link below.'),
    )
    return () => { stopped = true; clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()) }
  }, [])

  return error
    ? <p role="alert" className="rounded-card border-[2.5px] border-ink bg-paleyellow p-3 text-[15px]">{error}</p>
    : <video ref={video} autoPlay playsInline muted aria-label="Camera scanning for a QR code" className="aspect-square w-full rounded-[22px] border-[2.5px] border-ink bg-ink object-cover" />
}
