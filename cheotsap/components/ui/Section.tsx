export function SectionHeading({
  eyebrow,
  title,
  desc,
  light = false,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  desc?: React.ReactNode;
  light?: boolean;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
      {eyebrow && (
        <p className={`mb-3 text-base font-bold ${light ? "text-accent-400" : "text-accent-600"}`}>{eyebrow}</p>
      )}
      <h2 className={`text-3xl font-extrabold leading-snug md:text-4xl ${light ? "text-white" : "text-navy-900"}`}>
        {title}
      </h2>
      {desc && <p className={`mt-4 text-lg ${light ? "text-white/75" : "text-muted"}`}>{desc}</p>}
    </div>
  );
}
