const particles = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37.7 + 11) % 100,
  top: (i * 53.3 + 7) % 100,
  size: 2 + (i % 4),
  delay: -((i * 1.7) % 12),
  dur: 9 + (i % 5) * 2.6,
  kind: i % 3,
}));

export function FxLayer() {
  return (
    <div className="fxLayer" aria-hidden="true">
      <span className="aurora a1" />
      <span className="aurora a2" />
      <span className="aurora a3" />
      <span className="fxBoard" />
      {particles.map((p, i) => (
        <i
          key={i}
          className={"fxParticle k" + p.kind}
          style={{
            left: p.left + "%",
            top: p.top + "%",
            width: p.size + "px",
            height: p.size + "px",
            animationDelay: p.delay + "s",
            animationDuration: p.dur + "s",
          }}
        />
      ))}
    </div>
  );
}
