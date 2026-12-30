export type Money = {
  amount: string;
  currencyCode: string;
};

export type ShopifyImage = {
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

export type ProductOption = {
  id: string;
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  sku: string;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  price: Money;
  compareAtPrice?: Money | null;
  selectedOptions: { name: string; value: string }[];
  image?: ShopifyImage | null;
};

export type StoreCollection = {
  id: string;
  slug: string;
  name: string;
  metals: string;
  blurb: string;
  image: string;
  photo?: string;
};

export type StoreProduct = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: string;
  categoryName?: string;
  metal: string;
  sizes: string;
  /** Unit the sizes are measured in (inch, cm, kg, litre). Added to plain-number sizes, e.g. "7" becomes "7 inch". */
  unit?: string;
  /** Minimum order quantity, in pieces. Not set (or 0) when the shop hasn't given one. */
  moq?: number;
  /** How many pieces are in one box. Buyers order in boxes. */
  piecesPerBox: number;
  color?: string;
  finish: string;
  description: string;
  uses: string[];
  image: string;
  photo?: string;
  images: ShopifyImage[];
  featured?: boolean;
  availableForSale: boolean;
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  options: ProductOption[];
  variants: ProductVariant[];
  tags: string[];
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: {
    totalAmount: Money;
    amountPerQuantity?: Money;
  };
  merchandise: {
    id: string;
    title: string;
    sku?: string | null;
    price: Money;
    image?: ShopifyImage | null;
    product: {
      id: string;
      handle: string;
      title: string;
    };
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount?: Money | null;
  };
  lines: CartLine[];
};
