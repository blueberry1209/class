import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Printer, Trash2, UserPlus, Layout, Sparkles, Smile, Star, Heart, Download, Loader2, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';

// Types
interface Student {
  id: string;
  name: string;
}

interface Seat {
  id: number;
  row: number;
  col: number;
  label: string;
}

// Constants for the layout
// Assuming a 6x5 grid for "Mirae Areum Sil" as a default, 
// but we can make it look like a performance hall with a slight curve.
const ROWS = 5;
const COLS = 6;

export default function App() {
  const [inputText, setInputText] = useState('');
  const [grade, setGrade] = useState('');
  const [classNum, setClassNum] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);

  // Process input text into student list
  const handleAddStudents = () => {
    const names = inputText
      .split(/[\n,]+/)
      .map(n => n.trim())
      .filter(n => n !== '');
    
    const newStudents = names.map((name, index) => ({
      id: `${Date.now()}-${index}`,
      name
    }));

    setStudents(prev => [...prev, ...newStudents]);
    setInputText('');
  };

  const clearStudents = () => {
    if (confirm('모든 학생 명단을 삭제하시겠습니까?')) {
      setStudents([]);
    }
  };

  // Sort students alphabetically (가나다순)
  const sortedStudents = useMemo(() => {
    return [...students].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }, [students]);

  // Generate seats layout
  const seats = useMemo(() => {
    const s: Seat[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const seatNumber = r * COLS + c + 1;
        s.push({
          id: r * COLS + c,
          row: r,
          col: c,
          label: `${seatNumber}`
        });
      }
    }
    return s;
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleSaveImage = async () => {
    if (chartRef.current === null) return;
    
    setIsSaving(true);
    try {
      // Give a tiny bit of time for any pending renders
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: chartRef.current.offsetWidth,
        height: chartRef.current.offsetHeight,
        onclone: (clonedDoc) => {
          // Find the chart in the cloned document using the ID
          const clonedChart = clonedDoc.getElementById('seating-chart-container');
          if (clonedChart) {
            clonedChart.style.transform = 'none';
            clonedChart.style.animation = 'none';
            clonedChart.style.transition = 'none';
          }
        }
      });
      
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      const fileName = `${grade || ''}${grade ? '학년' : ''}${classNum || ''}${classNum ? '반' : ''}_자리표_${new Date().getTime()}.png`;
      
      link.download = fileName;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('이미지 저장 중 오류 발생:', err);
      alert('이미지 저장에 실패했습니다. 브라우저의 "인쇄" 기능을 통해 PDF로 저장하거나, 화면을 캡처해 주세요.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8">
      {/* Header - No Print */}
      <header className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-center mb-8 no-print gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-500 rounded-2xl shadow-lg shadow-sky-200">
            <Layout className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-sky-600 tracking-tight">
            미래아름실 학생 자리표
          </h1>
        </div>

        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSaveImage}
            disabled={students.length === 0 || isSaving}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 text-white font-bold py-3 px-6 rounded-2xl shadow-lg transition-all flex items-center gap-2 border-2 border-white"
          >
            {isSaving ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Download size={20} />
            )}
            <span>이미지 저장</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePrint}
            disabled={students.length === 0}
            className="bg-sky-500 hover:bg-sky-600 disabled:bg-slate-300 text-white font-bold py-3 px-6 rounded-2xl shadow-lg transition-all flex items-center gap-2 border-2 border-white"
          >
            <FileText size={20} />
            <span>PDF 저장/인쇄</span>
          </motion.button>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Section - No Print */}
        <section className="lg:col-span-4 space-y-6 no-print">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="bg-white p-6 rounded-3xl shadow-xl border border-sky-100"
          >
            <div className="flex items-center gap-2 mb-4 text-sky-600">
              <UserPlus size={20} />
              <h2 className="text-lg font-bold">정보 입력</h2>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-xs text-sky-600 font-bold ml-1">학년</label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="예: 1"
                  className="w-full p-3 rounded-xl border-2 border-sky-50 focus:border-sky-300 outline-none text-base"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-sky-600 font-bold ml-1">반</label>
                <input
                  type="text"
                  value={classNum}
                  onChange={(e) => setClassNum(e.target.value)}
                  placeholder="예: 3"
                  className="w-full p-3 rounded-xl border-2 border-sky-50 focus:border-sky-300 outline-none text-base"
                />
              </div>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="학생 이름을 입력하세요 (줄바꿈이나 쉼표로 구분)"
              className="w-full h-40 p-4 rounded-2xl border-2 border-sky-50 focus:border-sky-300 focus:ring-0 outline-none transition-all resize-none text-base"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={handleAddStudents}
                className="flex-1 bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 px-4 rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <Sparkles size={18} />
                명단 추가
              </button>
              <button
                onClick={clearStudents}
                className="bg-rose-50 hover:bg-rose-100 text-rose-500 p-3 rounded-2xl transition-colors"
                title="전체 삭제"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-xl border border-sky-100"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-sky-600">
                <Users size={20} />
                <h2 className="text-lg font-bold">현재 명단 ({students.length}명)</h2>
              </div>
            </div>
            <div className="max-h-60 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              {sortedStudents.length === 0 ? (
                <p className="text-slate-400 text-center py-8">학생을 추가해주세요!</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {sortedStudents.map((s) => (
                    <span key={s.id} className="bg-sky-50 text-sky-700 px-3 py-1 rounded-full text-xs border border-sky-100 font-medium">
                      {s.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

        </section>

        {/* Seating Chart Section */}
        <section className="lg:col-span-8">
          <motion.div 
            ref={chartRef}
            id="seating-chart-container"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl border-4 border-sky-100 relative overflow-hidden print:shadow-none print:border-0 print:p-0"
          >
            {/* Cute Background Elements - No Print */}
            <div className="absolute top-4 left-4 text-sky-200 no-print">
              <Smile size={48} strokeWidth={1} />
            </div>
            <div className="absolute bottom-4 right-4 text-sky-200 no-print">
              <Star size={48} strokeWidth={1} />
            </div>
            <div className="absolute top-1/2 -right-4 text-sky-100 no-print">
              <Heart size={64} strokeWidth={1} />
            </div>

            {/* Stage Area (Smart TV) */}
            <div className="mb-12 flex flex-col items-center">
              <div className="mb-6 text-sky-600 text-2xl font-bold">
                {grade ? `${grade}학년 ` : ''}{classNum ? `${classNum}반 ` : ''}자리배치 안내
              </div>
              <div className="w-3/4 h-12 bg-sky-500 rounded-b-[3rem] flex items-center justify-center shadow-lg relative">
                <span className="text-white font-bold text-xl tracking-tight">스마트 TV</span>
                <div className="absolute -bottom-2 left-1/4 w-2 h-2 bg-sky-300 rounded-full animate-pulse" />
                <div className="absolute -bottom-2 right-1/4 w-2 h-2 bg-sky-300 rounded-full animate-pulse delay-75" />
              </div>
            </div>

            {/* Seats Grid */}
            <div className="flex flex-col gap-4 items-center">
              {[...Array(ROWS)].map((_, r) => (
                <div 
                  key={r} 
                  className="flex gap-3 md:gap-4 justify-center"
                  style={{ 
                    marginTop: r > 0 ? `${r * 2}px` : '0'
                  }}
                >
                  {[...Array(COLS)].map((_, c) => {
                    const idx = r * COLS + c;
                    const seat = seats[idx];
                    const student = sortedStudents[idx];
                    
                    // Calculate horizontal offset for curve
                    const center = (COLS - 1) / 2;
                    const offset = Math.pow(Math.abs(c - center), 2) * 2;
                    
                    // Add extra margin for gaps between sections (2-2-2 layout)
                    const extraMargin = (c === 2 || c === 4) ? 'ml-6 md:ml-10' : '';
                    
                    return (
                      <motion.div
                        key={seat.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.01 }}
                        style={{ transform: `translateY(${offset}px)` }}
                        className={`
                          w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex flex-col items-center justify-center p-1 relative ${extraMargin}
                          ${student 
                            ? 'bg-sky-100 border-2 border-sky-300 shadow-md seat-card' 
                            : 'bg-slate-50 border-2 border-dashed border-slate-200 opacity-50'}
                        `}
                      >
                        <span className="absolute top-1 left-1.5 text-[8px] md:text-[10px] font-bold text-sky-400/60 font-mono">
                          {seat.label}
                        </span>
                        
                        {student ? (
                          <div className="flex flex-col items-center justify-center h-full">
                            <span className="text-sm md:text-base font-bold text-sky-800 break-all text-center leading-tight">
                              {student.name}
                            </span>
                          </div>
                        ) : (
                          <div className="w-3 h-3 rounded-full bg-slate-200" />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
          
        </section>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #bae6fd;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #7dd3fc;
        }
      `}</style>
    </div>
  );
}
