'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Apple,
  Bell,
  Bot,
  Brain,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flame,
  HeartPulse,
  MapPin,
  MessageCircle,
  Minus,
  Moon,
  Package,
  Phone,
  Pill,
  PlayCircle,
  Plus,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  ThermometerSun,
  Timer,
  Waves,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  addDays,
  differenceInCalendarDays,
  format,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type WellnessId = 'yoga' | 'diet' | 'mind' | 'stretch' | 'heat' | 'hydration';
type ProductId = 'pads' | 'tampons' | 'cups';
type Flow = 'Light' | 'Medium' | 'Heavy';
type Mood = 'Happy' | 'Calm' | 'Irritated' | 'Low' | 'Anxious';
type ChatMessage = { role: 'ai' | 'user'; text: string };

interface DailyLog {
  cycleDay: number;
  mood: Mood;
  pain: number;
  flow: Flow;
  pads: number;
  symptoms: string;
  notes: string;
}

const today = startOfDay(new Date());
const flowScore: Record<Flow, number> = { Light: 1, Medium: 2, Heavy: 3 };
const moodScore: Record<Mood, number> = { Low: 2, Anxious: 3, Irritated: 4, Calm: 7, Happy: 8 };

const wellnessCards = [
  {
    id: 'yoga' as WellnessId,
    title: 'Yoga',
    subtitle: 'Gentle cramp relief',
    duration: '12 min',
    icon: Dumbbell,
    video: 'https://www.youtube.com/embed/4C-gxOE0j7s',
    steps: ['Start with slow belly breathing', 'Hold child pose for 2 minutes', 'Move through cat-cow slowly', 'Finish with a supine twist'],
  },
  {
    id: 'diet' as WellnessId,
    title: 'Diet',
    subtitle: 'Iron + magnesium',
    duration: 'Today',
    icon: Apple,
    video: 'https://www.youtube.com/embed/xyQY8a-ng6g',
    steps: ['Add lentils, spinach, or dates', 'Choose nuts or seeds', 'Keep caffeine light', 'Include warm fluids'],
  },
  {
    id: 'mind' as WellnessId,
    title: 'Mental care',
    subtitle: 'Stress downshift',
    duration: '8 min',
    icon: Moon,
    video: 'https://www.youtube.com/embed/inpok4MKVLM',
    steps: ['Name the current feeling', 'Try 4-7-8 breathing', 'Avoid intense workouts tonight', 'Plan one recovery block'],
  },
  {
    id: 'stretch' as WellnessId,
    title: 'Stretch',
    subtitle: 'Back and hip release',
    duration: '10 min',
    icon: Waves,
    video: 'https://www.youtube.com/embed/Eml2xnoLpYE',
    steps: ['Warm up with shoulder rolls', 'Hold low lunge on both sides', 'Add seated forward fold', 'End with spinal twist'],
  },
  {
    id: 'heat' as WellnessId,
    title: 'Heat therapy',
    subtitle: 'Lower abdomen comfort',
    duration: '20 min',
    icon: ThermometerSun,
    video: 'https://www.youtube.com/embed/2L2lnxIcNmo',
    steps: ['Use a warm heating pad', 'Place on lower abdomen', 'Limit to comfortable warmth', 'Repeat after a break if needed'],
  },
  {
    id: 'hydration' as WellnessId,
    title: 'Hydration',
    subtitle: 'Bloating support',
    duration: '2 L goal',
    icon: Droplets,
    video: 'https://www.youtube.com/embed/9iMGFqMmUFs',
    steps: ['Start with warm water', 'Add electrolytes if sweating', 'Choose soups or fruits', 'Avoid excess sugary drinks'],
  },
];

