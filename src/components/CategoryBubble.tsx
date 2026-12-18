import SmartImage from "./SmartImage";

/** Round photo with the category name underneath (the layout used by most metalware shops). */
export default function CategoryBubble({
  name,
  photo,
  fallback,
  selected,
  onClick,
  tab,
}: {
  name: string;
  photo?: string;
  fallback: string;
  selected: boolean;
  onClick: () => void;
  tab?: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      data-tab={tab}
      aria-selected={selected}
      onClick={onClick}
      className="group flex w-28 shrink-0 flex-col items-center text-center"
    >
      <span
        className={`relative block h-[4.5rem] w-[4.5rem] overflow-hidden rounded-full bg-surface ring-offset-2 ring-offset-canvas transition sm:h-24 sm:w-24 ${
          selected ? "ring-2 ring-cta" : "ring-1 ring-fg/15 group-hover:ring-2 group-hover:ring-accent/60"
        }`}
      >
        <SmartImage src={photo} fallback={fallback} alt="" sizes="96px" className="object-cover transition duration-500 group-hover:scale-110" />
      </span>
      <span className={`mt-2.5 text-[13px] font-bold leading-tight sm:text-sm ${selected ? "text-cta" : "text-fg/85 group-hover:text-fg"}`}>{name}</span>
    </button>
  );
}
