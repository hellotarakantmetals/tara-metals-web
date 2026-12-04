export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "center" | "left";
  as?: "h2" | "h3";
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className={`eyebrow ${center ? "justify-center" : ""}`}>{eyebrow}</p>}
      <Tag className="mt-5 text-[2.1rem] leading-[1.15] tracking-tight md:text-[2.6rem]">{title}</Tag>
      {intro && <p className="mt-5 text-base leading-relaxed text-white/60 md:text-lg">{intro}</p>}
    </div>
  );
}
