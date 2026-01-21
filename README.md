# Supabase Authentication with Next.js

A modern, secure, and beautiful authentication system built with **Next.js 14+** and **Supabase**. This project features both client-side and server-side authentication, Google OAuth, and a stunning UI with glassmorphism effects.

## 📚 Documentation
- [Google OAuth Setup Guide](./GOOGLE_AUTH_SETUP.md)
- [Profile Completion Flow](./PROFILE_FLOW.md)
- [Quick Setup Reference](./QUICK_GOOGLE_SETUP.md)

![Next.js](https://img.shields.io/badge/Next.js-14+-black)
![Supabase](https://img.shields.io/badge/Supabase-Auth-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4+-38bdf8)

## ✨ Features

- 🔐 **Email/Password Authentication** - Secure sign up and sign in
- 🔑 **Google OAuth** - One-click sign in with Google
- 🛡️ **Protected Routes** - Middleware-based route protection
- 🔄 **Session Management** - Automatic session refresh and management
- 🎨 **Beautiful UI** - Glassmorphism design with smooth animations
- ⚡ **Server & Client Side** - Both SSR and CSR authentication support
- 🪝 **Custom Hooks** - Reusable authentication hooks
- 📱 **Responsive Design** - Works perfectly on all devices
- 🎯 **TypeScript** - Fully typed for better DX

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account ([Sign up here](https://supabase.com))

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd supabase-auth
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project
3. Go to **Settings** → **API**
4. Copy your **Project URL** and **anon/public key**

### 4. Configure Environment Variables

Open `.env.local` and replace the placeholder values with your actual Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Enable Google OAuth (Optional)

To enable Google sign-in:

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Providers**
3. Enable **Google** provider
4. Follow the instructions to set up Google OAuth:
   - Create a project in [Google Cloud Console](https://console.cloud.google.com)
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
   - Copy Client ID and Client Secret to Supabase

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
supabase-auth/
├── app/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts          # OAuth callback handler
│   ├── dashboard/
│   │   └── page.tsx              # Protected dashboard page
│   ├── login/
│   │   └── page.tsx              # Login page
│   ├── signup/
│   │   └── page.tsx              # Sign up page
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── components/
│   └── ui/
│       ├── Button.tsx            # Reusable button component
│       ├── Card.tsx              # Card component with glass effect
│       └── Input.tsx             # Input component with validation
├── hooks/
│   └── useAuth.ts                # Authentication hooks
├── lib/
│   └── supabase/
│       ├── client.ts             # Client-side Supabase client
│       ├── server.ts             # Server-side Supabase client
│       └── middleware.ts         # Middleware helper
├── middleware.ts                 # Next.js middleware for auth
├── .env.local                    # Environment variables
└── package.json
```

## 🔧 Available Hooks

### `useAuth()`
Get current user and session information.

```typescript
const { user, session, loading, supabase } = useAuth()
```

### `useSignIn()`
Handle email/password and OAuth sign in.

```typescript
const { signInWithEmail, signInWithGoogle, loading, error } = useSignIn()

// Email sign in
await signInWithEmail(email, password)

// Google sign in
await signInWithGoogle()
```

### `useSignUp()`
Handle user registration.

```typescript
const { signUpWithEmail, loading, error } = useSignUp()

await signUpWithEmail(email, password, { full_name: 'John Doe' })
```

### `useSignOut()`
Handle user sign out.

```typescript
const { signOut, loading } = useSignOut()

await signOut()
```

### `useResetPassword()`
Handle password reset.

```typescript
const { resetPassword, updatePassword, loading, error } = useResetPassword()

// Request password reset
await resetPassword(email)

// Update password
await updatePassword(newPassword)
```

## 🎨 UI Components

### Button
```typescript
<Button variant="primary" size="lg" isLoading={loading}>
  Click Me
</Button>
```

Variants: `primary`, `secondary`, `outline`, `ghost`
Sizes: `sm`, `md`, `lg`

### Input
```typescript
<Input
  label="Email"
  type="email"
  placeholder="you@example.com"
  icon={<EmailIcon />}
  error={error}
/>
```

### Card
```typescript
<Card hover>
  <h2>Card Content</h2>
</Card>
```

## 🛡️ Authentication Flow

### Client-Side Authentication
- Uses `@supabase/ssr` for browser client
- Custom hooks for state management
- Automatic session refresh

### Server-Side Authentication
- Server components can access user data
- Middleware protects routes
- Cookie-based session management

### Protected Routes
The middleware automatically protects all routes except:
- `/login`
- `/signup`
- `/auth/*`

Unauthenticated users are redirected to `/login`.

## 🎯 Key Features Explained

### Session Management
- Automatic session refresh via middleware
- Real-time auth state updates
- Secure cookie handling

### Google OAuth
- One-click sign in
- Automatic account creation
- Seamless redirect flow

### Form Validation
- Client-side validation
- Error handling and display
- Loading states

### Beautiful UI
- Glassmorphism effects
- Smooth animations
- Responsive design
- Custom color palette

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key | Yes |

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Update Supabase Redirect URLs

After deployment, update your Supabase redirect URLs:

1. Go to **Authentication** → **URL Configuration**
2. Add your production URL to **Site URL**
3. Add `https://your-domain.com/auth/callback` to **Redirect URLs**

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.com/)
- [TailwindCSS](https://tailwindcss.com/)

---

Built with ❤️ using Next.js and Supabase
