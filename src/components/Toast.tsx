import { useEffect, useState } from 'react'
import { Moto } from './Moto'
import { useCart } from '../state/cart'

/** Aviso discreto quando algo entra na sacola, com atalho para abri-la. */
export function Toast() {
  const { lastAdded, setOpen, count } = useCart()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!lastAdded) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 3200)
    return () => clearTimeout(t)
  }, [lastAdded])

  return (
    <div className={`toast ${show ? 'is-on' : ''}`} role="status" aria-live="polite">
      {lastAdded && (
        <>
          <span className="toast__moto">
            <Moto animate angle={16} />
          </span>
          <span>
            <strong>{lastAdded.name}</strong> foi para a sacola
          </span>
          <button
            type="button"
            onClick={() => {
              setShow(false)
              setOpen(true)
            }}
          >
            Ver sacola ({count})
          </button>
        </>
      )}
    </div>
  )
}
