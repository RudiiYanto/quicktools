import { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Plus, Trash2, Download, Copy, CheckCircle2 } from 'lucide-react';
import { faker } from '@faker-js/faker';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

type FieldType = 'name' | 'email' | 'phone' | 'address' | 'uuid' | 'jobTitle' | 'company' | 'date';

interface Field {
  id: string;
  name: string;
  type: FieldType;
}

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'name', label: 'Full Name' },
  { value: 'email', label: 'Email Address' },
  { value: 'phone', label: 'Phone Number' },
  { value: 'address', label: 'Full Address' },
  { value: 'uuid', label: 'UUID v4' },
  { value: 'jobTitle', label: 'Job Title' },
  { value: 'company', label: 'Company Name' },
  { value: 'date', label: 'Date (Recent)' },
];

export default function DummyDataGenerator() {
  const [fields, setFields] = useState<Field[]>([
    { id: '1', name: 'id', type: 'uuid' },
    { id: '2', name: 'full_name', type: 'name' },
    { id: '3', name: 'email_address', type: 'email' },
  ]);
  const [rowCount, setRowCount] = useState<number>(10);
  const [outputFormat, setOutputFormat] = useState<'json' | 'csv'>('json');
  const [generatedData, setGeneratedData] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('dummy-data-generator');

  const addField = () => {
    setFields([...fields, { id: Date.now().toString(), name: `field_${fields.length + 1}`, type: 'name' }]);
  };

  const removeField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
  };

  const updateField = (id: string, updates: Partial<Field>) => {
    setFields(fields.map(f => (f.id === id ? { ...f, ...updates } : f)));
  };

  const generateData = () => {
    if (!trackUsage()) return;

    const data: any[] = [];
    
    for (let i = 0; i < rowCount; i++) {
        const row: any = {};
        fields.forEach(field => {
            let val = '';
            switch (field.type) {
                case 'name': val = faker.person.fullName(); break;
                case 'email': val = faker.internet.email(); break;
                case 'phone': val = faker.phone.number(); break;
                case 'address': val = faker.location.streetAddress() + ', ' + faker.location.city(); break;
                case 'uuid': val = faker.string.uuid(); break;
                case 'jobTitle': val = faker.person.jobTitle(); break;
                case 'company': val = faker.company.name(); break;
                case 'date': val = faker.date.recent().toISOString(); break;
            }
            row[field.name || 'unnamed'] = val;
        });
        data.push(row);
    }

    if (outputFormat === 'json') {
        setGeneratedData(JSON.stringify(data, null, 2));
    } else {
        if (data.length === 0) {
            setGeneratedData('');
            return;
        }
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(row => 
            Object.values(row).map(val => `"${String(val).replace(/"/g, '""')}"`).join(',')
        );
        setGeneratedData([headers, ...rows].join('\n'));
    }
  };

  const handleCopy = () => {
    if (!generatedData) return;
    navigator.clipboard.writeText(generatedData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedData) return;
    const blob = new Blob([generatedData], { type: outputFormat === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mock_data.${outputFormat}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-orange-500/20 to-amber-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/10 blur-[100px] rounded-full z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(249,115,22,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/20 to-amber-600/20 rounded-3xl animate-pulse"></div>
              <Database className="w-10 h-10 text-orange-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Mock Data Generator</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Generate thousands of realistic fake data items instantly for testing your databases, APIs, or UI designs.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300">
            
            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-6 mb-8 justify-between items-end">
              <div className="flex flex-col gap-2 w-full md:w-auto">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Number of Rows</label>
                 <input 
                    type="number" 
                    min="1" max="5000"
                    value={rowCount}
                    onChange={(e) => setRowCount(Number(e.target.value) || 10)}
                    className="w-full md:w-32 bg-[#1c1d24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all font-mono"
                 />
              </div>

              <div className="flex flex-col gap-2 w-full md:w-auto">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Output Format</label>
                 <div className="flex bg-[#1c1d24] border border-white/10 rounded-xl p-1 w-full md:w-auto">
                   <button 
                     onClick={() => setOutputFormat('json')}
                     className={`flex-1 md:w-24 px-4 py-2 rounded-lg text-sm font-bold transition-all ${outputFormat === 'json' ? 'bg-orange-600 shadow-md text-white' : 'text-gray-400 hover:text-white'}`}
                   >JSON</button>
                   <button 
                     onClick={() => setOutputFormat('csv')}
                     className={`flex-1 md:w-24 px-4 py-2 rounded-lg text-sm font-bold transition-all ${outputFormat === 'csv' ? 'bg-orange-600 shadow-md text-white' : 'text-gray-400 hover:text-white'}`}
                   >CSV</button>
                 </div>
              </div>
            </div>

            {/* Schema Builder */}
            <div className="bg-[#1c1d24] border border-white/10 rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-200">Data Schema</h3>
              </div>
              
              <div className="space-y-3 mb-6">
                {fields.map((field, idx) => (
                  <div key={field.id} className="flex flex-col sm:flex-row gap-3 items-center bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 font-bold text-sm shrink-0">
                      {idx + 1}
                    </div>
                    <input 
                      type="text" 
                      value={field.name}
                      onChange={(e) => updateField(field.id, { name: e.target.value })}
                      placeholder="Field name"
                      className="w-full sm:flex-1 bg-black/20 border border-white/5 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:border-orange-500 text-sm font-mono"
                    />
                    <select
                      value={field.type}
                      onChange={(e) => updateField(field.id, { type: e.target.value as FieldType })}
                      className="w-full sm:w-48 bg-black/20 border border-white/5 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:border-orange-500 text-sm appearance-none"
                    >
                      {FIELD_TYPES.map(type => (
                        <option key={type.value} value={type.value} className="bg-[#1c1d24] text-gray-200">{type.label}</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => removeField(field.id)}
                      disabled={fields.length === 1}
                      className="w-full sm:w-auto p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-5 h-5 mx-auto" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={addField}
                  className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-bold transition-all flex items-center gap-2 text-sm"
                >
                  <Plus className="w-4 h-4" /> Add Field
                </button>
                <button 
                  onClick={generateData}
                  className="px-6 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-orange-500/30 flex items-center gap-2 text-sm ml-auto"
                >
                  <Database className="w-4 h-4" /> Generate Data
                </button>
              </div>
            </div>

            {/* Output */}
            {generatedData && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-200">Generated Output</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={handleCopy}
                      className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border border-white/10"
                    >
                      {copied ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button 
                      onClick={handleDownload}
                      className="px-4 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> Download
                    </button>
                  </div>
                </div>
                <div className="w-full h-96 bg-[#1c1d24] border border-white/10 rounded-xl relative overflow-auto custom-scrollbar p-6">
                  <pre className={`text-sm ${outputFormat === 'csv' ? 'text-green-300' : 'text-amber-300'} font-mono leading-relaxed`}>
                    <code>{generatedData}</code>
                  </pre>
                </div>
              </div>
            )}

          </div>
        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="Dummy Data Generator" dailyLimit={dailyLimit} />
    </div>
  );
}
