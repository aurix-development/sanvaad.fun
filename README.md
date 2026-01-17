# Sanvaad 💬

A modern, real-time chat application built with React and Firebase. Sanvaad (संवाद) means "conversation" in Hindi/Nepali, reflecting the app's core purpose of connecting people through seamless messaging.

## ✨ Features

- **Real-time Messaging** - Instant message delivery powered by Firebase Firestore
- **User Authentication** - Secure sign-up and login with Firebase Auth
- **Message Bundling** - Smart grouping of consecutive messages sent within 2 minutes
- **Emoji Support** - Built-in emoji picker with popular emojis
- **User Profiles** - Customizable user profiles with avatars
- **Online Status** - See when users are active
- **Responsive Design** - Works seamlessly on desktop and mobile devices
- **Dark/Light Theme** - Elegant UI with theme support

## 🚀 Tech Stack

- **Frontend**: React 19.2
- **Build Tool**: Vite 7.2
- **Backend**: Firebase (Authentication, Firestore)
- **Styling**: CSS3 with CSS Variables
- **Deployment**: Firebase Hosting

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- npm or yarn
- A Firebase account

## 🛠️ Installation

1. Clone the repository
```bash
git clone https://github.com/sameer-lamichhane/sanvaad.git
cd sanvaad
```

2. Install dependencies
```bash
npm install
```

3. Set up Firebase
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Copy your Firebase configuration

4. Configure environment variables
   - Copy `.env.example` to `.env`
   ```bash
   cp .env.example .env
   ```
   - Fill in your Firebase credentials in `.env`:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

5. Set up Firestore Security Rules
   - Go to Firebase Console > Firestore Database > Rules
   - Copy the rules from `firestore.rules` file

6. Start the development server
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📦 Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

## 🚢 Deployment

### Deploy to Firebase Hosting

1. Install Firebase CLI
```bash
npm install -g firebase-tools
```

2. Login to Firebase
```bash
firebase login
```

3. Initialize Firebase (if not already done)
```bash
firebase init
```

4. Deploy
```bash
npm run build
firebase deploy
```

## 📁 Project Structure

```
sanvaad/
├── public/              # Static assets
├── src/
│   ├── assets/         # Images and icons
│   ├── components/     # React components
│   │   ├── Auth.jsx           # Authentication component
│   │   ├── Chat.jsx           # Chat list component
│   │   ├── ChatConversation.jsx  # Message view
│   │   ├── Dashboard.jsx      # Main dashboard
│   │   ├── Home.jsx           # Landing page
│   │   └── Profile.jsx        # User profile
│   ├── firebase.js     # Firebase configuration
│   ├── App.jsx         # Main app component
│   └── main.jsx        # Entry point
├── .env.example        # Environment variables template
├── firestore.rules     # Firestore security rules
├── firebase.json       # Firebase configuration
└── package.json        # Dependencies
```

## 🔒 Security

- All sensitive Firebase credentials are stored in environment variables
- Firestore security rules protect user data
- Authentication required for all chat features
- `.env` file is gitignored to prevent credential leaks

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Sameer Lamichhane**
- GitHub: [@sameer-lamichhane](https://github.com/sameer-lamichhane)
- Website: [aurixdevelopment.xyz](https://aurixdevelopment.xyz)

## 🙏 Acknowledgments

- Firebase for backend infrastructure
- React team for the amazing framework
- Vite for lightning-fast development experience

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Source code by AUrix Development**  
Made with ❤️ by Sameer Lamichhane  
[aurixdevelopment.xyz](https://aurixdevelopment.xyz)
