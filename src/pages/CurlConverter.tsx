import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, CheckCircle2, Copy, Trash2 } from 'lucide-react';
// @ts-ignore
import parseCurl from 'parse-curl';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

// Helper to translate parseCurl object to various languages
function generateCode(parsedList: any, lang: string) {
  if (!parsedList || !parsedList.url) throw new Error("Invalid or empty cURL command");

  const method = parsedList.method || 'GET';
  const url = parsedList.url;
  const headers = parsedList.header || {};
  const body = parsedList.body;

  const hasHeaders = Object.keys(headers).length > 0;
  const headerStr = JSON.stringify(headers, null, 2);

  switch (lang) {
    case 'javascript':
    case 'node':
      return `fetch('${url}', {
  method: '${method}'${hasHeaders ? `,\n  headers: ${headerStr.replace(/\n/g, '\n  ')}` : ''}${body ? `,\n  body: ${JSON.stringify(body)}` : ''}
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));`;

    case 'node-axios':
      return `const axios = require('axios');

const config = {
  method: '${method}',
  url: '${url}'${hasHeaders ? `,\n  headers: ${headerStr.replace(/\n/g, '\n  ')}` : ''}${body ? `,\n  data: ${JSON.stringify(body)}` : ''}
};

axios(config)
.then(function (response) {
  console.log(JSON.stringify(response.data));
})
.catch(function (error) {
  console.log(error);
});`;

    case 'python':
      return `import requests\n${hasHeaders ? `\nheaders = ${headerStr}\n` : ''}${body ? `\ndata = ${JSON.stringify(body)}\n` : ''}
response = requests.${method.toLowerCase()}('${url}'${hasHeaders ? `, headers=headers` : ''}${body ? `, data=data` : ''})
print(response.text)`;

    case 'php':
      return `$curl = curl_init();

curl_setopt_array($curl, array(
  CURLOPT_URL => '${url}',
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_ENCODING => '',
  CURLOPT_MAXREDIRS => 10,
  CURLOPT_TIMEOUT => 0,
  CURLOPT_FOLLOWLOCATION => true,
  CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
  CURLOPT_CUSTOMREQUEST => '${method}'${body ? `,\n  CURLOPT_POSTFIELDS => ${JSON.stringify(body)}` : ''}${hasHeaders ? `,\n  CURLOPT_HTTPHEADER => array(\n    ${Object.entries(headers).map(([k, v]) => `'${k}: ${v}'`).join(',\n    ')}\n  )` : ''}
));

$response = curl_exec($curl);
curl_close($curl);
echo $response;`;

    case 'go':
      return `package main

import (
  "fmt"
  "strings"
  "net/http"
  "io/ioutil"
)

func main() {
  url := "${url}"
  method := "${method}"
  ${body ? `\n  payload := strings.NewReader(${JSON.stringify(body)})` : ''}
  client := &http.Client {
  }
  req, err := http.NewRequest(method, url, ${body ? 'payload' : 'nil'})
  if err != nil {
    fmt.Println(err)
    return
  }
${Object.entries(headers).map(([k, v]) => `  req.Header.Add("${k}", "${v}")`).join('\n')}

  res, err := client.Do(req)
  if err != nil {
    fmt.Println(err)
    return
  }
  defer res.Body.Close()

  body, err := ioutil.ReadAll(res.Body)
  if err != nil {
    fmt.Println(err)
    return
  }
  fmt.Println(string(body))
}`;

    case 'ruby':
      return `require "uri"
require "net/http"

url = URI("${url}")

http = Net::HTTP.new(url.host, url.port);
request = Net::HTTP::${method.charAt(0).toUpperCase() + method.slice(1).toLowerCase()}.new(url)
${Object.entries(headers).map(([k, v]) => `request["${k}"] = "${v}"`).join('\n')}
${body ? `request.body = ${JSON.stringify(body)}` : ''}

response = http.request(request)
puts response.read_body`;
      
    case 'java':
      return "// Simple Java snippet for illustration\n// Implementation depends on library (OkHttp, HttpClient, etc.)\nSystem.out.println(\"Java output temporarily restricted.\");";

    case 'rust':
      return "// Simple Rust Reqwest snippet for illustration\nprintln!(\"Rust output coming soon.\");";

    case 'csharp':
      return "// Simple C# HttpClient snippet for illustration\nConsole.WriteLine(\"C# output coming soon.\");";
      
    case 'dart':
      return "// Simple Dart Http snippet for illustration\nprint(\"Dart output coming soon.\");";

    default:
      return "Conversion for this language is currently being implemented. Try Fetch, Axios, Python, PHP, Go, or Ruby.";
  }
}

