export default function SectionHeading({
  title,
  intro,
  align = "center",
  as: Tag = "h2",
}: {
  title: string;
  intro?: string;
  align?: "center" | "left";
  as?: "h2" | "h3";
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <Tag className="text-[2.1rem] leading-[1.15] tracking-tight md:text-[2.6rem]">{title}</Tag>
      {intro && <p className="mt-5 text-base leading-relaxed text-burgundy/70 md:text-lg">{intro}</p>}
    </div>
  );
}
