import React from "react";

/**
 * Pure-function recursive renderer for the admin content editor.
 * We deliberately use plain functions (not React components) for the recursion
 * so that babel/visual-edits plugins cannot follow a self-recursive JSX prop
 * chain (which previously caused a "Maximum call stack size exceeded" compile
 * error). Exported `FieldTree` is a small component wrapper.
 */

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

function StringField({ value, onChange, testid }) {
  const str = value == null ? "" : String(value);
  const isLong = str.length > 80 || str.includes("\n");
  if (isLong) {
    return (
      <textarea
        data-testid={`field-${testid}`}
        rows={Math.min(8, Math.max(2, Math.ceil(str.length / 80)))}
        value={str}
        onChange={(e) => onChange(e.target.value)}
        className="tdc-input resize-y w-full text-sm leading-relaxed"
      />
    );
  }
  return (
    <input
      data-testid={`field-${testid}`}
      type="text"
      value={str}
      onChange={(e) => onChange(e.target.value)}
      className="tdc-input"
    />
  );
}

function renderNode({ path, value, onChange, depth }) {
  if (Array.isArray(value)) {
    return (
      <div className="space-y-3">
        {value.map((item, i) => (
          <div key={i} className="border border-white/10 bg-black/40 p-4">
            <div className="font-mono-tech text-[10px] text-[#E60000] mb-3">// ITEM {i + 1}</div>
            {renderNode({
              path: [...path, i],
              value: item,
              onChange: (newItem) => {
                const next = value.slice();
                next[i] = newItem;
                onChange(next);
              },
              depth: depth + 1,
            })}
          </div>
        ))}
      </div>
    );
  }

  if (isObj(value)) {
    const entries = Object.entries(value);
    return (
      <div className={depth === 0 ? "space-y-5" : "space-y-3 pl-3 border-l border-white/10"}>
        {entries.map(([k, v]) => {
          const childPath = [...path, k];
          if (!isObj(v) && !Array.isArray(v)) {
            return (
              <label key={k} className="block">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-neutral-500 uppercase mb-1.5 block">
                  {k}
                </span>
                <StringField
                  value={v}
                  onChange={(nv) => onChange({ ...value, [k]: nv })}
                  testid={childPath.join(".")}
                />
              </label>
            );
          }
          return (
            <div key={k}>
              <div className="font-mono-tech text-[10px] tracking-[0.2em] text-neutral-400 uppercase mb-2 mt-1">
                ▸ {k}
              </div>
              {renderNode({
                path: childPath,
                value: v,
                onChange: (nv) => onChange({ ...value, [k]: nv }),
                depth: depth + 1,
              })}
            </div>
          );
        })}
      </div>
    );
  }

  // primitive at root
  return (
    <StringField
      value={value}
      onChange={onChange}
      testid={path.join(".")}
    />
  );
}

export default function FieldTree({ path, value, onChange }) {
  return renderNode({ path, value, onChange, depth: 0 });
}
