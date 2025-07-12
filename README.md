# ACPC Club Website

A modern, lightweight, and fully dynamic website for the **Amity Competitive Programming Club (ACPC)** built with a focus on performance, security, and user experience.

## Overview

This project delivers a statically generated website with dynamic data fetching capabilities, featuring authentication, responsive design, and a consistent UI framework. The architecture leverages modern web technologies while maintaining simplicity and avoiding complex build processes.

## Architecture

**Frontend Stack**
- HTML5, CSS3, and Vanilla JavaScript
- Tailwind CSS via CDN for utility-first styling
- Responsive and accessible design patterns

**Backend Infrastructure**
- Supabase for database management and authentication
- Cloudflare Workers as secure API proxy layer
- Cloudflare Pages for static hosting and deployment

**Key Design Principles**
- Zero build tools or framework dependencies
- Secure API interactions through proxy architecture
- Progressive enhancement with graceful fallbacks
- Modern glassmorphism and gradient aesthetics

## Live Demo

Visit the live application: [acpc-club-vanilla.pages.dev](https://acpc-club-vanilla.pages.dev)

## Project Structure

```
acpc-club-vanilla/
├── index.html                 # Homepage with featured content
├── styles/
│   └── main.css              # Custom styles and overrides
├── scripts/
│   └── app.js                # Core application logic
├── pages/
│   ├── about.html            # Team information and club details
│   ├── blog.html             # Blog post listings
│   ├── post.html             # Individual blog post viewer
│   ├── events.html           # Event listings and registration
│   ├── resources.html        # Learning resources and materials
│   ├── leaderboard.html      # Member performance rankings
│   ├── dashboard.html        # User-specific dashboard
│   ├── login.html            # Authentication login form
│   └── signup.html           # User registration form
├── workers/
│   └── db-fetcher/
│       └── src/
│           └── index.js      # Cloudflare Worker API proxy
├── README.md
└── .gitignore
```

## Features

### Core Functionality
- **Authentication System**: Secure login and registration using Supabase Auth
- **Dynamic Content**: Real-time data fetching for events, blog posts, and resources
- **User Dashboard**: Personalized experience with protected routes
- **Responsive Design**: Mobile-first approach with cross-device compatibility

### Technical Features
- **API Security**: All backend calls routed through Cloudflare Worker proxy
- **Session Management**: Secure token-based authentication with localStorage
- **Modern UI**: Glassmorphism effects, gradients, and contemporary design elements
- **Performance**: Lightweight architecture with fast loading times

## API Endpoints

The Cloudflare Worker provides the following secure endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/events` | GET | Retrieve all club events |
| `/api/resources` | GET | Fetch learning resources |
| `/api/blogs` | GET | Get blog post content |
| `/api/members` | GET | Load team member information |
| `/api/leaderboard` | GET | Retrieve performance rankings |
| `/auth/login` | POST | Handle user authentication |
| `/auth/signup` | POST | Process new user registration |
| `/newsletter` | POST | Newsletter subscription endpoint |

## Database Schema

The application uses the following Supabase tables:

**Events**
- `id`, `title`, `description`, `date`, `time`

**Resources**
- `id`, `title`, `description`, `url`, `category`, `downloads`

**Blogs**
- `id`, `title`, `author`, `content`, `published_at`

**Members**
- `id`, `full_name`, `role`, `batch`, `avatar_url`

**Leaderboard**
- `id`, `full_name`, `score`, `contests_participated`

**Subscribers**
- `id`, `email`, `subscribed_at`

## Technology Stack

| Technology | Purpose |
|------------|---------|
| **Supabase** | Backend database and authentication |
| **Cloudflare Workers** | Secure API proxy layer |
| **Cloudflare Pages** | Static hosting and deployment |
| **Tailwind CSS** | Utility-first CSS framework |
| **Vanilla JavaScript** | Frontend interactivity |

## Security Features

- API keys hidden from frontend through Worker proxy
- Session-based authentication with secure token storage
- CORS protection and request validation
- Protected routes with authentication checks

## Deployment

The project uses GitHub integration with Cloudflare Pages for automatic deployment:

1. Changes pushed to the main branch trigger automatic builds
2. Static files are deployed to Cloudflare's global CDN
3. Worker functions are automatically updated via Wrangler CLI

## Development

### Prerequisites
- Node.js (for Worker development)
- Wrangler CLI (Cloudflare Workers)
- Supabase account and project

### Local Development
```bash
# Clone the repository
git clone https://github.com/SwayamKohli/acpc-club-vanilla.git

# Navigate to project directory
cd acpc-club-vanilla

# Serve locally (using any static server)
npx serve .

# Deploy Worker (from workers/db-fetcher directory)
wrangler deploy
```

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests to help improve the project.

## Author

**Swayam Kohli**  
Email: swayam11489@gmail.com  
GitHub: [@SwayamKohli](https://github.com/SwayamKohli)

## Badges

[![Cloudflare Worker](https://img.shields.io/badge/cloudflare-worker-blue?logo=cloudflare)](https://workers.cloudflare.com)
[![Supabase](https://img.shields.io/badge/supabase-%2338BDF8?logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind](https://img.shields.io/badge/tailwind-%2338BDF8?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

---

*Built with modern web technologies for the Amity Competitive Programming Club*