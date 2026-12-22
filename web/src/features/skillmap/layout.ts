export type SkillNode = { id: string; label: string; weight: number }
export type SkillEdge = { from: string; to: string }

export type SkillGraph = {
  nodes: SkillNode[]
  edges: SkillEdge[]
}

/** Placeholder layout until you wire a graph library (e.g. react-flow). */
export function computeSkillLayout(graph: SkillGraph) {
  const radius = 120
  const center = { x: 200, y: 160 }
  return graph.nodes.map((node, index) => {
    const angle = (index / Math.max(graph.nodes.length, 1)) * Math.PI * 2
    return {
      ...node,
      x: center.x + Math.cos(angle) * radius * (0.5 + node.weight),
      y: center.y + Math.sin(angle) * radius * (0.5 + node.weight),
    }
  })
}