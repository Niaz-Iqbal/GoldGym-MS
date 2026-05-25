# Gold Gym Management System

Gold Gym is a desktop application built with Electron for managing gym memberships, attendance, and related operations. It uses SQLite for local data storage and provides a user-friendly interface for gym staff.

## Features
- Member registration and management
- Attendance tracking
- Local SQLite database integration
- Cross-platform desktop support

## Screenshots

### Dashboard
![Dashboard](ScreenShots/Dashboard.png)

### Add Member
![Add Member](ScreenShots/Add-Memebr.png)

### View Members
![View Members](ScreenShots/View-Members.png)

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or later recommended)
- [Git](https://git-scm.com/)

### Installation
1. Clone the repository:
   ```sh
   git clone https://github.com/yourusername/gold-gym-ms.git
   cd gold-gym-ms
   ```
2. Install dependencies:
   ```sh
   npm install
   ```

### Running the App
Start the Electron application:
```sh
npm start
```

## Project Structure
- `main.js` - Main Electron process
- `db.js` - Database connection and logic
- `index.html` - Main UI
- `assets/` - Images and static files

## Packaging
To package the app for distribution:
```sh
npm run package
```

## License
ISC

---

*Developed by Gold Gym Software Team*
