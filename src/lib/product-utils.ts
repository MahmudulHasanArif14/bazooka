/**
 * Detects if a product is a phone case / phone accessory.
 * Checks category slug, category name, product name, product brand,
 * product SKU, and variant model names.
 */
export function isPhoneProduct(product: any): boolean {
  // Gather all text to check
  const haystack = [
    product?.categories?.slug || "",
    product?.categories?.name || "",
    product?.name || "",
    product?.brand || "",
    product?.sku || "",
    product?.short_description || "",
  ]
    .join(" ")
    .toLowerCase();

  // 1. Category slugs that mean phone
  const categorySlugs = [
    "mobile",
    "phone",
    "iphone",
    "android",
    "cell",
    "smartphone",
    "mobile-cases",
    "mobile-case",
    "phone-cases",
    "phone-case",
    "phone-accessories",
  ];

  if (categorySlugs.some((slug) => haystack.includes(slug))) {
    return true;
  }

  // 2. Phone brand names in category or product name
  const brands = [
    "iphone",
    "samsung",
    "galaxy",
    "xiaomi",
    "redmi",
    "poco",
    "realme",
    "oneplus",
    "oppo",
    "vivo",
    "huawei",
    "honor",
    "nokia",
    "motorola",
    "pixel",
    "google pixel",
    "infinix",
    "tecno",
    "itel",
    "asus",
    "rog phone",
    "sony xperia",
  ];

  if (brands.some((brand) => haystack.includes(brand))) {
    return true;
  }

  // 3. Model numbers/names in the product name
  const modelPatterns = [
    /\bs\d{2}\s*(ultra|plus|pro|fe)?\b/i, // S24 Ultra, S23, S22 Plus
    /\bnote\s*\d+\b/i, // Note 20
    /\b\d{1,2}\s*(pro|max|plus|mini|ultra)\b/i, // 14 Pro Max
    /\biphone\s*\d+/i, // iPhone 14, 15, 16
    /\b\d{1,2}\s*pro\b/i, // 14 Pro
  ];

  if (modelPatterns.some((pattern) => pattern.test(product?.name || ""))) {
    return true;
  }

  // 4. Check variant model names (size_name)
  const variants = product?.product_variants || [];
  if (variants.length > 0) {
    const variantText = variants
      .map((v: any) => v.size_name || "")
      .join(" ")
      .toLowerCase();

    if (brands.some((brand) => variantText.includes(brand))) {
      return true;
    }
    if (modelPatterns.some((pattern) => pattern.test(variantText))) {
      return true;
    }
  }

  return false;
}

/**
 * Returns the correct label for the "size" dimension.
 * Phone cases use "Model", everything else uses "Size".
 */
export function getSizeLabel(product: any): string {
  return isPhoneProduct(product) ? "Model" : "Size";
}
