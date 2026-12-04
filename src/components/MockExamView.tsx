import React, { useState, useEffect } from 'react'
import {
  Clock,
  Play,
  Zap,
  Target,
  Sliders,
  Award,
  ChevronRight,
  BookOpen
} from 'lucide-react'
import type { Subject, Question } from '../types'
import { fetchSubjects, fetchQuestionsBySubject, fetchAllQuestions } from '../services/dataLoader'
import { MockExamSession } from './MockExamSession'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

const READY_SUBJECTS = new Set(['kb-major', 'ka-analysis', 'ka-english', 'ka-civil', 'kb-teaching', 'kb-law'])

const OFFICIAL_BLUEPRINT_EXAMS = [
  {
    id: 'official-part-a',
    title: 'จำลองสอบ ภาค ก เต็มรูปแบบ',
    subtitle: 'คิดวิเคราะห์ 100 • อังกฤษ 50 • ข้าราชการที่ดี 50',
    badge: 'ภาค ก เต็ม 200 คะแนน',
    timeMinutes: 180,
    color: 'blue',
    sections: [
      { subjectId: 'ka-analysis', count: 100 },
      { subjectId: 'ka-english', count: 50 },
      { subjectId: 'ka-civil', count: 50 }
    ]
  },
  {
    id: 'official-part-b',
    title: 'จำลองสอบ ภาค ข เต็มรูปแบบ',
    subtitle: 'วิชาเอก 100 • การจัดการเรียนการสอน 75 • กม.และปฏิรูปฯ 25',
    badge: 'ภาค ข เต็ม 200 คะแนน',
    timeMinutes: 180,
    color: 'emerald',
    sections: [
      { subjectId: 'kb-major', count: 100 },
      { subjectId: 'kb-teaching', count: 75 },
      { subjectId: 'kb-law', count: 25 }
    ]
  }
] as const

