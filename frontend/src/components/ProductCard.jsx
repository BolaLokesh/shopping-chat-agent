export default function ProductCard({ product }) {
  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <p><b>Brand:</b> {product.brand}</p>
      <p><b>Price:</b> ₹{product.price}</p>
      <p><b>Camera:</b> {product.camera}</p>
      <p><b>Battery:</b> {product.battery}</p>
      <p><b>Display:</b> {product.display}</p>
      <p><b>Chipset:</b> {product.chipset}</p>
    </div>
  );
}
