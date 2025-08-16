# Dairy Journal Application

A modern, feature-rich personal diary application built with Next.js, Firebase, and Tailwind CSS. Write, organize, and share your thoughts with a beautiful interface and powerful features.

## ✨ Features

### 🔐 Authentication
- **Email/Password Signup & Login**: Secure account creation and authentication
- **Google OAuth**: Quick sign-in with Google accounts
- **Protected Routes**: Secure access to personal diary entries

### 📝 Diary Management
- **Rich Text Editor**: Write with formatting, lists, links, and images using React Quill
- **Public/Private Toggle**: Choose what to share with the community
- **Date-based Organization**: Organize entries by specific dates
- **CRUD Operations**: Create, read, update, and delete entries

### 📅 Calendar View
- **Interactive Calendar**: Navigate entries by date with visual indicators
- **Entry Indicators**: Dots show dates with entries
- **Date Selection**: Click any date to view or create entries
- **Month/Year Views**: Switch between different calendar perspectives

### 🌟 Public Showcase
- **Community Discovery**: Browse public entries from other users
- **Search & Filter**: Find specific content or authors
- **Sorting Options**: Sort by date, creation time, or popularity
- **Community Guidelines**: Built-in guidelines for respectful sharing

### 🎨 User Experience
- **Dark/Light Mode**: Toggle between themes with system preference detection
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Modern UI**: Beautiful, intuitive interface with smooth animations
- **Real-time Updates**: Live synchronization with Firebase

### 🔒 Security & Privacy
- **Firebase Security Rules**: Robust data protection
- **User Isolation**: Users can only access their own entries
- **Privacy Controls**: Full control over entry visibility

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase account

### 1. Clone the Repository
```bash
git clone <repository-url>
cd dairy-journal-application
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Firebase Setup

#### Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication and Firestore Database

#### Configure Authentication
1. In Firebase Console, go to Authentication > Sign-in method
2. Enable Email/Password and Google providers
3. For Google OAuth, add your domain to authorized domains

#### Configure Firestore
1. Go to Firestore Database
2. Create database in test mode (for development)
3. Set up security rules (see Security Rules section)

#### Get Configuration
1. Go to Project Settings > General
2. Scroll down to "Your apps" section
3. Copy the Firebase config object

### 4. Environment Variables
Create a `.env.local` file in the root directory:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id_here
```

### 5. Run the Application
```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗️ Project Structure

```
dairy-journal-application/
├── app/                          # Next.js 13+ app directory
│   ├── dashboard/               # Main dashboard page
│   ├── entries/                 # Entry management pages
│   ├── calendar/                # Calendar view page
│   ├── showcase/                # Public entries showcase
│   ├── login/                   # Authentication pages
│   ├── signup/
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Landing page
├── components/                   # Reusable components
│   ├── dashboard/               # Dashboard-specific components
│   ├── diary/                   # Diary-related components
│   ├── providers/               # Context providers
│   └── ui/                      # UI components
├── hooks/                       # Custom React hooks
├── lib/                         # Utility functions and configs
├── public/                      # Static assets
└── package.json                 # Dependencies and scripts
```

## 🔧 Configuration

### Firebase Security Rules

Set up these Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own diary entries
    match /diaries/{diaryId} {
      allow read: if request.auth != null && 
        (resource.data.userId == request.auth.uid || resource.data.isPublic == true);
      allow write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
  }
}
```

### Tailwind CSS

The application uses Tailwind CSS with custom color schemes and components. Custom styles are defined in `app/globals.css`.

## 📱 Features in Detail

### Rich Text Editor
- **Toolbar**: Headers, formatting, lists, alignment, links, images
- **Dark Mode Support**: Automatically adapts to theme
- **HTML Output**: Clean, semantic HTML for content storage

### Calendar Integration
- **Visual Indicators**: Dots show dates with entries
- **Interactive Selection**: Click dates to view entries
- **Streak Tracking**: Monitor your writing consistency
- **Monthly Statistics**: View entry counts and patterns

### Search & Discovery
- **Full-text Search**: Search across titles, content, and authors
- **Advanced Filtering**: Sort by various criteria
- **Real-time Results**: Instant search results as you type

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms
The application can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- DigitalOcean App Platform
- Heroku

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Firebase](https://firebase.google.com/) - Backend services
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [React Quill](https://github.com/zenoamaro/react-quill) - Rich text editor
- [React Calendar](https://github.com/wojtekmaj/react-calendar) - Calendar component
- [Lucide React](https://lucide.dev/) - Beautiful icons

## 📞 Support

If you have any questions or need help:
- Create an issue in the repository
- Check the documentation
- Review the code examples

---

**Happy Journaling! 📖✨**