const MOCK_EXAM_SETS_2569 = [
  {
    id: 'g1-th1',
    subjectId: 'ka-analysis',
    topic: 'ข้อสอบเสมือนจริง ก1 ภาษาไทย ชุดที่ 1 (50 ข้อ)',
    title: 'ก1 ภาษาไทย ชุดที่ 1 (รอบทั่วไป)',
    badge: 'ภาค ก1',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'violet'
  },
  {
    id: 'g1-th2',
    subjectId: 'ka-analysis',
    topic: 'ข้อสอบเสมือนจริง ก1 ภาษาไทย ชุดที่ 2 (50 ข้อ)',
    title: 'ก1 ภาษาไทย ชุดที่ 2 (รอบทั่วไป)',
    badge: 'ภาค ก1',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'violet'
  },
  {
    id: 'g1-m1',
    subjectId: 'ka-analysis',
    topic: 'ข้อสอบเสมือนจริง คณิต-เหตุผล ชุดที่ 1',
    title: 'ก1.2-1.3 คณิต-เหตุผล ชุดที่ 1',
    badge: 'คณิต ก1',
    questionsCount: 38,
    timeMinutes: 60,
    accent: 'sky'
  },
  {
    id: 'g1-m2',
    subjectId: 'ka-analysis',
    topic: 'ข้อสอบเสมือนจริง คณิต-เหตุผล ชุดที่ 2',
    title: 'ก1.2-1.3 คณิต-เหตุผล ชุดที่ 2',
    badge: 'คณิต ก1',
    questionsCount: 34,
    timeMinutes: 50,
    accent: 'sky'
  },
  {
    id: 'g1-m3',
    subjectId: 'ka-analysis',
    topic: 'ข้อสอบเสมือนจริง คณิต-เหตุผล ชุดที่ 3',
    title: 'ก1.2-1.3 คณิต-เหตุผล ชุดที่ 3',
    badge: 'คณิต ก1',
    questionsCount: 25,
    timeMinutes: 40,
    accent: 'sky'
  },
  {
    id: 'g1-m4',
    subjectId: 'ka-analysis',
    topic: 'ข้อสอบเสมือนจริง คณิต-เหตุผล ชุดที่ 4',
    title: 'ก1.2-1.3 คณิต-เหตุผล ชุดที่ 4',
    badge: 'คณิต ก1',
    questionsCount: 24,
    timeMinutes: 40,
    accent: 'sky'
  },
  {
    id: 'g1-m5',
    subjectId: 'ka-analysis',
    topic: 'ข้อสอบเสมือนจริง คณิต-เหตุผล ชุดที่ 5 (FINAL)',
    title: 'ก1.2-1.3 คณิต-เหตุผล ชุดที่ 5 (FINAL)',
    badge: 'คณิต ก1',
    questionsCount: 35,
    timeMinutes: 50,
    accent: 'sky'
  },
  {
    id: 'g2-en1',
    subjectId: 'ka-english',
    topic: 'ข้อสอบเสมือนจริง ก2 ภาษาอังกฤษ 2026 ชุดที่ 1 (50 ข้อ)',
    title: 'ก2 ภาษาอังกฤษ 2026 ชุดที่ 1',
    badge: 'ภาค ก2',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'rose'
  },
  {
    id: 'g2-en2',
    subjectId: 'ka-english',
    topic: 'ข้อสอบเสมือนจริง ก2 ภาษาอังกฤษ 2026 ชุดที่ 2 (50 ข้อ)',
    title: 'ก2 ภาษาอังกฤษ 2026 ชุดที่ 2',
    badge: 'ภาค ก2',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'rose'
  },
  {
    id: 'g2-sp1',
    subjectId: 'ka-english',
    topic: 'ข้อสอบเสมือนจริง ก2 ภาษาอังกฤษ รอบพิเศษ ชุดที่ 1 (50 ข้อ)',
    title: 'ก2 ภาษาอังกฤษ รอบพิเศษ ชุดที่ 1',
    badge: 'ภาค ก2',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'amber'
  },
  {
    id: 'g2-sp2',
    subjectId: 'ka-english',
    topic: 'ข้อสอบเสมือนจริง ก2 ภาษาอังกฤษ รอบพิเศษ ชุดที่ 2 (50 ข้อ)',
    title: 'ก2 ภาษาอังกฤษ รอบพิเศษ ชุดที่ 2',
    badge: 'ภาค ก2',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'amber'
  },
  {
    id: 'g3-s1',
    subjectId: 'ka-civil',
    topic: 'ข้อสอบเสมือนจริง ก3 ชุด 1 (50 ข้อ)',
    title: 'ก3 ชุด 1: ข้าราชการที่ดี',
    badge: 'ภาค ก3',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'blue'
  },
  {
    id: 'g3-s2',
    subjectId: 'ka-civil',
    topic: 'ข้อสอบเสมือนจริง ก3 ชุด 2 (ยำรวมมิตร)',
    title: 'ก3 ชุด 2: ยำรวมมิตร',
    badge: 'ภาค ก3',
    questionsCount: 50,
    timeMinutes: 60,
    accent: 'indigo'
  },
  {
    id: 'g3-s3',
    subjectId: 'ka-civil',
    topic: 'ข้อสอบเสมือนจริง ก3 ชุด 3 (เรียงความ)',
    title: 'ก3 ชุด 3: เรียงความ (6–8 ตัวเลือก)',
    badge: 'ภาค ก3',
    questionsCount: 20,
    timeMinutes: 60,
    accent: 'purple'
  },
  {
    id: 'k3-s1',
    subjectId: 'kb-law',
    topic: 'ข้อสอบเสมือนจริง ข3 ชุด 1 (ออเดิร์ฟ)',
    title: 'ข3 ชุด 1: ออเดิร์ฟ กม.การศึกษาฯ',
    badge: 'ภาค ข3',
    questionsCount: 25,
    timeMinutes: 30,
    accent: 'emerald'
  },
  {
    id: 'k3-s2',
    subjectId: 'kb-law',
    topic: 'ข้อสอบเสมือนจริง ข3 ชุด 2 (ผัดผักรวมมิตร)',
    title: 'ข3 ชุด 2: ผัดผักรวมมิตร กม.การศึกษาฯ',
    badge: 'ภาค ข3',
    questionsCount: 25,
    timeMinutes: 30,
    accent: 'teal'
  },
  {
    id: 'k3-s3',
    subjectId: 'kb-law',
    topic: 'ข้อสอบเสมือนจริง ข3 ชุด 3 (เรียงความสั้น)',
    title: 'ข3 ชุด 3: เรียงความสั้น (6–9 ตัวเลือก)',
    badge: 'ภาค ข3',
    questionsCount: 10,
    timeMinutes: 30,
    accent: 'amber'
  }
]

