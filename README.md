# Sibyl - Spiritual Guide App

A comprehensive spiritual guide application for psychedelic preparation, journeying, and integration. Built with Next.js 15, React 19, tRPC, and Supabase.

## 🏗️ Architecture

This is a TypeScript-first monorepo using Turbo with the following structure:

```
.
├─ apps/
│  └─ web/                    # Next.js 15 (App Router) + React 19
├─ packages/
│  ├─ trpc/                   # tRPC routers and procedures
│  ├─ validation/             # Zod schemas and types
│  ├─ ui/                     # shadcn/ui components
│  ├─ config/                 # Shared configurations
│  ├─ assessments/            # Psychological assessment metadata
│  ├─ lib/                    # Shared utilities and auth helpers
│  └─ db/                     # Database access and Supabase integration
├─ supabase/                  # Database migrations and config
└─ turbo.json                 # Turbo configuration
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- pnpm 8+
- Supabase account (free tier available)

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd Sibyl
   pnpm install
   ```

2. **Set up Supabase (see Supabase Setup section below)**

3. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your Supabase credentials
   ```

4. **Start the development server:**
   ```bash
   pnpm dev
   ```

The app will be available at `http://localhost:3000` with API documentation at `http://localhost:3000/api-doc`.

## 🗄️ Supabase Setup

### Step 1: Create Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project" 
3. Sign up with GitHub, Google, or email
4. Create a new organization (if prompted)
5. Create a new project:
   - **Name**: `sibyl` (or your preferred name)
   - **Database Password**: Generate a strong password and save it
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Free tier is sufficient for development

### Step 2: Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`)

### Step 3: Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Optional: AI Integration (for future features)
OPENAI_API_KEY=your-openai-key-here
ANTHROPIC_API_KEY=your-anthropic-key-here

# Feature Flags
ENABLE_INSIGHTS=true
ENABLE_ASSESSMENTS=true
```

### Step 4: Set Up Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/migrations/20240101000001_initial_schema.sql`
3. Paste it into the SQL Editor and click **Run**

This will create all the necessary tables:
- `journal_entries` - User journal entries
- `sessions` - Trip session management
- `daily_checkins` - Daily mood and intention tracking
- `insights` - AI-generated insights
- `memories` - Vector-based memory storage
- `assessments` - Psychological assessment data
- `preferences` - User preferences and settings

### Step 5: Configure Authentication

1. In Supabase dashboard, go to **Authentication** → **Settings**
2. Configure your site URL: `http://localhost:3000`
3. Add redirect URLs: `http://localhost:3000/auth/callback`
4. Enable email authentication (or configure OAuth providers)

### Step 6: Enable Row Level Security

The migration script automatically sets up RLS policies, but you can verify them in:
- **Authentication** → **Policies** in your Supabase dashboard

### Step 7: Test Your Setup

1. Start the development server: `pnpm dev`
2. Visit `http://localhost:3000`
3. Try creating an account and logging in
4. Check the Supabase dashboard to see user data

## ⚠️ Current Status

**✅ Working:**
- Monorepo structure with Turbo
- All packages compile successfully
- Next.js app runs on `http://localhost:3000`
- Basic UI components and styling
- TypeScript configuration across all packages
- API documentation at `/api-doc`

**🚧 In Progress:**
- tRPC integration (temporarily disabled to resolve server/client boundaries)
- Database integration (requires Supabase setup)
- Authentication flow
- AI insights generation

**📋 Next Steps:**
1. Set up Supabase (follow instructions above)
2. Re-enable tRPC with proper server/client separation
3. Implement authentication flow
4. Build core features (journaling, check-ins, sessions)

## 🛠️ Development

### Available Scripts

- `pnpm dev` - Start all development servers
- `pnpm build` - Build all packages and apps
- `pnpm lint` - Lint all packages
- `pnpm test` - Run tests
- `pnpm type-check` - Type check all packages
- `pnpm clean` - Clean all build artifacts

