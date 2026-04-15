export default function StreakBgDecorator() {
  return (
    <div className="absolute inset-0 opacity-10">
      {Array(6).fill(null).map((_, i) => (
        <div
          key={`decorator-${i}`}
          className="absolute rounded-full bg-white"
          style={{
            width: 40 + i * 20,
            height: 40 + i * 20,
            top: `${i * 12}%`,
            right: `${i * 8 - 5}%`,
            opacity: 0.3,
          }}
        />
      ))}
    </div>
  );
}