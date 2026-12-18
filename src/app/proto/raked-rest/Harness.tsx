'use client'

// Raked rest lab: the real homepage with its rest pattern driven by these knobs instead of the saved
// keeper. Click the sand (no tool held) for a new seed, knobs to tune, Save to keep. Save writes
// src/lib/rest-pattern.json, which the homepage draws (SandboxHome). Keep it for the next pattern tweak.
import { useEffect, useState } from 'react'
import SandboxHome from '@/components/SandboxHome'
import { REST_DEFAULTS, REST_KNOBS, type RestConfig, type RestMode } from '@/lib/restPattern'
import './raked-rest.css'

type Saved = RestConfig & { savedAt: string }

const MODES: { key: RestMode; label: string }[] = [
  { key: 'rings', label: 'Rings' },
  { key: 'lines', label: 'Lines' },
  { key: 'flow', label: 'Flow' },
  { key: 'ichimatsu', label: 'Checker' },
]

const newSeed = () => Math.floor(Math.random() * 2 ** 31)

export default function Harness() {
  const [config, setConfig] = useState<RestConfig>(REST_DEFAULTS)
  const [saved, setSaved] = useState<Saved[]>([])
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState(true)

  const set = <K extends keyof RestConfig>(key: K, value: RestConfig[K]) => setConfig((c) => ({ ...c, [key]: value }))

  // The /proto page underneath still scrolls; lock it so its scrollbars don't eat the viewport.
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    if (innerWidth < 768) setOpen(false)
    fetch('/proto/raked-rest/save')
      .then((r) => r.json())
      .then(({ saved }: { saved: Saved[] }) => {
        setSaved(saved)
        const last = saved.at(-1)
        if (last) {
          const { savedAt: _, ...rest } = last
          setConfig({ ...REST_DEFAULTS, ...rest })
        }
      })
      .catch(() => {})
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  // Click bare sand with no tool held: a new variation.
  const onClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    if (!t.closest('.garden-plot') || t.closest('a, button, [role="toolbar"]')) return
    if (document.querySelector('.garden-plot.has-tool')) return
    set('seed', newSeed())
  }

  const save = async () => {
    const json = JSON.stringify(config, null, 2)
    navigator.clipboard?.writeText(json).catch(() => {})
    try {
      const res = await fetch('/proto/raked-rest/save', { method: 'POST', body: json })
      const { saved, paths } = (await res.json()) as { saved: Saved[]; paths: string[] }
      setSaved(saved)
      setStatus(`Saved and copied. Wrote ${paths[0]}`)
    } catch {
      setStatus('Copied to clipboard (file save failed)')
    }
  }

  const apply = (s: Saved) => {
    const { savedAt: _, ...rest } = s
    setConfig({ ...REST_DEFAULTS, ...rest })
    setStatus(`Applied save from ${new Date(s.savedAt).toLocaleTimeString()}`)
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-page"
      onClick={onClick}
    >
      <SandboxHome rest={config} />

      <aside className="rr-panel" data-tool-quiet="" data-open={open ? '' : undefined} onClick={(e) => e.stopPropagation()}>
        <header className="rr-head">
          <button className="rr-title" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            Raked rest <span className="rr-seed">seed {config.seed}</span>
          </button>
          <button className="rr-btn" onClick={() => set('seed', newSeed())}>
            New
          </button>
        </header>

        {open && (
          <>
            <div className="rr-modes" role="tablist">
              {MODES.map((m) => (
                <button key={m.key} role="tab" aria-selected={config.mode === m.key} className="rr-mode" onClick={() => set('mode', m.key)}>
                  {m.label}
                </button>
              ))}
            </div>

            <div className="rr-knobs">
              {REST_KNOBS.filter((k) => !k.modes || k.modes.includes(config.mode)).map((k) => (
                <label key={k.key} className="rr-knob">
                  <span className="rr-knob-row">
                    <span>{k.label}</span>
                    <span className="rr-val">{config[k.key] as number}</span>
                  </span>
                  <input
                    type="range"
                    min={k.min}
                    max={k.max}
                    step={k.step}
                    value={config[k.key] as number}
                    onChange={(e) => set(k.key, parseFloat(e.target.value) as never)}
                  />
                </label>
              ))}
              <label className="rr-check">
                <input type="checkbox" checked={config.grid} onChange={(e) => set('grid', e.target.checked)} />
                Grid paper over the sand
              </label>
            </div>

            <div className="rr-actions">
              <button className="rr-btn rr-primary" onClick={save}>
                Save
              </button>
              <button className="rr-btn" onClick={() => setConfig((c) => ({ ...REST_DEFAULTS, seed: c.seed }))}>
                Reset knobs
              </button>
            </div>
            {status && <p className="rr-status">{status}</p>}

            {saved.length > 0 && (
              <div className="rr-saved">
                {saved
                  .map((s, i) => (
                    <button key={s.savedAt} className="rr-chip" onClick={() => apply(s)} title={new Date(s.savedAt).toLocaleString()}>
                      {i + 1}. {s.mode} {s.seed}
                    </button>
                  ))
                  .reverse()}
              </div>
            )}
            <p className="rr-hint">Click bare sand for a new seed. Put the tool down first.</p>
          </>
        )}
      </aside>
    </div>
  )
}