### Database Commands

- `pnpm db:generate` - Generate TypeScript types from Supabase
- `pnpm db:push` - Push schema changes to Supabase
- `pnpm db:migrate` - Run database migrations

### Package Development

Each package can be developed independently:

```bash
# Work on a specific package
cd packages/trpc
pnpm dev  # Watch mode for TypeScript compilation
```

## 📊 Core Features

### Daily Check-ins
- Mood tracking (1-5 scale)
- Intention setting
- Notes and reflections
- Trend analysis and insights

### Journaling
- Rich text entries
- Tagging system
- Session mode tracking (pre/during/post)
- Search and filtering

### Trip Session Management
- Session phases (preparation, during, integration)
- Intention setting
- Guided prompts for each phase
- Calm/grounding exercises

### AI-Powered Insights
- GPT-4 integration for analysis
- Claude (Hermes) integration for spiritual guidance
- Combined insights for comprehensive understanding
- Context-aware recommendations

### Psychological Assessments
- MEQ-30 (Mystical Experience Questionnaire)
- 5D-ASC (Altered States of Consciousness)
- K-10 (Psychological Distress)
- PANAS (Positive/Negative Affect)
- WHO-5 (Well-being)
- And many more...

### Memory & Integration
- Vector-based memory search
- Experience pattern recognition
- Integration tracking
- Personalized recommendations

## 🔧 Technology Stack

### Frontend
- **Next.js 15** with App Router
- **React 19** with Server Components
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **shadcn/ui** + **Radix** for components
- **TanStack Query** for client state management

### Backend
- **tRPC** for type-safe API
- **Supabase** for database, auth, and storage
- **PostgreSQL** with pgvector for embeddings
- **Zod** for validation

### AI/ML
- **OpenAI GPT-4** for insights
- **Anthropic Claude** for spiritual guidance
- **Vector embeddings** for memory search

### Development
- **Turbo** for monorepo management
- **ESLint** + **Prettier** for code quality
- **Vitest** for testing
- **Playwright** for E2E testing

## 🔐 Security & Privacy

- **Row Level Security (RLS)** on all database tables
- **JWT-based authentication** via Supabase
- **Type-safe API** with tRPC
- **Input validation** with Zod
- **No secrets in client code**
- **CSP headers** for security

## 📚 API Documentation

The API is fully documented with OpenAPI/Swagger specs available at `/api-doc`. All tRPC procedures are automatically documented and can be explored interactively.

### Key API Routes

- `/api/trpc/*` - tRPC API endpoints
- `/api/openapi.json` - OpenAPI specification
- `/api-doc` - Interactive API documentation

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run E2E tests
pnpm test:e2e
```

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Manual Deployment

1. Build the application:
   ```bash
   pnpm build
   ```

2. Deploy to your preferred platform
3. Set up Supabase production instance
4. Configure environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**App returns 500 error:**
- Make sure Supabase is properly configured with environment variables
- Check that the database schema has been applied
- Verify tRPC is properly set up (currently temporarily disabled)

**TypeScript compilation errors:**
- Run `pnpm install` to ensure all dependencies are installed
- Check that all packages are building: `pnpm build`

**Database connection issues:**
- Verify your Supabase credentials in `.env.local`
- Check that your Supabase project is active
- Ensure the database schema has been applied

**tRPC not working:**
- Currently tRPC is temporarily disabled to resolve server/client boundary issues
- This will be re-enabled once Supabase is set up and server/client separation is properly implemented

### Getting Help

- Check the API documentation at `/api-doc`
- Review the Supabase logs in your dashboard
- Create an issue on GitHub with:
  - Your environment (OS, Node version)
  - Error messages
  - Steps to reproduce

## 🔮 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Community features
- [ ] Integration with wearable devices
- [ ] Advanced AI models for personalized insights
- [ ] Multi-language support
- [ ] Offline mode support
