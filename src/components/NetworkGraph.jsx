import { useRef, useEffect, useCallback, useMemo } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { Info } from 'lucide-react'

const NODE_COLORS = ['#6366f1','#8b5cf6','#ec4899','#f43f5e','#f97316','#14b8a6','#06b6d4']

function nodeColor(id) {
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff
  return NODE_COLORS[hash % NODE_COLORS.length]
}

function initials(name) {
  return name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2)
}

export default function NetworkGraph({ contacts, onSelectContact }) {
  const fgRef = useRef()

  const graphData = useMemo(() => {
    const nodes = contacts.map(c => ({
      id: c.id,
      name: c.name,
      company: c.company,
      title: c.title,
      color: nodeColor(c.id),
    }))

    const edgeSet = new Set()
    const links = []
    for (const c of contacts) {
      for (const lid of c.linkedTo) {
        const key = [c.id, lid].sort().join('--')
        if (!edgeSet.has(key)) {
          edgeSet.add(key)
          links.push({ source: c.id, target: lid })
        }
      }
    }
    return { nodes, links }
  }, [contacts])

  const handleNodeClick = useCallback((node) => {
    onSelectContact(node.id)
  }, [onSelectContact])

  const paintNode = useCallback((node, ctx, globalScale) => {
    const r = 18
    ctx.beginPath()
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI)
    ctx.fillStyle = node.color
    ctx.fill()

    // Ring
    ctx.beginPath()
    ctx.arc(node.x, node.y, r + 2, 0, 2 * Math.PI)
    ctx.strokeStyle = node.color + '55'
    ctx.lineWidth = 2
    ctx.stroke()

    // Initials
    ctx.font = `bold ${Math.max(8, 11 / globalScale)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff'
    ctx.fillText(initials(node.name), node.x, node.y)

    // Label below
    if (globalScale > 0.6) {
      ctx.font = `${Math.max(6, 9 / globalScale)}px sans-serif`
      ctx.fillStyle = '#94a3b8'
      ctx.fillText(node.name, node.x, node.y + r + 8)
    }
  }, [])

  useEffect(() => {
    const fg = fgRef.current
    if (fg) {
      fg.d3Force('charge').strength(-300)
      fg.d3Force('link').distance(100)
    }
  }, [])

  return (
    <div className="relative w-full h-full bg-slate-900">
      <div className="absolute top-4 left-4 z-10 flex items-start gap-2 bg-slate-800/80 backdrop-blur-sm rounded-xl px-4 py-3 text-sm text-slate-400 border border-slate-700/50 max-w-xs">
        <Info size={15} className="text-indigo-400 mt-0.5 shrink-0" />
        <span>Click a node to view contact details. Drag to rearrange.</span>
      </div>
      <ForceGraph2D
        ref={fgRef}
        graphData={graphData}
        backgroundColor="#0f172a"
        nodeCanvasObject={paintNode}
        nodeCanvasObjectMode={() => 'replace'}
        nodePointerAreaPaint={(node, color, ctx) => {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(node.x, node.y, 20, 0, 2 * Math.PI)
          ctx.fill()
        }}
        linkColor={() => '#334155'}
        linkWidth={1.5}
        onNodeClick={handleNodeClick}
        cooldownTicks={100}
        enableNodeDrag
        enableZoomInteraction
      />
    </div>
  )
}
