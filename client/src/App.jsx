import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:3000/api/products';
const EMPTY_FORM = { name: '', price: '', description: '', image: '' };

function ProductCard({ product, onEdit, onDelete }) {
  const price = Number(product.price).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
  });

  return (
    <div className="card">
      {product.image ? (
        <img className="card-img" src={product.image} alt={product.name} />
      ) : (
        <div className="card-img-placeholder">
          <svg width="28" height="28" fill="none" stroke="#ccc" strokeWidth="1.5" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
        </div>
      )}
      <div className="card-name">{product.name}</div>
      <div className="card-desc">{product.description || '—'}</div>
      <div className="card-footer">
        <span className="price">${price}</span>
        <div className="card-actions">
          <button className="btn-sm" onClick={() => onEdit(product)}>
            Editar
          </button>
          <button className="btn-sm danger" onClick={() => onDelete(product._id)}>
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.name || !form.price) return;
    const url = editingId ? `${API}/${editingId}` : API;
    const method = editingId ? 'PUT' : 'POST';
    try {
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      cancelEdit();
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await fetch(`${API}/${id}`, { method: 'DELETE' });
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      price: product.price,
      description: product.description || '',
      image: product.image || '',
    });
    setModalOpen(true);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(false);
  };

  const count = products.length;

  return (
    <div className="shell">

      {/* Header */}
      <header className="header">
        <div className="logo">
          tienda<span>.admin</span>
        </div>
        <div className="header-right">
          <span className="badge">
            {count} producto{count !== 1 ? 's' : ''}
          </span>
          <button className="btn-primary" onClick={() => setModalOpen(true)}>
            + Agregar
          </button>
        </div>
      </header>

      {/* Modal */}
      {modalOpen && (
        <div
          className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget && cancelEdit()}
        >
          <div className="modal-box">
            <div className="modal-header">
              <span className="modal-title">
                {editingId ? 'Editar producto' : 'Nuevo producto'}
              </span>
              <button className="btn-close" onClick={cancelEdit}>×</button>
            </div>

            {editingId && (
              <div className="editing-banner">
                Editando producto — los cambios reemplazarán los datos actuales
              </div>
            )}

            <div className="field-row">
              <div className="field">
                <label>Nombre</label>
                <input name="name" placeholder="Ej. Taza de cerámica" value={form.name} onChange={handleChange} />
              </div>
              <div className="field">
                <label>Precio</label>
                <input name="price" type="number" placeholder="0.00" value={form.price} onChange={handleChange} />
              </div>
            </div>

            <div className="field-row">
              <div className="field field-full">
                <label>Descripción</label>
                <input name="description" placeholder="Breve descripción del producto" value={form.description} onChange={handleChange} />
              </div>
            </div>

            <div className="field-row">
              <div className="field field-full">
                <label>URL de imagen</label>
                <input name="image" placeholder="https://..." value={form.image} onChange={handleChange} />
              </div>
            </div>

            <div className="btn-row">
              <button className="btn-primary" onClick={handleSubmit}>
                {editingId ? 'Guardar cambios' : 'Agregar producto'}
              </button>
              <button className="btn-ghost" onClick={cancelEdit}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product list */}
      {products.length === 0 ? (
        <div className="empty">No hay productos todavía</div>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              onEdit={startEdit}
              onDelete={deleteProduct}
            />
          ))}
        </div>
      )}

    </div>
  );
}