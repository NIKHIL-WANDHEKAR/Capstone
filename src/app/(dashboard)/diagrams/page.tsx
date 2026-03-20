"use client";
import { useCallback, useState } from "react";
import { Download, Info } from "lucide-react";
import { cn } from "@/lib/utils";

// Pure SVG diagram — no external dep needed
const NODES = [
  { id: "A", x: 200, y: 40, label: "main()", type: "fn" },
  { id: "B", x: 80, y: 140, label: "authenticate()", type: "fn" },
  { id: "C", x: 320, y: 140, label: "process_payment()", type: "fn" },
  { id: "D", x: 40, y: 240, label: "if token valid", type: "cond" },
  { id: "E", x: 160, y: 240, label: "log_attempt()", type: "fn" },
  { id: "F", x: 300, y: 240, label: "DB Query ⚠", type: "db_tainted" },
  { id: "G", x: 420, y: 240, label: "validate_amount()", type: "fn" },
  { id: "H", x: 200, y: 340, label: "return response", type: "return" },
];

const EDGES = [
  ["A", "B"], ["A", "C"],
  ["B", "D"], ["B", "E"],
  ["C", "F"], ["C", "G"],
  ["D", "H"], ["E", "H"], ["F", "H"], ["G", "H"],
];

const NODE_STYLES: Record<string, { fill: string; stroke: string; text: string }> = {
  fn:         { fill: "#1a3050", stroke: "#2E6DB4", text: "#7EC8F4" },
  cond:       { fill: "#302010", stroke: "#B8860B", text: "#F5A623" },
  db_tainted: { fill: "#300a0a", stroke: "#8B0000", text: "#E5534B" },
  return:     { fill: "#0a2a12", stroke: "#1A6B2A", text: "#3FB950" },
};

const TYPE_LABELS: Record<string, string> = {
  fn: "Function", cond: "Conditional", db_tainted: "DB (Tainted)", return: "Return",
};

const CODE_LINES = [
  { n: 138, code: "def get_user_transactions(self, user_id):", hl: false, cm: false },
  { n: 139, code: "    # Fetch all transactions for user", hl: false, cm: true },
  { n: 140, code: "    conn = get_db_connection()", hl: false, cm: false },
  { n: 141, code: "    cursor = conn.cursor()", hl: false, cm: false },
  { n: 142, code: '    query = "SELECT * FROM transactions WHERE user_id = " + user_id', hl: true, cm: false },
  { n: 143, code: "    cursor.execute(query)  # ⚠ SQL Injection here", hl: true, cm: false },
  { n: 144, code: "    return cursor.fetchall()", hl: false, cm: false },
];

