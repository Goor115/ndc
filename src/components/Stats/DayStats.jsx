import Icon from '../Icon'
import { getCardDrivers } from '../../utils/people'

function DayStats({ schedule, personnel }) {
  const statuses = schedule.statuses || {}

  const crewAndDrivers = personnel.filter(
    (p) => p.role === 'driver' || p.role === 'crew' || p.role === 'crew_driver',
  )

  const sickIds = new Set((statuses['sick'] || []).map((p) => p.id))
  const vacationIds = new Set((statuses['vidpustka'] || []).map((p) => p.id))
  const dayoffIds = new Set((statuses['vyhidni'] || []).map((p) => p.id))

  const onSick = (statuses['sick'] || []).length
  const onVacation = (statuses['vidpustka'] || []).length
  const onDayoff = crewAndDrivers.filter((p) => dayoffIds.has(p.id)).length

  // Хворі/відпускники які є crew або driver
  const sickCrewCount = crewAndDrivers.filter((p) => sickIds.has(p.id)).length
  const vacationCrewCount = crewAndDrivers.filter((p) =>
    vacationIds.has(p.id),
  ).length

  const total = Math.max(
    0,
    crewAndDrivers.length - sickCrewCount - vacationCrewCount - onDayoff,
  )

  const engagedIds = new Set()
  schedule.cards?.forEach((card) => {
    getCardDrivers(card).forEach((d) => {
      if (d.role === 'crew' || d.role === 'crew_driver') engagedIds.add(d.id)
    })
    card.crew?.forEach((p) => {
      if (p.role === 'crew' || p.role === 'crew_driver') engagedIds.add(p.id)
    })
  })
  const inCrews = engagedIds.size

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1 bg-yellow-900 px-2 py-1 rounded text-xs">
        <Icon name="sun" className="text-yellow-300" />
        <span className="text-yellow-300 font-semibold">{onVacation}</span>
        <span className="text-yellow-500">відпустка</span>
      </div>
      <div className="flex items-center gap-1 bg-red-900 px-2 py-1 rounded text-xs">
        <Icon name="medical" className="text-red-300" />
        <span className="text-red-300 font-semibold">{onSick}</span>
        <span className="text-red-500">хворих</span>
      </div>
      <div className="flex items-center gap-1 bg-green-900 px-2 py-1 rounded text-xs">
        <Icon name="car" className="text-green-300" />
        <span className="text-green-300 font-semibold">{inCrews}</span>
        <span className="text-green-500">з</span>
        <span className="text-green-300 font-semibold">{total}</span>
        <span className="text-green-500">задіяно</span>
      </div>
    </div>
  )
}

export default DayStats
