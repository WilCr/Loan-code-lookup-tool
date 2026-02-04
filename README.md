# Loan Code Lookup

AI-powered lookup tool for loan processing field codes. Quickly find field codes from a dictionary of 2,891+ loan processing codes.

## Features

- 🔍 **Real-time Search** - Filter codes instantly by code ID or description
- 🤖 **AI Assistant** - Ask natural language questions to find the right code
- 📋 **Copy to Clipboard** - One-click copying of field codes
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- ⚡ **Fast & Lightweight** - Built with React 18 and Vite

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Python 3.7+ (for updating dictionary from Excel)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up your Anthropic API key (for AI features):
   - Create a `.env` file in the root directory
   - Add: `VITE_ANTHROPIC_API_KEY=your_api_key_here`

3. Start the development server:
```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Updating the Dictionary

To update the dictionary from an Excel file:

1. Install Python dependencies:
```bash
pip install pandas openpyxl
```

2. Run the conversion script:
```bash
python3 convert_excel.py your_file.xlsx
```

The Excel file should have columns:
- `fieldId` (or `Field ID`, `FieldID`, etc.)
- `description` (or `Description`, `DESC`, etc.)

The script will automatically update `public/dictionary.json`.

## Project Structure

```
loan-code-lookup/
├── src/
│   ├── App.jsx          # Main component
│   ├── App.css          # Styles
│   └── main.jsx         # Entry point
├── public/
│   └── dictionary.json  # Code dictionary
├── convert_excel.py     # Excel to JSON converter
├── package.json         # Dependencies
└── vite.config.js       # Vite configuration
```

## Usage

### Search
Type in the search box to filter codes by ID or description. Search is case-insensitive and works in real-time.

### AI Assistant
Click the "AI Assistant" button and ask questions like:
- "What code do I use for borrower name?"
- "Find codes related to income verification"
- "Which code is for the loan amount?"

### Copy Codes
Click the "Copy" button next to any code to copy it to your clipboard.

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Lucide React** - Icons
- **Claude AI (Anthropic)** - AI assistant

## Security Notes

⚠️ **For Production**: 
- Implement a backend proxy for API calls
- Use environment variables for API keys
- Add rate limiting per user/IP
- Sanitize AI query inputs

## License

MIT
