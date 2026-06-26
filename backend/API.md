# API Endpoints Reference

Base URL: `http://localhost:5000/api`

## Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/login` | Login with email/password | Public |
| POST | `/register` | Register customer account | Public |
| POST | `/forgot-password` | Request password reset | Public |
| POST | `/reset-password` | Reset password with token | Public |
| POST | `/refresh` | Refresh access token | Public |
| GET | `/me` | Get current user profile | JWT |
| POST | `/logout` | Logout user | JWT |

## Customers (`/api/customers`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List all customers (paginated) | Admin |
| GET | `/search` | Search customers | Admin |
| GET | `/:id` | Get customer details | Admin |
| POST | `/` | Create customer | Admin |
| PUT | `/:id` | Update customer | Admin |
| DELETE | `/:id` | Delete customer | Admin |
| GET | `/:id/orders` | Customer order history | Admin |

## Products & Categories (`/api/products`, `/api/categories`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/categories` | List categories | All |
| POST | `/categories` | Create category | Admin |
| PUT | `/categories/:id` | Update category | Admin |
| DELETE | `/categories/:id` | Delete category | Admin |
| GET | `/products` | List products (paginated) | All |
| GET | `/products/search` | Search products | All |
| GET | `/products/:id` | Get product details | All |
| POST | `/products` | Create product | Admin |
| PUT | `/products/:id` | Update product | Admin |
| DELETE | `/products/:id` | Delete product | Admin |
| POST | `/products/:id/image` | Upload product image | Admin |

## Orders (`/api/orders`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List orders (filtered) | Admin/Delivery |
| GET | `/search` | Search orders | Admin |
| GET | `/:id` | Get order details | All |
| POST | `/` | Create order | Admin/Customer |
| PUT | `/:id` | Update order | Admin |
| PATCH | `/:id/status` | Update order status | Admin/Delivery |
| DELETE | `/:id` | Cancel order | Admin |

## Payments (`/api/payments`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Create payment | Admin |
| GET | `/:id` | Get payment details | Admin |
| PATCH | `/:id/mark-paid` | Mark payment as paid | Admin |
| GET | `/order/:orderId` | Get payment by order | Admin |

## Delivery (`/api/delivery-boys`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List delivery boys | Admin |
| GET | `/:id` | Get delivery boy details | Admin |
| POST | `/` | Create delivery boy | Admin |
| PUT | `/:id` | Update delivery boy | Admin |
| DELETE | `/:id` | Delete delivery boy | Admin |
| PATCH | `/:id/status` | Update availability | Admin/Delivery |
| GET | `/:id/assignments` | Get assignments | Admin/Delivery |
| POST | `/assignments` | Assign orders | Admin |
| PUT | `/assignments/:id` | Update assignment | Admin |

## Dashboard & Reports (`/api/dashboard`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/stats` | Dashboard statistics | Admin |
| GET | `/reports/sales` | Sales report | Admin |
| GET | `/reports/inventory` | Inventory report | Admin |
| GET | `/reports/profit` | Profit report | Admin |
| GET | `/reports/expenses` | Expense report | Admin |
| GET | `/reports/export/pdf` | Export PDF | Admin |
| GET | `/reports/export/excel` | Export Excel | Admin |

## Settings & Notifications (`/api/settings`, `/api/notifications`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/settings` | Get shop settings | Admin |
| PUT | `/settings` | Update settings | Admin |
| GET | `/notifications` | List notifications | All |
| PATCH | `/notifications/:id/read` | Mark as read | All |
| PATCH | `/notifications/read-all` | Mark all as read | All |
