import { useStore } from '../../lib/store'
import { DriverSlider } from './DriverSlider'

export function DriverGroup() {
  const drivers = useStore((s) => s.draft.drivers)
  const updateDriver = useStore((s) => s.updateDriver)
  return (
    <div>
      {drivers.map((d) => (
        <DriverSlider key={d.id} driver={d} onChange={(s) => updateDriver(d.id, { s })} />
      ))}
    </div>
  )
}
