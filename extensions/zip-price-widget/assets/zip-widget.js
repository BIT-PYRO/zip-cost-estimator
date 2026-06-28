(function () {
  function initZipWidget() {
    const container = document.getElementById("zip-widget-container");
    if (!container) return;

    // Cache DOM queries for performance
    const button = document.getElementById("check-price-btn");
    const input = document.getElementById("zip-input");
    const loadingMessage = document.getElementById("zip-loading-message");
    const errorMessage = document.getElementById("zip-error-message");
    const priceDisplay = document.getElementById("zip-estimated-price");
    const priceValue = document.getElementById("zip-price-value");

    if (!button || !input) return;

    let isChecking = false;

    // Helper to get active variant ID
    function getActiveVariantId() {
      const urlParams = new URLSearchParams(window.location.search);
      const urlVariant = urlParams.get("variant");
      if (urlVariant) return urlVariant;

      const variantInput = document.querySelector('form[action*="/cart/add"] input[name="id"], form[action*="/cart/add"] select[name="id"], select[name="id"]');
      if (variantInput && variantInput.value) {
        return variantInput.value;
      }

      return container.getAttribute("data-variant-id");
    }

    async function handleCheckPrice() {
      if (isChecking) return;

      const zip = input.value.trim();
      input.value = zip; // Set trimmed value back to input

      // Reset display states
      errorMessage.style.display = "none";
      priceDisplay.style.display = "none";
      loadingMessage.style.display = "none";

      // Validation: Empty ZIP
      if (!zip) {
        errorMessage.innerText = "Please enter a ZIP code.";
        errorMessage.style.display = "block";
        return;
      }

      // Validation: Only numeric ZIP codes between 3 and 10 digits
      const zipRegex = /^\d{3,10}$/;
      if (!zipRegex.test(zip)) {
        errorMessage.innerText = "Please enter a valid numeric ZIP code (3 to 10 digits).";
        errorMessage.style.display = "block";
        return;
      }

      // Set state to checking
      isChecking = true;
      button.disabled = true;
      button.innerText = "Checking...";
      loadingMessage.style.display = "block";

      const productId = container.getAttribute("data-product-id") || "";
      const variantId = getActiveVariantId() || "";

      try {
        const endpoint = `/apps/zip-price-checker?zip=${encodeURIComponent(zip)}&productId=${encodeURIComponent(productId)}&variantId=${encodeURIComponent(variantId)}`;
        
        const response = await fetch(endpoint, {
          method: "GET",
          headers: {
            "Accept": "application/json"
          }
        });

        const data = await response.json();

        loadingMessage.style.display = "none";

        if (response.ok && data && data.success) {
          if (priceValue) {
            priceValue.innerText = `$${data.price}`;
          }
          priceDisplay.style.display = "block";
        } else {
          errorMessage.innerText = data.error || "Failed to calculate estimated price.";
          errorMessage.style.display = "block";
        }
      } catch (error) {
        loadingMessage.style.display = "none";
        errorMessage.innerText = "Network error. Please try again later.";
        errorMessage.style.display = "block";
        console.error("ZIP Cost Estimator Error:", error);
      } finally {
        isChecking = false;
        button.disabled = false;
        button.innerText = "Check Price";
      }
    }

    button.addEventListener("click", handleCheckPrice);

    // Support checking on Enter key
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleCheckPrice();
      }
    });
  }

  // Handle initialization safely to prevent duplicate listeners
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initZipWidget);
  } else {
    initZipWidget();
  }
})();
