export default function RollText({ children, className = '' }) {
  return (
    <span className={`cta-roll ${className}`.trim()}>
      <span className="cta-roll-track">
        <span>{children}</span>
        <span aria-hidden="true" className="cta-roll-clone">
          {children}
        </span>
      </span>
    </span>
  )
}
