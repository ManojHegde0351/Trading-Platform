export default function Spinner({ size = 6 }) {
  const s = `${size}rem`;
  return (
    <div style={{ width: s, height: s, borderRadius: '50%', border: '4px solid rgba(255,255,255,0.08)', borderTopColor: 'var(--accent, #0ea5e9)', animation: 'spin 1s linear infinite' }} />
  )
}

// add keyframes via globals.css or inline style in parent
