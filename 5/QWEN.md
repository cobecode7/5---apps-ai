نسخة عملية مُحسّنة للـ Stack المطلوب

Stack (محلي، بدون Docker): Node.js + Express + Alpine.js + htmx + HTML + TailwindCSS + MariaDB + Redis

الهدف: نسخة جاهزة للتطوير محليًا، سريعة للفِتح والتعديل، تدعم واجهات تدرجية (htmx + Alpine) + API JSON، ومناسبة للبيعات لاحقًا.

1 — لمحة سريعة عن الاختيارات التقنية (لماذا هذه الأدوات)

Node.js + Express — خفيف، واسع الانتشار، مناسب لبناء API وواجهات HTML server-rendered (htmx).

MariaDB — قاعدة SQL مستقرة وسهلة التشغيل محليًا.

Redis — لتخزين جلسات الـ Refresh tokens، كاش للمنتجات، وملفات Rate-Limit.

htmx — يسمح بتحديث أجزاء الصفحة (HTML fragments) عبر طلبات خفيفة من السيرفر — ممتاز مع Alpine للـ interactivity بدون SPA كاملة.

Alpine.js — بديل خفيف لـ Vue/React على الـ client لتفاعلات بسيطة (modal، toggles، counters).

TailwindCSS — تصميم سريع وقابل للتكرار.

Auth — JWT (access token قصير العمر) + Refresh token مخزّن في Redis ومُعطى كـ httpOnly cookie أو endpoint للـ htmx.

أمن — helmet, rate-limit (Redis store), input validation (Joi / Celebrate)، password hashing (bcrypt).

ORM / Query — Knex + Objection أو Sequelize. أنصح بـ Knex + Objection لمرونة SQL وقراءة واضحة.

2 — بنية المشروع المقترحة (محلي)
carparts-shop/
├─ backend/
│  ├─ package.json
│  ├─ src/
│  │  ├─ server.js
│  │  ├─ config/
│  │  │  └─ index.js
│  │  ├─ db/
│  │  │  ├─ knexfile.js
│  │  │  └─ migrations/
│  │  ├─ models/        (Objection models)
│  │  ├─ controllers/
│  │  ├─ services/
│  │  ├─ routes/
│  │  ├─ middlewares/
│  │  └─ utils/
│  └─ public/          (static assets, frontend build if needed)
├─ frontend/           (static HTML templates + Tailwind + Alpine + htmx)
│  ├─ index.html
│  ├─ pages/
│  ├─ components/
│  └─ assets/
├─ .env

3 — الحزم الأساسية (backend)

npm packages (server-side):

express, knex, objection, mariadb (mysql2 compatible), ioredis, bcrypt, jsonwebtoken,
cookie-parser, helmet, express-rate-limit, rate-limit-redis, joi, multer, dotenv, cors


اختياري/تطوير: nodemon, pino أو winston للـ logging, swagger-jsdoc للتوثيق.

4 — متغيرات بيئة (.env.example)
PORT=8080
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=yourpassword
DB_NAME=carparts

REDIS_HOST=127.0.0.1
REDIS_PORT=6379

JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
JWT_SECRET=very_super_secret_key

RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=100

5 — مخطط قاعدة البيانات (SQL مختصر — MariaDB)
CREATE DATABASE IF NOT EXISTS carparts CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE carparts;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  phone VARCHAR(30),
  is_admin TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE cars (
  id INT AUTO_INCREMENT PRIMARY KEY,
  make VARCHAR(100),
  model VARCHAR(100),
  year_start INT,
  year_end INT
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150),
  slug VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  description TEXT,
  sku VARCHAR(100),
  price DECIMAL(12,2),
  stock INT DEFAULT 0,
  category_id INT,
  manufacturer VARCHAR(150),
  fit_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE product_car_compatibility (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT,
  car_id INT,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
);

CREATE TABLE carts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cart_id INT,
  product_id INT,
  quantity INT,
  FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  total_price DECIMAL(12,2),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT,
  product_id INT,
  quantity INT,
  price_at_purchase DECIMAL(12,2),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

6 — API & HTML endpoints (مزيج لـ htmx + API JSON)

Auth

POST /auth/register — JSON أو form (htmx) لتسجيل

POST /auth/login — يعيد access token كـ httpOnly cookie + sets refresh token in Redis or cookie

