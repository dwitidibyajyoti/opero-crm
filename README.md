# ClientLane — Project Hub

ClientLane is a modern, premium customer relationship management application featuring an interactive analytics dashboard, client directories, drag-and-drop deals pipelines, dynamic note-taking feeds, and comprehensive file upload managers. 

The project is structured as a decoupled monorepo:
* **`/home`**: Next.js 15 frontend application.
* **`/server`**: NestJS backend REST API.

---

## Tech Stack

### Frontend (`/home`)
* **Framework**: Next.js 15 (App Router)
* **Language**: TypeScript
* **Styling**: Tailwind CSS & CSS Variables (Curated premium themes with glassmorphism panels)
* **State & Data Flow**: Next.js Server Actions (handling HTTP-Only cookie authentication)
* **Drag-and-Drop**: `@dnd-kit/core` & `@dnd-kit/sortable`
* **Charts & Analytics**: Recharts

### Backend (`/server`)
* **Framework**: NestJS (v11)
* **Language**: TypeScript
* **ORM**: Prisma client
* **Database**: PostgreSQL (Supabase)
* **Authentication**: Passport.js JWT & Local Strategies
* **Storage**: Amazon S3 (using `@aws-sdk/client-s3`)

---

## Core System Architecture

### 1. Secure Authentication Flow
The application uses HTTP-Only JWT tokens for security.
* The backend issues an access token upon successful authentication.
* The frontend Next.js server stores this token in a secure, `httpOnly: true` cookie named `clientlane_access_token`.
* **Server Action Bridge**: Because the browser's client-side JavaScript cannot read HTTP-Only cookies, all requests to protected NestJS endpoints flow through Next.js **Server Actions** or the server API helper (`serverApiFetch`).
* `serverApiFetch` reads the cookie server-side via `next/headers` and proxies the request to the NestJS API with the `Authorization: Bearer <token>` header attached.

### 2. Activity & Attachment Manager (Notes & Uploads)
Files and comments are tracked globally using dynamic entity relationships:
1. **File Selection**: Files are selected in the frontend `ActivityComposer`.
2. **Uploading**: The composer posts multipart form-data to `/api/activities/upload`, which proxies the request to `POST /activities/upload` on the NestJS backend. The backend uploads the file to Amazon S3 and returns the object URL and metadata.
3. **Posting**: The user submits the comment. A JSON payload with the S3 URL, file size, and message text is sent to `POST /activities`, storing an `Activity` entry and linked `ActivityAttachment` rows.
4. **Rendering**: The `ActivityList` renders images as thumbnail previews, links as web badges, and documents as downloadable file attachments.

---

## Project Structure

```text
Opero/
├── home/                         # Next.js 15 Frontend
│   ├── app/                      # App router layout & pages
│   │   ├── (auth)/               # Login & Signup pages
│   │   ├── (dashboard)/          # Main dashboard pipelines
│   │   └── api/                  # Server-side API proxies
│   ├── components/               # React components
│   │   ├── crm/                  # Deal board, Client lists, topbars
│   │   ├── dashboard/            # Charts, summary metrics, tables
│   │   └── ui/                   # Reusable glassmorphic UI elements
│   ├── lib/
│   │   ├── actions/              # Next.js Server Actions (CRM operations)
│   │   └── api/                  # Core fetch proxies (serverApiFetch)
│   └── globals.css               # Design system & Light Mode Overrides
│
└── server/                       # NestJS Backend API
    ├── prisma/                   # Prisma database models & migrations
    └── src/
        ├── auth/                 # JWT token guards and login strategies
        ├── users/                # User profile controller and service
        ├── client/               # Client directories & CRUD
        ├── deal/                 # Deals pipelines & CRUD
        ├── dashboard/            # Aggregation analytics service
        └── activity/             # Comments feed and S3 upload services
```

---

## Core Database Models

```prisma
model User {
  id         Int      @id @default(autoincrement())
  email      String   @unique
  password   String
  name       String?
  company    String?
  phone      String?
  notes      String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  deletedAt  DateTime?
  clients    Client[]
}

model Client {
  id         Int      @id @default(autoincrement())
  name       String
  phone      String?
  email      String?
  company    String?
  gstin      String?
  notes      String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  deletedAt  DateTime?
  createdBy  User?    @relation(fields: [createdById], references: [id])
}

model Deal {
  id          Int      @id @default(autoincrement())
  title       String
  value       Float
  stage       Stage    @default(LEAD)
  clientId    Int
  client      Client   @relation(fields: [clientId], references: [id])
}

enum Stage {
  LEAD
  CONTACTED
  PROPOSAL_SENT
  WON
  LOST
}
```

---

## Local Development Guide

### Prerequisites
* **NodeJS**: v18.0 or later
* **Package Manager**: npm

---

### Step 1: Set Up Backend (`/server`)

1. Navigate to the server folder:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environmental variables. Create a `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
   Specify the following variables inside `.env`:
   * `DATABASE_URL`: PostgreSQL connection string.
   * `JWT_SECRET`: Secret key for passport-jwt.
   * `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_S3_BUCKET_NAME`: S3 credentials.

4. Synchronize database and generate Prisma Client:
   ```bash
   npm run prisma:db:push
   ```

5. Launch the NestJS development server:
   ```bash
   npm run start:dev
   ```
   The backend API will run locally at `http://localhost:8080`.

---

### Step 2: Set Up Frontend (`/home`)

1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd home
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch Next.js development server:
   ```bash
   npm run dev
   ```
   The frontend application will run locally at `http://localhost:3000`.

---

## Developer Operations (DevOps)

### Build Compilation Check
To verify that TypeScript and compile frameworks resolve correctly, execute production compiles:

* **Backend Compilation Test**:
  ```bash
  cd server && npm run build
  ```
* **Frontend Compilation Test**:
  ```bash
  cd home && npm run build
  ```

### Light Mode Adaptability
The application features a targeted light-mode compatibility block at the bottom of the global stylesheet [globals.css](file:///Users/Projects/Opero/home/app/globals.css). Whenever dark mode is inactive (`html:not(.dark)`), the page automatically scales high-contrast status colors, maps transparent dark opacities to premium glassmorphism layouts, wraps long activity lists in clean scrollbar components, and exchanges harsh shadows for subtle modern elevations.
