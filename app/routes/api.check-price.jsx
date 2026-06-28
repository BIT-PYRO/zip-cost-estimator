globalThis.appLogs = globalThis.appLogs || [];

function logMessage(msg) {
  console.log(msg);
  globalThis.appLogs.push({ timestamp: new Date().toISOString(), message: msg });
  if (globalThis.appLogs.length > 200) {
    globalThis.appLogs.shift();
  }
}

export async function loader({ request }) {
  logMessage("Incoming request");
  try {
    const url = new URL(request.url);
    logMessage("Query: " + request.url);

    logMessage("Beginning processing");

    const zip = url.searchParams.get("zip");
    const productId = url.searchParams.get("productId");
    const variantId = url.searchParams.get("variantId");

    logMessage(`Request details - ZIP: "${zip}", Product ID: "${productId}", Variant ID: "${variantId}"`);

    // Log request headers to inspect signature, forwarding, host, and proxy fields
    const headers = {};
    request.headers.forEach((value, key) => {
      headers[key] = value;
    });
    logMessage(`Headers: ${JSON.stringify(headers)}`);

    // Handle empty or missing ZIP
    if (!zip) {
      logMessage("Processing failed: ZIP is empty");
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
      logMessage(`Processing failed: ZIP "${cleanZip}" has non-numeric characters or invalid length`);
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

    logMessage(`Processing completed. Price: ${price}`);
    logMessage("Returning response");

    return Response.json({
      success: true,
      zip: cleanZip,
      productId: productId || null,
      variantId: variantId || null,
      price: price,
      estimatedPrice: price
    });
  } catch (error) {
    logMessage("Processing failed: unexpected error");
    logMessage(`Error message: ${error.message}`);
    logMessage(`Error stack: ${error.stack}`);
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

