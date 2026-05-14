'use client';
import { useState, useEffect } from 'react';

const API = 'https://ecommerce-api-one-bice.vercel.app';

type Tab = 'dashboard' | 'products' | 'customers' | 'orders';

interface Product { id: number; name: string; price: string; stock: number; }
interface Customer { id: number; name: string; email: string; created_at: string; }
interface Order { id: number; total: string; status: string; customer_name: string; customer_email: string; created_at: string; items: OrderItem[]; }
interface OrderItem { id: number; quantity: number; price: string; product_name: string; }

export default function Home() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // Order form
  const [customerId, setCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: 1 }]);
  const [orderMsg, setOrderMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const [p, c, o] = await Promise.all([
      fetch(`${API}/api/products`).then(r => r.json()),
      fetch(`${API}/api/customers`).then(r => r.json()),
      fetch(`${API}/api/orders`).then(r => r.json()),
    ]);
    setProducts(Array.isArray(p) ? p : []);
    setCustomers(Array.isArray(c) ? c : []);
    setOrders(Array.isArray(o) ? o : []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const addOrderItem = () => setOrderItems([...orderItems, { product_id: '', quantity: 1 }]);
  const updateOrderItem = (i: number, key: string, val: string | number) => {
    const arr = [...orderItems];
    arr[i] = { ...arr[i], [key]: val };
    setOrderItems(arr);
  };

  const submitOrder = async () => {
    setSubmitting(true);
    setOrderMsg('');
    try {
      const res = await fetch(`${API}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: parseInt(customerId),
          items: orderItems.map(i => ({ product_id: parseInt(i.product_id), quantity: Number(i.quantity) }))
        })
      });
      const data = await res.json();
      if (res.ok) {
        setOrderMsg('✅ สร้างออร์เดอร์สำเร็จ! Order #' + data.id);
        setCustomerId('');
        setOrderItems([{ product_id: '', quantity: 1 }]);
        fetchAll();
      } else {
        setOrderMsg('❌ ' + (data.error || 'เกิดข้อผิดพลาด'));
      }
    } catch { setOrderMsg('❌ ไม่สามารถเชื่อมต่อ API ได้'); }
    setSubmitting(false);
  };

  const deleteOrder = async (id: number) => {
    if (!confirm('ลบออร์เดอร์ #' + id + '?')) return;
    await fetch(`${API}/api/orders/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  const totalRevenue = orders.filter(o => o.status === 'completed').reduce((s, o) => s + parseFloat(o.total), 0);

  const navItems: { key: Tab; icon: string; label: string }[] = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'products', icon: '📦', label: 'สินค้า' },
    { key: 'customers', icon: '👥', label: 'ลูกค้า' },
    { key: 'orders', icon: '🛒', label: 'ออร์เดอร์' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside style={{ width: 240, background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 22, fontWeight: 800, background: 'linear-gradient(135deg,#7c3aed,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🛍️ ShopHub
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>E-Commerce Dashboard</div>
        </div>
        {navItems.map(n => (
          <button key={n.key} onClick={() => setTab(n.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 10,
              border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 14, textAlign: 'left', width: '100%',
              background: tab === n.key ? 'linear-gradient(135deg,rgba(124,58,237,0.3),rgba(6,182,212,0.15))' : 'transparent',
              color: tab === n.key ? '#a78bfa' : 'var(--text-secondary)',
              borderLeft: tab === n.key ? '3px solid #7c3aed' : '3px solid transparent',
              transition: 'all 0.2s'
            }}>
            <span style={{ fontSize: 18 }}>{n.icon}</span> {n.label}
          </button>
        ))}
        <div style={{ marginTop: 'auto', padding: '12px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <div style={{ fontSize: 11, color: '#10b981', fontWeight: 700 }}>🟢 API ONLINE</div>
          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2, wordBreak: 'break-all' }}>vercel.app</div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: 32, overflowY: 'auto' }}>
        {loading && (
          <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
            {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 100, flex: 1 }} />)}
          </div>
        )}

        {/* DASHBOARD */}
        {tab === 'dashboard' && !loading && (
          <div className="fade-in">
            <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>ภาพรวมระบบ E-Commerce</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, marginBottom: 32 }}>
              {[
                { label: 'สินค้าทั้งหมด', value: products.length, icon: '📦', color: '#7c3aed' },
                { label: 'ลูกค้าทั้งหมด', value: customers.length, icon: '👥', color: '#06b6d4' },
                { label: 'ออร์เดอร์ทั้งหมด', value: orders.length, icon: '🛒', color: '#f59e0b' },
                { label: 'รายได้ (completed)', value: '฿' + totalRevenue.toLocaleString(), icon: '💰', color: '#10b981' },
              ].map(s => (
                <div key={s.label} className="glass card-hover" style={{ padding: 24, borderRadius: 16 }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Recent Orders */}
              <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
                <h2 style={{ fontWeight: 700, marginBottom: 16 }}>🛒 ออร์เดอร์ล่าสุด</h2>
                {orders.slice(0, 5).map(o => (
                  <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Order #{o.id}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{o.customer_name}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: '#06b6d4' }}>฿{parseFloat(o.total).toLocaleString()}</div>
                      <span className={`badge-${o.status}`} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>{o.status}</span>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>ยังไม่มีออร์เดอร์</p>}
              </div>

              {/* Low Stock */}
              <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
                <h2 style={{ fontWeight: 700, marginBottom: 16 }}>⚠️ สินค้าสต็อกต่ำ</h2>
                {products.filter(p => p.stock <= 20).map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 14 }}>{p.name}</div>
                    <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>เหลือ {p.stock}</span>
                  </div>
                ))}
                {products.filter(p => p.stock <= 20).length === 0 && <p style={{ color: '#10b981', fontSize: 14 }}>✅ สต็อกปกติทุกรายการ</p>}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && !loading && (
          <div className="fade-in">
            <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>📦 รายการสินค้า</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>สินค้าทั้งหมด {products.length} รายการ</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 20 }}>
              {products.map(p => (
                <div key={p.id} className="glass card-hover" style={{ borderRadius: 16, padding: 24 }}>
                  <div style={{ fontSize: 40, marginBottom: 12, textAlign: 'center' }}>
                    {p.name.includes('iPhone') ? '📱' : p.name.includes('Samsung') ? '📱' : p.name.includes('AirPods') ? '🎧' : p.name.includes('iPad') ? '📟' : p.name.includes('MacBook') ? '💻' : p.name.includes('Charger') ? '🔌' : p.name.includes('Case') ? '📲' : '🔌'}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{p.name}</div>
                  <div style={{ color: '#7c3aed', fontSize: 22, fontWeight: 800, marginBottom: 12 }}>
                    ฿{parseFloat(p.price).toLocaleString()}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>สต็อก</span>
                    <span style={{ color: p.stock <= 20 ? '#ef4444' : '#10b981', fontWeight: 700 }}>{p.stock} ชิ้น</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === 'customers' && !loading && (
          <div className="fade-in">
            <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>👥 รายชื่อลูกค้า</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>ลูกค้าทั้งหมด {customers.length} คน</p>
            <div className="glass" style={{ borderRadius: 16, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(124,58,237,0.1)' }}>
                    {['ID', 'ชื่อ', 'อีเมล', 'สมัครเมื่อ'].map(h => (
                      <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c, i) => (
                    <tr key={c.id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: 14 }}>#{c.id}</td>
                      <td style={{ padding: '14px 20px', fontWeight: 600 }}>{c.name}</td>
                      <td style={{ padding: '14px 20px', color: '#06b6d4', fontSize: 14 }}>{c.email}</td>
                      <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: 13 }}>{new Date(c.created_at).toLocaleDateString('th-TH')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {customers.length === 0 && <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>ยังไม่มีลูกค้า</div>}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && !loading && (
          <div className="fade-in">
            <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>🛒 จัดการออร์เดอร์</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>ออร์เดอร์ทั้งหมด {orders.length} รายการ</p>

            {/* Create Order Form */}
            <div className="glass" style={{ borderRadius: 16, padding: 28, marginBottom: 28 }}>
              <h2 style={{ fontWeight: 700, marginBottom: 20, color: '#a78bfa' }}>➕ สร้างออร์เดอร์ใหม่</h2>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>เลือกลูกค้า</label>
                <select value={customerId} onChange={e => setCustomerId(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: 14 }}>
                  <option value="">-- เลือกลูกค้า --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>#{c.id} {c.name}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>รายการสินค้า</label>
                {orderItems.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                    <select value={item.product_id} onChange={e => updateOrderItem(i, 'product_id', e.target.value)}
                      style={{ flex: 2, padding: '10px 14px', borderRadius: 10, background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: 14 }}>
                      <option value="">-- เลือกสินค้า --</option>
                      {products.map(p => <option key={p.id} value={p.id}>#{p.id} {p.name} (฿{parseFloat(p.price).toLocaleString()})</option>)}
                    </select>
                    <input type="number" min={1} value={item.quantity} onChange={e => updateOrderItem(i, 'quantity', e.target.value)}
                      style={{ flex: 1, padding: '10px 14px', borderRadius: 10, background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: 14 }} />
                  </div>
                ))}
                <button onClick={addOrderItem} style={{ fontSize: 13, color: '#06b6d4', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>+ เพิ่มสินค้า</button>
              </div>

              <button onClick={submitOrder} disabled={submitting} className="btn-primary">
                {submitting ? 'กำลังสร้าง...' : '✅ สร้างออร์เดอร์'}
              </button>

              {orderMsg && (
                <div style={{ marginTop: 14, padding: '12px 16px', borderRadius: 10, background: orderMsg.startsWith('✅') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: orderMsg.startsWith('✅') ? '#10b981' : '#ef4444', fontSize: 14, fontWeight: 600 }}>
                  {orderMsg}
                </div>
              )}
            </div>

            {/* Orders List */}
            {orders.map(o => (
              <div key={o.id} className="glass card-hover" style={{ borderRadius: 16, padding: 24, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>Order #{o.id}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{o.customer_name} · {o.customer_email}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4 }}>{new Date(o.created_at).toLocaleString('th-TH')}</div>
                  </div>
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                    <span className={`badge-${o.status}`} style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{o.status}</span>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#06b6d4' }}>฿{parseFloat(o.total).toLocaleString()}</div>
                    <button onClick={() => deleteOrder(o.id)} className="btn-danger" style={{ fontSize: 12 }}>🗑 ลบ</button>
                  </div>
                </div>
                {o.items?.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    {o.items.map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', color: 'var(--text-secondary)' }}>
                        <span>• {item.product_name} × {item.quantity}</span>
                        <span>฿{parseFloat(item.price).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {orders.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 48 }}>ยังไม่มีออร์เดอร์</div>}
          </div>
        )}
      </main>
    </div>
  );
}
