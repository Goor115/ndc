import { useState } from 'react'
import Icon from '../Icon'
import { isDriverRole } from '../../utils/people'

// Позивний авто: лише цифри, до 3 знаків
const cleanCallsign = (v) => v.replace(/\D/g, '').slice(0, 3)

function PersonnelManager({ personnel, onAdd, onRemove, onUpdate, isAdmin }) {
  const [isOpen, setIsOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState('crew')
  const [newCallsign, setNewCallsign] = useState('')
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editRole, setEditRole] = useState('crew')
  const [editCallsign, setEditCallsign] = useState('')

  const handleAdd = () => {
    if (!newName.trim()) return
    onAdd({
      id: Date.now(),
      name: newName.trim(),
      role: newRole,
      ...(isDriverRole(newRole) && newCallsign ? { callsign: newCallsign } : {}),
    })
    setNewName('')
    setNewRole('crew')
    setNewCallsign('')
  }

  const handleEdit = (person) => {
    setEditId(person.id)
    setEditName(person.name)
    setEditRole(person.role)
    setEditCallsign(person.callsign || '')
  }

  const handleSaveEdit = (person) => {
    if (!editName.trim()) return
    const { callsign: _old, ...rest } = person
    onUpdate({
      ...rest,
      name: editName.trim(),
      role: editRole,
      ...(isDriverRole(editRole) && editCallsign
        ? { callsign: editCallsign }
        : {}),
    })
    setEditId(null)
  }

  if (!isAdmin) return null

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-2 rounded text-sm mb-3"
      >
        <Icon name="user" /> Управління персоналом
      </button>
    )
  }

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-600 p-3 mb-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-300">
          <Icon name="user" /> Персонал
        </h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-500 hover:text-gray-300 text-sm"
        >
          <Icon name="x" /> Закрити
        </button>
      </div>

      {/* Додати нового */}
      <div className="flex flex-col gap-2 mb-3">
        <input
          type="text"
          placeholder="Ім'я Прізвище..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="bg-gray-700 text-white px-2 py-1 rounded text-xs border border-gray-600 w-full outline-none focus:border-blue-500"
        />
        <div className="flex gap-2">
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            className="bg-gray-700 text-white px-2 py-1 rounded text-xs border border-gray-600 flex-1"
          >
            <option value="crew">Екіпаж</option>
            <option value="crew_driver">Водій екіпажу</option>
            <option value="local">Місцевий</option>
            <option value="local_driver">Місцевий водій</option>
          </select>
          {isDriverRole(newRole) && (
            <input
              type="text"
              inputMode="numeric"
              placeholder="Позивний"
              aria-label="Позивний авто"
              value={newCallsign}
              onChange={(e) => setNewCallsign(cleanCallsign(e.target.value))}
              className="bg-gray-700 text-white px-2 py-1 rounded text-xs border border-gray-600 w-20 outline-none focus:border-blue-500"
            />
          )}
          <button
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-xs"
          >
            + Додати
          </button>
        </div>
      </div>

      {/* Список людей */}
      <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
        {personnel.map((person) => (
          <div
            key={person.id}
            className="flex items-center gap-2 bg-gray-700 rounded px-2 py-1"
          >
            {editId === person.id ? (
              <>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(person)}
                  className="bg-gray-600 text-white px-2 py-0.5 rounded text-xs flex-1 outline-none"
                  autoFocus
                />
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="bg-gray-600 text-white px-2 py-0.5 rounded text-xs"
                >
                  <option value="crew">Екіпаж</option>
                  <option value="crew_driver">Водій екіпажу</option>
                  <option value="local">Місцевий</option>
                  <option value="local_driver">Місцевий водій</option>
                </select>
                {isDriverRole(editRole) && (
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Позивний"
                    aria-label="Позивний авто"
                    value={editCallsign}
                    onChange={(e) =>
                      setEditCallsign(cleanCallsign(e.target.value))
                    }
                    className="bg-gray-600 text-white px-2 py-0.5 rounded text-xs w-16 outline-none"
                  />
                )}
                <button
                  onClick={() => handleSaveEdit(person)}
                  className="text-green-400 hover:text-green-300 text-xs"
                >
                  <Icon name="check" />
                </button>
                <button
                  onClick={() => setEditId(null)}
                  className="text-gray-400 hover:text-gray-300 text-xs"
                >
                  <Icon name="x" />
                </button>
              </>
            ) : (
              <>
                <span className="text-xs text-gray-200 flex-1">
                  {person.name}
                </span>
                {person.callsign && (
                  <span className="text-[0.6875rem] font-bold tabular-nums px-1 rounded bg-gray-600 text-gray-200">
                    {person.callsign}
                  </span>
                )}
                <span className="text-xs px-1 rounded bg-gray-600 text-gray-200">
                  {person.role === 'crew' && <Icon name="user" />}
                  {person.role === 'crew_driver' && <Icon name="car" />}
                  {person.role === 'local' && <Icon name="home" />}
                  {person.role === 'local_driver' && <Icon name="bus" />}
                </span>
                <button
                  onClick={() => handleEdit(person)}
                  className="text-gray-400 hover:text-yellow-400 text-xs"
                >
                  <Icon name="pencil" />
                </button>
                <button
                  onClick={() => onRemove(person.id)}
                  className="text-gray-400 hover:text-red-400 text-xs"
                >
                  <Icon name="trash" />
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default PersonnelManager
