import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'

/*
  Власний випадний список замість нативного <select>.
  Нативне меню малює macOS, і на додатковому моніторі (інший масштаб)
  воно відкривається далеко від поля. Цей список малює сама сторінка
  (через портал у <body>, position: fixed), тому завжди стоїть під полем.

  options: [{ value, label }]
  value: поточне значення ('' — нічого не вибрано, показується placeholder)
  onChange(value): викликається з value вибраної опції
*/
function Select({
  value = '',
  onChange,
  options,
  placeholder = '',
  ariaLabel,
  className = '',
  showValue = true,
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const buttonRef = useRef(null)
  const listRef = useRef(null)

  const selected = options.find((o) => String(o.value) === String(value))
  const label = showValue && selected ? selected.label : placeholder

  // Ставимо список під полем (або над ним, якщо внизу не вистачає місця)
  useLayoutEffect(() => {
    const list = listRef.current
    const r = buttonRef.current?.getBoundingClientRect()
    if (!open || !list || !r) return
    const below = window.innerHeight - r.bottom
    const up = list.offsetHeight > below - 8 && r.top > below
    list.style.left = `${Math.min(r.left, window.innerWidth - list.offsetWidth - 8)}px`
    list.style.minWidth = `${r.width}px`
    list.style.top = up ? '' : `${r.bottom + 4}px`
    list.style.bottom = up ? `${window.innerHeight - r.top + 4}px` : ''
    list.style.visibility = 'visible'
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (
        !buttonRef.current?.contains(e.target) &&
        !listRef.current?.contains(e.target)
      )
        setOpen(false)
    }
    // Прокрутка будь-якого контейнера зсуває поле — просто закриваємо
    const onScroll = (e) => {
      if (!listRef.current?.contains(e.target)) setOpen(false)
    }
    const onResize = () => setOpen(false)
    document.addEventListener('mousedown', onDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  useEffect(() => {
    if (open && active >= 0)
      listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const openList = () => {
    setActive(Math.max(0, options.indexOf(selected)))
    setOpen(true)
  }

  const pick = (opt) => {
    setOpen(false)
    buttonRef.current?.focus()
    onChange(opt.value)
  }

  const onKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openList()
      }
      return
    }
    if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(options.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (options[active]) pick(options[active])
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`inline-flex items-center justify-between gap-1 whitespace-nowrap text-left ${className}`}
      >
        <span className="truncate">{label}</span>
        <Icon name="chevronDown" className="opacity-60" />
      </button>
      {open &&
        createPortal(
          <ul
            ref={listRef}
            role="listbox"
            style={{ position: 'fixed', top: 0, left: 0, visibility: 'hidden' }}
            className="z-[1000] max-h-72 overflow-y-auto rounded-lg border border-gray-600 bg-gray-800 p-1 text-sm text-white shadow-xl"
          >
            {options.map((opt, i) => {
              const isSel = selected && opt.value === selected.value && showValue
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={!!isSel}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(opt)}
                  className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 ${
                    i === active ? 'bg-blue-600 !text-white' : ''
                  }`}
                >
                  <span className="w-4 shrink-0">
                    {isSel && <Icon name="check" />}
                  </span>
                  {opt.label}
                </li>
              )
            })}
          </ul>,
          document.body,
        )}
    </>
  )
}

export default Select
