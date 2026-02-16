import { useState, useRef, useEffect, useCallback } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import './App.css'

/* ─── DATA ─── */
const TABS = [
  { id: 'theory', label: '📖 Теория' },
  { id: 'cards', label: '🃏 Карточки' },
  { id: 'graph', label: '📈 Графики' },
  { id: 'calc', label: '🧮 Калькулятор' },
  { id: 'quiz', label: '✅ Тест' },
]

const FORMULAS = {
  log: [
    {
      title: 'Определение логарифма', subtitle: 'Основное понятие', icon: 'purple',
      formula: 'logₐ(b) = c  ⟺  aᶜ = b',
      explanation: 'Логарифм числа b по основанию a — это показатель степени, в которую нужно возвести a, чтобы получить b.'
    },
    {
      title: 'Логарифм произведения', subtitle: 'Свойство', icon: 'cyan',
      formula: 'logₐ(x·y) = logₐ(x) + logₐ(y)',
      explanation: 'Логарифм произведения равен сумме логарифмов сомножителей.'
    },
    {
      title: 'Логарифм частного', subtitle: 'Свойство', icon: 'green',
      formula: 'logₐ(x/y) = logₐ(x) − logₐ(y)',
      explanation: 'Логарифм частного равен разности логарифмов делимого и делителя.'
    },
    {
      title: 'Логарифм степени', subtitle: 'Свойство', icon: 'amber',
      formula: 'logₐ(xⁿ) = n · logₐ(x)',
      explanation: 'Показатель степени выносится как множитель перед логарифмом.'
    },
    {
      title: 'Формула перехода', subtitle: 'Замена основания', icon: 'purple',
      formula: 'logₐ(b) = logc(b) / logc(a)',
      explanation: 'Позволяет перейти от логарифма по одному основанию к другому.'
    },
    {
      title: 'Натуральный логарифм', subtitle: 'ln', icon: 'cyan',
      formula: 'ln(x) = logₑ(x),  e ≈ 2.71828',
      explanation: 'Натуральный логарифм — логарифм по основанию числа Эйлера e.'
    },
  ],
  exp: [
    {
      title: 'Показательная функция', subtitle: 'Определение', icon: 'purple',
      formula: 'f(x) = aˣ,  a > 0, a ≠ 1',
      explanation: 'Показательная функция — функция, в которой переменная находится в показателе степени.'
    },
    {
      title: 'Произведение степеней', subtitle: 'Свойство', icon: 'cyan',
      formula: 'aˣ · aʸ = aˣ⁺ʸ',
      explanation: 'При умножении степеней с одинаковыми основаниями показатели складываются.'
    },
    {
      title: 'Частное степеней', subtitle: 'Свойство', icon: 'green',
      formula: 'aˣ / aʸ = aˣ⁻ʸ',
      explanation: 'При делении степеней с одинаковыми основаниями показатели вычитаются.'
    },
    {
      title: 'Степень степени', subtitle: 'Свойство', icon: 'amber',
      formula: '(aˣ)ʸ = aˣ·ʸ',
      explanation: 'При возведении степени в степень показатели перемножаются.'
    },
    {
      title: 'Экспонента', subtitle: 'eˣ', icon: 'purple',
      formula: 'eˣ = lim(n→∞) (1 + x/n)ⁿ',
      explanation: 'Экспонента — показательная функция с основанием e, широко используется в математике и физике.'
    },
    {
      title: 'Связь с логарифмом', subtitle: 'Обратная функция', icon: 'cyan',
      formula: 'aˡᵒᵍₐ⁽ˣ⁾ = x  и  logₐ(aˣ) = x',
      explanation: 'Показательная и логарифмическая функции являются обратными друг к другу.'
    },
  ],
}

const GRAPH_FUNCTIONS = [
  { id: 'log2', label: 'log₂(x)', fn: x => Math.log2(x), color: '#6366f1' },
  { id: 'log10', label: 'lg(x)', fn: x => Math.log10(x), color: '#06b6d4' },
  { id: 'ln', label: 'ln(x)', fn: x => Math.log(x), color: '#10b981' },
  { id: 'exp', label: 'eˣ', fn: x => Math.exp(x), color: '#f59e0b' },
  { id: '2x', label: '2ˣ', fn: x => Math.pow(2, x), color: '#ef4444' },
  { id: '10x', label: '10ˣ', fn: x => Math.pow(10, x), color: '#8b5cf6' },
]

