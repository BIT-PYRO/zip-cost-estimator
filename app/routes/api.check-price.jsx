export async function loader({ request }) {
  console.log("Incoming request");
  try {
    const url = new URL(request.url);
    console.log("Query:", request.url);

    console.log("Beginning processing");

    const zip = url.searchParams.get("zip");
    const productId = url.searchParams.get("productId");
    const variantId = url.searchParams.get("variantId");

    console.log(`Request details - ZIP: "${zip}", Product ID: "${productId}", Variant ID: "${variantId}"`);

    // Handle empty or missing ZIP
    if (!zip) {
      console.log("Processing failed: ZIP is empty");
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
      console.log(`Processing failed: ZIP "${cleanZip}" has non-numeric characters or invalid length`);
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

    console.log(`Processing completed. Price: ${price}`);
    console.log("Returning response");

    return Response.json({
      success: true,
      zip: cleanZip,
      productId: productId || null,
      variantId: variantId || null,
      price: price,
      estimatedPrice: price
    });
  } catch (error) {
    console.log("Processing failed: unexpected error");
    console.error(error);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

