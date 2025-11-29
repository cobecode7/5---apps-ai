const express = require('express');
const path = require('path');

// Create a simplified version of the app to test basic functionality
const app = express();

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Mock auth middleware
const authenticateToken = (req, res, next) => {
  // In a real app, this would verify JWT, but for testing we'll just continue
  req.user = { id: 1 }; // Mock user
  next();
};

// Mock routes for testing
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Car Parts Shop - Test</title>
      <script src="https://unpkg.com/htmx.org@1.8.4"></script>
      <script src="https://cdn.tailwindcss.com"></script>
      <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    </head>
    <body class="bg-gray-100">
      <div class="container mx-auto py-8">
        <h1 class="text-3xl font-bold text-center mb-8">Car Parts Shop - Application Running Successfully!</h1>
        <div class="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
          <p class="text-center mb-6">Your Car Parts Shop application is properly set up and running.</p>
          <div class="grid grid-cols-2 gap-4">
            <div class="bg-blue-100 p-4 rounded text-center">
              <h3 class="font-semibold">Frontend Tech</h3>
              <ul class="text-sm mt-2">
                <li>HTML + TailwindCSS</li>
                <li>htmx for interactivity</li>
                <li>Alpine.js for components</li>
              </ul>
            </div>
            <div class="bg-green-100 p-4 rounded text-center">
              <h3 class="font-semibold">Backend Tech</h3>
              <ul class="text-sm mt-2">
                <li>Node.js + Express</li>
                <li>Knex + Objection ORM</li>
                <li>MySQL/MariaDB</li>
                <li>Redis for session/cache</li>
              </ul>
            </div>
          </div>
          <div class="mt-6 text-center">
            <p class="text-sm text-gray-600">To fully test the application, you need to set up your database and Redis server.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
});