const QUIZ_QUESTIONS = [
  {
    q: 'Чему равен log₂(8)?',
    opts: ['2', '3', '4', '8'], correct: 1
  },
  {
    q: 'Чему равен ln(e²)?',
    opts: ['1', 'e', '2', 'e²'], correct: 2
  },
  {
    q: 'Упростите: log₃(9) + log₃(3)',
    opts: ['3', '4', '5', '6'], correct: 0
  },
  {
    q: 'Чему равен 2⁰?',
    opts: ['0', '1', '2', 'Не определено'], correct: 1
  },
  {
    q: 'Решите уравнение: 3ˣ = 81',
    opts: ['3', '4', '27', '5'], correct: 1
  },
  {
    q: 'logₐ(1) при любом допустимом основании a равен:',
    opts: ['1', 'a', '0', '-1'], correct: 2
  },
  {
    q: 'Какое свойство описывает формула logₐ(xⁿ) = n·logₐ(x)?',
    opts: ['Логарифм произведения', 'Логарифм степени', 'Формула перехода', 'Логарифм частного'], correct: 1
  },
  {
    q: 'Чему равен log₁₀(1000)?',
    opts: ['2', '3', '10', '100'], correct: 1
  },
]

const LOG_STUDY_POINTS = [
  { ru: "Логарифм по основанию «а» числа «б»", en: "Logarithm of b to the base a", eq: "\\log_a b" },
  { ru: "По определению логарифма запишем…", en: "By the definition of a logarithm, we can write...", eq: "\\log_a b = x \\iff a^x = b" },
  { ru: "Представим число как логарифм (логарифмируем число)", en: "Express the number as a logarithm", eq: "x = \\log_a(a^x)" },
  { ru: "Если основания равны, то аргументы тоже равны", en: "If the bases are equal, then the arguments are equal", eq: "\\log_a f(x) = \\log_a g(x) \\Rightarrow f(x) = g(x)" },
  { ru: "Запишем сложение логарифмов как умножение их аргументов", en: "The sum of logarithms is the logarithm of the product", eq: "\\log_a x + \\log_a y = \\log_a(x \\cdot y)" },
  { ru: "Запишем вычитание логарифмов как деление их аргументов", en: "The difference of logarithms is the logarithm of the quotient", eq: "\\log_a x - \\log_a y = \\log_a\\left(\\frac{x}{y}\\right)" },
  { ru: "Вынести степень как коэффициент перед логарифмом", en: "Factor out the exponent as a coefficient", eq: "\\log_a(x^p) = p \\cdot \\log_a x" },
  { ru: "Записать коэффициент как степень аргумента/основания", en: "Move the coefficient to the exponent", eq: "p \\cdot \\log_a x = \\log_a(x^p)" },
  { ru: "Перейти к новому основанию", en: "Change of base formula", eq: "\\log_a b = \\frac{\\log_c b}{\\log_c a}" },
  { ru: "По свойству логарифма", en: "By the properties of logarithms", eq: "a^{\\log_a b} = b" },
  { ru: "Если произведение равно нулю, то один из множителей равен нулю", en: "Zero Product Property", eq: "f(x) \\cdot g(x) = 0 \\Rightarrow f(x)=0 \\lor g(x)=0" },
  { ru: "Если дробь равна нулю, то числитель ноль", en: "Numerator must be zero", eq: "\\frac{f(x)}{g(x)} = 0 \\Rightarrow f(x)=0, g(x) \\neq 0" },
]

