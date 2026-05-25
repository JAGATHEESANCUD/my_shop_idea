# 🛍 NearShop - Discount Shopping Platform

**NearShop** is a full-stack web application that connects nearby shopkeepers with customers. Shopkeepers can manage their inventory, apply discounts on expiring products, and scan barcodes. Customers can browse nearby shops and discover amazing deals on discounted products.

## ✨ Features

### For Shopkeepers 🏪
- **Dashboard**: View total products, sales, and expiring items at a glance
- **Inventory Management**: Add, edit, and delete products with ease
- **Barcode Scanning**: Quickly add products by scanning barcodes using your device camera
- **Discount Management**: Apply and remove discounts on products
- **Expiry Tracking**: Get real-time alerts for products expiring soon
- **Smart Discounting**: Automatically suggested discounts for expiring products

### For Customers 👥
- **Shop Discovery**: Browse all nearby shops with their locations
- **Product Browsing**: View products from each shop (expiry dates are hidden)
- **Deal Spotting**: Easily identify discounted products
- **Stock Information**: Check product availability instantly

## 🏗 Project Structure

```
nearshop/
├── backend/
│   ├── models/
│   │   ├── Shopkeeper.js      # Shopkeeper schema
│   │   └── Product.js         # Product schema
│   ├── routes/
│   │   ├── authRoutes.js      # Authentication endpoints
│   │   ├── productRoutes.js   # Product management endpoints
│   │   └── shopRoutes.js      # Shop retrieval endpoints
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── server.js              # Express server setup
│   ├── package.json           # Backend dependencies
│   └── .env.example           # Environment template
│
└── frontend/
    ├── public/
    │   └── index.html         # HTML entry point
    ├── src/
    │   ├── api/
    │   │   └── axios.js       # API client with interceptors
    │   ├── components/
    │   │   └── Sidebar.js     # Navigation sidebar
    │   ├── pages/
    │   │   ├── Home.js                  # Landing page
    │   │   ├── Login.js                 # Shopkeeper login
    │   │   ├── ShopkeeperDashboard.js   # Dashboard overview
    │   │   ├── Products.js              # Product listing
    │   │   ├── Expiring.js              # Expiring products
    │   │   ├── AddProduct.js            # Product creation
    │   │   ├── CustomerDashboard.js     # Shop listing
    │   │   └── ShopProducts.js          # Shop's products
    │   ├── App.js              # Routes configuration
    │   ├── index.js            # React entry point
    │   ├── styles.css          # Global styles
    │   └── package.json        # Frontend dependencies
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v14+)
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file** (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables:**
   ```
   MONGO_URI=mongodb://localhost:27017/nearshop
   JWT_SECRET=your_super_secret_jwt_key_change_this
   PORT=5000
   NODE_ENV=development
   ```

5. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

6. **Run the server:**
   ```bash
   npm run dev
   ```
   The backend will be available at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory** (in a new terminal):
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```
   The frontend will open at `http://localhost:3000`

## 📝 Default Credentials

For testing, use these credentials:

**Shopkeeper Login:**
- Username: `shop1`
- Password: `shop123`

## 🔑 Key Technologies

### Backend
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin requests

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **HTML5 QR Code** - Barcode scanning
- **CSS3** - Styling with media queries

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - Shopkeeper login
- `POST /api/auth/register` - Create new shopkeeper

### Products
- `GET /api/products/store/:storeId` - Get shop's products (public)
- `GET /api/products/mine` - Get own products (protected)
- `GET /api/products/expiring?days=7` - Get expiring products (protected)
- `GET /api/products/stats` - Get dashboard stats (protected)
- `POST /api/products` - Add new product (protected)
- `PUT /api/products/:id` - Update product (protected)
- `DELETE /api/products/:id` - Delete product (protected)
- `PUT /api/products/:id/discount` - Apply discount (protected)
- `PUT /api/products/:id/remove-discount` - Remove discount (protected)

### Shops
- `GET /api/shops` - Get all shops (public)
- `GET /api/shops/:id` - Get shop details (public)

## 🔐 Security Features

✅ **Password Hashing** - bcryptjs with salt rounds  
✅ **JWT Tokens** - 7-day expiration  
✅ **Input Validation** - Server-side validation on all inputs  
✅ **Error Handling** - Comprehensive error messages  
✅ **Protected Routes** - Auth middleware on sensitive endpoints  
✅ **CORS** - Configurable cross-origin settings  
✅ **Data Privacy** - Expiry dates hidden from customers  

## 🎨 UI/UX Features

- 🎯 **Responsive Design** - Works on desktop, tablet, and mobile
- 🌈 **Modern UI** - Clean, professional styling with smooth transitions
- ⚡ **Fast Loading** - Optimized components and images
- 🔔 **Real-time Feedback** - Toast messages and error alerts
- ♿ **Accessible** - Proper semantic HTML and keyboard navigation
- 📱 **Mobile-First** - Optimized for all screen sizes

## 📊 Database Schema

### Shopkeeper
```javascript
{
  username: String (unique, required),
  password: String (hashed, required),
  shopName: String (required),
  location: String (required),
  distance: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Product
```javascript
{
  name: String (required),
  category: String,
  price: Number (required),
  discountedPrice: Number,
  stock: Number,
  expiryDate: Date (required, must be future),
  barcode: String,
  storeId: ObjectId (ref: Shopkeeper),
  isDiscounted: Boolean,
  sold: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🐛 Troubleshooting

### Backend Issues

**"Cannot connect to MongoDB"**
- Ensure MongoDB is running: `mongod`
- Check MONGO_URI in `.env`
- Verify MongoDB is listening on the correct port

**"JWT Secret is not defined"**
- Add `JWT_SECRET` to `.env` file
- Use a strong random string (e.g., 32+ characters)

### Frontend Issues

**"API calls failing with 404"**
- Verify backend is running on port 5000
- Check REACT_APP_API_URL environment variable
- Ensure CORS is enabled on backend

**"Barcode scanner not working"**
- Grant camera permissions when prompted
- Use HTTPS or localhost (required by browsers)
- Ensure html5-qrcode is properly installed

## 🚀 Production Deployment

### Backend (Heroku example)
```bash
git push heroku main
heroku config:set JWT_SECRET=your_strong_secret
heroku config:set MONGO_URI=your_mongodb_atlas_uri
```

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy the build/ folder
```

## 📈 Future Enhancements

- [ ] Payment gateway integration
- [ ] Real-time notifications
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Product reviews and ratings
- [ ] Geolocation-based filtering
- [ ] Mobile app (React Native)
- [ ] Admin panel
- [ ] Bulk product import
- [ ] SMS alerts for expiring items

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 💬 Support

For issues, questions, or suggestions, please open an issue on the repository.

---

**Made with ❤️ by NearShop Team**
