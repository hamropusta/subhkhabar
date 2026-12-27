import { useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';

interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  note: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    q: 'सुनुवार (कोइँच) समुदायको मुख्य मौलिक पर्व कुन हो?',
    options: ['श्याँदर पिदार', 'छठ पर्व', 'माघी पर्व', 'देउडा पर्व'],
    answer: 0,
    note: 'सुनुवार (कोइँच) समुदायले प्रकृति र पितृपूजासहित उभौली र उधौलीमा श्याँदर पिदार पर्व मनाउँछन्।',
  },
  {
    q: 'नेपालमा जम्मा कति वटा स्थानीय तह (पालिका) छन्?',
    options: ['७१७', '७४४', '७५३', '७७०'],
    answer: 2,
    note: '६ महानगर, ११ उपमहानगर, २७६ नगरपालिका र ४६० गाउँपालिका गरी ७५३ स्थानीय तह छन्।',
  },
  {
    q: 'कर्णाली प्रदेशको राजधानी कहाँ हो?',
    options: ['जुम्ला', 'वीरेन्द्रनगर (सुर्खेत)', 'दैलेख', 'डोल्पा'],
    answer: 1,
    note: 'वीरेन्द्रनगर, सुर्खेत कर्णाली प्रदेशको राजधानी हो।',
  },
  {
    q: 'विश्वको सर्वोच्च शिखर सगरमाथाको आधिकारिक उचाइ कति हो?',
    options: ['८,८४४.४३ मि.', '८,८४८.८६ मि.', '८,८५०.०२ मि.', '८,८४२.०० मि.'],
    answer: 1,
    note: 'नेपाल र चीनको संयुक्त नाप अनुसार सगरमाथाको उचाइ ८,८४८.८६ मिटर हो।',
  },
  {
    q: 'सुनुवार (कोइँच) भाषा लेख्न प्रयोग हुने मौलिक लिपि कुन हो?',
    options: ['रञ्जना', 'जेन्तिचा (कोइँच)', 'सिरिजंगा', 'ताम्यिग'],
    answer: 1,
    note: 'कोइँच (सुनुवार) भाषाको मौलिक लिपि जेन्तिचा (कोइँच) लिपि हो।',
  },
  {
    q: 'बाघचाल खेलमा जम्मा कति बाघ र कति बाख्रा हुन्छन्?',
    options: ['२ बाघ, १६ बाख्रा', '४ बाघ, २० बाख्रा', '४ बाघ, १६ बाख्रा', '५ बाघ, २० बाख्रा'],
    answer: 1,
    note: 'नेपालको मौलिक बाघचाल खेल ४ बाघ र २० बाख्राबीच खेलिन्छ।',
  },
  {
    q: 'नेपालको सबैभन्दा ठूलो ताल कुन हो?',
    options: ['फेवा ताल', 'बेगनास ताल', 'रारा ताल', 'तिलिचो ताल'],
    answer: 2,
    note: 'मुगु जिल्लामा अवस्थित रारा ताल नेपालको सबैभन्दा ठूलो ताल हो।',
  },
  {
    q: 'लुम्बिनी प्रदेशको स्थायी राजधानी कहाँ तोकिएको छ?',
    options: ['बुटवल', 'देउखुरी (दाङ)', 'भैरहवा', 'नेपालगञ्ज'],
    answer: 1,
    note: 'दाङको देउखुरी क्षेत्रलाई लुम्बिनी प्रदेशको स्थायी राजधानी तोकिएको छ।',
  },
];

export function NepaliQuizGame() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[index];

  const handleSelect = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.answer) setScore((s) => s + 1);
  };

  const nextQuestion = () => {
    if (index + 1 >= QUESTIONS.length) setFinished(true);
    else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const reset = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="border border-neutral-200 bg-neutral-50 p-8 text-center max-w-2xl mx-auto">
        <Trophy className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-[#141414]">क्विज पूरा भयो!</h2>
        <p className="text-lg font-semibold text-[#c81e1e] mt-2">
          तपाईंको स्कोर: {score} / {QUESTIONS.length}
        </p>
        <p className="text-sm text-neutral-600 mt-1 mb-5">
          {score >= 7
            ? 'अत्यन्त उत्कृष्ट! नेपालको भूगोल र संस्कृतिमा तपाईंको गहिरो ज्ञान छ।'
            : score >= 4
            ? 'राम्रो प्रयास! फेरि खेलेर अझ राम्रो स्कोर बनाउनुहोस्।'
            : 'फेरि प्रयास गर्नुहोस् र रमाइलो तरिकाले सामान्य ज्ञान बढाउनुहोस्!'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 bg-[#141414] text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>फेरि खेल्नुहोस्</span>
        </button>
      </div>
    );
  }

  return (
    <div className="border border-neutral-200 bg-neutral-50 p-5 md:p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 border-b border-neutral-200 pb-3 mb-4">
        <span>प्रश्न {index + 1} / {QUESTIONS.length}</span>
        <span className="text-[#c81e1e]">स्कोर: {score}</span>
      </div>

      <h2 className="text-lg md:text-xl font-bold text-[#141414] mb-4">{current.q}</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        {current.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isCorrect = idx === current.answer;
          let cls = 'bg-white border-neutral-300 hover:border-[#141414] text-[#141414]';
          if (selected !== null) {
            if (isCorrect) cls = 'bg-emerald-50 border-emerald-600 text-emerald-900';
            else if (isPicked) cls = 'bg-red-50 border-red-600 text-red-900';
            else cls = 'bg-neutral-100 border-neutral-200 text-neutral-500';
          }
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`p-3.5 text-left border-2 text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${cls}`}
            >
              <span>{opt}</span>
              {selected !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              {selected !== null && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-red-600 shrink-0" />}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="bg-white border border-neutral-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-neutral-700 flex-1">{current.note}</p>
          <button
            type="button"
            onClick={nextQuestion}
            className="bg-[#c81e1e] hover:bg-[#9b1616] text-white px-4 py-2 text-sm font-semibold cursor-pointer shrink-0"
          >
            {index + 1 >= QUESTIONS.length ? 'नतिजा हेर्नुहोस्' : 'अर्को प्रश्न →'}
          </button>
        </div>
      )}
    </div>
  );
}
