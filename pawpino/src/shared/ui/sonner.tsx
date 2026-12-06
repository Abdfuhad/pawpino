import { Toaster as Sonner, type ToasterProps } from 'sonner'

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    theme="light"
    position="top-center"
    toastOptions={{ className: 'font-display border-[2.5px] border-ink rounded-card' }}
    {...props}
  />
)

export { Toaster }
