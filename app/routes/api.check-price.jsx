import { authenticate } from "../shopify.server";

export async function loader({ request }) {
  const url = new URL(request.url);
  const zip = url.searchParams.get("zip");
  const productId = url.searchParams.get("productId");
  const variantId = url.searchParams.get("variantId");

  // Authenticate the request if it is coming through the Shopify App Proxy
  if (url.searchParams.has("signature")) {
    try {
      await authenticate.public.appProxy(request);
    } catch (error) {
      return Response.json(
        { success: false, error: "Unauthorized request signature" },
        { status: 401 }
      );
    }
  }

  // Handle empty or missing ZIP
  if (!zip) {
    return Response.json(
      { success: false, error: "ZIP code is required" },
      { status: 400 }
    );
  }

  // Clean ZIP code (e.g. trim spaces)
  const cleanZip = zip.trim();

  // Validation: Only numeric ZIP codes between 3 and 10 digits
  const zipRegex = /^\d{3,10}$/;
  if (!zipRegex.test(cleanZip)) {
    return Response.json(
      { success: false, error: "Invalid ZIP code. Please enter a numeric ZIP code (3 to 10 digits)." },
      { status: 400 }
    );
  }

  // Pricing rules:
  // 75028 -> 1499
  // 10001 -> 1699
  // 90210 -> 1799
  // Default -> 1299
  let price = 1299;
  if (cleanZip === "75028") {
    price = 1499;
  } else if (cleanZip === "10001") {
    price = 1699;
  } else if (cleanZip === "90210") {
    price = 1799;
  }

  return Response.json({
    success: true,
    zip: cleanZip,
    productId: productId || null,
    variantId: variantId || null,
    price
  });
}
