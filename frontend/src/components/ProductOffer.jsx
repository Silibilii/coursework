const rubles = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" });

export default function ProductOffer({ price, inStock }) {
  return (
    <div className="product-offer">
      <strong>{rubles.format(price)}</strong>
      <span className="stock-status" data-in-stock={inStock}>
        {inStock ? "В наличии" : "Нет в наличии"}
      </span>
    </div>
  );
}