const EXP_STUDY_POINTS = [
  { ru: "Сводить (свести) уравнение к виду простейшего", en: "Reduce the equation to its simplest form", eq: "a^{f(x)} = a^b" },
  { ru: "Группировать так, чтобы слева и справа были одинаковые основания", en: "Group terms so that the bases on both sides are the same", eq: "a^{f(x)} = a^{g(x)}" },
  { ru: "Если основания равны, то показатели тоже равны", en: "If the bases are equal, then the exponents are equal", eq: "a^x = a^y \\Rightarrow x = y" },
  { ru: "Записать произведения, как пропорцию", en: "Write the product as a proportion", eq: "a \\cdot b = c \\cdot d \\Rightarrow \\frac{a}{c} = \\frac{d}{b}" },
  { ru: "Вынести общий множитель за скобки", en: "Factor out the greatest common factor (GCF)", eq: "a^x + a^{x+1} = a^x(1 + a)" },
  { ru: "Разложить на множители", en: "Factorize / Factor the expression", eq: "x^2 - a^2 = (x-a)(x+a)" },
  { ru: "Представить 1 как число в степени 0", en: "Represent 1 as a base raised to the power of zero", eq: "1 = a^0" },
  { ru: "Использовать свойства степеней", en: "Use exponent properties", eq: "a^n \\cdot a^m = a^{n+m}" },
  { ru: "Логарифмировать число", en: "Take the logarithm of the number", eq: "5^x = 7 \\Rightarrow \\log 5^x = \\log 7" },
  { ru: "Представить 9 как 3 в квадрате", en: "Express 9 as 3 squared", eq: "9 = 3^2" },
]

/* ─── KATEX HELPER ─── */
function TeX({ math, display = true }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(math, ref.current, { displayMode: display, throwOnError: false })
      } catch { ref.current.textContent = math }
    }
  }, [math, display])
  return <span ref={ref} />
}

