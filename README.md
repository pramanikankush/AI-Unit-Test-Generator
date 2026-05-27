# TestGen AI

> Turn any source code into production-ready unit tests — powered by Google's Gemini AI.

![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.1-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-8B5CF6)

[TestGen AI](.) is a modern, developer-first web application that instantly generates high-quality unit tests for your code. Paste, upload, or pick a template — select your framework and let Gemini do the rest.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **AI-Powered Generation** | Streamed test generation using Google's Gemini API with smart AST-based prompts. |
| **Multi-Language Support** | TypeScript, JavaScript, Python, Java, Go, and Rust. |
| **6 Test Frameworks** | Jest, Vitest, Pytest, JUnit5, go test, and Cargo test. |
| **Monaco Editor** | Full-featured code editor with syntax highlighting, line numbers, and language detection. |
| **Shiki Syntax Highlighting** | Beautiful, themed code rendering for generated test output. |
| **Coverage Estimation** | Branch coverage estimation and confidence scoring based on assertion density. |
| **Test Structure Tree** | Visual breakdown of `describe` and `test` blocks in the generated output. |
| **File Upload & Paste** | Upload local source files or paste code directly via a modal. |
| **Export & Share** | Download tests with correct extension or create a private GitHub Gist in one click. |
| **Generation History** | Automatically saves up to 50 past generations to localStorage. |
| **Code Templates** | Built-in starter templates (Calculator, Validation, Data Fetcher, Python Utils). |
| **Keyboard Shortcuts** | `Ctrl+Enter` to generate, `Ctrl+Shift+N` to clear and start fresh. |

---

## 🖼️ Preview

```
┌─────────────────────────────────────────────────────────────────┐
│  TestGen AI                              [History] [Templates]  │
├─────────────────────────────────────┬───────────────────────────┤
│  Source Code (Monaco Editor)        │  Generated Tests (Shiki)  │
│                                     │                           │
│  function add(a, b) {               │  describe("add", () => {  │
│    return a + b;                    │    test("adds numbers",..)│
│  }                                  │  })                       │
│                                     │                           │
├─────────────────────────────────────┤  Confidence: 92%          │
│  Framework: Jest  Mode: Standard    │  Coverage Est: ~85%       │
│  [Generate Tests]                   │  [Copy] [Download] [Gist] │
└─────────────────────────────────────┴───────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/unit-test-generator.git
cd unit-test-generator

# 2. Install dependencies
npm install

# 3. Add your Gemini API key
cp .env.example .env
# Then edit .env and set: VITE_GEMINI_API_KEY=your_key_here

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start generating tests.

---

## ⚙️ Configuration

You can provide your Gemini API key in two ways:

1. **Environment variable** (recommended for local dev):
   ```bash
   # .env
   VITE_GEMINI_API_KEY=YOUR_API_KEY
   ```

2. **In-app Settings**:
   Click **Settings** in the top navigation and paste your key. It is kept in React state only for the current session.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Enter` | Generate tests from current source |
| `Ctrl + Shift + N` | Clear editor and start a new generation |

---

## 🛠️ Tech Stack

- **Framework:** [React](https://react.dev/) 18 + [Vite](https://vitejs.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + [tailwindcss-animate](https://github.com/jamiebuilds/tailwindcss-animate)
- **UI Primitives:** [Radix UI](https://www.radix-ui.com/) (Dialog, Select, Switch, Tooltip, etc.)
- **Code Editor:** [Monaco Editor](https://github.com/suren-atoyan/monaco-react) for React
- **Syntax Highlighting:** [Shiki](https://shiki.style/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **AI:** [Google Generative AI SDK](https://github.com/google/generative-ai-js)
- **AST Parsing:** [@babel/parser](https://babeljs.io/docs/babel-parser) & [@babel/traverse](https://babeljs.io/docs/babel-traverse)

---

## 📁 Project Structure

```
unit-test-generator/
├── src/
│   ├── components/
│   │   ├── ui/               # Reusable UI primitives (Button, Dialog, Card, etc.)
│   │   ├── App.tsx           # Root application component
│   │   ├── TopNav.tsx        # Top navigation bar
│   │   ├── SplitPane.tsx     # Resizable split-pane layout
│   │   ├── EditorPanel.tsx   # Monaco editor wrapper
│   │   ├── ConfigurationPanel.tsx  # Framework / mode / options controls
│   │   ├── ResultsPanel.tsx  # Output display with metrics and actions
│   │   ├── TestRunnerTree.tsx      # Hierarchical test tree
│   │   └── ShikiPreview.tsx  # Shiki-based syntax highlighter
│   ├── services/
│   │   ├── parser/           # Language detection & AST analysis
│   │   ├── ai/               # Prompt builder & Gemini streaming
│   │   ├── export/           # File download & GitHub Gist creation
│   │   └── analysis/         # Confidence & coverage estimation
│   ├── types/
│   │   └── index.ts          # TypeScript definitions
│   ├── lib/
│   │   └── toast.ts          # Toast notification system
│   ├── App.tsx               # Main app logic
│   ├── index.css             # Global styles & Tailwind directives
│   └── main.tsx              # Entry point
├── public/
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## 🤝 Contributing

Contributions are welcome! If you have ideas for new features, improvements, or bug fixes, feel free to open an issue or pull request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a Pull Request

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  <sub>Built with ❤️ by developers, for developers.</sub>
</p>
