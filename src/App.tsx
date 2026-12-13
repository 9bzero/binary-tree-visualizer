import { useEffect, useRef, useState } from 'react'
import {
  contains, fromValues, inorder, insert, layout, levelOrder,
  postorder, preorder, remove, type BstNode,
} from './bst'

const DEFAULT_VALUES = [50, 30, 70, 20, 40, 60, 80, 10, 35]

const TRAVERSALS = [
  { label: 'In-order', run: inorder },
  { label: 'Pre-order', run: preorder },
  { label: 'Post-order', run: postorder },
  { label: 'BFS', run: levelOrder },
] as const

const button = (bg: string): React.CSSProperties => ({
  padding: '0.4rem 0.9rem', background: bg, color: '#fff', border: 'none',
  borderRadius: 6, cursor: 'pointer', fontWeight: 700, fontSize: '0.82rem',
})
const ghostButton: React.CSSProperties = {
  padding: '0.4rem 0.75rem', background: '#1e293b', color: '#94a3b8',
  border: '1px solid #334155', borderRadius: 6, cursor: 'pointer', fontSize: '0.82rem',
}

export default function App() {
  const [root, setRoot] = useState<BstNode | null>(() => fromValues(DEFAULT_VALUES))
  const [input, setInput] = useState('')
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  // Traversal animation: the full visit order plus how far through it we are.
  const [walk, setWalk] = useState<{ label: string; order: number[]; step: number } | null>(null)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopWalk = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
  }
  useEffect(() => stopWalk, [])

  const { nodes, edges, width, height } = layout(root)
  const visited = new Set(walk ? walk.order.slice(0, walk.step) : [])
  const current = walk && walk.step > 0 ? walk.order[walk.step - 1] : null

  function readValue(): number | null {
    const value = Number(input)
    if (input.trim() === '' || !Number.isInteger(value)) {
      setMessage('Enter a whole number')
      return null
    }
    return value
  }

  function clearWalk() {
    stopWalk()
    setWalk(null)
  }

  function add() {
    const value = readValue()
    if (value === null) return
    clearWalk()
    if (contains(root, value)) {
      setMessage(`${value} is already in the tree`)
      setHighlighted(value)
      return
    }
    setRoot((r) => insert(r, value))
    setHighlighted(value)
    setMessage(`Inserted ${value}`)
    setInput('')
  }

  function del() {
    const value = readValue()
    if (value === null) return
    clearWalk()
    if (!contains(root, value)) {
      setMessage(`${value} is not in the tree`)
      return
    }
    setRoot((r) => remove(r, value))
    setMessage(`Removed ${value}`)
    setInput('')
    setHighlighted(null)
  }

  function search() {
    const value = readValue()
    if (value === null) return
    clearWalk()
    if (contains(root, value)) {
      setHighlighted(value)
      setMessage(`Found ${value} ✓`)
    } else {
      setHighlighted(null)
      setMessage(`${value} not found`)
    }
  }

  function reset() {
    clearWalk()
    setRoot(fromValues(DEFAULT_VALUES))
    setMessage('')
    setHighlighted(null)
    setInput('')
  }

  function startWalk(label: string, run: (tree: BstNode | null) => number[]) {
    const order = run(root)
    if (order.length === 0) {
      setMessage('The tree is empty — insert a value first')
      return
    }
    stopWalk()
    setHighlighted(null)
    setMessage('')
    setWalk({ label, order, step: 0 })
    timer.current = setInterval(() => {
      setWalk((w) => {
        if (!w) return w
        if (w.step >= w.order.length) {
          stopWalk()
          return w
        }
        return { ...w, step: w.step + 1 }
      })
    }, 450)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '1.5rem' }}>
      <h1 style={{ fontWeight: 800, fontSize: '1.5rem', color: '#f8fafc' }}>🌳 Binary Search Tree</h1>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Value"
          type="number"
          aria-label="Node value"
          style={{ width: 90, background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '0.4rem 0.75rem', color: '#e2e8f0', outline: 'none', fontSize: '0.85rem' }}
        />
        <button onClick={add} style={button('#22c55e')}>Insert</button>
        <button onClick={del} style={button('#ef4444')}>Delete</button>
        <button onClick={search} style={button('#0ea5e9')}>Search</button>
        <button onClick={reset} style={ghostButton}>Reset</button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <span style={{ color: '#64748b', fontSize: '0.8rem' }}>Traverse:</span>
        {TRAVERSALS.map(({ label, run }) => (
          <button key={label} onClick={() => startWalk(label, run)} style={ghostButton}>
            {label}
          </button>
        ))}
      </div>

      {message && <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{message}</div>}

      <div style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 12, overflow: 'auto', maxWidth: '100%' }}>
        {nodes.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '0.85rem', padding: '2rem 3rem' }}>
            Empty tree — insert a value to start.
          </p>
        ) : (
          <svg width={width} height={height} role="img" aria-label={`Binary search tree with values ${inorder(root).join(', ')}`}>
            {edges.map(([parent, child], i) => (
              <line key={i} x1={parent.x} y1={parent.y} x2={child.x} y2={child.y} stroke="#334155" strokeWidth={1.5} />
            ))}
            {nodes.map((node) => {
              const isCurrent = node.val === current || node.val === highlighted
              const wasVisited = visited.has(node.val)
              return (
                <g key={node.val}>
                  <circle
                    cx={node.x} cy={node.y} r={22}
                    fill={isCurrent ? '#f59e0b' : wasVisited ? '#164e63' : '#1e293b'}
                    stroke={isCurrent ? '#f59e0b' : '#38bdf8'}
                    strokeWidth={2}
                  />
                  <text
                    x={node.x} y={node.y} textAnchor="middle" dy="0.35em"
                    fill={isCurrent ? '#0f172a' : '#e2e8f0'} fontSize={13} fontWeight={700}
                  >
                    {node.val}
                  </text>
                </g>
              )
            })}
          </svg>
        )}
      </div>

      {walk ? (
        <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          {walk.label}: {walk.order.slice(0, walk.step).join(' → ') || '…'}
          {walk.step < walk.order.length ? ' → …' : ''}
        </div>
      ) : (
        <div style={{ color: '#475569', fontSize: '0.8rem' }}>
          In-order: {inorder(root).join(' → ') || '(empty)'}
        </div>
      )}
    </div>
  )
}