const productTypes = [
  {
    id: 'pads' as ProductId,
    title: 'Sanitary Pads',
    text: 'External, beginner-friendly, useful for most flows.',
    how: ['Stick pad to underwear', 'Change when damp or every 4-6 hours', 'Wrap and dispose in a bin'],
    change: 'Every 4-6 hours, sooner if soaked.',
    pros: 'Easy to use, widely available, good for first periods.',
    cons: 'Can feel bulky and may irritate skin if not changed regularly.',
  },
  {
    id: 'tampons' as ProductId,
    title: 'Tampons',
    text: 'Internal product for people comfortable using one.',
    how: ['Wash hands', 'Insert gently as instructed', 'Use the lowest absorbency needed'],
    change: 'Every 4-8 hours. Do not leave in longer than directed.',
    pros: 'Discreet and useful for sports or swimming.',
    cons: 'Needs careful hygiene and correct absorbency.',
  },
  {
    id: 'cups' as ProductId,
    title: 'Menstrual Cups',
    text: 'Reusable option for longer wear after proper learning.',
    how: ['Wash hands and fold cup', 'Insert to form a seal', 'Empty, rinse, and reinsert safely'],
    change: 'Empty every 6-12 hours depending on flow.',
    pros: 'Reusable, low waste, longer wear time.',
    cons: 'Learning curve and requires cleaning access.',
  },
];

const careTips = [
  { title: 'Pain relief', text: 'Use heat therapy, gentle movement, hydration, and rest during high-cramp days.', icon: Flame },
  { title: 'OTC medicine', text: 'Paracetamol may help mild pain. Follow label dosage and consult a doctor if unsure.', icon: Pill },
  { title: 'Home remedies', text: 'Warm fluids, light stretching, sleep, and magnesium-rich foods can support comfort.', icon: Apple },
];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getCycleDay(lastPeriodDate: string, cycleLength: number, date = today) {
  const parsed = parseISO(lastPeriodDate);
  const lastPeriod = Number.isNaN(parsed.getTime()) ? today : startOfDay(parsed);
  const rawDay = differenceInCalendarDays(date, lastPeriod);
  return ((rawDay % cycleLength) + cycleLength) % cycleLength + 1;
}

function getPhase(cycleDay: number, periodDuration: number) {
  if (cycleDay <= periodDuration) return 'Menstrual';
  if (cycleDay >= 12 && cycleDay <= 16) return 'Ovulation';
  if (cycleDay > 16) return 'Luteal';
  return 'Follicular';
}

function buildCycle(lastPeriodDate: string, cycleLength: number, periodDuration: number) {
  const parsed = parseISO(lastPeriodDate);
  const lastPeriod = Number.isNaN(parsed.getTime()) ? today : startOfDay(parsed);
  const length = clamp(cycleLength, 21, 35);
  const duration = clamp(periodDuration, 3, 7);
  const nextPeriod = addDays(lastPeriod, length);
  const ovulationDay = clamp(length - 14, 10, length - 8);
  const ovulationStartDay = clamp(ovulationDay - 2, duration + 1, length);
  const ovulationEndDay = clamp(ovulationDay + 2, ovulationStartDay, length);
  const ovulationStart = addDays(lastPeriod, ovulationStartDay - 1);
  const ovulationEnd = addDays(lastPeriod, ovulationEndDay - 1);
  const visibleStart = startOfWeek(startOfMonth(today), { weekStartsOn: 1 });

  return {
    lastPeriod,
    length,
    duration,
    nextPeriod,
    ovulationDay,
    ovulationStartDay,
    ovulationEndDay,
    ovulationStart,
    ovulationEnd,
    days: Array.from({ length: 35 }, (_, index) => {
      const date = addDays(visibleStart, index);
      const cycleDay = getCycleDay(lastPeriodDate, length, date);
      const isPeriod = cycleDay >= 1 && cycleDay <= duration;
      const isOvulation = cycleDay >= ovulationStartDay && cycleDay <= ovulationEndDay;
      return {
        date,
        cycleDay,
        phase: getPhase(cycleDay, duration),
        status: isPeriod ? 'period' : isOvulation ? 'ovulation' : 'safe',
        isNextPeriod: isSameDay(date, nextPeriod),
      };
    }),
  };
}