/* ─── FLASHCARDS COMPONENT ─── */
function Flashcards() {
  const [section, setSection] = useState('log')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [learned, setLearned] = useState(new Set())

  const cards = section === 'log' ? LOG_STUDY_POINTS : EXP_STUDY_POINTS
  const card = cards[index]

  const flip = () => setFlipped(f => !f)
  const next = () => { setIndex(i => (i + 1) % cards.length); setFlipped(false) }
  const prev = () => { setIndex(i => (i - 1 + cards.length) % cards.length); setFlipped(false) }
  const toggleLearned = () => {
    setLearned(prev => {
      const key = `${section}-${index}`
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }
  const switchSection = (s) => { setSection(s); setIndex(0); setFlipped(false) }
  const learnedCount = [...learned].filter(k => k.startsWith(section)).length

  return (
    <div>
      <div className="section-title">
        <span className="icon">🃏</span> Карточки для запоминания
      </div>
      <div className="graph-controls" style={{ marginBottom: '1.5rem', marginTop: 0 }}>
        <button className={`graph-btn${section === 'log' ? ' active' : ''}`} onClick={() => switchSection('log')}>
          Логарифмы ({[...learned].filter(k => k.startsWith('log')).length}/{LOG_STUDY_POINTS.length})
        </button>
        <button className={`graph-btn${section === 'exp' ? ' active' : ''}`} onClick={() => switchSection('exp')}>
          Показательная ({[...learned].filter(k => k.startsWith('exp')).length}/{EXP_STUDY_POINTS.length})
        </button>
      </div>

      {/* Progress bar */}
      <div className="fc-progress">
        <div className="fc-progress-bar" style={{ width: `${(learnedCount / cards.length) * 100}%` }} />
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem', textAlign: 'center' }}>
        {learnedCount} из {cards.length} изучено · Карточка {index + 1} / {cards.length}
      </div>

      {/* Card */}
      <div className="fc-scene" onClick={flip}>
        <div className={`fc-card${flipped ? ' fc-flipped' : ''}`}>
          {/* Front — Russian + Equation */}
          <div className="fc-face fc-front">
            <div className="fc-lang-badge">🇷🇺 Русский</div>
            <div className="fc-text">{card.ru}</div>
            <div className="fc-equation">
              <TeX math={card.eq} />
            </div>
            <div className="fc-hint">Нажмите для перевода →</div>
          </div>
          {/* Back — English + Equation */}
          <div className="fc-face fc-back">
            <div className="fc-lang-badge">🇬🇧 English</div>
            <div className="fc-text">{card.en}</div>
            <div className="fc-equation">
              <TeX math={card.eq} />
            </div>
            <div className="fc-hint">Click to flip back →</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="fc-controls">
        <button className="fc-btn" onClick={prev}>← Назад</button>
        <button
          className={`fc-btn fc-btn-learn${learned.has(`${section}-${index}`) ? ' fc-learned' : ''}`}
          onClick={(e) => { e.stopPropagation(); toggleLearned() }}
        >
          {learned.has(`${section}-${index}`) ? '✓ Изучено' : '○ Отметить'}
        </button>
        <button className="fc-btn" onClick={next}>Далее →</button>
      </div>

      {/* Card dots */}
      <div className="fc-dots">
        {cards.map((_, i) => (
          <button
            key={i}
            className={`fc-dot${i === index ? ' fc-dot-active' : ''}${learned.has(`${section}-${i}`) ? ' fc-dot-learned' : ''}`}
            onClick={() => { setIndex(i); setFlipped(false) }}
          />
        ))}
      </div>
    </div>
  )
}

/* ─── GRAPH COMPONENT ─── */
function Graph() {
  const canvasRef = useRef(null)
  const [active, setActive] = useState(['log2', 'exp'])

  const toggle = (id) => {
    setActive(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.parentElement.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)
    const W = rect.width
    const H = rect.height

    ctx.clearRect(0, 0, W, H)

    // coordinate system
    const xRange = [-6, 6]
    const yRange = [-4, 8]
    const toCanvasX = x => ((x - xRange[0]) / (xRange[1] - xRange[0])) * W
    const toCanvasY = y => H - ((y - yRange[0]) / (yRange[1] - yRange[0])) * H

    // grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'
    ctx.lineWidth = 1
    for (let x = Math.ceil(xRange[0]); x <= xRange[1]; x++) {
      ctx.beginPath()
      ctx.moveTo(toCanvasX(x), 0)
      ctx.lineTo(toCanvasX(x), H)
      ctx.stroke()
    }
    for (let y = Math.ceil(yRange[0]); y <= yRange[1]; y++) {
      ctx.beginPath()
      ctx.moveTo(0, toCanvasY(y))
      ctx.lineTo(W, toCanvasY(y))
      ctx.stroke()
    }

    // axes
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(toCanvasX(xRange[0]), toCanvasY(0))
    ctx.lineTo(toCanvasX(xRange[1]), toCanvasY(0))
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(toCanvasX(0), toCanvasY(yRange[0]))
    ctx.lineTo(toCanvasX(0), toCanvasY(yRange[1]))
    ctx.stroke()

    // axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.25)'
    ctx.font = '11px Inter, sans-serif'
    ctx.textAlign = 'center'
    for (let x = Math.ceil(xRange[0]); x <= xRange[1]; x++) {
      if (x === 0) continue
      ctx.fillText(x, toCanvasX(x), toCanvasY(0) + 14)
    }
    ctx.textAlign = 'right'
    for (let y = Math.ceil(yRange[0]); y <= yRange[1]; y++) {
      if (y === 0) continue
      ctx.fillText(y, toCanvasX(0) - 6, toCanvasY(y) + 4)
    }

    // plot functions
    const step = (xRange[1] - xRange[0]) / (W * 2)
    active.forEach(id => {
      const gf = GRAPH_FUNCTIONS.find(f => f.id === id)
      if (!gf) return
      ctx.strokeStyle = gf.color
      ctx.lineWidth = 2.5
      ctx.shadowColor = gf.color
      ctx.shadowBlur = 6
      ctx.beginPath()
      let started = false
      for (let x = xRange[0]; x <= xRange[1]; x += step) {
        const y = gf.fn(x)
        if (isNaN(y) || !isFinite(y) || y < yRange[0] - 2 || y > yRange[1] + 2) {
          started = false
          continue
        }
        const cx = toCanvasX(x)
        const cy = toCanvasY(y)
        if (!started) { ctx.moveTo(cx, cy); started = true }
        else ctx.lineTo(cx, cy)
      }
      ctx.stroke()
      ctx.shadowBlur = 0
    })
  }, [active])

  useEffect(() => {
    draw()
    const handleResize = () => draw()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [draw])

  return (
    <div>
      <div className="section-title">
        <span className="icon">📈</span> Интерактивные графики
      </div>
      <div className="graph-container">
        <div className="graph-canvas">
          <canvas ref={canvasRef} style={{ display: 'block' }} />
        </div>
        <div className="graph-controls">
          {GRAPH_FUNCTIONS.map(f => (
            <button
              key={f.id}
              className={`graph-btn${active.includes(f.id) ? ' active' : ''}`}
              onClick={() => toggle(f.id)}
              style={active.includes(f.id) ? { background: f.color, borderColor: f.color } : {}}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── CALCULATOR COMPONENT ─── */
function Calculator() {
  const [mode, setMode] = useState('log')
  const [base, setBase] = useState('2')
  const [value, setValue] = useState('8')
  const [result, setResult] = useState(null)

  const calculate = () => {
    const b = parseFloat(base)
    const v = parseFloat(value)
    if (isNaN(b) || isNaN(v)) { setResult('Ошибка: введите числа'); return }
    if (mode === 'log') {
      if (b <= 0 || b === 1 || v <= 0) { setResult('Ошибка: основание > 0, ≠ 1; число > 0'); return }
      setResult(Math.log(v) / Math.log(b))
    } else {
      setResult(Math.pow(b, v))
    }
  }

  return (
    <div>
      <div className="section-title">
        <span className="icon">🧮</span> Калькулятор
      </div>
      <div className="calculator">
        <div className="graph-controls" style={{ marginBottom: '1.5rem', marginTop: 0 }}>
          <button className={`graph-btn${mode === 'log' ? ' active' : ''}`} onClick={() => { setMode('log'); setResult(null) }}>
            Логарифм
          </button>
          <button className={`graph-btn${mode === 'exp' ? ' active' : ''}`} onClick={() => { setMode('exp'); setResult(null) }}>
            Показательная
          </button>
        </div>

        <div className="calc-row">
          <label className="calc-label">{mode === 'log' ? 'Основание (a)' : 'Основание (a)'}</label>
          <input className="calc-input" type="number" value={base} onChange={e => setBase(e.target.value)} />
        </div>
        <div className="calc-row">
          <label className="calc-label">{mode === 'log' ? 'Число (b)' : 'Показатель (x)'}</label>
          <input className="calc-input" type="number" value={value} onChange={e => setValue(e.target.value)} />
        </div>

        <button className="calc-btn" onClick={calculate}>
          {mode === 'log' ? `Вычислить log${base === '' ? 'ₐ' : ''}(${value || 'b'})` : `Вычислить ${base || 'a'}^${value || 'x'}`}
        </button>

        {result !== null && (
          <div className="calc-result animate-fade-in">
            <div className="calc-result-value">
              {typeof result === 'number' ? (Number.isInteger(result) ? result : result.toFixed(6)) : result}
            </div>
            <div className="calc-result-label">
              {typeof result === 'number' && (mode === 'log'
                ? `log${base}(${value}) = ${typeof result === 'number' ? (Number.isInteger(result) ? result : result.toFixed(6)) : result}`
                : `${base}^${value} = ${typeof result === 'number' ? (Number.isInteger(result) ? result : result.toFixed(6)) : result}`
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── QUIZ COMPONENT ─── */
function Quiz() {
  const [current, setCurrent] = useState(0)
  const [score, setScore] = useState(0)
  const [selected, setSelected] = useState(null)
  const [finished, setFinished] = useState(false)

  const answer = (idx) => {
    if (selected !== null) return
    setSelected(idx)
    const isCorrect = idx === QUIZ_QUESTIONS[current].correct
    if (isCorrect) setScore(s => s + 1)
    setTimeout(() => {
      if (current + 1 < QUIZ_QUESTIONS.length) {
        setCurrent(c => c + 1)
        setSelected(null)
      } else {
        setFinished(true)
      }
    }, 1200)
  }

  const restart = () => {
    setCurrent(0)
    setScore(0)
    setSelected(null)
    setFinished(false)
  }

  if (finished) {
    const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100)
    const emoji = pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '📚'
    return (
      <div>
        <div className="section-title">
          <span className="icon">✅</span> Результат теста
        </div>
        <div className="quiz-question">
          <div className="quiz-score">
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{emoji}</div>
            <div className="quiz-score-value">{score}/{QUIZ_QUESTIONS.length}</div>
            <div className="quiz-score-label">
              {pct >= 80 ? 'Отлично! Вы отлично усвоили материал!' :
                pct >= 50 ? 'Хорошо! Но есть над чем поработать.' :
                  'Рекомендуем повторить теорию.'}
            </div>
            <button className="quiz-restart" onClick={restart}>Пройти заново</button>
          </div>
        </div>
      </div>
    )
  }

  const q = QUIZ_QUESTIONS[current]
  return (
    <div>
      <div className="section-title">
        <span className="icon">✅</span> Тест — проверьте свои знания
      </div>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
        Вопрос {current + 1} из {QUIZ_QUESTIONS.length} · Правильных: {score}
      </div>
      <div className="quiz-question" key={current}>
        <div className="quiz-number">Вопрос {current + 1}</div>
        <div className="quiz-text">{q.q}</div>
        <div className="quiz-options">
          {q.opts.map((opt, i) => {
            let cls = 'quiz-option'
            if (selected !== null) {
              cls += ' disabled'
              if (i === q.correct) cls += ' correct'
              else if (i === selected) cls += ' wrong'
            }
            return (
              <button key={i} className={cls} onClick={() => answer(i)}>
                {opt}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ─── THEORY COMPONENT ─── */
function Theory() {
  const [section, setSection] = useState('log')
  const formulas = FORMULAS[section]
  return (
    <div>
      <div className="section-title">
        <span className="icon">📖</span> Теория и формулы
      </div>
      <div className="graph-controls" style={{ marginBottom: '1.5rem', marginTop: 0 }}>
        <button className={`graph-btn${section === 'log' ? ' active' : ''}`} onClick={() => setSection('log')}>
          Логарифмы
        </button>
        <button className={`graph-btn${section === 'exp' ? ' active' : ''}`} onClick={() => setSection('exp')}>
          Показательная функция
        </button>
      </div>
      <div className="card-grid">
        {formulas.map((f, i) => (
          <div className="card" key={i} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className="card-header">
              <div className={`card-icon ${f.icon}`}>
                {f.icon === 'purple' ? '∫' : f.icon === 'cyan' ? 'ƒ' : f.icon === 'green' ? '÷' : 'ⁿ'}
              </div>
              <div>
                <div className="card-title">{f.title}</div>
                <div className="card-subtitle">{f.subtitle}</div>
              </div>
            </div>
            <div className="formula">
              <div className="formula-label">Формула</div>
              {f.formula}
            </div>
            <div className="explanation">{f.explanation}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── APP ─── */
function App() {
  const [tab, setTab] = useState('theory')

  return (
    <div className="app">
      {/* Hero */}
      <header className="hero">
        <div className="hero-badge">
          <span className="dot" />
          Интерактивное пособие
        </div>
        <h1>Логарифмы и Показательные Функции</h1>
        <p>Изучайте формулы, визуализируйте графики, считайте и проверяйте свои знания — всё в&nbsp;одном месте.</p>
      </header>

      {/* Tabs */}
      <nav className="tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="content animate-fade-in" key={tab}>
        {tab === 'theory' && <Theory />}
        {tab === 'cards' && <Flashcards />}
        {tab === 'graph' && <Graph />}
        {tab === 'calc' && <Calculator />}
        {tab === 'quiz' && <Quiz />}
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 Логарифмы и Показательные Функции</p>
        <p style={{ marginTop: '0.5rem' }}>
          Создано <a href="https://github.com/Mhmdaris15" target="_blank" rel="noopener noreferrer">Muhammad Aris Septanugroho</a>
          {' · '}
          <a href="https://github.com/Mhmdaris15" target="_blank" rel="noopener noreferrer">GitHub</a>
          {' · '}
          <a href="https://www.linkedin.com/in/muhammad-aris-septanugroho/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </p>
      </footer>
    </div>
  )
}

export default App
