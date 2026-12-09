# Customer Document Management & WhatsApp Chatbot Backend

MVC Node.js + Express + MySQL backend for the Customer Document Management System & WhatsApp Chatbot demo.

## 1. Setup

1. Copy `.env.example` to `.env` and update your MySQL credentials (`DB_USER`, `DB_PASSWORD`, etc.).
2. Install dependencies:
   ```bash
   npm install
   ```

## 2. Run MySQL Migrations (MySQL Workbench or CLI)

**Option A — MySQL Workbench:**
Open and execute the `.sql` files in `migrations/` in order:
1. `001_create_customers.sql`
2. `002_create_documents.sql`
3. `003_create_services.sql`
4. `004_create_conversations_and_messages.sql`
5. `005_create_notifications_templates_otp.sql`
6. `006_seed_demo_data.sql`

**Option B — Node Migration Runner:**
```bash
npm run migrate
```

## 3. Start the Server

```bash
npm run dev
```

Health check: `GET http://localhost:5000/health`

## 4. Key API Endpoints

- **Customers:** `GET/POST /api/customers`, `GET/PUT/DELETE /api/customers/:id`, `GET /api/customers/:id/dashboard`
- **Documents:** `GET /api/documents`, `POST /api/documents` (multipart/form-data with `file` PDF + `customer_id`), `GET /api/documents/:id/download`
- **Services:** `GET/POST /api/services`, `GET/PUT/DELETE /api/services/:id`
- **WhatsApp Bot Simulator:** `POST /api/chatbot/simulate` with `{ "mobile_number": "919876543210", "message": "Hi" }`
- **Meta WhatsApp Webhook:** `GET/POST /api/chatbot/webhook`
- **Conversations:** `GET /api/conversations`, `GET /api/conversations/:id`, `POST /api/conversations/:id/satisfaction`
- **Notifications:** `GET /api/notifications`, `POST /api/notifications`, `PATCH /api/notifications/:id/read`
- **Templates:** `GET/POST /api/templates`, `GET/PUT/DELETE /api/templates/:id`