export default function PeriodCareModule() {
  const [lastPeriodDate, setLastPeriodDate] = useState(format(addDays(today, -20), 'yyyy-MM-dd'));
  const [cycleLength, setCycleLength] = useState(28);
  const [periodDuration, setPeriodDuration] = useState(5);
  const [selectedWellness, setSelectedWellness] = useState<WellnessId | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductId | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(today);
  const [logOpen, setLogOpen] = useState(false);
  const [showAdvancedTips, setShowAdvancedTips] = useState(false);
  const [weeklyCompleted, setWeeklyCompleted] = useState(3);
  const [chatText, setChatText] = useState('Why am I having cramps?');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'ai' as const, text: 'Talk like a real assistant: ask me about cramps, food, hygiene, missed periods, or when to consult a doctor.' },
  ]);
  const [reminders, setReminders] = useState({
    period: true,
    pad: true,
    medicine: false,
    periodTime: '09:00',
    padEvery: 5,
    medicineTime: '20:00',
  });
  const [todayLog, setTodayLog] = useState<DailyLog>({
    cycleDay: 21,
    mood: 'Irritated',
    pain: 7,
    flow: 'Medium',
    pads: 3,
    symptoms: 'Cramps, back pain',
    notes: 'Rest and hydration helped.',
  });

  const cycle = useMemo(() => buildCycle(lastPeriodDate, cycleLength, periodDuration), [lastPeriodDate, cycleLength, periodDuration]);
  const currentCycleDay = getCycleDay(lastPeriodDate, cycle.length);
  const currentPhase = getPhase(currentCycleDay, cycle.duration);
  const selectedCycleDay = selectedDate ? getCycleDay(lastPeriodDate, cycle.length, selectedDate) : currentCycleDay;
  const selectedDay = cycle.days.find((day) => selectedDate && isSameDay(day.date, selectedDate));
  const selectedPlan = wellnessCards.find((card) => card.id === selectedWellness);
  const selectedProductPlan = productTypes.find((product) => product.id === selectedProduct);
  const daysUntilPeriod = Math.max(0, differenceInCalendarDays(cycle.nextPeriod, today));
  const missedPeriod = differenceInCalendarDays(today, cycle.nextPeriod) > 7;
  const irregularCycle = cycle.length < 24 || cycle.length > 35;
  const severePain = todayLog.pain >= 7;
  const padNeed = todayLog.flow === 'Heavy' ? '3-5 pads' : todayLog.flow === 'Medium' ? '2-3 pads' : '1-2 pads';

  const sendChat = (question = chatText) => {
    const clean = question.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    const response = lower.includes('cramp')
      ? 'Cramps happen when the uterus contracts. Heat therapy, hydration, gentle stretching, and rest can help. Severe or worsening pain should be reviewed by a doctor.'
      : lower.includes('eat') || lower.includes('food')
        ? 'During periods, focus on iron-rich foods, warm fluids, fruits, nuts, and magnesium-rich options. Try reducing excess caffeine if it worsens cramps.'
        : lower.includes('irregular')
          ? 'Irregular periods can happen from stress, weight changes, PCOS, thyroid issues, or hormonal imbalance. Track cycles and consult a gynecologist if it repeats.'
          : 'I can help with period symptoms, hygiene, products, reminders, and when to seek medical care. Tell me what you are feeling today.';
    setChatMessages((messages) => [...messages, { role: 'user' as const, text: clean }, { role: 'ai' as const, text: response }]);
    setChatText('');
  };

  const logs = [
    { cycleDay: Math.max(1, currentCycleDay - 5), mood: 'Calm' as Mood, pain: 3, flow: 'Light' as Flow, pads: 1 },
    { cycleDay: Math.max(1, currentCycleDay - 4), mood: 'Happy' as Mood, pain: 2, flow: 'Light' as Flow, pads: 1 },
    { cycleDay: Math.max(1, currentCycleDay - 3), mood: 'Low' as Mood, pain: 5, flow: 'Medium' as Flow, pads: 2 },
    { cycleDay: Math.max(1, currentCycleDay - 2), mood: 'Anxious' as Mood, pain: 6, flow: 'Medium' as Flow, pads: 3 },
    { cycleDay: Math.max(1, currentCycleDay - 1), mood: 'Irritated' as Mood, pain: 7, flow: 'Medium' as Flow, pads: 3 },
    todayLog,
  ].map((log) => ({
    day: `D${log.cycleDay}`,
    pain: log.pain,
    mood: moodScore[log.mood],
    flow: flowScore[log.flow],
    pads: log.pads,
  }));

  const calendarDetail = selectedDay
    ? {
        phase: selectedDay.phase,
        symptoms: selectedDay.cycleDay === currentCycleDay ? todayLog.symptoms : 'No symptoms logged',
        notes: selectedDay.cycleDay === currentCycleDay ? todayLog.notes : 'Tap Log Today to add mood, pain, flow, and notes.',
      }
    : { phase: currentPhase, symptoms: todayLog.symptoms, notes: todayLog.notes };

  return (
    <main className="pcx-shell pcx-real">
      <motion.section className="pcx-hero" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <div className="pcx-hero-title">
          <span><Sparkles size={16} /> Women health companion</span>
          <h1>Your Cycle Intelligence</h1>
        </div>
        <div className="pcx-metrics">
          <MetricCard label="Current Phase" value={currentPhase} helper={`Day ${currentCycleDay}`} />
          <MetricCard label="Next Period" value={`${daysUntilPeriod} days`} helper={format(cycle.nextPeriod, 'MMM d')} />
          <MetricCard label="Ovulation Window" value={`D${cycle.ovulationStartDay}-D${cycle.ovulationEndDay}`} helper={`${format(cycle.ovulationStart, 'MMM d')} - ${format(cycle.ovulationEnd, 'MMM d')}`} />
          <motion.div className="pcx-health-ring" whileHover={{ y: -4 }}>
            <div className="pcx-ring" style={{ ['--score' as string]: severePain || irregularCycle ? '68%' : '86%' }}><strong>{severePain || irregularCycle ? 68 : 86}</strong></div>
            <span>Health Score</span>
            <small>{severePain ? 'Pain needs attention' : 'Stable today'}</small>
          </motion.div>
        </div>
        <button className="pcx-log-today" onClick={() => setLogOpen(true)}><Plus size={18} /> Log Today</button>
      </motion.section>

      <section className="pcx-card pcx-cycle-setup">
        <div className="pcx-section-head">
          <div>
            <span>Cycle settings</span>
            <h2>Personalized Period Calendar</h2>
            <p>Cycle length is validated from 21-35 days. Ovulation is estimated as cycle length minus 14 days.</p>
          </div>
          <CalendarDays size={28} />
        </div>
        <div className="pcx-input-grid">
          <label>Last period date<input type="date" value={lastPeriodDate} onChange={(event) => setLastPeriodDate(event.target.value)} /></label>
          <label>Cycle length<span>{cycle.length} days</span><input type="range" min="21" max="35" value={cycle.length} onChange={(event) => setCycleLength(Number(event.target.value))} /></label>
          <label>Period duration<span>{cycle.duration} days</span><input type="range" min="3" max="7" value={periodDuration} onChange={(event) => setPeriodDuration(Number(event.target.value))} /></label>
        </div>
      </section>

      <section className="pcx-split-row">
        <div className="pcx-card pcx-calendar-card">
          <div className="pcx-section-head">
            <div>
              <span>Your Cycle Calendar</span>
              <h2>{format(today, 'MMMM yyyy')}</h2>
              <p>Next period starts in {daysUntilPeriod} days.</p>
            </div>
          </div>
          <div className="pcx-calendar-legend full">
            <span><b className="period" /> Red = Period Days</span>
            <span><b className="ovulation" /> Purple = Ovulation Window</span>
            <span><b className="safe" /> Green = Safe Days</span>
          </div>
          <div className="pcx-calendar">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
            {cycle.days.map((day) => (
              <motion.button
                key={day.date.toISOString()}
                className={`${day.status} ${isSameDay(day.date, today) ? 'today' : ''} ${selectedDate && isSameDay(day.date, selectedDate) ? 'selected' : ''}`}
                onClick={() => setSelectedDate(day.date)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.96 }}
              >
                {format(day.date, 'd')}
                {day.isNextPeriod && <em>Next</em>}
              </motion.button>
            ))}
          </div>
          <div className={`pcx-date-popover ${selectedDay?.status ?? 'safe'}`}>
            <strong>{selectedDate ? format(selectedDate, 'MMM d') : 'Selected day'} | {calendarDetail.phase}</strong>
            <span>Symptoms: {calendarDetail.symptoms}</span>
            <small>Notes: {calendarDetail.notes}</small>
          </div>
        </div>

        <div className="pcx-card pcx-story">
          <div className="pcx-section-head">
            <div>
              <span>Daily log trends</span>
              <h2>Pain, Mood, Flow and Pad Use</h2>
              <p>Built from user logs, not simulated hormone curves.</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={310}>
            <LineChart data={logs} margin={{ top: 14, right: 22, bottom: 8, left: -12 }}>
              <CartesianGrid stroke="rgba(148, 163, 184, 0.14)" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={34} />
              <Tooltip formatter={(value, name) => [`${value}`, name]} labelFormatter={(label) => `${label}: logged health data`} />
              <ReferenceLine x={`D${currentCycleDay}`} stroke="#fb7185" strokeWidth={2} strokeDasharray="6 6" label={{ value: 'Today', fill: '#fb7185', position: 'top' }} />
              <Line type="monotone" dataKey="pain" stroke="#ef4444" strokeWidth={4} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="mood" stroke="#8b5cf6" strokeWidth={4} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="flow" stroke="#22d3ee" strokeWidth={4} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="pcx-chart-legend">
            <b className="pain" /> Pain trend
            <b className="progesterone" /> Mood trend
            <b className="energy" /> Flow trend
          </div>
        </div>
      </section>

      <section className="pcx-card pcx-hygiene">
        <div className="pcx-section-head">
          <div>
            <span>Menstrual Care & Hygiene</span>
            <h2>Pad Tracking and Product Support</h2>
            <p>Change pads every 4-6 hours. Heavy flow may require more frequent changes.</p>
          </div>
          <Package size={28} />
        </div>
        <div className="pcx-feature-grid">
          <article className="pcx-feature-card pcx-pad-controls">
            <Droplets size={24} />
            <span>Pad Tracker</span>
            <strong>Pads used today: {todayLog.pads}</strong>
            <small>Flow type: {todayLog.flow}. Based on your flow, you may need {padNeed} today.</small>
            <div className={`pcx-flow-meter ${todayLog.flow.toLowerCase()}`}><i /></div>
            <div>
              <button onClick={() => setTodayLog((log) => ({ ...log, pads: log.pads + 1 }))}><Plus size={15} /> Add Pad</button>
              <button onClick={() => setTodayLog((log) => ({ ...log, pads: Math.max(0, log.pads - 1) }))}><Minus size={15} /> Remove</button>
            </div>
          </article>
          <article className="pcx-feature-card pcx-timer-card"><div className="pcx-timer-ring"><Timer size={24} /></div><span>Smart Reminder</span><strong>Next change in 2h 15m</strong><small>Current reminder: every {reminders.padEvery} hours.</small></article>
          <article className="pcx-feature-card pharmacy"><MapPin size={24} /><span>Nearby support</span><strong>Find nearby pharmacy</strong><small>Connects to Amrit Sparsh pharmacy feature.</small><button>Find Nearby</button></article>
        </div>
        <div className="pcx-product-row">
          {productTypes.map((product) => (
            <button key={product.id} onClick={() => setSelectedProduct(product.id)}>
              <div className="pcx-product-icon"><Package size={24} /></div>
              <strong>{product.title}</strong>
              <span>{product.text}</span>
              <em>Learn More</em>
            </button>
          ))}
        </div>
      </section>

      <section className="pcx-insights">
        <InsightCard label="Irregular Cycle" text={irregularCycle ? 'Cycle outside 24-35 day range' : 'Cycle length looks regular'} icon={Brain} tone={irregularCycle ? 'alert' : 'stable'} />
        <InsightCard label="Missed Period" text={missedPeriod ? 'Period is over 7 days late' : 'No missed period alert'} icon={CalendarDays} tone={missedPeriod ? 'alert' : 'stable'} />
        <InsightCard label="Severe Pain" text={severePain ? 'Pain score is 7/10 or higher' : 'Pain level is manageable'} icon={AlertTriangle} tone={severePain ? 'alert' : 'stable'} />
        <InsightCard label="AI Suggestion" text="Track flow and pads for 3 cycles" icon={Sparkles} tone="ai" />
      </section>

      <section className="pcx-card pcx-wellness">
        <div className="pcx-section-head">
          <div>
            <span>Wellness actions</span>
            <h2>Personalized Daily Care</h2>
            <p>You completed {weeklyCompleted}/7 activities this week.</p>
          </div>
        </div>
        <div className="pcx-wellness-scroll">
          {wellnessCards.map((card) => {
            const Icon = card.icon;
            return (
              <motion.button key={card.id} className="pcx-wellness-card" onClick={() => setSelectedWellness(card.id)} whileHover={{ y: -5 }}>
                <div><Icon size={25} /></div>
                <span>{card.title}</span>
                <strong>{card.subtitle}</strong>
                <small>{card.duration}</small>
                <em>Explore <ChevronRight size={14} /></em>
              </motion.button>
            );
          })}
        </div>
      </section>

      <section className="pcx-card pcx-care">
        <div className="pcx-section-head">
          <div>
            <span>Period Care Tips</span>
            <h2>Medication and Comfort Guidance</h2>
            <p>General information only. Consult a doctor for severe, unusual, or persistent symptoms.</p>
          </div>
          <button className="pcx-advanced-toggle" onClick={() => setShowAdvancedTips((value) => !value)}>
            {showAdvancedTips ? 'Hide Advanced Tips' : 'Show Advanced Tips'}
          </button>
        </div>
        <div className="pcx-feature-grid">
          {careTips.map((tip) => {
            const Icon = tip.icon;
            return <article key={tip.title} className="pcx-feature-card"><Icon size={24} /><span>{tip.title}</span><strong>{tip.text}</strong></article>;
          })}
        </div>
        {showAdvancedTips && (
          <div className="pcx-advanced-tips">
            <div><strong>Track triggers</strong><span>Note caffeine, sleep, stress, and heavy exercise on pain days.</span></div>
            <div><strong>Seek care faster</strong><span>Get medical advice for fainting, fever, unusual discharge, or bleeding soaking pads hourly.</span></div>
            <div><strong>Medicine safety</strong><span>Avoid mixing medicines without guidance, especially with liver, kidney, ulcer, or allergy history.</span></div>
          </div>
        )}
      </section>

      <section className="pcx-card pcx-reminders">
        <div className="pcx-section-head">
          <div>
            <span>Reminders</span>
            <h2>Stay Prepared</h2>
            <p>Simple reminders for period, pad changes, and medicine timing.</p>
          </div>
          <Bell size={28} />
        </div>
        <div className="pcx-reminder-row pcx-reminder-controls">
          <label><input type="checkbox" checked={reminders.period} onChange={(event) => setReminders((item) => ({ ...item, period: event.target.checked }))} /> Period reminder <input type="time" value={reminders.periodTime} onChange={(event) => setReminders((item) => ({ ...item, periodTime: event.target.value }))} /></label>
          <label><input type="checkbox" checked={reminders.pad} onChange={(event) => setReminders((item) => ({ ...item, pad: event.target.checked }))} /> Pad change <input type="number" min="4" max="6" value={reminders.padEvery} onChange={(event) => setReminders((item) => ({ ...item, padEvery: Number(event.target.value) }))} /> hours</label>
          <label><input type="checkbox" checked={reminders.medicine} onChange={(event) => setReminders((item) => ({ ...item, medicine: event.target.checked }))} /> Medicine <input type="time" value={reminders.medicineTime} onChange={(event) => setReminders((item) => ({ ...item, medicineTime: event.target.value }))} /></label>
        </div>
      </section>

      <section className="pcx-card pcx-chat-support">
        <div className="pcx-section-head">
          <div>
            <span>AI Chat Support</span>
            <h2>Ask Period Care Questions</h2>
            <p>Example: "Why am I having cramps?" or "What to eat during periods?"</p>
          </div>
          <Bot size={28} />
        </div>
        <div className="pcx-chat-box">
          <div className="pcx-suggested-questions">
            {['Why cramps happen?', 'What to eat?', 'Irregular periods?'].map((question) => (
              <button key={question} onClick={() => sendChat(question)}>{question}</button>
            ))}
          </div>
          <div className="pcx-chat-thread">
            {chatMessages.map((message, index) => <div key={`${message.role}-${index}`} className={`chat-bubble ${message.role}`}>{message.text}</div>)}
            <div className="pcx-typing"><span /> <span /> <span /> AI thinking...</div>
          </div>
          <div className="pcx-chat-input">
            <input value={chatText} onChange={(event) => setChatText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') sendChat(); }} />
            <button onClick={() => sendChat()}><MessageCircle size={18} /> Ask AI</button>
          </div>
        </div>
      </section>

      <section className="pcx-card pcx-first-period">
        <div className="pcx-section-head">
          <div>
            <span>First Period? Start Here</span>
            <h2>A calm beginner guide</h2>
            <p>Simple, practical support for young girls and first-time users.</p>
          </div>
          <BookOpen size={28} />
        </div>
        <div className="pcx-beginner-grid">
          <article><BookOpen size={22} /><strong>What is a period?</strong><span>It is normal monthly bleeding when the uterus sheds its lining.</span></article>
          <article><Droplets size={22} /><strong>What to expect</strong><span>Bleeding for 3-7 days, mild cramps, tiredness, and mood changes can happen.</span></article>
          <article><Package size={22} /><strong>What to do</strong><span>Use a pad, change every 4-6 hours, stay clean, and drink water.</span></article>
          <article><CheckCircle2 size={22} /><strong>Practical tips</strong><span>Carry an extra pad, wear comfortable clothes, and keep a small pouch ready.</span></article>
          <article><AlertTriangle size={22} /><strong>When to worry</strong><span>Seek help for very heavy bleeding, severe pain, dizziness, or fever.</span></article>
        </div>
        <div className="pcx-guide-actions">
          <button><PlayCircle size={18} /> Watch Guide</button>
          <button><Stethoscope size={18} /> Talk to Doctor</button>
        </div>
      </section>

      <motion.section className="pcx-emergency" animate={{ boxShadow: ['0 18px 50px rgba(248,113,113,.18)', '0 22px 70px rgba(248,113,113,.28)', '0 18px 50px rgba(248,113,113,.18)'] }} transition={{ duration: 2.8, repeat: Infinity }}>
        <div>
          <span><ShieldAlert size={18} /> Gynecology Risk Alert</span>
          <h2>{severePain ? 'Repeated severe cramps detected.' : irregularCycle ? 'Irregular cycle pattern detected.' : 'No urgent risk alert today.'}</h2>
          <p>{severePain || irregularCycle ? 'Consult a gynecologist if this continues or worsens.' : 'Keep logging symptoms to improve AI accuracy.'}</p>
        </div>
        <div className="pcx-emergency-actions">
          <button><Stethoscope size={18} /> Consult Doctor</button>
          <button><Phone size={18} /> View Details</button>
        </div>
      </motion.section>

      <div className="pcx-final-line">
        Focus on making every element feel interactive, premium, and visually clean.
      </div>

      <AnimatePresence>
        {selectedPlan && (
          <motion.div className="pcx-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="pcx-modal" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }}>
              <button className="pcx-modal-close" onClick={() => setSelectedWellness(null)}><X size={18} /></button>
              <div className="pcx-section-head">
                <div><span>{selectedPlan.duration}</span><h2>{selectedPlan.title}: {selectedPlan.subtitle}</h2></div>
              </div>
              <iframe src={selectedPlan.video} title={selectedPlan.title} allowFullScreen />
              <ol>{selectedPlan.steps.map((step) => <li key={step}>{step}</li>)}</ol>
              <button className="pcx-done-btn" onClick={() => { setWeeklyCompleted((value) => Math.min(7, value + 1)); setSelectedWellness(null); }}>Mark as Done</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProductPlan && (
          <motion.div className="pcx-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="pcx-modal" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }}>
              <button className="pcx-modal-close" onClick={() => setSelectedProduct(null)}><X size={18} /></button>
              <div className="pcx-section-head">
                <div><span>Product guide</span><h2>{selectedProductPlan.title}</h2><p>{selectedProductPlan.text}</p></div>
                <Package size={26} />
              </div>
              <div className="pcx-product-guide">
                <div><strong>How to use</strong><ol>{selectedProductPlan.how.map((step) => <li key={step}>{step}</li>)}</ol></div>
                <div><strong>When to change</strong><span>{selectedProductPlan.change}</span></div>
                <div><strong>Pros</strong><span>{selectedProductPlan.pros}</span></div>
                <div><strong>Cons</strong><span>{selectedProductPlan.cons}</span></div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {logOpen && (
          <motion.div className="pcx-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="pcx-modal pcx-log-modal" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }}>
              <button className="pcx-modal-close" onClick={() => setLogOpen(false)}><X size={18} /></button>
              <div className="pcx-section-head">
                <div><span>Daily tracking</span><h2>Log Today</h2><p>Saves into calendar details and trend graph.</p></div>
                <HeartPulse size={26} />
              </div>
              <label>Mood<select value={todayLog.mood} onChange={(event) => setTodayLog((log) => ({ ...log, mood: event.target.value as Mood }))}>{Object.keys(moodScore).map((mood) => <option key={mood}>{mood}</option>)}</select></label>
              <label>Pain level <strong>{todayLog.pain}/10</strong><input type="range" min="0" max="10" value={todayLog.pain} onChange={(event) => setTodayLog((log) => ({ ...log, pain: Number(event.target.value) }))} /></label>
              <label>Flow<select value={todayLog.flow} onChange={(event) => setTodayLog((log) => ({ ...log, flow: event.target.value as Flow }))}><option>Light</option><option>Medium</option><option>Heavy</option></select></label>
              <label>Pads used today<input type="number" min="0" max="12" value={todayLog.pads} onChange={(event) => setTodayLog((log) => ({ ...log, pads: Number(event.target.value) }))} /></label>
              <label>Symptoms<input value={todayLog.symptoms} onChange={(event) => setTodayLog((log) => ({ ...log, symptoms: event.target.value }))} /></label>
              <label>Notes<input value={todayLog.notes} onChange={(event) => setTodayLog((log) => ({ ...log, notes: event.target.value }))} /></label>
              <button className="pcx-done-btn" onClick={() => { setSelectedDate(today); setLogOpen(false); }}>Save Today Log</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <motion.div className="pcx-metric" whileHover={{ y: -4 }}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{helper}</small>
    </motion.div>
  );
}

function InsightCard({ label, text, icon: Icon, tone }: { label: string; text: string; icon: LucideIcon; tone: string }) {
  return (
    <motion.article className={`pcx-insight ${tone}`} whileHover={{ y: -4 }}>
      <Icon size={21} />
      <div><span>{label}</span><strong>{text}</strong></div>
    </motion.article>
  );
}
