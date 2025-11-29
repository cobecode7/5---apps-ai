<template>
  <div class="bg-white">
    <!-- Hero section -->
    <div class="relative bg-gray-900">
      <div class="absolute inset-0 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1740&q=80"
          alt="Luxury cars"
          class="w-full h-full object-cover"
        />
        <div class="absolute inset-0 bg-gray-900 opacity-50"></div>
      </div>

      <div class="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
        <h1 class="text-4xl font-extrabold tracking-tight text-white md:text-5xl lg:text-6xl">
          Premium Car Parts
        </h1>
        <p class="mt-6 max-w-3xl text-xl text-gray-300">
          Find high-quality new and used car parts for all vehicle models. Fast shipping and competitive prices.
        </p>
        <div class="mt-10">
          <router-link to="/products" class="inline-block bg-white border border-transparent rounded-md py-3 px-8 text-base font-medium text-gray-900 hover:bg-gray-100">
            Shop Parts
          </router-link>
        </div>
      </div>
    </div>

    <!-- Features section -->
    <div class="py-12 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div class="pt-6">
            <div class="flow-root bg-gray-50 rounded-lg px-6 pb-8">
              <div class="-mt-6">
                <div>
                  <span class="inline-flex items-center justify-center p-3 bg-primary-500 rounded-md shadow-lg">
                    <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                  </span>
                </div>
                <h3 class="mt-8 text-lg font-medium text-gray-900 tracking-tight">Quality Parts</h3>
                <p class="mt-5 text-base text-gray-500">
                  Premium new and used car parts from trusted suppliers.
                </p>
              </div>
            </div>
          </div>

          <div class="pt-6">
            <div class="flow-root bg-gray-50 rounded-lg px-6 pb-8">
              <div class="-mt-6">
                <div>
                  <span class="inline-flex items-center justify-center p-3 bg-primary-500 rounded-md shadow-lg">
                    <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </span>
                </div>
                <h3 class="mt-8 text-lg font-medium text-gray-900 tracking-tight">Secure Payment</h3>
                <p class="mt-5 text-base text-gray-500">
                  Safe and secure payment options including Mada and SADAD.
                </p>
              </div>
            </div>
          </div>

          <div class="pt-6">
            <div class="flow-root bg-gray-50 rounded-lg px-6 pb-8">
              <div class="-mt-6">
                <div>
                  <span class="inline-flex items-center justify-center p-3 bg-primary-500 rounded-md shadow-lg">
                    <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </span>
                </div>
                <h3 class="mt-8 text-lg font-medium text-gray-900 tracking-tight">Fast Shipping</h3>
                <p class="mt-5 text-base text-gray-500">
                  Quick delivery to your location across the Kingdom.
                </p>
              </div>
            </div>
          </div>

          <div class="pt-6">
            <div class="flow-root bg-gray-50 rounded-lg px-6 pb-8">
              <div class="-mt-6">
                <div>
                  <span class="inline-flex items-center justify-center p-3 bg-primary-500 rounded-md shadow-lg">
                    <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </span>
                </div>
                <h3 class="mt-8 text-lg font-medium text-gray-900 tracking-tight">Warranty</h3>
                <p class="mt-5 text-base text-gray-500">
                  All parts come with warranty for your peace of mind.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Categories section -->
    <div class="py-12 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="sm:flex sm:items-baseline sm:justify-between">
          <h2 class="text-2xl font-extrabold tracking-tight text-gray-900">Shop by Category</h2>
          <a href="/products" class="hidden text-sm font-medium text-primary-600 hover:text-primary-500 md:block">
            Browse all categories
            <span aria-hidden="true"> &rarr;</span>
          </a>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:grid-rows-2 sm:gap-x-6 lg:gap-x-8">
          <div class="group aspect-w-2 aspect-h-1 rounded-lg overflow-hidden sm:aspect-h-1 sm:aspect-w-1 sm:rounded-2xl">
            <img
              src="https://images.unsplash.com/photo-1591734206840-9150665952e0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1740&q=80"
              alt="Engine parts"
              class="object-cover object-center group-hover:opacity-75"
            />
            <div class="bg-gradient-to-b from-transparent to-black opacity-75"></div>
            <div class="p-6 flex items-end">
              <div>
                <h3 class="font-medium text-white">
                  <router-link to="/products?category=engine">
                    <span class="absolute inset-0"></span>
                    Engine Parts
                  </router-link>
                </h3>
                <p aria-hidden="true" class="mt-1 text-sm text-gray-200">High-performance components</p>
              </div>
            </div>
          </div>

          <div class="group aspect-w-2 aspect-h-1 rounded-lg overflow-hidden sm:aspect-h-1 sm:aspect-w-1 sm:rounded-2xl">
            <img
              src="https://images.unsplash.com/photo-1553440569-bcc63803a83d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1740&q=80"
              alt="Brake system"
              class="object-cover object-center group-hover:opacity-75"
            />
            <div class="bg-gradient-to-b from-transparent to-black opacity-75"></div>
            <div class="p-6 flex items-end">
              <div>
                <h3 class="font-medium text-white">
                  <router-link to="/products?category=brakes">
                    <span class="absolute inset-0"></span>
                    Brake System
                  </router-link>
                </h3>
                <p aria-hidden="true" class="mt-1 text-sm text-gray-200">Safety guaranteed</p>
              </div>
            </div>
          </div>

          <div class="group aspect-w-2 aspect-h-1 rounded-lg overflow-hidden sm:aspect-h-1 sm:aspect-w-1 sm:rounded-2xl">
            <img
              src="https://images.unsplash.com/photo-1553588021-e3e1e3f1ebd9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1738&q=80"
              alt="Exhaust system"
              class="object-cover object-center group-hover:opacity-75"
            />
            <div class="bg-gradient-to-b from-transparent to-black opacity-75"></div>
            <div class="p-6 flex items-end">
              <div>
                <h3 class="font-medium text-white">
                  <router-link to="/products?category=exhaust">
                    <span class="absolute inset-0"></span>
                    Exhaust System
                  </router-link>
                </h3>
                <p aria-hidden="true" class="mt-1 text-sm text-gray-200">Performance upgrades</p>
              </div>
            </div>
          </div>

          <div class="group aspect-w-2 aspect-h-1 rounded-lg overflow-hidden sm:aspect-h-1 sm:aspect-w-1 sm:rounded-2xl">
            <img
              src="https://images.unsplash.com/photo-1593069567266-d8b3e2c89e26?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1740&q=80"
              alt="Suspension"
              class="object-cover object-center group-hover:opacity-75"
            />
            <div class="bg-gradient-to-b from-transparent to-black opacity-75"></div>
            <div class="p-6 flex items-end">
              <div>
                <h3 class="font-medium text-white">
                  <router-link to="/products?category=suspension">
                    <span class="absolute inset-0"></span>
                    Suspension
                  </router-link>
                </h3>
                <p aria-hidden="true" class="mt-1 text-sm text-gray-200">Smooth rides</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomeView'
}
</script>