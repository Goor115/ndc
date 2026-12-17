import Icon from '../Icon'

function MissionCard({
  card,
  onUpdate,
  onRemove,
  busyPersonnel,
  personnel,
  isAdmin,
}) {
  const shifts = [
    { value: '1', label: '1-а зміна' },
    { value: '2', label: '2-а зміна' },
    { value: 'night', label: 'Нічна зміна' },
    { value: 'full', label: 'Цілий день' },
  ]

  // Функція для отримання часу за зміною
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

  // Обробник зміни зміни
  const handleShiftChange = (newShift) => {
    if (!isAdmin) return
    const times = getShiftTimes(newShift)
    onUpdate({ shift: newShift, ...times })
  }

  const availablePersonnel = personnel.filter(
    (p) =>
      !busyPersonnel.has(p.id) ||
      card.driver?.id === p.id ||
      card.crew.some((c) => c.id === p.id),
  )

  const addToCrew = (person) => {
    if (card.crew.some((c) => c.id === person.id)) return
    if (card.driver?.id === person.id) return
    onUpdate({ crew: [...card.crew, person] })
  }

  const removeFromCrew = (personId) => {
    onUpdate({ crew: card.crew.filter((c) => c.id !== personId) })
  }

  const setDriver = (person) => {
    onUpdate({ driver: person })
  }

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-600 p-2.5 flex flex-col gap-1.5">
      {/* Заголовок картки */}
      <div className="flex items-center justify-between">
        <input
          type="text"
          placeholder="Назва роботи..."
          value={card.title}
          onChange={(e) => isAdmin && onUpdate({ title: e.target.value })}
          disabled={!isAdmin}
          className={`bg-gray-700 text-white px-2 py-0.5 rounded text-xs flex-1 mr-2 border border-gray-600 outline-none ${isAdmin ? 'focus:border-blue-500' : 'opacity-60 cursor-not-allowed'}`}
        />
        {isAdmin && (
          <button
            onClick={onRemove}
            className="text-red-400 hover:text-red-300 text-lg leading-none"
          >
            <Icon name="x" />
          </button>
        )}
      </div>

      {/* Зміна і час */}
      <div className="flex gap-2">
        <select
          value={card.shift}
          onChange={(e) => handleShiftChange(e.target.value)}
          disabled={!isAdmin}
          className={`bg-gray-700 text-white px-2 py-0.5 rounded text-xs border border-gray-600 flex-1 ${!isAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          {shifts.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Час */}
      <div className="flex gap-2 items-center text-xs text-gray-400">
        <span>З</span>
        <input
          type="time"
          value={card.timeFrom}
          onChange={(e) => onUpdate({ timeFrom: e.target.value })}
          disabled={!isAdmin}
          className="bg-gray-700 text-white px-2 py-0.5 rounded text-xs border border-gray-600 flex-1"
        />
        <span>до</span>
        <input
          type="time"
          value={card.timeTo}
          onChange={(e) => onUpdate({ timeTo: e.target.value })}
          disabled={!isAdmin}
          className="bg-gray-700 text-white px-2 py-0.5 rounded text-xs border border-gray-600 flex-1"
        />
      </div>

      {/* Авто */}
      <input
        type="text"
        placeholder="Номер авто..."
        value={card.vehicle}
        onChange={(e) => onUpdate({ vehicle: e.target.value })}
        disabled={!isAdmin}
        className="bg-gray-700 text-white px-2 py-0.5 rounded text-xs border border-gray-600 focus:border-blue-500 outline-none"
      />

      {/* Водій */}
      <div>
        <p className="text-xs text-gray-400 mb-0.5">
          <Icon name="car" /> Водій:
        </p>
        {card.driver ? (
          <div className="inline-flex items-center gap-1 bg-blue-900 rounded px-2 py-0.5">
            <span className="text-xs text-blue-200">{card.driver.name}</span>
            {isAdmin && (
              <button
                onClick={() => onUpdate({ driver: null })}
                className="text-blue-400 hover:text-red-400 text-xs"
              >
                <Icon name="x" />
              </button>
            )}
          </div>
        ) : (
          <select
            disabled={!isAdmin}
            onChange={(e) => {
              if (!isAdmin) return
              const person = personnel.find(
                (p) => p.id === Number(e.target.value),
              )
              if (person) setDriver(person)
              e.target.value = ''
            }}
            className={`bg-gray-700 text-white px-2 py-0.5 rounded text-xs border border-gray-600 w-full ${!isAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}
            defaultValue=""
          >
            <option value="" disabled>
              Обрати водія...
            </option>
            {availablePersonnel
              .filter(
                (p) => p.role === 'crew_driver' || p.role === 'local_driver',
              )
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        )}
      </div>

      {/* Екіпаж */}
      <div>
        <p className="text-xs text-gray-400 mb-0.5">
          <Icon name="users" /> Екіпаж:
        </p>
        <div className="flex flex-wrap items-center gap-1 mb-1 text-xs">
          {card.crew.map((person, index) => (
            <span key={person.id} className="inline-flex items-center">
              <span className="inline-flex items-center gap-1 bg-green-900 text-green-200 rounded px-2 py-0.5">
                <span>{person.name}</span>
                {isAdmin && (
                  <button
                    onClick={() => removeFromCrew(person.id)}
                    className="text-green-400 hover:text-red-400"
                  >
                    <Icon name="x" />
                  </button>
                )}
              </span>
              {index < card.crew.length - 1 && (
                <span className="text-gray-500 ml-0.5">,</span>
              )}
            </span>
          ))}
        </div>
        <select
          disabled={!isAdmin}
          onChange={(e) => {
            if (!isAdmin) return
            const person = personnel.find(
              (p) => p.id === Number(e.target.value),
            )
            if (person) addToCrew(person)
            e.target.value = ''
          }}
          className={`bg-gray-700 text-white px-2 py-0.5 rounded text-xs border border-gray-600 w-full ${!isAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}
          defaultValue=""
        >
          <option value="" disabled>
            Додати в екіпаж...
          </option>
          {availablePersonnel.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Техніка */}
      <div>
        <p className="text-xs text-gray-400 mb-0.5">
          <Icon name="camera" /> Техніка:
        </p>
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
          } ${!isAdmin ? 'cursor-not-allowed opacity-60' : ''}`}
        >
          {card.equipment ? 'Використовується' : 'Не використовується'}
        </button>
      </div>
    </div>
  )
}

export default MissionCard
