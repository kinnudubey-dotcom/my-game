# 🚀 Deployment Guide

## GitHub Deployment

### Option 1: Using GitHub Desktop (Recommended for beginners)

1. **Download GitHub Desktop** from https://desktop.github.com/
2. **Install and sign in** to your GitHub account
3. **Create a new repository** on GitHub.com:
   - Go to https://github.com/new
   - Name it `zombie-survival-3d`
   - Make it public
   - Don't initialize with README (we already have one)
4. **Clone the repository** using GitHub Desktop
5. **Copy all project files** into the cloned folder
6. **Commit and push** your changes

### Option 2: Using Git Command Line

1. **Install Git** from https://git-scm.com/downloads
2. **Open Command Prompt** in the project folder
3. **Run these commands:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: 3D Zombie Survival Game"
   git branch -M main
   git remote add origin https://github.com/yourusername/zombie-survival-3d.git
   git push -u origin main
   ```

### Option 3: Manual Upload

1. **Create a new repository** on GitHub.com
2. **Download the repository** as a ZIP file
3. **Extract and copy** all project files
4. **Upload via GitHub web interface**

## GitHub Pages Deployment

Once your code is on GitHub:

1. **Go to your repository** on GitHub.com
2. **Click "Settings"** tab
3. **Scroll down to "Pages"** section
4. **Select "Deploy from a branch"**
5. **Choose "main" branch** and "/ (root)" folder
6. **Click "Save"**
7. **Wait a few minutes** for deployment
8. **Your game will be live** at: `https://yourusername.github.io/zombie-survival-3d/`

## Local Development Server

To run the game locally:

### Using Python (if installed):
```bash
python -m http.server 8000
```
Then open: http://localhost:8000

### Using Node.js (if installed):
```bash
npm install
npm start
```

### Using Live Server (VS Code extension):
- Install "Live Server" extension
- Right-click on `index.html`
- Select "Open with Live Server"

## File Structure

```
zombie-survival-3d/
├── index.html          # Main HTML file
├── game3d.js          # 3D game logic
├── style.css          # Styling
├── README.md          # Documentation
├── package.json       # Node.js dependencies
├── .gitignore         # Git ignore rules
└── DEPLOYMENT.md      # This file
```

## Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Notes

- **Minimum Requirements**: 4GB RAM, WebGL 2.0 support
- **Recommended**: 8GB RAM, dedicated graphics card
- **Mobile**: Works on modern smartphones with good performance

## Troubleshooting

### Game won't load:
- Check browser console for errors
- Ensure WebGL is enabled
- Try a different browser

### Performance issues:
- Close other browser tabs
- Lower browser zoom level
- Update graphics drivers

### GitHub Pages not updating:
- Wait 5-10 minutes for deployment
- Check repository settings
- Verify file paths are correct

## Support

If you encounter issues:
1. Check the browser console for errors
2. Verify all files are uploaded correctly
3. Test locally before deploying
4. Check GitHub Pages build logs

---

**Happy coding and surviving!** 🧟‍♂️⚔️
