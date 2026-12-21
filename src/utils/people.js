// Допоміжні функції для людей у картках виїзду

// Ролі, які можуть бути водіями
export const DRIVER_ROLES = ['crew_driver', 'local_driver']

export const isDriverRole = (role) => DRIVER_ROLES.includes(role)

// "Іваненко Іван" -> "Іваненко І."
export const shortName = (name = '') => {
  const parts = name.trim().split(/\s+/)
  if (parts.length < 2) return name
  return `${parts[0]} ${parts[1][0]}.`
}

// Водії картки. Старі записи мали одного водія в полі `driver`.
export const getCardDrivers = (card) => {
  if (Array.isArray(card?.drivers)) return card.drivers
  return card?.driver ? [card.driver] : []
}

// Відмінювання: 1 людина, 2 людини, 5 людей
const plural = (n, one, few, many) => {
  const a = n % 10
  const b = n % 100
  if (a === 1 && b !== 11) return `${n} ${one}`
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return `${n} ${few}`
  return `${n} ${many}`
}

export const peopleLabel = (n) => plural(n, 'людина', 'людини', 'людей')
export const carsLabel = (n) => plural(n, 'автомобіль', 'автомобілі', 'автомобілів')