POST /auth/refresh — يتجدد التوكن (يستخدم refresh token في cookie أو header)

Products (JSON + HTML fragment)

GET /products — تدعم فلترة query params (make, model, category, q, price_min, price_max). إذا طلب بـ Accept: text/html أو عبر htmx، يعيد partial HTML للقائمة.

GET /products/:id — عرض صفحة المنتج أو fragment

POST /products — إضافة (Admin)

PUT /products/:id — تعديل (Admin)

DELETE /products/:id — حذف (Admin)

Cars

GET /cars

POST /cars (Admin)

Cart — صُمِّم ليعمل مع htmx

GET /cart — صفحة/fragment السلة

POST /cart/add — body: { productId, qty } — رد HTML fragment للسلة المصغرة (htmx swap)

POST /cart/remove

POST /cart/clear

Orders

POST /orders/create — إنشاء طلب (يتحقق من stock ويحدّثه)

GET /orders — طلبات المستخدم

GET /orders/:id — تفاصيل

7 — سلوك Auth مُقترَح (آمن مع htmx)

Access token: مدة قصيرة (مثلاً 15 دقيقة) ـ يُرسل كـ httpOnly cookie (يسهّل إرسال الطلبات من صفحة HTML/htmx دون JS وضع token يدوياً).

Refresh token: يخزن في Redis مع مفتاح refresh:<token> → userId + expiry. يجري إرسال refresh token كـ httpOnly cookie أيضاً أو فقط كقيمة تُخزَّن في Redis مقترنة بالـ userId و fingerprint.

عند logout → حذف refresh token من Redis + مسح cookies.

8 — مثال: تحديث المخزون (Node.js / SQL) — دالة ReduceStock
// Using Knex
async function reduceStock(productId, qty) {
  const trx = await knex.transaction();
  try {
    const product = await trx('products').where({ id: productId }).forUpdate().first();
    if (!product) throw new Error('Product not found');
    if (product.stock < qty) throw new Error('Not enough stock');
    await trx('products').where({ id: productId }).update({
      stock: product.stock - qty
    });
    await trx.commit();
    return true;
  } catch (err) {
    await trx.rollback();
    throw err;
  }
}


استخدام forUpdate() داخل transaction يحمي من race conditions عند طلبات متزامنة.

9 — تكامل htmx + Alpine — أمثلة استعمالية

صفحة المنتجات: عند تغيير فلتر — استخدم <form hx-get="/products" hx-target="#product-list" hx-swap="innerHTML"> فتُعاد partial HTML ويُبدّل جزء القوائم.

زر "Add to cart": <button hx-post="/cart/add" hx-vals='{"productId":"123","qty":1}' hx-target="#mini-cart" hx-swap="innerHTML">Add</button>

استخدم Alpine لإدارة state محلي بسيط (مثلاً quantity counter) بينما htmx يتعامل مع تبادل HTML مع السيرفر.

10 — الحماية وHardening سريعة

Helmet لتهيئة رؤوس الأمان.

Rate limiting باستخدام express-rate-limit مع تخزين الحالات في Redis (rate-limit-redis) لتوزيع الحمل.

Validate كل مدخلات المستخدم بـ Joi / celebrate.

Hash كلمات المرور بـ bcrypt (saltRounds 12+).

ضبط CORS بحذر (origin الخاص بالفرونت).

Content Security Policy — ضع قيوداً على المصادر خصوصًا عند تحميل ملفات.

11 — خطوات التشغيل المحلي (موجز)

ثبت Node.js (≥20)، MariaDB، Redis.

استنسخ المشروع، ثبّت الحزم: npm install

شغّل قاعدة البيانات وأدرج الـ SQL أعلاه (migrations عبر Knex إن أردت).

اضبط .env.

شغّل السيرفر: npm run dev (nodemon) أو node src/server.js

افتح frontend/index.html أو الوجهات على http://localhost:8080.

12 — خيارات/تحسينات مستقبلية (نقاط للبيع)

إضافة بوابات دفع محلية (مدى/سداد) كـ modules منفصلة.

لوحة إدارة Admin (SSR أو HTMX-driven admin).

تجميع frontend إلى SPA متى رغبت (React/Vue) أو ابقَ على htmx للخفّة.

CI/CD ونسخة Docker لاحقًا.

إعداد اختبارات وحدة واندماج (Jest + Supertest).
