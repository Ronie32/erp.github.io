import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_EXPENSES,
  INITIAL_MOVEMENTS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
  INITIAL_SETTINGS,
  INITIAL_USERS,
} from '../data/seedData';
import { getStockStatus } from '../utils/formatters';

const STORAGE_KEYS = {
  products: 'arcr_erp_v1_products',
  sales: 'arcr_erp_v1_sales',
  expenses: 'arcr_erp_v1_expenses',
  movements: 'arcr_erp_v1_movements',
  users: 'arcr_erp_v1_users',
  orders: 'arcr_erp_v1_orders',
  cart: 'arcr_erp_v1_cart',
  currentUser: 'arcr_erp_v1_currentUser',
  settings: 'arcr_erp_v1_settings',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function nextId(prefix, items) {
  const maxNum = items.reduce((max, item) => {
    const match = String(item.id || '').match(/\d+$/);
    return match ? Math.max(max, Number(match[0])) : max;
  }, 1000);
  return `${prefix}-${maxNum + 1}`;
}

const ERPContext = createContext(null);

export function ERPProvider({ children }) {
  const [products, setProducts] = useState(() => readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS));
  const [sales, setSales] = useState(() => readStorage(STORAGE_KEYS.sales, INITIAL_SALES));
  const [expenses, setExpenses] = useState(() => readStorage(STORAGE_KEYS.expenses, INITIAL_EXPENSES));
  const [movements, setMovements] = useState(() => readStorage(STORAGE_KEYS.movements, INITIAL_MOVEMENTS));
  const [users, setUsers] = useState(() => readStorage(STORAGE_KEYS.users, INITIAL_USERS));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [currentUser, setCurrentUser] = useState(() => readStorage(STORAGE_KEYS.currentUser, null));
  const [settings, setSettings] = useState(() => readStorage(STORAGE_KEYS.settings, INITIAL_SETTINGS));
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales));
  }, [sales]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
  }, [expenses]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.movements, JSON.stringify(movements));
  }, [movements]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
  }, [currentUser]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  const notify = (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.availableQty) <= Number(p.minStockLevel)),
    [products]
  );

  // Authentication (front-end prototype simulation)
  const login = (identifier, password) => {
    const cleanId = String(identifier || '').trim().toLowerCase();
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === cleanId || u.username.toLowerCase() === cleanId) &&
        u.password === password
    );
    if (!matched) {
      return { ok: false, error: 'Invalid email/username or password.' };
    }
    if (matched.status !== 'active') {
      return { ok: false, error: 'This demo account is currently deactivated. Please contact the store admin.' };
    }
    setCurrentUser(matched);
    notify(`Welcome back, ${matched.name}!`);
    return { ok: true, user: matched };
  };

  const logout = () => {
    setCurrentUser(null);
    notify('You have been logged out.', 'info');
  };

  const updateProfile = (userId, updates) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }
    notify('Profile updated successfully.');
  };

  // Inventory: Products
  const addProduct = (data) => {
    const id = nextId('RICE', products).replace('RICE-100', 'RICE-0');
    const formattedId =
      products.length < 99
        ? `RICE-${String(products.length + 1).padStart(3, '0')}`
        : id;
    const uniqueId = products.some((p) => p.id === formattedId) ? id : formattedId;

    const newProduct = {
      id: uniqueId,
      name: data.name.trim(),
      category: data.category,
      unit: data.unit,
      buyingPrice: Number(data.buyingPrice),
      sellingPrice: Number(data.sellingPrice),
      availableQty: Number(data.availableQty),
      minStockLevel: Number(data.minStockLevel),
      origin: data.origin?.trim() || 'Nueva Ecija',
      grainType: data.grainType?.trim() || 'Clean milled rice',
      description: data.description?.trim() || 'Quality rice variety from ARCR RICE Store.',
      visualTheme: data.visualTheme || 'premium',
    };
    setProducts((prev) => [newProduct, ...prev]);

    if (newProduct.availableQty > 0) {
      setMovements((prev) => [
        {
          id: nextId('MOV', prev),
          date: new Date().toISOString(),
          productId: newProduct.id,
          productName: newProduct.name,
          unit: newProduct.unit,
          type: 'Stock In',
          quantity: newProduct.availableQty,
          reference: 'OPENING-STOCK',
          actor: currentUser?.name || 'Admin',
          notes: 'Initial stock upon product creation',
        },
        ...prev,
      ]);
    }
    notify(`${newProduct.name} added to inventory.`);
    return { ok: true, product: newProduct };
  };

  const updateProduct = (productId, updates) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              ...updates,
              buyingPrice: Number(updates.buyingPrice ?? p.buyingPrice),
              sellingPrice: Number(updates.sellingPrice ?? p.sellingPrice),
              availableQty: Number(updates.availableQty ?? p.availableQty),
              minStockLevel: Number(updates.minStockLevel ?? p.minStockLevel),
            }
          : p
      )
    );
    notify('Rice product details updated.');
    return { ok: true };
  };

  // Inventory: Stock In
  const recordStockIn = ({ productId, quantity, supplier, reference, notes, date }) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      return { ok: false, error: 'Received quantity must be greater than zero.' };
    }
    const product = products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, error: 'Selected rice product was not found.' };
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, availableQty: Number(p.availableQty) + qty } : p))
    );

    const movEntry = {
      id: nextId('MOV', movements),
      date: date ? new Date(`${date}T09:00:00`).toISOString() : new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      type: 'Stock In',
      quantity: qty,
      reference: reference?.trim() || `DEL-${Date.now().toString().slice(-4)}`,
      actor: currentUser?.name || 'Store Staff',
      notes: [supplier ? `Supplier: ${supplier}` : '', notes?.trim() || '']
        .filter(Boolean)
        .join(' — ') || 'Incoming rice stock delivery',
    };
    setMovements((prev) => [movEntry, ...prev]);
    notify(`Recorded +${qty} ${product.unit === 'kilogram' ? 'kg' : 'bags'} Stock In for ${product.name}.`);
    return { ok: true };
  };

  // Inventory: Stock Out (Manual adjustment/spoilage/transfer)
  const recordStockOut = ({ productId, quantity, reason, reference, notes, date }) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      return { ok: false, error: 'Quantity must be greater than zero.' };
    }
    const product = products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, error: 'Selected rice product was not found.' };
    }
    if (qty > Number(product.availableQty)) {
      return {
        ok: false,
        error: `Cannot deduct ${qty}. Only ${product.availableQty} available for ${product.name}.`,
      };
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, availableQty: Number(p.availableQty) - qty } : p))
    );

    const movEntry = {
      id: nextId('MOV', movements),
      date: date ? new Date(`${date}T10:00:00`).toISOString() : new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      type: 'Stock Out',
      quantity: qty,
      reference: reference?.trim() || `ADJ-${Date.now().toString().slice(-4)}`,
      actor: currentUser?.name || 'Admin',
      notes: [reason || 'Manual Stock Out', notes?.trim() || ''].filter(Boolean).join(' — '),
    };
    setMovements((prev) => [movEntry, ...prev]);
    notify(`Recorded -${qty} Stock Out for ${product.name}.`);
    return { ok: true };
  };

  // Integrated Sales Workflow (Records sale + decreases stock + logs Stock Out movement)
  const recordSale = ({
    productId,
    quantity,
    customerName,
    paymentMethod = 'Cash',
    notes = '',
    date,
    source = 'Walk-in POS',
    orderId,
  }) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      return { ok: false, error: 'Quantity sold must be greater than zero.' };
    }
    const product = products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, error: 'Selected rice product was not found.' };
    }
    if (qty > Number(product.availableQty)) {
      return {
        ok: false,
        error: `Insufficient stock for ${product.name}. Available: ${product.availableQty}.`,
      };
    }

    const saleId = nextId('SAL', sales);
    const totalAmount = qty * Number(product.sellingPrice);
    const isoDate = date ? new Date(`${date}T11:30:00`).toISOString() : new Date().toISOString();

    const newSale = {
      id: saleId,
      date: isoDate,
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      quantity: qty,
      unitPrice: Number(product.sellingPrice),
      totalAmount,
      category: 'Rice Sales',
      customerName: customerName?.trim() || 'Walk-in Customer',
      paymentMethod,
      source,
      ...(orderId ? { orderId } : {}),
      recordedBy: currentUser?.name || (source === 'Customer Order' ? 'Customer Portal' : 'Store Staff'),
      notes: notes.trim(),
    };

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, availableQty: Number(p.availableQty) - qty } : p))
    );
    setSales((prev) => [newSale, ...prev]);
    setMovements((prev) => [
      {
        id: nextId('MOV', prev),
        date: isoDate,
        productId: product.id,
        productName: product.name,
        unit: product.unit,
        type: 'Stock Out',
        quantity: qty,
        reference: orderId || saleId,
        actor: newSale.recordedBy,
        notes: `Sale to ${newSale.customerName}`,
      },
      ...prev,
    ]);

    const statusAfter = getStockStatus(Number(product.availableQty) - qty, product.minStockLevel);
    if (statusAfter.key !== 'ok') {
      notify(
        `Sale recorded (${saleId}). Alert: ${product.name} is now ${statusAfter.label} (${Number(product.availableQty) - qty} left).`,
        'warning'
      );
    } else {
      notify(`Sale ${saleId} recorded and inventory updated.`);
    }

    return { ok: true, sale: newSale };
  };

  // Admin: Edit sale (adjusts inventory difference safely)
  const updateSale = (saleId, updates) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Only Admin can edit sales records.' };
    }
    const existing = sales.find((s) => s.id === saleId);
    if (!existing) return { ok: false, error: 'Sale record not found.' };

    const targetProductId = updates.productId || existing.productId;
    const product = products.find((p) => p.id === targetProductId);
    if (!product) return { ok: false, error: 'Product not found.' };

    const newQty = Number(updates.quantity ?? existing.quantity);
    if (!newQty || newQty <= 0) return { ok: false, error: 'Quantity must be positive.' };

    // Calculate net stock change
    if (targetProductId === existing.productId) {
      const delta = newQty - Number(existing.quantity);
      if (delta > Number(product.availableQty)) {
        return {
          ok: false,
          error: `Insufficient stock to increase quantity. Available: ${product.availableQty}.`,
        };
      }
      if (delta !== 0) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, availableQty: Number(p.availableQty) - delta } : p
          )
        );
      }
    } else {
      if (newQty > Number(product.availableQty)) {
        return {
          ok: false,
          error: `Insufficient stock for ${product.name}. Available: ${product.availableQty}.`,
        };
      }
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === existing.productId) {
            return { ...p, availableQty: Number(p.availableQty) + Number(existing.quantity) };
          }
          if (p.id === product.id) {
            return { ...p, availableQty: Number(p.availableQty) - newQty };
          }
          return p;
        })
      );
    }

    const unitPrice = Number(updates.unitPrice ?? product.sellingPrice);
    const updatedSale = {
      ...existing,
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      quantity: newQty,
      unitPrice,
      totalAmount: newQty * unitPrice,
      customerName: updates.customerName?.trim() || existing.customerName,
      paymentMethod: updates.paymentMethod || existing.paymentMethod,
      notes: updates.notes ?? existing.notes,
      date: updates.date ? new Date(`${updates.date}T11:30:00`).toISOString() : existing.date,
    };

    setSales((prev) => prev.map((s) => (s.id === saleId ? updatedSale : s)));
    notify(`Sales record ${saleId} updated.`);
    return { ok: true };
  };

  // Admin: Delete sale (restores stock)
  const deleteSale = (saleId) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Only Admin can delete sales records.' };
    }
    const existing = sales.find((s) => s.id === saleId);
    if (!existing) return { ok: false, error: 'Sale record not found.' };

    setProducts((prev) =>
      prev.map((p) =>
        p.id === existing.productId
          ? { ...p, availableQty: Number(p.availableQty) + Number(existing.quantity) }
          : p
      )
    );
    setMovements((prev) => [
      {
        id: nextId('MOV', prev),
        date: new Date().toISOString(),
        productId: existing.productId,
        productName: existing.productName,
        unit: existing.unit,
        type: 'Stock In',
        quantity: existing.quantity,
        reference: `REV-${saleId}`,
        actor: currentUser?.name || 'Admin',
        notes: `Stock restored after removing sample sale ${saleId}`,
      },
      ...prev,
    ]);
    setSales((prev) => prev.filter((s) => s.id !== saleId));
    notify(`Sales record ${saleId} deleted and stock restored.`);
    return { ok: true };
  };

  // Financial Management: Expenses (Admin only)
  const addExpense = ({ description, category, amount, reference, date }) => {
    const amt = Number(amount);
    if (!description?.trim() || !amt || amt <= 0) {
      return { ok: false, error: 'Please provide a valid description and positive amount.' };
    }
    const newExp = {
      id: nextId('EXP', expenses),
      date: date ? new Date(`${date}T14:00:00`).toISOString() : new Date().toISOString(),
      description: description.trim(),
      category,
      amount: amt,
      reference: reference?.trim() || `OR-${Date.now().toString().slice(-4)}`,
      recordedBy: currentUser?.name || 'Admin',
    };
    setExpenses((prev) => [newExp, ...prev]);
    notify(`Expense ${newExp.id} recorded.`);
    return { ok: true, expense: newExp };
  };

  const updateExpense = (expenseId, updates) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Only Admin can edit expense records.' };
    }
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === expenseId
          ? {
              ...e,
              description: updates.description?.trim() || e.description,
              category: updates.category || e.category,
              amount: Number(updates.amount ?? e.amount),
              reference: updates.reference?.trim() || e.reference,
              date: updates.date ? new Date(`${updates.date}T14:00:00`).toISOString() : e.date,
            }
          : e
      )
    );
    notify(`Expense ${expenseId} updated.`);
    return { ok: true };
  };

  const deleteExpense = (expenseId) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Only Admin can delete expense records.' };
    }
    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    notify(`Expense ${expenseId} deleted.`);
    return { ok: true };
  };

  // Admin: User Management
  const addUser = (data) => {
    const exists = users.some(
      (u) =>
        u.email.toLowerCase() === data.email.trim().toLowerCase() ||
        u.username.toLowerCase() === data.username.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'A user with that email or username already exists.' };
    }
    const newUser = {
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      name: data.name.trim(),
      username: data.username.trim(),
      email: data.email.trim(),
      password: data.password || 'password123',
      role: data.role,
      status: data.status || 'active',
      phone: data.phone?.trim() || '',
      address: data.address?.trim() || '',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [...prev, newUser]);
    notify(`Account created for ${newUser.name} (${newUser.role}).`);
    return { ok: true, user: newUser };
  };

  const updateUser = (userId, updates) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }
    notify('User account updated.');
    return { ok: true };
  };

  const toggleUserStatus = (userId) => {
    if (currentUser?.id === userId) {
      notify('You cannot deactivate your own active Admin account.', 'error');
      return { ok: false };
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
      )
    );
    notify('User account status updated.');
    return { ok: true };
  };

  // Customer Shopping Cart & Simulated Orders
  const addToCart = (productId, qty = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return { ok: false, error: 'Product not found.' };
    if (product.availableQty <= 0) {
      notify(`${product.name} is currently out of stock.`, 'error');
      return { ok: false, error: 'Out of stock.' };
    }

    const existingItem = cart.find((c) => c.productId === productId);
    const nextQty = (existingItem ? existingItem.quantity : 0) + Number(qty);
    if (nextQty > product.availableQty) {
      notify(`Only ${product.availableQty} available for ${product.name}.`, 'warning');
      return { ok: false, error: 'Exceeds available stock.' };
    }

    setCart((prev) => {
      if (existingItem) {
        return prev.map((c) =>
          c.productId === productId ? { ...c, quantity: nextQty } : c
        );
      }
      return [...prev, { productId, quantity: Number(qty) }];
    });
    notify(`Added ${qty} × ${product.name} to your cart.`);
    return { ok: true };
  };

  const updateCartQty = (productId, qty) => {
    const product = products.find((p) => p.id === productId);
    const numQty = Number(qty);
    if (!product) return;
    if (numQty <= 0) {
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      return;
    }
    if (numQty > product.availableQty) {
      notify(`Maximum available stock for ${product.name} is ${product.availableQty}.`, 'warning');
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.productId === productId ? { ...c, quantity: numQty } : c))
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
    notify('Item removed from cart.', 'info');
  };

  const clearCart = () => setCart([]);

  const submitCustomerOrder = ({ customerName, phone, address, fulfillmentType, notes }) => {
    if (cart.length === 0) {
      return { ok: false, error: 'Your cart is empty.' };
    }
    // Validate stock for every item first
    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || item.quantity > product.availableQty) {
        return {
          ok: false,
          error: `Insufficient stock for ${product?.name || 'an item'}. Please adjust your cart.`,
        };
      }
    }

    const orderId = nextId('ORD', orders);
    const nowIso = new Date().toISOString();

    const orderItems = cart.map((item) => {
      const p = products.find((prod) => prod.id === item.productId);
      return {
        productId: p.id,
        productName: p.name,
        unit: p.unit,
        quantity: item.quantity,
        unitPrice: p.sellingPrice,
        subtotal: item.quantity * p.sellingPrice,
      };
    });

    const totalAmount = orderItems.reduce((sum, i) => sum + i.subtotal, 0);

    // Deduct stock, create sales records, and log stock-out movements
    const qtyByProduct = Object.fromEntries(cart.map((c) => [c.productId, c.quantity]));
    setProducts((prev) =>
      prev.map((p) =>
        qtyByProduct[p.id] ? { ...p, availableQty: Number(p.availableQty) - qtyByProduct[p.id] } : p
      )
    );

    let saleCounter = sales.reduce((max, s) => {
      const m = String(s.id).match(/\d+$/);
      return m ? Math.max(max, Number(m[0])) : max;
    }, 1000);

    let movCounter = movements.reduce((max, m) => {
      const match = String(m.id).match(/\d+$/);
      return match ? Math.max(max, Number(match[0])) : max;
    }, 3000);

    const newSales = orderItems.map((item) => {
      saleCounter += 1;
      return {
        id: `SAL-${saleCounter}`,
        date: nowIso,
        productId: item.productId,
        productName: item.productName,
        unit: item.unit,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.subtotal,
        category: 'Rice Sales',
        customerName: customerName.trim(),
        paymentMethod: fulfillmentType === 'Store Pickup' ? 'Cash on Pickup' : 'Cash on Delivery (Demo)',
        source: 'Customer Order',
        orderId,
        recordedBy: 'Customer Portal',
        notes: notes?.trim() || `Simulated order (${fulfillmentType})`,
      };
    });

    const newMovements = orderItems.map((item) => {
      movCounter += 1;
      return {
        id: `MOV-${movCounter}`,
        date: nowIso,
        productId: item.productId,
        productName: item.productName,
        unit: item.unit,
        type: 'Stock Out',
        quantity: item.quantity,
        reference: orderId,
        actor: 'Customer Portal',
        notes: `Customer simulated order (${customerName.trim()})`,
      };
    });

    const newOrder = {
      id: orderId,
      date: nowIso,
      customerEmail: currentUser?.email || 'customer@arcrricestore.com',
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      fulfillmentType,
      status: 'Confirmed (Simulated)',
      notes: notes?.trim() || '',
      totalAmount,
      items: orderItems,
    };

    setSales((prev) => [...newSales.reverse(), ...prev]);
    setMovements((prev) => [...newMovements.reverse(), ...prev]);
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);

    notify(`Simulated order ${orderId} placed! Stock & financial records updated.`);
    return { ok: true, order: newOrder };
  };

  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    notify('Store settings saved.');
  };

  const resetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setSales(INITIAL_SALES);
    setExpenses(INITIAL_EXPENSES);
    setMovements(INITIAL_MOVEMENTS);
    setUsers(INITIAL_USERS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
    setSettings(INITIAL_SETTINGS);
    notify('All ERP demo data has been reset to initial sample records.', 'info');
  };

  const value = {
    products,
    sales,
    expenses,
    movements,
    users,
    orders,
    cart,
    currentUser,
    settings,
    toasts,
    lowStockProducts,
    notify,
    dismissToast,
    login,
    logout,
    updateProfile,
    addProduct,
    updateProduct,
    recordStockIn,
    recordStockOut,
    recordSale,
    updateSale,
    deleteSale,
    addExpense,
    updateExpense,
    deleteExpense,
    addUser,
    updateUser,
    toggleUserStatus,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    submitCustomerOrder,
    updateSettings,
    resetDemoData,
  };

  return <ERPContext.Provider value={value}>{children}</ERPContext.Provider>;
}

export function useERP() {
  const ctx = useContext(ERPContext);
  if (!ctx) throw new Error('useERP must be used within ERPProvider');
  return ctx;
}
