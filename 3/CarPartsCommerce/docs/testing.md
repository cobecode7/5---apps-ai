# Frontend Testing

## Unit Testing

For Vue components, we use Jest and Vue Test Utils for unit testing.

### Example Test

Here's an example test for a simple component:

```javascript
// ProductListView.test.js
import { mount } from '@vue/test-utils'
import ProductListView from '@/components/ProductListView.vue'

describe('ProductListView.vue', () => {
  test('renders products correctly', () => {
    const wrapper = mount(ProductListView)
    
    // Check if component renders
    expect(wrapper.exists()).toBe(true)
    
    // Check if product list is displayed
    const productElements = wrapper.findAll('.product-item')
    expect(productElements.length).toBeGreaterThan(0)
  })

  test('adds product to cart', async () => {
    const wrapper = mount(ProductListView)
    
    // Find the "Add to Cart" button
    const addToCartButton = wrapper.find('.add-to-cart-btn')
    
    // Trigger click event
    await addToCartButton.trigger('click')
    
    // Check if product was added to cart
    expect(wrapper.vm.$store.state.cart.length).toBe(1)
  })
})
```

## API Integration Testing

For API integration testing, we use Postman collections and Newman for command-line execution.

### Example API Test Collection

```json
{
  "info": {
    "_postman_id": "example-collection-id",
    "name": "CarPartsCommerce API Tests",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collections.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:8000/health",
          "protocol": "http",
          "host": [
            "localhost"
          ],
          "port": "8000",
          "path": [
            "health"
          ]
        }
      },
      "response": []
    },
    {
      "name": "Register User",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"securepassword\",\n  \"full_name\": \"Test User\"\n}"
        },
        "url": {
          "raw": "http://localhost:8000/api/v1/auth/register",
          "protocol": "http",
          "host": [
            "localhost"
          ],
          "port": "8000",
          "path": [
            "api",
            "v1",
            "auth",
            "register"
          ]
        }
      },
      "response": []
    },
    {
      "name": "Login User",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"securepassword\"\n}"
        },
        "url": {
          "raw": "http://localhost:8000/api/v1/auth/login",
          "protocol": "http",
          "host": [
            "localhost"
          ],
          "port": "8000",
          "path": [
            "api",
            "v1",
            "auth",
            "login"
          ]
        }
      },
      "response": []
    },
    {
      "name": "Get Products",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:8000/api/v1/products",
          "protocol": "http",
          "host": [
            "localhost"
          ],
          "port": "8000",
          "path": [
            "api",
            "v1",
            "products"
          ]
        }
      },
      "response": []
    }
  ]
}
```

## End-to-End Testing

For end-to-end testing, we recommend using Cypress.

### Example E2E Test

```javascript
// e2e/specs/product-search.js
describe('Product Search', () => {
  it('should display products when searching', () => {
    cy.visit('/products')
    
    // Search for "brake"
    cy.get('[data-testid="search-input"]').type('brake')
    cy.get('[data-testid="search-button"]').click()
    
    // Verify products are displayed
    cy.get('[data-testid="product-item"]').should('have.length.greaterThan', 0)
    
    // Verify product cards contain "brake" in title
    cy.get('[data-testid="product-title"]').each(($el) => {
      expect($el.text().toLowerCase()).to.include('brake')
    })
  })
  
  it('should add product to cart', () => {
    cy.visit('/products')
    
    // Add first product to cart
    cy.get('[data-testid="add-to-cart-btn"]').first().click()
    
    // Verify cart count increased
    cy.get('[data-testid="cart-count"]').should('contain', '1')
  })
})
```

## Testing Commands

To run the tests, use the following commands:

### Frontend Unit Tests
```bash
npm run test:unit
```

### Frontend E2E Tests
```bash
npm run test:e2e
```

### API Integration Tests
```bash
npm run test:api
```

## Test Configuration

### Jest Configuration (jest.config.js)
```javascript
module.exports = {
  preset: '@vue/cli-plugin-unit-jest',
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{js,vue}',
    '!src/main.js',
    '!src/router/index.js',
    '!src/store/index.js'
  ],
  coverageReporters: ['text', 'lcov', 'html']
}
```

### Cypress Configuration (cypress.json)
```json
{
  "baseUrl": "http://localhost:3000",
  "video": false,
  "screenshotOnRunFailure": true,
  "fixturesFolder": "tests/e2e/fixtures",
  "integrationFolder": "tests/e2e/specs",
  "pluginsFile": "tests/e2e/plugins/index.js",
  "screenshotsFolder": "tests/e2e/screenshots",
  "videosFolder": "tests/e2e/videos",
  "supportFile": "tests/e2e/support/index.js"
}
```

## CI/CD Integration

Tests are automatically run in the CI/CD pipeline:

1. Unit tests run on every commit
2. Integration tests run on pull requests
3. E2E tests run on production deployments

All tests must pass before code can be merged or deployed.