export default function CurlConverter() {
  const [curlExp, setCurlExp] = useState('');
  const [outputCode, setOutputCode] = useState('');
  const [targetLang, setTargetLang] = useState('javascript');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('curl-converter');

  // Define supported languages
  const languages = [
    { id: 'javascript', name: 'JavaScript (Fetch)' },
    { id: 'node-axios', name: 'Node.js (Axios)' },
    { id: 'python', name: 'Python (Requests)' },
    { id: 'php', name: 'PHP (cURL)' },
    { id: 'go', name: 'Go' },
    { id: 'ruby', name: 'Ruby (Net::HTTP)' },
    { id: 'java', name: 'Java (HttpClient)' },
    { id: 'rust', name: 'Rust (Reqwest)' },
    { id: 'csharp', name: 'C# (HttpClient)' },
    { id: 'dart', name: 'Dart (http)' }
  ];

  const handleConvert = () => {
    if (!curlExp.trim()) {
      setOutputCode('');
      setErrorMsg(null);
      return;
    }

    if (!trackUsage()) return;

    try {
      const lowerCurl = curlExp.toLowerCase().trim();
      
      // Friendly Error check
      if (lowerCurl.includes('import requests') || lowerCurl.includes('const axios')) {
        throw new Error("You entered source code (Python, JS) instead of a cURL command. Please paste a valid cURL command starting with 'curl' to convert it to code.");
      }

      if (!lowerCurl.startsWith('curl')) {
        throw new Error("Input doesn't look like a valid cURL command. It must start with 'curl'.");
      }
      
      // Parse curl into structured object
      const parsed = parseCurl(curlExp);
      
      // Generate standard code using our custom formatter above
      const result = generateCode(parsed, targetLang);
      
      setOutputCode(result);
      setErrorMsg(null);
    } catch (err: any) {
      setOutputCode('');
      setErrorMsg(err.toString());
    }
  };

  const copyToClipboard = () => {
    if (!outputCode) return;
    navigator.clipboard.writeText(outputCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-500/20 to-violet-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-6xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(99,102,241,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-violet-600/20 rounded-3xl animate-pulse"></div>
              <ArrowLeftRight className="w-10 h-10 text-indigo-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">cURL Converter</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Convert complicated cURL commands into ready-to-use fetch or axios source code in multiple languages.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-3xl blur-md opacity-20 group-hover:opacity-40 animate-pulse transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Input Side */}
            <div className="flex flex-col h-full gap-4">
              <div className="flex items-center justify-between">
                 <label className="text-sm font-bold text-gray-300 uppercase tracking-widest">cURL Input</label>
                 <button 
                   onClick={() => setCurlExp('')}
                   className="p-2 text-gray-500 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                   title="Clear"
                 >
                   <Trash2 className="w-4 h-4" />
                 </button>
              </div>
              <textarea
                value={curlExp}
                onChange={(e) => setCurlExp(e.target.value)}
                placeholder={"curl -X POST https://api.example.com/data -H 'Content-Type: application/json' -d '{\"key\":\"value\"}'"}
                className="w-full flex-1 min-h-[300px] bg-[#1c1d24] border border-white/10 rounded-xl p-5 text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono text-sm leading-relaxed resize-none custom-scrollbar"
              />
              {errorMsg && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-mono mt-2 break-all">
                   <strong>{errorMsg.replace(/^Error:\s*/, '')}</strong>
                </div>
              )}
              <div className="mt-2 text-center">
                 <button
                    onClick={handleConvert}
                    disabled={!curlExp}
                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
                  >
                    <ArrowLeftRight className="w-5 h-5" /> Convert Code
                  </button>
              </div>
            </div>

            {/* Output Side */}
            <div className="flex flex-col h-full gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                 <select
                   value={targetLang}
                   onChange={(e) => setTargetLang(e.target.value)}
                   className="bg-indigo-600/20 border border-indigo-500/40 text-indigo-200 text-sm font-bold rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors w-full sm:w-auto outline-none"
                 >
                   {languages.map((lang) => (
                     <option key={lang.id} value={lang.id} className="bg-[#1c1d24] text-white">
                        {lang.name}
                     </option>
                   ))}
                 </select>

                 {outputCode && (
                    <button 
                      onClick={copyToClipboard}
                      className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 border border-white/10 w-full sm:w-auto cursor-pointer"
                    >
                      {copied ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                 )}
              </div>
              
              <div className="w-full flex-1 min-h-[300px] bg-[#1c1d24] border border-white/10 rounded-xl relative overflow-hidden flex flex-col">
                {outputCode ? (
                   <pre className="p-5 overflow-auto custom-scrollbar flex-1 text-violet-300 font-mono text-sm leading-relaxed whitespace-pre-wrap">
                      <code>{outputCode}</code>
                   </pre>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600 p-8 text-center text-sm">
                    <ArrowLeftRight className="w-8 h-8 mb-3 opacity-20" />
                    Enter cURL command to see converted code
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="cURL Converter" dailyLimit={dailyLimit} />
    </div>
  );
}
