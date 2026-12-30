/** Compact page title for the cart, checkout, login and account pages. */
export default function ShopTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="border-b border-burgundy/15">
      <div className="container py-8 md:py-12">
        <h1 className="text-3xl md:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-burgundy/70">{intro}</p>}
      </div>
    </div>
  );
}
