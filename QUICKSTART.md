# Demo Task 1 - Quick Start Guide

## ✅ System Status

**Backend:** ✓ Running on http://localhost:3001  
**Frontend:** ✓ Running on http://localhost:8100  

---

## 🌐 How to Access

**Open your web browser and navigate to:**
```
http://localhost:8100
```

---

## 📱 What You'll See

### 1. **Products Section**
- Grid of 8 grocery products
- Each product shows:
  - Name (e.g., Apple, Banana, Orange)
  - Price (formatted as $X.XX)
  - Current stock quantity
  - Red highlight for low stock items

### 2. **Order Form**
- Select a product from dropdown
- Enter quantity
- Click "Place Order" button

### 3. **Architecture Info**
- Shows compliance checklist
- Displays the 2 allowed API endpoints

---

## 🧪 Try These Tests

### Test 1: Successful Order
1. Select "Apple" from dropdown
2. Enter quantity: `5`
3. Click "Place Order"
4. ✅ Should see success message with:
   - Order ID
   - Product name
   - Quantity ordered
   - Remaining stock

### Test 2: Insufficient Stock
1. Select any product
2. Enter quantity: `9999`
3. Click "Place Order"
4. ❌ Should see error message: "Insufficient stock"

### Test 3: Stock Updates
1. Place an order successfully
2. Observe the product grid updates automatically
3. Stock quantity decreases by ordered amount

---

## 🎨 UI Features

- **Modern Dark Theme** (blue gradient header)
- **Responsive Design** (works on mobile/desktop)
- **Animated Cards** (hover over products)
- **Real-time Updates** (stock changes after orders)
- **Form Validation** (browser-native validation)

---

## 🔗 API Endpoints (Backend)

Test the backend directly using curl or Postman:

### GET all products:
```bash
curl http://localhost:3001/products
```

### POST an order:
```bash
curl -X POST http://localhost:3001/orders \
  -H "Content-Type: application/json" \
  -d "{\"productId\": 1, \"quantity\": 5}"
```

---

## 📊 Initial Database

8 products seeded:
- Apple ($1.50, stock: 100)
- Banana ($0.75, stock: 150)
- Orange ($2.00, stock: 80)
- Milk 1L ($3.50, stock: 50)
- Bread ($2.50, stock: 60)
- Eggs 12pack ($4.00, stock: 40)
- Cheese ($5.50, stock: 30)
- Chicken Breast 1kg ($8.00, stock: 25)

---

## 🛑 To Stop Servers

Press `Ctrl+C` in each terminal window running the servers.

---

## ✨ Architecture Highlights

✓ No business logic in frontend  
✓ All validation on backend  
✓ Atomic transactions (all-or-nothing)  
✓ Clean layered architecture  
✓ Only 2 API endpoints as required