export default function DiagramsPage() {
  const [selected, setSelected] = useState<typeof NODES[0] | null>(null);
  const [zoom, setZoom] = useState(1);

  function getCenter(id: string) {
    const n = NODES.find((x) => x.id === id)!;
    return { x: n.x + 55, y: n.y + 18 };
  }

  return (
    <div className="page-container">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Diagram Viewer</h1>
          <p className="text-sm text-txt-2 mt-1">Control Flow Graph — fintech-core-api / src/payment/processor.py</p>
        </div>
        <button className="btn-secondary"><Download size={14} /> Export SVG</button>
      </div>

      <div className="grid grid-cols-3 gap-4 items-start">
        {/* Diagram */}
        <div className="col-span-2 card-base overflow-hidden">
          {/* Controls */}
          <div className="flex items-center gap-2 px-4 py-2.5 bg-bg-2 border-b border-border">
            <button className="btn-ghost py-1 px-2.5 text-xs" onClick={() => setZoom((z) => Math.min(z + 0.2, 2))}>+ Zoom In</button>
            <button className="btn-ghost py-1 px-2.5 text-xs" onClick={() => setZoom((z) => Math.max(z - 0.2, 0.5))}>- Zoom Out</button>
            <button className="btn-ghost py-1 px-2.5 text-xs" onClick={() => setZoom(1)}>Reset</button>
            <div className="ml-auto flex gap-4 text-[11px] text-txt-3">
              {[{c:"#2E6DB4",l:"Function"},{c:"#B8860B",l:"Conditional"},{c:"#3FB950",l:"Return"},{c:"#8B0000",l:"Tainted"}].map((t) => (
                <span key={t.l} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{background:t.c}} />{t.l}
                </span>
              ))}
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="bg-bg-0 overflow-auto" style={{ height: 420 }}>
            <svg width={560} height={420} viewBox="0 0 560 420" style={{ transform: `scale(${zoom})`, transformOrigin: "top left", transition: "transform 0.2s" }}>
              <defs>
                <marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="rgba(100,140,180,0.5)" />
                </marker>
              </defs>
              {/* Edges */}
              {EDGES.map(([a, b], i) => {
                const src = getCenter(a);
                const tgt = getCenter(b);
                const isTainted = (a === "C" && b === "F") || (a === "F" && b === "H");
                return (
                  <line key={i}
                    x1={src.x} y1={src.y + 14}
                    x2={tgt.x} y2={tgt.y - 18}
                    stroke={isTainted ? "rgba(229,83,75,0.5)" : "rgba(100,140,180,0.3)"}
                    strokeWidth={isTainted ? 2 : 1.5}
                    strokeDasharray={isTainted ? "4 2" : undefined}
                    markerEnd="url(#arr)"
                  />
                );
              })}
              {/* Nodes */}
              {NODES.map((n) => {
                const style = NODE_STYLES[n.type];
                const isSelected = selected?.id === n.id;
                return (
                  <g key={n.id} transform={`translate(${n.x},${n.y})`} style={{ cursor: "pointer" }}
                    onClick={() => setSelected(isSelected ? null : n)}>
                    <rect width={110} height={36} rx={6}
                      fill={isSelected ? style.stroke + "44" : style.fill}
                      stroke={style.stroke}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text x={55} y={22} textAnchor="middle" fontSize={11} fill={style.text} fontFamily="JetBrains Mono, monospace">
                      {n.label}
                    </text>
                    {n.type === "db_tainted" && (
                      <circle cx={100} cy={8} r={6} fill="#E5534B"><title>Tainted data flow</title></circle>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-3">
          {/* Node details */}
          <div className="card-base p-5">
            {selected ? (
              <div className="animate-fade-in">
                <h3 className="section-title text-sm mb-3">Node Details</h3>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 rounded-sm" style={{ background: NODE_STYLES[selected.type].stroke }} />
                  <span className="font-mono text-sm font-bold" style={{ color: NODE_STYLES[selected.type].stroke }}>{selected.label}</span>
                </div>
                <p className="text-xs text-txt-2 mb-2">{TYPE_LABELS[selected.type]}</p>
                {selected.type === "db_tainted" && (
                  <div className="p-2.5 bg-red-500/8 border border-red-500/20 rounded-lg text-xs text-txt-2 mb-3">
                    ⚠ <span className="text-red-400 font-bold">Tainted Data Flow</span><br />
                    User-controlled input reaches DB query without sanitization (line 142).
                  </div>
                )}
                <div className="space-y-1.5 text-xs text-txt-2">
                  <div>📍 Line {140 + Math.floor(Math.random() * 10)}</div>
                  <div>⬆ {EDGES.filter(([a]) => a === selected.id).length} outgoing calls</div>
                  <div>⬇ {EDGES.filter(([, b]) => b === selected.id).length} incoming calls</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-txt-3">
                <Info size={28} className="mx-auto mb-2 opacity-50" />
                <p className="text-xs">Click any node to inspect</p>
              </div>
            )}
          </div>

          {/* Data flow stats */}
          <div className="card-base p-5">
            <h3 className="section-title text-sm mb-3">Data Flow Summary</h3>
            {[
              { label: "Entry Points", val: 3, color: "text-accent" },
              { label: "Tainted Paths", val: 2, color: "text-red-400" },
              { label: "DB Operations", val: 4, color: "text-amber-400" },
              { label: "External Calls", val: 6, color: "text-violet-400" },
            ].map((s) => (
              <div key={s.label} className="flex justify-between py-2 border-b border-border last:border-0 text-sm">
                <span className="text-txt-2">{s.label}</span>
                <span className={cn("font-bold", s.color)}>{s.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Code view below */}
      <div className="card-base overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 bg-bg-2 border-b border-border">
          <span className="font-mono text-xs text-txt-2">src/payment/processor.py</span>
          <span className="text-xs text-txt-3">Lines 138–144</span>
        </div>
        <div className="bg-bg-0 p-4 overflow-x-auto">
          {CODE_LINES.map((l, i) => (
            <div key={i} className={cn("flex gap-3 font-mono text-xs leading-7",
              l.hl ? "bg-amber-500/8 -mx-4 px-4 border-l-2 border-amber-500" : "")}>
              <span className="text-txt-3 w-6 text-right select-none">{l.n}</span>
              <span className={cn(l.cm ? "text-green-700" : l.hl ? "text-amber-200" : "text-txt-2")}>{l.code}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
