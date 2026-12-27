import { useState } from 'react';
import { ArrowLeft, ArrowLeftRight, Check, Copy, Trash2 } from 'lucide-react';
import { preetiToUnicode, unicodeToPreeti } from '../lib/preetiConverter';
import type { ActiveRoute } from '../types/portal';

interface UnicodeConverterPageProps {
  onNavigate: (route: ActiveRoute) => void;
}

const SAMPLE_UNICODE = 'नेपाल एक सुन्दर, शान्त र विविध संस्कृतिले भरिपूर्ण देश हो। आजको ताजा समाचार पढ्नुहोस्।';
const SAMPLE_PREETI = 'g]kfn Ps ;\u0027Gb/, zfGt / ljjlw ;\u002B:s[ltn] el/k\u00220f{ b]z xf].';

export function UnicodeConverterPage({ onNavigate }: UnicodeConverterPageProps) {
  const [mode, setMode] = useState<'u2p' | 'p2u'>('u2p');
  const [source, setSource] = useState(SAMPLE_UNICODE);
  const [copied, setCopied] = useState(false);

  const output = mode === 'u2p' ? unicodeToPreeti(source) : preetiToUnicode(source);

  const handleSwap = () => {
    const nextMode = mode === 'u2p' ? 'p2u' : 'u2p';
    setMode(nextMode);
    setSource(output);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="portal-container py-8 sm:py-10 min-h-[70vh]">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-[#141414] mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>गृहपृष्ठमा फर्कनुहोस्</span>
      </button>

      <header className="mb-8 border-b border-neutral-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#141414]">Unicode ↔ Preeti रूपान्तरक</h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            नेपाली युनिकोड र प्रिति फन्टबीच छिटो, सहज र शुद्ध रूपान्तरण उपकरण।
          </p>
        </div>

        <div className="inline-flex border border-neutral-300 bg-white">
          <button
            type="button"
            onClick={() => {
              setMode('u2p');
              setSource(SAMPLE_UNICODE);
            }}
            className={`px-4 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'u2p' ? 'bg-[#141414] text-white' : 'text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            Unicode → Preeti
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('p2u');
              setSource(SAMPLE_PREETI);
            }}
            className={`px-4 py-2 text-xs font-semibold cursor-pointer ${
              mode === 'p2u' ? 'bg-[#141414] text-white' : 'text-neutral-700 hover:bg-neutral-50'
            }`}
          >
            Preeti → Unicode
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Source Panel */}
        <section className="flex flex-col border border-neutral-300 bg-white">
          <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
            <span className="text-sm font-bold text-[#141414]">
              {mode === 'u2p' ? 'युनिकोड पाठ (Unicode Input)' : 'प्रिति पाठ (Preeti Input)'}
            </span>
            <button
              type="button"
              onClick={() => setSource('')}
              className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>सफा गर्नुहोस्</span>
            </button>
          </div>
          <textarea
            value={source}
            onChange={(e) => setSource(e.target.value)}
            rows={10}
            placeholder={
              mode === 'u2p'
                ? 'यहाँ नेपाली युनिकोड पाठ लेख्नुहोस् वा पेस्ट गर्नुहोस्...'
                : 'यहाँ Preeti ASCII पाठ पेस्ट गर्नुहोस् (उदा. g]kfn)...'
            }
            className="flex-1 p-4 text-base leading-relaxed outline-none resize-y min-h-[260px]"
          />
          <div className="px-4 py-2 bg-neutral-50 border-t border-neutral-200 text-xs text-neutral-500 tabular-nums">
            अक्षर संख्या: {source.length}
          </div>
        </section>

        {/* Output Panel */}
        <section className="flex flex-col border border-neutral-300 bg-white">
          <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#141414]">
              {mode === 'u2p' ? 'प्रिति नतिजा (Preeti Output)' : 'युनिकोड नतिजा (Unicode Output)'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-neutral-300 bg-white hover:bg-neutral-100 cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>उल्ट्याउनुहोस्</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-[#c81e1e] text-white hover:bg-[#a91616] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'कपी भयो' : 'कपी गर्नुहोस्'}</span>
              </button>
            </div>
          </div>
          <textarea
            readOnly
            value={output}
            rows={10}
            className="flex-1 p-4 text-base leading-relaxed bg-[#fcfcfc] outline-none resize-y min-h-[260px]"
          />
          <div className="px-4 py-2 bg-neutral-50 border-t border-neutral-200 text-xs text-neutral-500 tabular-nums">
            अक्षर संख्या: {output.length}
          </div>
        </section>
      </div>

      {/* Quick Reference Guide */}
      <section className="mt-8 p-5 bg-neutral-50 border border-neutral-200 text-xs sm:text-sm text-neutral-700 space-y-2">
        <h2 className="font-bold text-[#141414]">प्रयोग विधि</h2>
        <p>
          • <strong>Unicode → Preeti:</strong> वेब वा समाचारबाट कपी गरिएको नेपाली युनिकोड पाठलाई MS Word/InDesign मा Preeti फन्टमा प्रयोग गर्न रूपान्तरण गर्नुहोस्।
        </p>
        <p>
          • <strong>Preeti → Unicode:</strong> पुरानो Preeti कागजातको पाठ पेस्ट गरी वेब, फेसबुक वा अनलाइन समाचार पोर्टलमा मिल्ने शुद्ध युनिकोड बनाउनुहोस्।
        </p>
      </section>
    </main>
  );
}
