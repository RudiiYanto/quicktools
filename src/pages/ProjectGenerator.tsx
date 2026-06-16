import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Download, Terminal, CheckCircle2, Box, Cpu, HardDrive } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

const frameworks = [
  {
    id: 'react-vite',
    name: 'React + Vite',
    icon: <Box className="w-8 h-8 text-blue-500" />,
    description: 'Modern React SPA using Vite, TypeScript, and Tailwind CSS.',
    color: 'blue'
  },
  {
    id: 'nextjs',
    name: 'Next.js App Router',
    icon: <Box className="w-8 h-8 text-black dark:text-gray-100" />,
    description: 'Full-stack React framework with App Router & Server Components.',
    color: 'gray'
  },
  {
    id: 'express-ts',
    name: 'Express + TS',
    icon: <HardDrive className="w-8 h-8 text-green-500" />,
    description: 'Robust Node.js REST API with TypeScript and Express.',
    color: 'emerald'
  },
  {
    id: 'python-fastapi',
    name: 'Python FastAPI',
    icon: <Cpu className="w-8 h-8 text-teal-500" />,
    description: 'High performance API with Python 3.9+, Pydantic, and Uvicorn.',
    color: 'teal'
  }
];

export default function ProjectGenerator() {
  const [selectedFramework, setSelectedFramework] = useState(frameworks[0].id);
  const [projectName, setProjectName] = useState('my-awesome-app');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('project-generator');

  const generateProject = async () => {
    if (!trackUsage()) return;

    setIsGenerating(true);
    setIsDone(false);
    setErrorMsg(null);

    try {
      const zip = new JSZip();
      const folderName = projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-') || 'project';
      const root = zip.folder(folderName);

      if (!root) throw new Error("Failed to create zip folder");

      if (selectedFramework === 'react-vite') {
        root.file('package.json', JSON.stringify({
          name: folderName,
          private: true,
          version: "0.0.0",
          type: "module",
          scripts: { "dev": "vite", "build": "tsc && vite build", "preview": "vite preview" },
          dependencies: { "react": "^18.2.0", "react-dom": "^18.2.0", "lucide-react": "^0.263.1" },
          devDependencies: { "@vitejs/plugin-react": "^4.0.3", "typescript": "^5.0.2", "vite": "^4.4.5" }
        }, null, 2));
        root.file('index.html', `<!DOCTYPE html>\n<html lang="en">\n  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${folderName}</title></head>\n  <body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>\n</html>`);
        root.file('vite.config.ts', `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({ plugins: [react()] });`);
        root.file('tsconfig.json', JSON.stringify({ compilerOptions: { target: "ES2020", useDefineForClassFields: true, lib: ["ES2020", "DOM", "DOM.Iterable"], module: "ESNext", skipLibCheck: true, moduleResolution: "bundler", resolveJsonModule: true, isolatedModules: true, jsx: "react-jsx" }, include: ["src"] }, null, 2));
        const src = root.folder('src');
        src?.file('main.tsx', `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App.tsx';\nimport './index.css';\n\nReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);`);
        src?.file('App.tsx', `import React from 'react';\n\nexport default function App() {\n  return (\n    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>\n      <h1>Welcome to ${folderName}!</h1>\n      <p>Start building your React application.</p>\n    </div>\n  );\n}`);
        src?.file('index.css', `body { margin: 0; background-color: #f9fafb; color: #111827; }`);
      } 
      else if (selectedFramework === 'nextjs') {
        root.file('package.json', JSON.stringify({
          name: folderName,
          version: "0.1.0",
          private: true,
          scripts: { "dev": "next dev", "build": "next build", "start": "next start" },
          dependencies: { "next": "14.2.3", "react": "^18", "react-dom": "^18" },
          devDependencies: { "typescript": "^5", "@types/node": "^20", "@types/react": "^18", "tailwindcss": "^3.4.1", "postcss": "^8" }
        }, null, 2));
        root.file('next.config.mjs', `/** @type {import('next').NextConfig} */\nconst nextConfig = {};\nexport default nextConfig;`);
        root.file('tsconfig.json', JSON.stringify({ compilerOptions: { lib: ["dom", "dom.iterable", "esnext"], allowJs: true, skipLibCheck: true, strict: true, noEmit: true, esModuleInterop: true, module: "esnext", moduleResolution: "bundler", resolveJsonModule: true, isolatedModules: true, jsx: "preserve", plugins: [{ name: "next" }] }, include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"], exclude: ["node_modules"] }, null, 2));
        const src = root.folder('src');
        const app = src?.folder('app');
        app?.file('layout.tsx', `export const metadata = { title: '${folderName}', description: 'Generated by QuickTools' }\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  )\n}`);
        app?.file('page.tsx', `export default function Home() {\n  return (\n    <main className="flex min-h-screen flex-col items-center justify-center p-24">\n      <h1 className="text-4xl font-bold">Welcome to ${folderName}</h1>\n      <p className="mt-4 text-xl">Get started by editing src/app/page.tsx</p>\n    </main>\n  )\n}`);
        app?.file('globals.css', `@tailwind base;\n@tailwind components;\n@tailwind utilities;`);
      }
      else if (selectedFramework === 'express-ts') {
        root.file('package.json', JSON.stringify({
          name: folderName,
          version: "1.0.0",
          main: "dist/index.js",
          scripts: { "start": "node dist/index.js", "dev": "ts-node-dev --respawn --transpile-only src/index.ts", "build": "tsc" },
          dependencies: { "express": "^4.19.2", "cors": "^2.8.5", "dotenv": "^16.4.5" },
          devDependencies: { "@types/express": "^4.17.21", "@types/cors": "^2.8.17", "typescript": "^5.4.5", "ts-node-dev": "^2.0.0" }
        }, null, 2));
        root.file('tsconfig.json', JSON.stringify({ compilerOptions: { target: "es2022", module: "commonjs", rootDir: "./src", outDir: "./dist", esModuleInterop: true, forceConsistentCasingInFileNames: true, strict: true, skipLibCheck: true } }, null, 2));
        root.file('.env', `PORT=8000\nNODE_ENV=development`);
        const src = root.folder('src');
        src?.file('index.ts', `import express, { Request, Response } from 'express';\nimport cors from 'cors';\nimport dotenv from 'dotenv';\n\ndotenv.config();\n\nconst app = express();\nconst port = process.env.PORT || 8000;\n\napp.use(cors());\napp.use(express.json());\n\napp.get('/', (req: Request, res: Response) => {\n  res.json({ message: 'Welcome to ${folderName} API!' });\n});\n\napp.listen(port, () => {\n  console.log('Server is running on port ' + port);\n});`);
      }
      else if (selectedFramework === 'python-fastapi') {
        root.file('requirements.txt', `fastapi==0.111.0\nuvicorn==0.29.0\npydantic==2.7.1`);
        root.file('.gitignore', `__pycache__/\n*.pyc\n.env\nvenv/\n.venv/`);
        const src = root.folder('app');
        src?.file('__init__.py', ``);
        src?.file('main.py', `from fastapi import FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI(title="${folderName} API")\n\nclass HelloResponse(BaseModel):\n    message: str\n\n@app.get("/", response_model=HelloResponse)\ndef read_root():\n    return {"message": "Welcome to ${folderName} FastAPI Server!"}\n\nif __name__ == "__main__":\n    import uvicorn\n    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)`);
      }

      root.file('README.md', `# ${folderName}\n\nGenerated with QuickTools Project Generator.\n\nEnjoy coding!`);

      // Generate the zip
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${folderName}.zip`);
      
      setIsDone(true);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || 'Failed to generate project. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-blue-500/20 to-indigo-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(59,130,246,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-indigo-600/20 rounded-3xl animate-pulse"></div>
              <Terminal className="w-10 h-10 text-blue-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Create Project</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Generate complete project boilerplates instantly. Pick a stack and download ready-to-use code.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-blue-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Project Name</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full bg-[#1c1d24] border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono text-lg"
                placeholder="my-awesome-app"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-4 uppercase tracking-wider">Select Framework Stack</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {frameworks.map((fw) => (
                  <div
                    key={fw.id}
                    onClick={() => setSelectedFramework(fw.id)}
                    className={`relative cursor-pointer group/card rounded-2xl border-2 p-6 transition-all duration-300 ${
                      selectedFramework === fw.id
                        ? `border-${fw.color}-500 bg-${fw.color}-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)] scale-[1.02]`
                        : 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/20 text-gray-400'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${selectedFramework === fw.id ? `bg-${fw.color}-500/20` : 'bg-white/10 text-gray-400'} shadow-sm`}>
                        {fw.icon}
                      </div>
                      <div>
                        <h3 className={`text-lg font-bold ${selectedFramework === fw.id ? 'text-white' : 'text-gray-300'}`}>{fw.name}</h3>
                        <p className="text-sm mt-1 leading-relaxed opacity-80">{fw.description}</p>
                      </div>
                    </div>
                    {selectedFramework === fw.id && (
                      <div className={`absolute top-4 right-4 text-${fw.color}-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]`}>
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-400 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-400" /> Settings complete, ready to build
              </div>
              
              <button
                onClick={generateProject}
                disabled={isGenerating || !projectName}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : isDone ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-green-400" /> Downloaded Successfully
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" /> Generate & Download ZIP
                  </>
                )}
              </button>
            </div>
            
            {errorMsg && (
            <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-start gap-3">
              <div className="mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
              </div>
              <div className="text-sm">
                <p className="font-semibold mb-1">Generation Failed</p>
                <p className="text-red-400/80">{errorMsg}</p>
              </div>
            </div>
            )}
          </div>
        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="Project Generator" dailyLimit={dailyLimit} />
    </div>
  );
}
