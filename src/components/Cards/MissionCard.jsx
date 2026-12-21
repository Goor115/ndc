import { useState } from 'react'
import Icon from '../Icon'
import {
  isDriverRole,
  shortName,
  getCardDrivers,
  peopleLabel,
  carsLabel,
} from '../../utils/people'

// Скільки плашок показувати, поки список не розгорнуто
const VISIBLE = 3

const shifts = [
  { value: '1', label: '1-а зміна' },
  { value: '2', label: '2-а зміна' },
  { value: 'night', label: 'Нічна зміна' },
  { value: 'full', label: 'Цілий день' },
]

// Час за зміною
const getShiftTimes = (shift) => {
  switch (shift) {
    case '1':
      return { timeFrom: '07:00', timeTo: '14:00' }
    case '2':
      return { timeFrom: '14:00', timeTo: '21:00' }
    case 'full':
      return { timeFrom: '09:00', timeTo: '18:00' }
    case 'night':
      return { timeFrom: '21:00', timeTo: '07:00' }
    default:
      return { timeFrom: '08:00', timeTo: '17:00' }
  }
}

// Ряд плашок: водії або екіпаж
function PeopleRow({
  label,
  people,
  tone,
  isAdmin,
  onRemove,
  options,
  onAdd,
  addLabel,
  emptyText,
}) {
  const [open, setOpen] = useState(false)
  const shown = open ? people : people.slice(0, VISIBLE)
  const hidden = people.length - shown.length

  const toneClass =
    tone === 'driver'
      ? 'text-blue-400 font-semibold'
      : 'text-green-400 font-semibold'

  return (
    <div className="flex gap-2 items-start">
      <span className="w-[72px] shrink-0 text-xs text-gray-400 pt-1">
        {label}
      </span>
      <div className="flex-1 flex flex-wrap items-center gap-1">
        {shown.map((p) => (
          <span
            key={p.id}
            title={p.callsign ? `${p.name} · позивний ${p.callsign}` : p.name}
            className={`inline-flex items-center h-6 rounded-full bg-gray-700 text-xs whitespace-nowrap ${toneClass} ${isAdmin ? 'pl-2.5 pr-0.5' : 'px-2.5'}`}
          >
            {shortName(p.name)}
            {p.callsign && (
              <span className="ml-1.5 px-1 rounded-md bg-gray-800 text-gray-200 text-[11px] font-bold tabular-nums">
                {p.callsign}
              </span>
            )}
            {isAdmin && (
              <button
                type="button"
                aria-label={`Прибрати ${p.name}`}
                onClick={() => onRemove(p.id)}
                className="w-5 h-5 ml-0.5 rounded-full text-gray-400 hover:text-red-400 inline-flex items-center justify-center"
              >
                <Icon name="x" />
              </button>
            )}
          </span>
        ))}

        {people.length > VISIBLE && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="h-6 px-2.5 rounded-full border border-gray-600 text-xs font-semibold text-blue-400"
          >
            {open ? 'згорнути' : `+${hidden}`}
          </button>
        )}

        {people.length === 0 && emptyText && (
          <span className="text-xs text-yellow-500 pt-0.5">{emptyText}</span>
        )}

        {isAdmin && options.length > 0 && (
          <select
            aria-label={addLabel}
            value=""
            onChange={(e) => {
              const id = Number(e.target.value)
              const person = options.find((p) => p.id === id)
              if (person) onAdd(person)
            }}
            className="h-6 px-2 rounded-full border border-dashed border-gray-500 bg-transparent text-xs text-blue-400"
          >
            <option value="" disabled>
              {addLabel}
            </option>
            {options.map((p) => (
              <option key={p.id} value={p.id}>
                {p.callsign ? `${p.name} · ${p.callsign}` : p.name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}

function MissionCard({
  card,
  onUpdate,
  onRemove,
  busyPersonnel,
  personnel,
  isAdmin,
}) {
  const crew = card.crew || []
  const drivers = getCardDrivers(card)

  // Показуємо актуальні дані людини (ім'я, позивний) зі списку персоналу
  const live = (p) => personnel.find((x) => x.id === p.id) || p

  const onCard = (id) =>
    drivers.some((d) => d.id === id) || crew.some((c) => c.id === id)

  // Вільні люди, яких ще немає в цій картці
  const free = personnel.filter(
    (p) => !busyPersonnel.has(p.id) && !onCard(p.id),
  )

  const handleShiftChange = (newShift) => {
    if (!isAdmin) return
    onUpdate({ shift: newShift, ...getShiftTimes(newShift) })
  }

  // Зберігаємо лише `drivers`; старе поле `driver` прибираємо
  const setDrivers = (next) => onUpdate({ drivers: next, driver: undefined })

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-600 p-3 flex flex-col gap-2.5">
      {/* Заголовок картки */}
      <div className="flex items-center justify-between gap-2">
        {isAdmin ? (
          <input
            type="text"
            placeholder="Назва роботи..."
            value={card.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="bg-transparent text-white text-sm font-semibold flex-1 min-w-0 px-1 -ml-1 rounded border border-transparent outline-none focus:border-blue-500"
          />
        ) : (
          <h3 className="text-sm font-semibold text-white flex-1 min-w-0">
            {card.title || 'Без назви'}
          </h3>
        )}
        {isAdmin && (
          <button
            onClick={onRemove}
            aria-label="Видалити виїзд"
            className="text-red-400 hover:text-red-300 text-lg leading-none"
          >
            <Icon name="x" />
          </button>
        )}
      </div>

      {/* Зміна і час */}
      {isAdmin ? (
        <div className="flex gap-2 items-center text-xs text-gray-400">
          <select
            value={card.shift}
            onChange={(e) => handleShiftChange(e.target.value)}
            className="bg-gray-700 text-white px-2 py-0.5 rounded text-xs border border-gray-600"
          >
            {shifts.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <input
            type="time"
            aria-label="Час початку"
            value={card.timeFrom}
            onChange={(e) => onUpdate({ timeFrom: e.target.value })}
            className="bg-gray-700 text-white px-1.5 py-0.5 rounded text-xs border border-gray-600 min-w-0 flex-1"
          />
          <span>–</span>
          <input
            type="time"
            aria-label="Час кінця"
            value={card.timeTo}
            onChange={(e) => onUpdate({ timeTo: e.target.value })}
            className="bg-gray-700 text-white px-1.5 py-0.5 rounded text-xs border border-gray-600 min-w-0 flex-1"
          />
        </div>
      ) : (
        <p className="text-xs text-gray-400">
          {shifts.find((s) => s.value === card.shift)?.label || 'Свій час'} ·{' '}
          {card.timeFrom}–{card.timeTo}
        </p>
      )}

      {/* Люди */}
      <div className="flex flex-col gap-1.5 border-t border-gray-700 pt-2">
        <div className="flex justify-between items-baseline">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            Люди
          </span>
          <span className="text-xs text-gray-400">
            {carsLabel(drivers.length)} ·{' '}
            {peopleLabel(drivers.length + crew.length)}
          </span>
        </div>

        <PeopleRow
          label={drivers.length > 1 ? `Водії · ${drivers.length}` : 'Водій'}
          people={drivers.map(live)}
          tone="driver"
          isAdmin={isAdmin}
          emptyText="немає водія"
          onRemove={(id) => setDrivers(drivers.filter((d) => d.id !== id))}
          options={free.filter((p) => isDriverRole(p.role))}
          onAdd={(person) => setDrivers([...drivers, person])}
          addLabel="+ водій"
        />

        <PeopleRow
          label={`Екіпаж · ${crew.length}`}
          people={crew.map(live)}
          tone="crew"
          isAdmin={isAdmin}
          onRemove={(id) =>
            onUpdate({ crew: crew.filter((c) => c.id !== id) })
          }
          options={free}
          onAdd={(person) => onUpdate({ crew: [...crew, person] })}
          addLabel="+ в екіпаж"
        />
      </div>

      {/* Техніка */}
      <div className="flex justify-between items-center border-t border-gray-700 pt-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          <Icon name="camera" /> Техніка
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={!!card.equipment}
          disabled={!isAdmin}
          onClick={() => onUpdate({ equipment: !card.equipment })}
          style={{ borderRadius: '10px' }}
          className={`inline-flex items-center text-xs px-2 py-0.5 ${
            card.equipment
              ? 'bg-green-900 text-green-200'
              : 'bg-gray-700 text-gray-400'
          } ${!isAdmin ? 'cursor-default' : ''}`}
        >
          {card.equipment ? 'Використовується' : 'Не використовується'}
        </button>
      </div>
    </div>
  )
}

export default MissionCard
