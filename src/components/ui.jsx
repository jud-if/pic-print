export function Segmented({ value, onChange, options }) {
  return (
    <div className="flex rounded-lg bg-slate-100 p-1">
      {options.map(([v, label]) => (
        <button key={v} onClick={() => onChange(v)} aria-pressed={value === v}
          className={`flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-2 text-sm font-medium ${value === v ? "bg-white text-blue-700 shadow" : "text-slate-600"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Slider({ label, value, onChange, max }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span>{label}</span><b className="tabular-nums">{value} mm</b></span>
      <input type="range" min="0" max={max} step="0.5" value={value}
        onChange={(e) => onChange(+e.target.value)} className="w-full accent-blue-600" />
    </label>
  );
}

export function Toggle({ label, on, onChange }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between text-left text-sm">
      {label}
      <span className={`h-6 w-11 shrink-0 rounded-full p-1 ${on ? "bg-blue-600" : "bg-slate-300"}`}>
        <span className={`block h-4 w-4 rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}
