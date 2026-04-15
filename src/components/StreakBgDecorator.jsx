export default function StreakBgDecorator() {
  return (
    <div
      className="absolute inset-0 opacity-10"
      style={{
        background: `
          radial-gradient(circle at 75% 12%, rgba(255,255,255,0.3) 20px, transparent 20px),
          radial-gradient(circle at 75% 24%, rgba(255,255,255,0.3) 40px, transparent 40px),
          radial-gradient(circle at 75% 36%, rgba(255,255,255,0.3) 60px, transparent 60px),
          radial-gradient(circle at 75% 48%, rgba(255,255,255,0.3) 80px, transparent 80px),
          radial-gradient(circle at 75% 60%, rgba(255,255,255,0.3) 100px, transparent 100px),
          radial-gradient(circle at 75% 72%, rgba(255,255,255,0.3) 120px, transparent 120px)
        `,
      }}
    />
  );
}