export const MockExamView: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectCounts, setSubjectCounts] = useState<Record<string, number>>({})
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all')
  const [questionCount, setQuestionCount] = useState<number>(20)
  const [timeMinutes, setTimeMinutes] = useState<number>(25)
  const [activePreset, setActivePreset] = useState<'quick' | 'standard' | 'custom'>('quick')
  const [isLoading, setIsLoading] = useState(false)
  const [activeSession, setActiveSession] = useState<{
    title: string
    questions: Question[]
    timeMinutes: number
  } | null>(null)

  // Live query recent mock exams
  const recentMocks = useLiveQuery(async () => {
    return await db.examHistory
      .where('mode')
      .equals('mock')
      .reverse()
      .limit(3)
      .toArray()
  }, [])

  useEffect(() => {
    fetchSubjects().then(async (list) => {
      setSubjects(list)
      const counts: Record<string, number> = {}
      for (const s of list) {
        try {
          const qs = await fetchQuestionsBySubject(s.id)
          counts[s.id] = qs.length
        } catch {
          counts[s.id] = 0
        }
      }
      setSubjectCounts(counts)
    })
  }, [])

  const handleStartBlueprintExam = async (blueprint: (typeof OFFICIAL_BLUEPRINT_EXAMS)[number]) => {
    setIsLoading(true)
    try {
      const assembled: Question[] = []
      for (const sec of blueprint.sections) {
        const pool = await fetchQuestionsBySubject(sec.subjectId)
        const shuffled = [...pool]
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          const tmp = shuffled[i]
          shuffled[i] = shuffled[j]
          shuffled[j] = tmp
        }
        assembled.push(...shuffled.slice(0, sec.count))
      }
      if (assembled.length === 0) {
        alert('ไม่พบข้อสอบสำหรับชุดจำลองสอบนี้')
        setIsLoading(false)
        return
      }
      setActiveSession({
        title: `${blueprint.title} (${assembled.length} ข้อ)`,
        questions: assembled,
        timeMinutes: blueprint.timeMinutes
      })
    } catch (err) {
      console.error(err)
      alert('เกิดข้อผิดพลาดในการสร้างชุดข้อสอบ')
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartMockSet2569 = async (setInfo: (typeof MOCK_EXAM_SETS_2569)[number]) => {
    setIsLoading(true)
    try {
      const allInSubject = await fetchQuestionsBySubject(setInfo.subjectId)
      const setQuestions = allInSubject.filter((q) => q.topic === setInfo.topic)
      if (setQuestions.length === 0) {
        alert('ไม่พบข้อสอบในชุดนี้')
        setIsLoading(false)
        return
      }
      setActiveSession({
        title: `ข้อสอบเสมือนจริง 2569 • ${setInfo.title}`,
        questions: setQuestions,
        timeMinutes: setInfo.timeMinutes
      })
    } catch (err) {
      console.error(err)
      alert('เกิดข้อผิดพลาดในการโหลดชุดข้อสอบ')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectPreset = (preset: 'quick' | 'standard' | 'custom') => {
    setActivePreset(preset)
    if (preset === 'quick') {
      setSelectedSubjectId('all')
      setQuestionCount(20)
      setTimeMinutes(25)
    } else if (preset === 'standard') {
      setSelectedSubjectId('all')
      setQuestionCount(50)
      setTimeMinutes(60)
    }
  }

  const handleStartExam = async () => {
    setIsLoading(true)
    try {
      let pool: Question[] = []
      let title = 'จำลองสอบรวมทุกวิชา'

      if (selectedSubjectId !== 'all' && !READY_SUBJECTS.has(selectedSubjectId)) {
        const subj = subjects.find((s) => s.id === selectedSubjectId)
        alert(
          `🔒 หมวดวิชา "${subj?.name || ''}" ยังไม่พร้อมสำหรับการจำลองสอบจริงครับ (อยู่ระหว่างจัดทำคลังข้อสอบ)\n\n✨ แนะนำให้เลือกฝึกจาก 6 หมวดที่พร้อมแล้ว ได้แก่ ภาค ก ครบทั้ง 3 วิชา ("การคิดวิเคราะห์", "ภาษาอังกฤษ", "ข้าราชการที่ดี") รวมถึง "การจัดการเรียนการสอน", "กฎหมายการศึกษาฯ" หรือ "วิชาเอก (วิทยาศาสตร์)" ครับ!`
        )
        setIsLoading(false)
        return
      }

      if (selectedSubjectId === 'all') {
        const allQs = await fetchAllQuestions()
        pool = allQs.filter((q) => READY_SUBJECTS.has(q.subject))
      } else {
        const subj = subjects.find((s) => s.id === selectedSubjectId)
        title = `จำลองสอบ: ${subj?.name || 'รายวิชา'}`
        pool = await fetchQuestionsBySubject(selectedSubjectId)
      }

      if (pool.length === 0) {
        alert('ไม่พบข้อสอบในหมวดที่เลือก')
        setIsLoading(false)
        return
      }

      // Shuffle thoroughly
      const prepared = [...pool].sort(() => Math.random() - 0.5)

      // Slice to question count
      const finalQuestions =
        questionCount > 0 && questionCount < prepared.length
          ? prepared.slice(0, questionCount)
          : prepared

      setActiveSession({
        title,
        questions: finalQuestions,
        timeMinutes
      })
    } catch (err) {
      console.error(err)
      alert('เกิดข้อผิดพลาดในการโหลดข้อสอบ')
    } finally {
      setIsLoading(false)
    }
  }

  if (activeSession) {
    return (
      <MockExamSession
        title={activeSession.title}
        questions={activeSession.questions}
        timeLimitMinutes={activeSession.timeMinutes}
        onFinish={() => setActiveSession(null)}
      />
    )
  }

  return (
    <div className="max-w-md mx-auto px-4 py-5 pb-28 flex flex-col gap-5 animate-fade-in">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
          <h2 className="text-xl font-bold text-slate-800">ห้องจำลองสอบจริง</h2>
        </div>
        <p className="text-xs text-slate-500">
          จับเวลานับถอยหลัง ปักหมุดทบทวน และสรุปคะแนนแยกวิชาหลังส่ง
        </p>
      </div>

      {/* Official OBEC Blueprint Full-Exam Modes (Part ก 200 & Part ข 200) */}
      <div className="bg-white rounded-3xl p-4 border border-blue-200/90 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <span>🏆</span>
              <span>จำลองสอบเต็มชุดตามเกณฑ์ สพฐ.</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              สุ่มข้อสอบตามสัดส่วนคะแนนจริง (ผ่านเกณฑ์ 60% ทุกภาค)
            </p>
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200 shrink-0">
            200 ข้อ/ภาค
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {OFFICIAL_BLUEPRINT_EXAMS.map((bp) => (
            <button
              key={bp.id}
              type="button"
              disabled={isLoading}
              onClick={() => handleStartBlueprintExam(bp)}
              className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-all active:scale-[0.99] ${
                bp.color === 'blue'
                  ? 'border-blue-200 bg-gradient-to-r from-blue-50/80 to-indigo-50/40 hover:border-blue-400'
                  : 'border-emerald-200 bg-gradient-to-r from-emerald-50/80 to-teal-50/40 hover:border-emerald-400'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      bp.color === 'blue'
                        ? 'bg-blue-600 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {bp.badge}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    200 ข้อ • {bp.timeMinutes} นาที
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-800 block">{bp.title}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">{bp.subtitle}</span>
              </div>

              <div
                className={`shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-white text-[11px] font-bold shadow-xs ${
                  bp.color === 'blue' ? 'bg-blue-600' : 'bg-emerald-600'
                }`}
              >
                <Play className="w-3 h-3 fill-current" />
                <span>สอบจริง</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Dedicated 2569 Mock Exam Sets */}
      <div className="bg-white rounded-3xl p-4 border border-indigo-200/80 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <span>📋</span>
              <span>ข้อสอบเสมือนจริง ปี 2569 ({MOCK_EXAM_SETS_2569.length} ชุด)</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              ทำครบชุดตามลำดับจริง พร้อมจับเวลาตามเกณฑ์สอบ สพฐ.
            </p>
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200 shrink-0">
            {MOCK_EXAM_SETS_2569.reduce((sum, s) => sum + s.questionsCount, 0)} ข้อ
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {MOCK_EXAM_SETS_2569.map((setItem) => (
            <button
              key={setItem.id}
              type="button"
              disabled={isLoading}
              onClick={() => handleStartMockSet2569(setItem)}
              className="w-full p-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-indigo-50/60 hover:border-indigo-300 text-left flex items-center justify-between gap-2 transition-all active:scale-[0.99]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      setItem.subjectId === 'ka-analysis'
                        ? setItem.badge.includes('คณิต')
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-violet-100 text-violet-700'
                        : setItem.subjectId === 'ka-english'
                        ? 'bg-rose-100 text-rose-700'
                        : setItem.subjectId === 'ka-civil'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {setItem.badge}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {setItem.questionsCount} ข้อ • {setItem.timeMinutes} นาที
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-800 block truncate">
                  {setItem.title}
                </span>
              </div>

              <div className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold shadow-xs">
                <Play className="w-3 h-3 fill-current" />
                <span>เริ่มสอบ</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Preset Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Quick Mock */}
        <button
          type="button"
          onClick={() => handleSelectPreset('quick')}
          className={`p-4 rounded-3xl border text-left transition-all flex flex-col justify-between min-h-[120px] active:scale-[0.98] ${
            activePreset === 'quick'
              ? 'border-blue-600 bg-blue-50/90 text-blue-900 shadow-sm ring-2 ring-blue-500'
              : 'border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700'
          }`}
        >
          <div className="w-9 h-9 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h3 className="text-sm font-bold">จำลองสอบด่วน</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">20 ข้อ • 25 นาที</p>
          </div>
        </button>

        {/* Standard Mock */}
        <button
          type="button"
          onClick={() => handleSelectPreset('standard')}
          className={`p-4 rounded-3xl border text-left transition-all flex flex-col justify-between min-h-[120px] active:scale-[0.98] ${
            activePreset === 'standard'
              ? 'border-indigo-600 bg-indigo-50/90 text-indigo-900 shadow-sm ring-2 ring-indigo-500'
              : 'border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700'
          }`}
        >
          <div className="w-9 h-9 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold">จำลองมาตรฐาน</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">50 ข้อ • 60 นาที</p>
          </div>
        </button>
      </div>

      {/* Custom Option Button */}
      <button
        type="button"
        onClick={() => handleSelectPreset('custom')}
        className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between active:scale-[0.99] ${
          activePreset === 'custom'
            ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-sm ring-2 ring-purple-500 font-bold'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold block">กำหนดจำนวนข้อและเวลาเอง (Custom)</span>
            <span className="text-[10px] text-slate-400 block">เลือกวิชา จำนวนข้อ และเวลาได้ตามใจชอบ</span>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400" />
      </button>

      {/* Custom Options Panel (if custom selected) */}
      {activePreset === 'custom' && (
        <div className="bg-white rounded-3xl p-5 border border-purple-200/80 shadow-sm flex flex-col gap-4 animate-fade-in">
          {/* Subject Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-purple-600" />
              <span>หมวดวิชาที่ต้องการสอบ</span>
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">รวมทุกหมวดวิชา (ภาค ก + ภาค ข)</option>
              <optgroup label="ภาค ก">
                {subjects
                  .filter((s) => s.part === 'ก')
                  .map((s) => {
                    const ready = READY_SUBJECTS.has(s.id)
                    const cnt = subjectCounts[s.id] || 0
                    return (
                      <option key={s.id} value={s.id}>
                        {ready
                          ? `✨ ภาค ก: ${s.name} (พร้อมสอบ ${cnt.toLocaleString()} ข้อ)`
                          : `🔒 ภาค ก: ${s.name} (เร็วๆ นี้)`}
                      </option>
                    )
                  })}
              </optgroup>
              <optgroup label="ภาค ข">
                {subjects
                  .filter((s) => s.part === 'ข')
                  .map((s) => {
                    const ready = READY_SUBJECTS.has(s.id)
                    const cnt = subjectCounts[s.id] || 0
                    return (
                      <option key={s.id} value={s.id}>
                        {ready
                          ? `✨ ภาค ข: ${s.name} (พร้อมสอบ ${cnt.toLocaleString()} ข้อ)`
                          : `🔒 ภาค ข: ${s.name} (เร็วๆ นี้)`}
                      </option>
                    )
                  })}
              </optgroup>
            </select>
          </div>

          {/* Question Count */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">จำนวนข้อสอบ</label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 20, 30, 50].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    questionCount === cnt
                      ? 'border-purple-600 bg-purple-50 text-purple-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {cnt} ข้อ
                </button>
              ))}
            </div>
          </div>

          {/* Time Limit */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              <span>เวลาสอบ</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 25, 45, 60].map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setTimeMinutes(min)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    timeMinutes === min
                      ? 'border-purple-600 bg-purple-50 text-purple-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {min} นาที
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Start Exam Button */}
      <button
        onClick={handleStartExam}
        disabled={isLoading}
        className="w-full py-4 px-4 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold text-base shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all"
      >
        <Play className="w-5 h-5 fill-current" />
        <span>{isLoading ? 'กำลังโหลดข้อสอบ...' : `เริ่มจำลองสอบ (${questionCount} ข้อ / ${timeMinutes} นาที)`}</span>
      </button>

      {/* Recent Mock Exam History Card */}
      {recentMocks && recentMocks.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              <span>ประวัติการจำลองสอบล่าสุด</span>
            </h3>
            <span className="text-[10px] text-slate-400">3 ครั้งล่าสุด</span>
          </div>

          <div className="flex flex-col gap-2">
            {recentMocks.map((h) => {
              const dateStr = new Date(h.date).toLocaleDateString('th-TH', {
                month: 'short',
                day: 'numeric'
              })
              const isPass = h.percentage >= 60

              return (
                <div
                  key={h.id}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800">
                      {h.score} / {h.totalQuestions} ข้อ ({h.percentage}%)
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {dateStr} • ใช้เวลา {Math.floor(h.timeSpentSeconds / 60)} นาที
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isPass ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {isPass ? 'ผ่านเกณฑ์' : 'ไม่ผ่าน'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
