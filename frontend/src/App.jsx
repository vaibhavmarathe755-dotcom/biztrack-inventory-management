import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8080/api/products";
const CATEGORY_API = "http://localhost:8080/api/categories";
const SALES_API = "http://localhost:8080/api/sales";
const SUPPLIER_API = "http://localhost:8080/api/suppliers";
const PURCHASE_API = "http://localhost:8080/api/purchases";
const emptyForm = { name: "", sku: "", price: "", quantity: "", categoryId: "" };
const emptyCategory = { name: "", description: "" };
const emptySale = { productId: "", quantity: "" };
const emptyPurchase = { productId: "", supplierId: "", quantity: "", unitCost: "" };
const emptySupplier = { companyName: "", contactPerson: "", phone: "", email: "", address: "" };

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [saleForm, setSaleForm] = useState(emptySale);
  const [purchaseForm, setPurchaseForm] = useState(emptyPurchase);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [supplierForm, setSupplierForm] = useState(emptySupplier);
  const [editingId, setEditingId] = useState(null);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [reportFrom, setReportFrom] = useState("");
  const [reportTo, setReportTo] = useState("");
  const [purchaseFrom, setPurchaseFrom] = useState("");
  const [purchaseTo, setPurchaseTo] = useState("");
  const [stockCategoryId, setStockCategoryId] = useState("");
  const [stockStatus, setStockStatus] = useState("all");
  const [message, setMessage] = useState("");

  async function loadProducts() {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Products load झाले नाहीत");
      setProducts(await response.json());
    } catch { setMessage("Backend सुरू आहे का तपासा (localhost:8080)."); }
  }
  async function loadCategories() {
    try {
      const response = await fetch(CATEGORY_API);
      if (!response.ok) throw new Error("Categories load झाल्या नाहीत");
      setCategories(await response.json());
    } catch (error) { setMessage(error.message); }
  }
  async function loadSales() {
    try {
      const response = await fetch(SALES_API);
      if (!response.ok) throw new Error("Sales load झाले नाहीत");
      setSales(await response.json());
    } catch (error) { setMessage(error.message); }
  }
  async function loadPurchases() {
    try {
      const response = await fetch(PURCHASE_API);
      if (!response.ok) throw new Error("Purchases load झाले नाहीत");
      setPurchases(await response.json()); setMessage("");
    } catch (error) { setMessage(error.message); }
  }
  async function loadSuppliers() {
    try {
      const response = await fetch(SUPPLIER_API);
      if (!response.ok) throw new Error("Suppliers load झाले नाहीत");
      setSuppliers(await response.json()); setMessage("");
    } catch (error) { setMessage(error.message); }
  }

  useEffect(() => { loadProducts(); loadCategories(); loadSales(); loadPurchases(); loadSuppliers(); }, []);
  function change(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  function changeSale(event) { setSaleForm({ ...saleForm, [event.target.name]: event.target.value }); }
  function changePurchase(event) { setPurchaseForm({ ...purchaseForm, [event.target.name]: event.target.value }); }
  function changeCategory(event) { setCategoryForm({ ...categoryForm, [event.target.name]: event.target.value }); }
  function changeSupplier(event) { setSupplierForm({ ...supplierForm, [event.target.name]: event.target.value }); }

  function editProduct(product) {
    setEditingId(product.id);
    setForm({ name: product.name, sku: product.sku, price: product.price, quantity: product.quantity, categoryId: product.category?.id ? String(product.category.id) : "" });
    document.getElementById("pname").focus();
  }
  async function saveProduct(event) {
    event.preventDefault(); setMessage("");
    const url = editingId ? API + "/" + editingId : API;
    const payload = { name: form.name, sku: form.sku, price: Number(form.price), quantity: Number(form.quantity), category: form.categoryId ? { id: Number(form.categoryId) } : null };
    try {
      const response = await fetch(url, { method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error(await response.text() || "Product save झाला नाही");
      const wasEditing = editingId !== null; setForm(emptyForm); setEditingId(null);
      setMessage(wasEditing ? "Product update झाला!" : "Product यशस्वीपणे add झाला!"); await loadProducts();
    } catch (error) { setMessage(error.message || "Backend शी जोडता आलं नाही."); }
  }
  async function saveSale(event) {
    event.preventDefault(); setMessage("");
    try {
      const response = await fetch(SALES_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: Number(saleForm.productId), quantity: Number(saleForm.quantity) }) });
      if (!response.ok) throw new Error(await response.text() || "Sale save झाली नाही");
      setSaleForm(emptySale); setMessage("Sale नोंदवली! Stock update झाला."); await Promise.all([loadSales(), loadProducts()]);
    } catch (error) { setMessage(error.message || "Sale save झाली नाही."); }
  }
  async function savePurchase(event) {
    event.preventDefault(); setMessage("");
    try {
      const response = await fetch(PURCHASE_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: Number(purchaseForm.productId), supplierId: Number(purchaseForm.supplierId), quantity: Number(purchaseForm.quantity), unitCost: Number(purchaseForm.unitCost) }) });
      if (!response.ok) throw new Error(await response.text() || "Purchase save झाली नाही");
      setPurchaseForm(emptyPurchase); setMessage("Purchase नोंदवली! Stock वाढवला."); await Promise.all([loadPurchases(), loadProducts()]);
    } catch (error) { setMessage(error.message || "Purchase save झाली नाही."); }
  }
  async function deleteProduct(id) {
    if (!window.confirm("हा product delete करायचा आहे का?")) return;
    try {
      const response = await fetch(API + "/" + id, { method: "DELETE" });
      if (!response.ok) throw new Error("Product delete झाला नाही");
      if (editingId === id) { setEditingId(null); setForm(emptyForm); }
      setMessage("Product delete झाला."); await loadProducts();
    } catch (error) { setMessage(error.message || "Product delete झाला नाही."); }
  }
  async function addCategory(event) {
    event.preventDefault(); setMessage("");
    try {
      const response = await fetch(CATEGORY_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(categoryForm) });
      if (!response.ok) throw new Error(await response.text() || "Category save झाली नाही");
      setCategoryForm(emptyCategory); setMessage("Category add झाली!"); await loadCategories();
    } catch (error) { setMessage(error.message || "Category save झाली नाही."); }
  }
  function editSupplier(supplier) {
    setEditingSupplierId(supplier.id);
    setSupplierForm({ companyName: supplier.companyName || "", contactPerson: supplier.contactPerson || "", phone: supplier.phone || "", email: supplier.email || "", address: supplier.address || "" });
    document.getElementById("supplier-name").focus();
  }
  async function saveSupplier(event) {
    event.preventDefault(); setMessage("");
    const url = editingSupplierId ? SUPPLIER_API + "/" + editingSupplierId : SUPPLIER_API;
    try {
      const response = await fetch(url, { method: editingSupplierId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(supplierForm) });
      if (!response.ok) throw new Error(await response.text() || "Supplier save झाला नाही");
      setSupplierForm(emptySupplier); setEditingSupplierId(null);
      setMessage(editingSupplierId ? "Supplier update झाला!" : "Supplier add झाला!"); await loadSuppliers();
    } catch (error) { setMessage(error.message || "Supplier save झाला नाही."); }
  }
  async function deleteSupplier(id) {
    if (!window.confirm("हा supplier delete करायचा आहे का?")) return;
    try {
      const response = await fetch(SUPPLIER_API + "/" + id, { method: "DELETE" });
      if (!response.ok) throw new Error("Supplier delete झाला नाही");
      if (editingSupplierId === id) { setEditingSupplierId(null); setSupplierForm(emptySupplier); }
      setMessage("Supplier delete झाला."); await loadSuppliers();
    } catch (error) { setMessage(error.message || "Supplier delete झाला नाही."); }
  }

  function downloadStockCsv() {
    const headers = ["Product", "SKU", "Category", "Price", "Quantity", "Stock Value", "Status"];
    const rows = stockReportProducts.map(product => [product.name, product.sku, product.category?.name || "Unassigned", product.price, product.quantity, Number(product.price || 0) * Number(product.quantity || 0), Number(product.quantity || 0) <= 10 ? "Low stock" : "In stock"].map(value => `"${String(value ?? "").replaceAll("\"", "\"\"")}"`).join(","));
    const csv = [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "biztrack-stock-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  const units = products.reduce((sum, product) => sum + Number(product.quantity || 0), 0);
  const value = products.reduce((sum, product) => sum + Number(product.price || 0) * Number(product.quantity || 0), 0);
  const revenue = sales.reduce((sum, sale) => sum + Number(sale.totalAmount || 0), 0);
  const purchaseValue = purchases.reduce((sum, purchase) => sum + Number(purchase.totalAmount || 0), 0);
  const reportSales = sales.filter(sale => {
    const date = new Date(sale.soldAt);
    const from = reportFrom ? new Date(reportFrom + "T00:00:00") : null;
    const to = reportTo ? new Date(reportTo + "T23:59:59") : null;
    return (!from || date >= from) && (!to || date <= to);
  });
  const reportRevenue = reportSales.reduce((sum, sale) => sum + Number(sale.totalAmount || 0), 0);
  const reportUnits = reportSales.reduce((sum, sale) => sum + Number(sale.quantity || 0), 0);
  const reportPurchases = purchases.filter(purchase => {
    const date = new Date(purchase.purchasedAt);
    const from = purchaseFrom ? new Date(purchaseFrom + "T00:00:00") : null;
    const to = purchaseTo ? new Date(purchaseTo + "T23:59:59") : null;
    return (!from || date >= from) && (!to || date <= to);
  });
  const reportPurchaseTotal = reportPurchases.reduce((sum, purchase) => sum + Number(purchase.totalAmount || 0), 0);
  const reportPurchaseUnits = reportPurchases.reduce((sum, purchase) => sum + Number(purchase.quantity || 0), 0);
  const stockReportProducts = products.filter(product => {
    const matchesCategory = !stockCategoryId || String(product.category?.id) === stockCategoryId;
    const isLow = Number(product.quantity || 0) <= 10;
    const matchesStatus = stockStatus === "all" || (stockStatus === "low" && isLow) || (stockStatus === "inStock" && !isLow);
    return matchesCategory && matchesStatus;
  });
  const reportStockUnits = stockReportProducts.reduce((sum, product) => sum + Number(product.quantity || 0), 0);
  const reportStockValue = stockReportProducts.reduce((sum, product) => sum + Number(product.price || 0) * Number(product.quantity || 0), 0);
  const reportLowStockCount = stockReportProducts.filter(product => Number(product.quantity || 0) <= 10).length;

  return (
    <div className="shell">
      <aside className="sidebar"><h2><span>✚</span> BizTrack</h2><small>WORKSPACE</small>
        <nav><a href="#dashboard" className="active">▦　Dashboard</a><a href="#products">▣　Products</a><a href="#sales">⇄　Sales</a><a href="#purchases">▤　Purchases</a><a href="#suppliers">♧　Suppliers</a><a href="#reports">▥　Reports</a></nav>
        <div className="user"><b>AM</b><span>Aarav Mehta<small>Administrator</small></span></div>
      </aside>
      <main id="dashboard"><div className="top"><span>Workspace / Overview</span><span className="search">⌕　Search anything...</span></div>
        <header><div><h1>Good morning, Aarav 👋</h1><p>Here's what's happening with your business today.</p></div><button onClick={() => document.getElementById("pname").focus()}>＋ Add product</button></header>
        <section className="stats"><article><label>Total products</label><strong>{products.length}</strong><small>In your inventory</small></article><article><label>Units in stock</label><strong>{units.toLocaleString("en-IN")}</strong><small>Across all products</small></article><article><label>Inventory value</label><strong>₹{value.toLocaleString("en-IN")}</strong><small>Current stock value</small></article><article><label>Total sales</label><strong>₹{revenue.toLocaleString("en-IN")}</strong><small>{sales.length} transactions</small></article></section>
        <section id="products" className="panel"><div className="panelhead"><div><h2>Products</h2><p>Manage your inventory in one place</p></div><button type="button" className="light" onClick={loadProducts}>↻　Refresh</button></div>
          <form onSubmit={saveProduct}><input id="pname" name="name" placeholder="Product name" value={form.name} onChange={change} required/><input name="sku" placeholder="SKU / Code" value={form.sku} onChange={change} required/><input name="price" type="number" min="0" step="0.01" placeholder="Price (₹)" value={form.price} onChange={change} required/><input name="quantity" type="number" min="0" placeholder="Quantity" value={form.quantity} onChange={change} required/><select name="categoryId" value={form.categoryId} onChange={change} required><option value="">Select category</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><button>{editingId ? "Update product" : "Save product"}</button>{editingId && <button type="button" className="light" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}</form>
          {message && <p className="message">{message}</p>}
          <div className="tablewrap"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>PRICE</th><th>QUANTITY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
            {products.map(product => <tr key={product.id}><td><b>{product.name}</b></td><td>{product.sku}</td><td>{product.category?.name || "Unassigned"}</td><td>₹{Number(product.price).toLocaleString("en-IN")}</td><td>{product.quantity}</td><td><span className={Number(product.quantity) <= 10 ? "badge low" : "badge"}>{Number(product.quantity) <= 10 ? "Low stock" : "In stock"}</span></td><td className="actions"><button type="button" className="light" onClick={() => editProduct(product)}>Edit</button><button type="button" className="danger" onClick={() => deleteProduct(product.id)}>Delete</button></td></tr>)}
            {products.length === 0 && <tr><td colSpan="7">No products yet. Add your first product above.</td></tr>}
          </tbody></table></div>
        </section>
        <section id="sales" className="panel sales-panel"><div className="panelhead"><div><h2>Sales</h2><p>Record a sale and update stock automatically</p></div><button type="button" className="light" onClick={loadSales}>↻　Refresh</button></div>
          <form onSubmit={saveSale}><select name="productId" value={saleForm.productId} onChange={changeSale} required><option value="">Select product</option>{products.map(product => <option key={product.id} value={product.id}>{product.name} — Stock: {product.quantity}</option>)}</select><input name="quantity" type="number" min="1" placeholder="Quantity sold" value={saleForm.quantity} onChange={changeSale} required/><button>Record sale</button></form>
          <div className="tablewrap"><table><thead><tr><th>DATE</th><th>PRODUCT</th><th>QTY SOLD</th><th>UNIT PRICE</th><th>TOTAL</th></tr></thead><tbody>{sales.map(sale => <tr key={sale.id}><td>{new Date(sale.soldAt).toLocaleString("en-IN")}</td><td><b>{sale.product?.name}</b></td><td>{sale.quantity}</td><td>₹{Number(sale.unitPrice).toLocaleString("en-IN")}</td><td>₹{Number(sale.totalAmount).toLocaleString("en-IN")}</td></tr>)}{sales.length === 0 && <tr><td colSpan="5">No sales yet. Record your first sale above.</td></tr>}</tbody></table></div>
        </section>
        <section id="purchases" className="panel purchase-panel"><div className="panelhead"><div><h2>Purchases</h2><p>Supplier कडून खरेदी नोंदवा — stock आपोआप वाढेल</p><small>Total purchases: ₹{purchaseValue.toLocaleString("en-IN")}</small></div><button type="button" className="light" onClick={loadPurchases}>↻　Refresh</button></div>
          <form onSubmit={savePurchase}><select name="supplierId" value={purchaseForm.supplierId} onChange={changePurchase} required><option value="">Select supplier</option>{suppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.companyName}</option>)}</select><select name="productId" value={purchaseForm.productId} onChange={changePurchase} required><option value="">Select product</option>{products.map(product => <option key={product.id} value={product.id}>{product.name} — Stock: {product.quantity}</option>)}</select><input name="quantity" type="number" min="1" placeholder="Quantity purchased" value={purchaseForm.quantity} onChange={changePurchase} required/><input name="unitCost" type="number" min="0" step="0.01" placeholder="Cost per unit (₹)" value={purchaseForm.unitCost} onChange={changePurchase} required/><button>Record purchase</button></form>
          <div className="tablewrap"><table><thead><tr><th>DATE</th><th>SUPPLIER</th><th>PRODUCT</th><th>QUANTITY</th><th>UNIT COST</th><th>TOTAL</th></tr></thead><tbody>{purchases.map(purchase => <tr key={purchase.id}><td>{new Date(purchase.purchasedAt).toLocaleString("en-IN")}</td><td>{purchase.supplier?.companyName}</td><td><b>{purchase.product?.name}</b></td><td>{purchase.quantity}</td><td>₹{Number(purchase.unitCost).toLocaleString("en-IN")}</td><td>₹{Number(purchase.totalAmount).toLocaleString("en-IN")}</td></tr>)}{purchases.length === 0 && <tr><td colSpan="6">No purchases yet. Record your first purchase above.</td></tr>}</tbody></table></div>
        </section>
        <section id="suppliers" className="panel supplier-panel"><div className="panelhead"><div><h2>Suppliers</h2><p>Manage your vendors and contact details</p></div><button type="button" className="light" onClick={loadSuppliers}>↻　Refresh</button></div>
          <form onSubmit={saveSupplier}><input id="supplier-name" name="companyName" placeholder="Company name" value={supplierForm.companyName} onChange={changeSupplier} required/><input name="contactPerson" placeholder="Contact person" value={supplierForm.contactPerson} onChange={changeSupplier}/><input name="phone" placeholder="Phone number" value={supplierForm.phone} onChange={changeSupplier}/><input name="email" type="email" placeholder="Email" value={supplierForm.email} onChange={changeSupplier}/><input name="address" placeholder="Address" value={supplierForm.address} onChange={changeSupplier}/><button>{editingSupplierId ? "Update supplier" : "Add supplier"}</button>{editingSupplierId && <button type="button" className="light" onClick={() => { setEditingSupplierId(null); setSupplierForm(emptySupplier); }}>Cancel</button>}</form>
          <div className="tablewrap"><table><thead><tr><th>COMPANY</th><th>CONTACT PERSON</th><th>PHONE</th><th>EMAIL</th><th>ADDRESS</th><th>ACTIONS</th></tr></thead><tbody>{suppliers.map(supplier => <tr key={supplier.id}><td><b>{supplier.companyName}</b></td><td>{supplier.contactPerson || "—"}</td><td>{supplier.phone || "—"}</td><td>{supplier.email || "—"}</td><td>{supplier.address || "—"}</td><td className="actions"><button type="button" className="light" onClick={() => editSupplier(supplier)}>Edit</button><button type="button" className="danger" onClick={() => deleteSupplier(supplier.id)}>Delete</button></td></tr>)}{suppliers.length === 0 && <tr><td colSpan="6">No suppliers yet. Add your first supplier above.</td></tr>}</tbody></table></div>
        </section>
        <section id="categories" className="panel category-panel"><div className="panelhead"><div><h2>Categories</h2><p>Product categories manage करा</p></div></div>
          <form onSubmit={addCategory}><input name="name" placeholder="Category name" value={categoryForm.name} onChange={changeCategory} required/><input name="description" placeholder="Description" value={categoryForm.description} onChange={changeCategory}/><button>Add category</button></form>
          <div className="category-list">{categories.map(category => <div className="category-item" key={category.id}><strong>{category.name}</strong><small>{category.description || "No description"}</small></div>)}{categories.length === 0 && <p>No categories yet. Add your first category above.</p>}</div>
        </section>
        <section id="reports" className="panel reports-panel"><div className="panelhead"><div><h2>Sales Report</h2><p>Sales summary for the selected date range</p></div><button type="button" className="light" onClick={loadSales}>↻　Refresh</button></div>
          <form className="report-filters" onSubmit={event => event.preventDefault()}><label>From <input type="date" value={reportFrom} onChange={event => setReportFrom(event.target.value)}/></label><label>To <input type="date" value={reportTo} onChange={event => setReportTo(event.target.value)}/></label><button type="button" className="light" onClick={() => { setReportFrom(""); setReportTo(""); }}>Clear dates</button></form>
          <div className="stats report-stats"><article><label>Sales amount</label><strong>₹{reportRevenue.toLocaleString("en-IN")}</strong></article><article><label>Units sold</label><strong>{reportUnits.toLocaleString("en-IN")}</strong></article><article><label>Transactions</label><strong>{reportSales.length}</strong></article></div>
          <div className="tablewrap"><table><thead><tr><th>DATE</th><th>PRODUCT</th><th>QUANTITY</th><th>UNIT PRICE</th><th>TOTAL</th></tr></thead><tbody>{reportSales.map(sale => <tr key={sale.id}><td>{new Date(sale.soldAt).toLocaleString("en-IN")}</td><td><b>{sale.product?.name}</b></td><td>{sale.quantity}</td><td>₹{Number(sale.unitPrice).toLocaleString("en-IN")}</td><td>₹{Number(sale.totalAmount).toLocaleString("en-IN")}</td></tr>)}{reportSales.length === 0 && <tr><td colSpan="5">No sales found for these dates.</td></tr>}</tbody></table></div>
        </section>
        <section id="purchase-reports" className="panel reports-panel"><div className="panelhead"><div><h2>Purchases Report</h2><p>Purchase summary for the selected date range</p></div><button type="button" className="light" onClick={loadPurchases}>↻　Refresh</button></div>
          <form className="report-filters" onSubmit={event => event.preventDefault()}><label>From <input type="date" value={purchaseFrom} onChange={event => setPurchaseFrom(event.target.value)}/></label><label>To <input type="date" value={purchaseTo} onChange={event => setPurchaseTo(event.target.value)}/></label><button type="button" className="light" onClick={() => { setPurchaseFrom(""); setPurchaseTo(""); }}>Clear dates</button></form>
          <div className="stats report-stats"><article><label>Purchase amount</label><strong>₹{reportPurchaseTotal.toLocaleString("en-IN")}</strong></article><article><label>Units purchased</label><strong>{reportPurchaseUnits.toLocaleString("en-IN")}</strong></article><article><label>Transactions</label><strong>{reportPurchases.length}</strong></article></div>
          <div className="tablewrap"><table><thead><tr><th>DATE</th><th>SUPPLIER</th><th>PRODUCT</th><th>QUANTITY</th><th>UNIT COST</th><th>TOTAL</th></tr></thead><tbody>{reportPurchases.map(purchase => <tr key={purchase.id}><td>{new Date(purchase.purchasedAt).toLocaleString("en-IN")}</td><td>{purchase.supplier?.companyName}</td><td><b>{purchase.product?.name}</b></td><td>{purchase.quantity}</td><td>₹{Number(purchase.unitCost).toLocaleString("en-IN")}</td><td>₹{Number(purchase.totalAmount).toLocaleString("en-IN")}</td></tr>)}{reportPurchases.length === 0 && <tr><td colSpan="6">No purchases found for these dates.</td></tr>}</tbody></table></div>
        </section>
            <section id="stock-report" className="panel reports-panel">
      <div className="panelhead">
        <div><h2>Stock Report</h2><p>Current stock by category and stock status</p></div>
        <button type="button" className="light" onClick={loadProducts}>↻　Refresh</button> <div className="report-actions"><button type="button" className="light" onClick={downloadStockCsv}>Download CSV</button><button type="button" className="light" onClick={() => window.print()}>Save PDF / Print</button></div>
      </div>
      <form className="report-filters" onSubmit={event => event.preventDefault()}>
        <label>Category<select value={stockCategoryId} onChange={event => setStockCategoryId(event.target.value)}><option value="">All categories</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label>Stock status<select value={stockStatus} onChange={event => setStockStatus(event.target.value)}><option value="all">All products</option><option value="low">Low stock (10 or less)</option><option value="inStock">In stock (over 10)</option></select></label>
        <button type="button" className="light" onClick={() => { setStockCategoryId(""); setStockStatus("all"); }}>Clear filters</button>
      </form>
      <div className="stats report-stats">
        <article><label>Products</label><strong>{stockReportProducts.length}</strong></article>
        <article><label>Units available</label><strong>{reportStockUnits.toLocaleString("en-IN")}</strong></article>
        <article><label>Low stock items</label><strong>{reportLowStockCount}</strong></article>
        <article><label>Stock value</label><strong>₹{reportStockValue.toLocaleString("en-IN")}</strong></article>
      </div>
      <div className="tablewrap"><table>
        <thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>PRICE</th><th>QUANTITY</th><th>STOCK VALUE</th><th>STATUS</th></tr></thead>
        <tbody>
          {stockReportProducts.map(product => <tr key={product.id}><td><b>{product.name}</b></td><td>{product.sku}</td><td>{product.category?.name || "Unassigned"}</td><td>₹{Number(product.price).toLocaleString("en-IN")}</td><td>{product.quantity}</td><td>₹{(Number(product.price) * Number(product.quantity || 0)).toLocaleString("en-IN")}</td><td><span className={Number(product.quantity) <= 10 ? "badge low" : "badge"}>{Number(product.quantity) <= 10 ? "Low stock" : "In stock"}</span></td></tr>)}
          {stockReportProducts.length === 0 && <tr><td colSpan="7">No products match these filters.</td></tr>}
        </tbody>
      </table></div>
    </section>
    <section id="stock-report" className="panel reports-panel">
      <div className="panelhead">
        <div><h2>Stock Report</h2><p>Current stock by category and stock status</p></div>
        <button type="button" className="light" onClick={loadProducts}>↻　Refresh</button>
      </div>
      <form className="report-filters" onSubmit={event => event.preventDefault()}>
        <label>Category<select value={stockCategoryId} onChange={event => setStockCategoryId(event.target.value)}><option value="">All categories</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label>Stock status<select value={stockStatus} onChange={event => setStockStatus(event.target.value)}><option value="all">All products</option><option value="low">Low stock (10 or less)</option><option value="inStock">In stock (over 10)</option></select></label>
        <button type="button" className="light" onClick={() => { setStockCategoryId(""); setStockStatus("all"); }}>Clear filters</button>
      </form>
      <div className="stats report-stats">
        <article><label>Products</label><strong>{stockReportProducts.length}</strong></article>
        <article><label>Units available</label><strong>{reportStockUnits.toLocaleString("en-IN")}</strong></article>
        <article><label>Low stock items</label><strong>{reportLowStockCount}</strong></article>
        <article><label>Stock value</label><strong>₹{reportStockValue.toLocaleString("en-IN")}</strong></article>
      </div>
      <div className="tablewrap"><table>
        <thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>PRICE</th><th>QUANTITY</th><th>STOCK VALUE</th><th>STATUS</th></tr></thead>
        <tbody>
          {stockReportProducts.map(product => <tr key={product.id}><td><b>{product.name}</b></td><td>{product.sku}</td><td>{product.category?.name || "Unassigned"}</td><td>₹{Number(product.price).toLocaleString("en-IN")}</td><td>{product.quantity}</td><td>₹{(Number(product.price) * Number(product.quantity || 0)).toLocaleString("en-IN")}</td><td><span className={Number(product.quantity) <= 10 ? "badge low" : "badge"}>{Number(product.quantity) <= 10 ? "Low stock" : "In stock"}</span></td></tr>)}
          {stockReportProducts.length === 0 && <tr><td colSpan="7">No products match these filters.</td></tr>}
        </tbody>
      </table></div>
    </section>
    <section id="stock-report" className="panel reports-panel">
      <div className="panelhead">
        <div><h2>Stock Report</h2><p>Current stock by category and stock status</p></div>
        <button type="button" className="light" onClick={loadProducts}>↻　Refresh</button>
      </div>
      <form className="report-filters" onSubmit={event => event.preventDefault()}>
        <label>Category<select value={stockCategoryId} onChange={event => setStockCategoryId(event.target.value)}><option value="">All categories</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label>Stock status<select value={stockStatus} onChange={event => setStockStatus(event.target.value)}><option value="all">All products</option><option value="low">Low stock (10 or less)</option><option value="inStock">In stock (over 10)</option></select></label>
        <button type="button" className="light" onClick={() => { setStockCategoryId(""); setStockStatus("all"); }}>Clear filters</button>
      </form>
      <div className="stats report-stats">
        <article><label>Products</label><strong>{stockReportProducts.length}</strong></article>
        <article><label>Units available</label><strong>{reportStockUnits.toLocaleString("en-IN")}</strong></article>
        <article><label>Low stock items</label><strong>{reportLowStockCount}</strong></article>
        <article><label>Stock value</label><strong>₹{reportStockValue.toLocaleString("en-IN")}</strong></article>
      </div>
      <div className="tablewrap"><table>
        <thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>PRICE</th><th>QUANTITY</th><th>STOCK VALUE</th><th>STATUS</th></tr></thead>
        <tbody>
          {stockReportProducts.map(product => <tr key={product.id}><td><b>{product.name}</b></td><td>{product.sku}</td><td>{product.category?.name || "Unassigned"}</td><td>₹{Number(product.price).toLocaleString("en-IN")}</td><td>{product.quantity}</td><td>₹{(Number(product.price) * Number(product.quantity || 0)).toLocaleString("en-IN")}</td><td><span className={Number(product.quantity) <= 10 ? "badge low" : "badge"}>{Number(product.quantity) <= 10 ? "Low stock" : "In stock"}</span></td></tr>)}
          {stockReportProducts.length === 0 && <tr><td colSpan="7">No products match these filters.</td></tr>}
        </tbody>
      </table></div>
    </section>
<footer>BizTrack Inventory Management</footer>
      </main>
    </div>
  );
}