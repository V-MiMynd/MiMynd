export default function NotMedicalAdvice({ className = '' }) {
  return (
    <p className={`text-xs text-muted-foreground text-center leading-relaxed ${className}`}>
      Mimynd is a self-help and peer-support tool. It isn't a substitute for therapy, medical care, or professional crisis response.
    </p>
  );
}