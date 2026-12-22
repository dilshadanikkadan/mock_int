import { useEffect, useState } from 'react'
import { interviewSocket } from '../../api/socket'
import { computeSkillLayout, type SkillGraph } from './layout'

const emptyGraph: SkillGraph = { nodes: [], edges: [] }

export function SkillMap({ sessionId }: { sessionId: string }) {
  const [graph, setGraph] = useState<SkillGraph>(emptyGraph)

  useEffect(() => {
    return interviewSocket.on('skillmap:update', (payload) => {
      if (payload.sessionId !== sessionId) return
      setGraph({ nodes: payload.nodes, edges: payload.edges })
    })
  }, [sessionId])

  const positioned = computeSkillLayout(graph)

  return (
    <section className="skillmap" aria-label="Live skill map">
      <svg width="400" height="320" viewBox="0 0 400 320">
        {graph.edges.map((e) => {
          const from = positioned.find((n) => n.id === e.from)
          const to = positioned.find((n) => n.id === e.to)
          if (!from || !to) return null
          return (
            <line
              key={`${e.from}-${e.to}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="currentColor"
              strokeOpacity={0.3}
            />
          )
        })}
        {positioned.map((node) => (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r={8 + node.weight * 12}
              className="skillmap-node"
            />
            <text x={node.x + 12} y={node.y + 4} fontSize="12">
              {node.label}
            </text>
          </g>
        ))}
      </svg>
      {graph.nodes.length === 0 ? (
        <p className="skillmap-empty muted">Skill graph updates live over WS.</p>
      ) : null}
    </section>
  )
}