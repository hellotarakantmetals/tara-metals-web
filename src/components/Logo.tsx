import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center" aria-label="Tarakant — home">
      <Image
        src="/images/brand/tarakant-logo.svg"
        alt=""
        width={858}
        height={370}
        unoptimized
        className="h-14 w-auto"
      />
    </Link>
  );
}
