// src/DonateButton.jsx
export default function DonateButton({ business, itemName, link, accent = "#0070ba" }) {
  // If a direct PayPal link is provided, use it. Otherwise fall back to the default link.
  const action = link || "https://www.paypal.com/ncp/payment/WX3APR533ZBGC";

  return (
    <form action={action} method="post" target="_blank" style={{ marginTop: 20 }}>
      {/* If using hosted link, PayPal ignores fields; if using classic form, provide business/item */}
      {business && <input type="hidden" name="business" value={business} />}
      <input type="hidden" name="no_recurring" value="0" />
      <input type="hidden" name="item_name" value={itemName} />
      <input type="hidden" name="currency_code" value="USD" />

      <button
        type="submit"
        style={{
          padding: "10px 20px",
          backgroundColor: accent,
          color: "white",
          border: "none",
          borderRadius: 8,
          fontSize: 16,
          cursor: "pointer",
        }}
      >
        🐾 Donate to {itemName}
      </button>
    </form>
  );
}
