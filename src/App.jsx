import { useState } from 'react'
import dayjs from 'dayjs'
import { useStore } from './store/useStore'
import MissionCard from './components/Cards/MissionCard'
import DepartmentPanel from './components/Personnel/DepartmentPanel'
import PersonnelManager from './components/Personnel/PersonnelManager'
import NaryadHeader from './components/Header/NaryadHeader'
import { useAuth } from './store/useAuth'
import LoginPage from './components/Auth/LoginPage'
import DayStats from './components/Stats/DayStats'
import Icon from './components/Icon'

function App() {
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'))
  const { currentUser, login, logout, isAdmin, isLoggedIn } = useAuth()
  const {
    schedules,
    personnel,
    setPersonnel,
    addCard,
    removeCard,
    updateCard,
    getBusyPersonnel,
    getBusyPersonnelForTime,
    saveSchedule,
    copyFromPreviousDay,
  } = useStore()

  const rawSchedule = schedules[selectedDate]
  const schedule = {
    cards: rawSchedule?.cards || [],
    statuses: rawSchedule?.statuses || {},
    header: rawSchedule?.header || {},
  }
  const busyPersonnel = getBusyPersonnel(selectedDate, schedule)

  if (!isLoggedIn) {
    return (
      <LoginPage
        onLogin={(l, p) => {
          const success = login(l, p)
          if (success) window.location.reload()
          return success
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Верхня шапка і шапка наряду разом липнуть до верху при прокрутці */}
      <div className="sticky top-0 z-50 bg-gray-900">
        <header className="bg-gray-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-blue-400 whitespace-nowrap">
              <Icon name="clipboard" /> Наряд робіт
            </h1>
            <DayStats schedule={schedule} personnel={personnel} />
          </div>
          <div className="flex items-center gap-4">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-gray-700 text-white px-3 py-1 rounded border border-gray-600 ml-2"
            />
            <span className="text-gray-400 text-sm">
              {dayjs().format('DD.MM.YYYY')}
            </span>
            <span className="text-gray-400 text-sm flex flex-col items-center">
              <span>{currentUser.name}</span>
            </span>
            <button
              onClick={() => {
                logout()
                window.location.reload()
              }}
              className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded text-sm"
            >
              Вийти
            </button>
          </div>
        </header>

        <div className="px-4 pt-4 max-h-[60vh] overflow-y-auto">
          <NaryadHeader
            date={selectedDate}
            schedule={schedule}
            isAdmin={isAdmin}
            onUpdate={(updatedSchedule) =>
              saveSchedule(selectedDate, updatedSchedule)
            }
          />
        </div>
      </div>

      <main className="flex flex-col lg:flex-row gap-4 px-4 pb-4">
        <div className="w-full lg:w-2/3 min-w-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-300">
              <Icon name="car" /> Виїзди
            </h2>
            {isAdmin && (
              <div className="flex gap-2">
                <button
                  onClick={() => copyFromPreviousDay(selectedDate, 'cards')}
                  className="bg-gray-600 hover:bg-gray-500 text-white px-3 py-1 rounded text-sm"
                >
                  <Icon name="copy" /> Копіювати з попереднього дня
                </button>
                <button
                  onClick={() => addCard(selectedDate)}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-sm"
                >
                  + Додати виїзд
                </button>
              </div>
            )}
          </div>

          {schedule.cards.length === 0 ? (
            <div className="bg-gray-800 rounded-lg p-8 border border-gray-700 text-center text-gray-500">
              Немає виїздів на цей день.
              <br />
              Натисни "Додати виїзд" щоб створити картку.
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {schedule.cards.map((card) => {
                const cardBusyPersonnel = getBusyPersonnelForTime(
                  selectedDate,
                  card.id,
                  card.timeFrom,
                  card.timeTo,
                )
                return (
                  <div
                    key={card.id}
                    className="flex flex-[0_1_22.5rem] min-w-[min(100%,18.75rem)] [&>*]:flex-1 [&>*]:min-w-0"
                  >
                    <MissionCard
                      card={card}
                      personnel={personnel}
                      busyPersonnel={cardBusyPersonnel}
                      isAdmin={isAdmin}
                      onUpdate={(updates) =>
                        updateCard(selectedDate, card.id, updates)
                      }
                      onRemove={() => removeCard(selectedDate, card.id)}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="w-full lg:w-1/3 min-w-0 overflow-y-auto max-h-screen pb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-300 text-center">
              <Icon name="users" /> Особовий склад
            </h2>
            {isAdmin && (
              <button
                onClick={() => copyFromPreviousDay(selectedDate, 'departments')}
                className="bg-gray-600 hover:bg-gray-500 text-white px-2 py-1 rounded text-xs"
              >
                <Icon name="copy" /> Копіювати з попереднього дня
              </button>
            )}
          </div>
          <PersonnelManager
            personnel={personnel}
            isAdmin={isAdmin}
            onAdd={(person) => setPersonnel((prev) => [...prev, person])}
            onRemove={(id) =>
              setPersonnel((prev) => prev.filter((p) => p.id !== id))
            }
            onUpdate={(updated) =>
              setPersonnel((prev) =>
                prev.map((p) => (p.id === updated.id ? updated : p)),
              )
            }
          />
          <DepartmentPanel
            schedule={schedule}
            personnel={personnel}
            busyPersonnel={busyPersonnel}
            isAdmin={isAdmin}
            onUpdate={(updatedSchedule) =>
              saveSchedule(selectedDate, updatedSchedule)
            }
          />
        </div>
      </main>
    </div>
  )
}

export default App
