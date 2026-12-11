import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

beforeAll(() => {
  // jsdom lacks these browser APIs.
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never
  window.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never
  Element.prototype.scrollIntoView ??= () => {}
})
beforeEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  window.history.replaceState(null, '', '/')
})

describe('App', () => {
  it('renders the name, current role and computed durations', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: 'Muhammad Talha Khan' })).toBeInTheDocument()
    expect(screen.getAllByText('Chatley.ai').length).toBeGreaterThan(0)
    expect(screen.getByText('1 yr 2 mos')).toBeInTheDocument() // TechClan, Aug 2025 – Sep 2026
  })

  it('has an education section and résumé links people can find', () => {
    render(<App />)
    const edu = screen.getByRole('region', { name: 'Education & résumé' })
    expect(within(edu).getByRole('heading', { name: 'MS Computer Science' })).toBeInTheDocument()
    expect(within(edu).getByRole('heading', { name: 'BS Computer Science' })).toBeInTheDocument()
    expect(within(edu).getByRole('link', { name: 'Download PDF' })).toHaveAttribute('download')
    const resumes = screen.getAllByRole('link', { name: /Résumé/i })
    expect(resumes.length).toBeGreaterThanOrEqual(4)
    for (const r of resumes) expect(r.getAttribute('href')).toMatch(/Talha-Khan-Resume\.pdf$/)
    expect(screen.getByRole('link', { name: 'Education' })).toHaveAttribute('href', '#education')
  })

  it('features the FileFlip launch with a live link, code link and screenshot', () => {
    render(<App />)
    const launch = screen.getByRole('region', { name: 'FileFlip' })
    expect(within(launch).getByRole('link', { name: /Try FileFlip live/ })).toHaveAttribute('href', 'https://fileflip-gules.vercel.app/')
    expect(within(launch).getByRole('link', { name: /Read the code/ })).toHaveAttribute('href', 'https://github.com/MuhammadTalhakhan2003/fileflip')
    expect(within(launch).getByAltText(/FileFlip home page in light mode/)).toBeInTheDocument()
  })

  it('shows the FileFlip screenshot that matches a dark theme', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Choose a theme' }))
    await user.click(screen.getByRole('menuitemradio', { name: /Mughal/ }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'mughal')
    expect(localStorage.getItem('theme')).toBe('mughal')
    expect(screen.getByAltText(/FileFlip home page in dark mode/)).toBeInTheDocument()
  })

  it('links code for Paperly and Hifazat and the Paperly live demo', () => {
    render(<App />)
    const codes = screen.getAllByRole('link', { name: /^Code/ }).map((l) => l.getAttribute('href'))
    expect(codes).toContain('https://github.com/MuhammadTalhakhan2003/Paperly')
    expect(codes).toContain('https://github.com/MuhammadTalhakhan2003/Hifazat-FYP')
    expect(screen.getByRole('link', { name: /Live demo/ })).toHaveAttribute('href', 'https://paperly-ashen.vercel.app')
  })

  it('links the live Hifazat app', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /Open Hifazat/ })).toHaveAttribute('href', 'https://hifazat-eosin.vercel.app')
  })

  it('features Notara with its live app, code link and screenshot', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /Live app/ })).toHaveAttribute('href', 'https://notara-rose.vercel.app')
    const codes = screen.getAllByRole('link', { name: /^Code/ }).map((l) => l.getAttribute('href'))
    expect(codes).toContain('https://github.com/MuhammadTalhakhan2003/notara')
    expect(screen.getByAltText(/Notara home page in dark mode/)).toBeInTheDocument()
  })

  it('features PATANG right after VOLTLINE, with play link, screenshot and an inline gameplay video', async () => {
    const user = userEvent.setup()
    render(<App />)
    const row = document.getElementById('patang') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'PATANG' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Play PATANG/ })).toHaveAttribute('href', 'https://patang-blue.vercel.app')
    expect(within(row).getByAltText(/PATANG: a pink kite over the gold PATANG title/)).toBeInTheDocument()
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('patang')).toBe(1)
    expect(order.indexOf('patang')).toBeLessThan(order.indexOf('maestro'))
    // the gameplay video is only created (and downloaded) once the visitor asks for it
    expect(row.querySelector('video')).toBeNull()
    await user.click(within(row).getByRole('button', { name: /Play the PATANG gameplay video/ }))
    expect(row.querySelector('video')).toHaveAttribute('src', 'https://patang-blue.vercel.app/patang-demo.mp4')
  })

  it('features Maestro right after PATANG, with live site, code, screenshot and an inline demo', async () => {
    const user = userEvent.setup()
    render(<App />)
    const row = document.getElementById('maestro') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Maestro' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open Maestro/ })).toHaveAttribute('href', 'https://maestro-gestures.vercel.app')
    expect(within(row).getByRole('link', { name: /^Code/ })).toHaveAttribute('href', 'https://github.com/MuhammadTalhakhan2003/Maestro')
    expect(within(row).getByAltText(/Maestro: a glowing neon kaleidoscope/)).toBeInTheDocument()
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('maestro')).toBe(2)
    // the demo video is only created (and downloaded) once the visitor asks for it
    expect(row.querySelector('video')).toBeNull()
    await user.click(within(row).getByRole('button', { name: /Play the Maestro demo/ }))
    expect(row.querySelector('video')).toHaveAttribute('src', 'https://maestro-gestures.vercel.app/assets/maestro_demo.mp4')
  })

  it('filters selected work to computer vision', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('tab', { name: /Computer vision/ }))
    const visible = Array.from(document.querySelectorAll<HTMLElement>('.feat')).filter((el) => !el.hidden).map((el) => el.id)
    expect(visible).toEqual(['maestro'])
  })

  it('offers the Onyx theme, which keeps the dark FileFlip screenshot', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Choose a theme' }))
    await user.click(screen.getByRole('menuitemradio', { name: /Onyx/ }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'onyx')
    expect(localStorage.getItem('theme')).toBe('onyx')
    expect(screen.getByAltText(/FileFlip home page in dark mode/)).toBeInTheDocument()
  })

  it('offers the Volt and Synthwave themes with dark screenshots, and Ajrak with light ones', async () => {
    const user = userEvent.setup()
    render(<App />)
    for (const [label, id, mode] of [['Volt', 'volt', 'dark'], ['Synthwave', 'synthwave', 'dark'], ['Ajrak', 'ajrak', 'light']] as const) {
      await user.click(screen.getByRole('button', { name: 'Choose a theme' }))
      await user.click(screen.getByRole('menuitemradio', { name: new RegExp(label) }))
      expect(document.documentElement).toHaveAttribute('data-theme', id)
      expect(localStorage.getItem('theme')).toBe(id)
      expect(screen.getByAltText(new RegExp(`FileFlip home page in ${mode} mode`))).toBeInTheDocument()
    }
  })

  it('features VOLTLINE as the newest launch, with play link, screenshot and an inline gameplay video', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /Just launched: VOLTLINE/ })).toHaveAttribute('href', '#voltline')
    const row = document.getElementById('voltline') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'VOLTLINE' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Play VOLTLINE/ })).toHaveAttribute('href', 'https://voltline-pi.vercel.app')
    expect(within(row).getByAltText(/VOLTLINE: the white and lime VOLTLINE Neon Rush title/)).toBeInTheDocument()
    expect(within(row).getByRole('button', { name: /Play the VOLTLINE gameplay video/ })).toBeInTheDocument()
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('voltline')).toBe(0)
  })

  it('recognises computer vision skills in the stack check', async () => {
    const user = userEvent.setup()
    render(<App />)
    const box = screen.getByLabelText(/Job post or brief/)
    await user.clear(box)
    await user.type(box, 'Computer vision engineer: OpenCV, PyTorch and MediaPipe.')
    await user.click(screen.getByRole('button', { name: 'Check fit' }))
    const result = screen.getByTestId('fit-result')
    expect(within(result).getByText('100%')).toBeInTheDocument()
    expect(within(result).getAllByText(/Maestro/).length).toBeGreaterThan(0)
  })

  it('features Lahore Rush right after Maestro, with play, code and screenshot', () => {
    render(<App />)
    const row = document.getElementById('lahore') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Lahore Rush' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Play Lahore Rush/ })).toHaveAttribute('href', 'https://lahore-rush.vercel.app')
    expect(within(row).getByRole('link', { name: /^Code/ })).toHaveAttribute('href', 'https://github.com/MuhammadTalhakhan2003/lahore-rush')
    expect(within(row).getByAltText(/Lahore Rush: a rider on a red 125/)).toBeInTheDocument()
    // Lahore Rush follows the newest build, Maestro, ahead of its prequel Rikshaw Rush
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('lahore')).toBe(3)
    expect(order.indexOf('lahore')).toBeLessThan(order.indexOf('rikshaw'))
  })

  it('features Rikshaw Rush right after its sequel, with play, code, demo and screenshot', () => {
    render(<App />)
    const row = document.getElementById('rikshaw') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Rikshaw Rush' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Play Rikshaw Rush/ })).toHaveAttribute('href', 'https://rikshaw-rush.vercel.app')
    expect(within(row).getByRole('link', { name: /^Code/ })).toHaveAttribute('href', 'https://github.com/MuhammadTalhakhan2003/rikshaw-rush')
    expect(within(row).getByRole('link', { name: /Watch demo/ })).toHaveAttribute('href', 'https://lnkd.in/p/dwJ8JBTJ')
    expect(within(row).getByAltText(/Rikshaw Rush: a decorated green rickshaw/)).toBeInTheDocument()
    // Rikshaw Rush follows Lahore Rush, ahead of the Karachi heist games
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('rikshaw')).toBe(4)
    expect(order.indexOf('rikshaw')).toBeLessThan(order.indexOf('saaya'))
  })

  it('features SAAYA after Rikshaw Rush, with play link and screenshot', () => {
    render(<App />)
    const row = document.getElementById('saaya') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'SAAYA' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Play SAAYA/ })).toHaveAttribute('href', 'https://chalaak-sneak.vercel.app')
    expect(within(row).getByAltText(/SAAYA: the gold SAAYA title/)).toBeInTheDocument()
    // SAAYA, the newer heist game, comes before CHALAAK
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('saaya')).toBe(5)
    expect(order.indexOf('saaya')).toBeLessThan(order.indexOf('chalaak'))
  })

  it('features CHALAAK after SAAYA, with play link and screenshot', () => {
    render(<App />)
    const row = document.getElementById('chalaak') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'CHALAAK' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Play CHALAAK/ })).toHaveAttribute('href', 'https://chalaak.vercel.app')
    expect(within(row).getByAltText(/CHALAAK: the gold CHALAAK title/)).toBeInTheDocument()
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('chalaak')).toBe(6)
    expect(order.indexOf('chalaak')).toBeLessThan(order.indexOf('saasquatch'))
  })

  it('features SaaSquatch Signal with live, code, demo and screenshot', () => {
    render(<App />)
    const row = document.getElementById('saasquatch') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'SaaSquatch Signal' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open Signal/ })).toHaveAttribute('href', 'https://saasquatch-signal.onrender.com')
    expect(within(row).getByRole('link', { name: /^Code/ })).toHaveAttribute('href', 'https://github.com/MuhammadTalhakhan2003/saasquatch-signal')
    expect(within(row).getByRole('link', { name: /Watch demo/ })).toHaveAttribute('href', expect.stringContaining('loom.com'))
    expect(within(row).getByAltText(/SaaSquatch Signal results/)).toBeInTheDocument()
    // SaaSquatch Signal follows the games, ahead of Prova
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('saasquatch')).toBe(7)
    expect(order.indexOf('saasquatch')).toBeLessThan(order.indexOf('prova'))
  })

  it('features Prova with a live link and screenshot', () => {
    render(<App />)
    const row = document.getElementById('prova') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Prova' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open Prova/ })).toHaveAttribute('href', 'https://prova-ci.vercel.app')
    expect(within(row).getByAltText(/Prova build page/)).toBeInTheDocument()
    // Prova sits right after SaaSquatch Signal, ahead of Hivewright
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('prova')).toBe(8)
    expect(order.indexOf('prova')).toBeLessThan(order.indexOf('hivewright'))
  })

  it('features Hivewright with live, code and screenshot', () => {
    render(<App />)
    const row = document.getElementById('hivewright') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Hivewright' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open Hivewright/ })).toHaveAttribute('href', 'https://hivewright.vercel.app')
    expect(within(row).getByRole('link', { name: /^Code/ })).toHaveAttribute('href', 'https://github.com/MuhammadTalhakhan2003/hivewright')
    expect(within(row).getByAltText(/Hivewright live run/)).toBeInTheDocument()
    // newer builds come first: Hivewright sits right after Prova, ahead of Qasid
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('hivewright')).toBe(9)
    expect(order.indexOf('hivewright')).toBeLessThan(order.indexOf('qasid'))
  })

  it('features Qasid with a live link and screenshot', () => {
    render(<App />)
    const row = document.getElementById('qasid') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Qasid' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open Qasid/ })).toHaveAttribute('href', 'https://qasid-ai.netlify.app')
    expect(within(row).getByAltText(/Qasid landing page/)).toBeInTheDocument()
    // the newest build leads the list, ahead of Bretlify
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('qasid')).toBeGreaterThan(-1)
    expect(order.indexOf('qasid')).toBeLessThan(order.indexOf('bretlify'))
  })

  it('features Bretlify with a live link, code and screenshot', () => {
    render(<App />)
    const row = document.getElementById('bretlify') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Bretlify' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open Bretlify/ })).toHaveAttribute('href', 'https://bretlify.vercel.app')
    expect(within(row).getByRole('link', { name: /^Code/ })).toHaveAttribute('href', 'https://github.com/MuhammadTalhakhan2003/bretlify')
    expect(within(row).getByAltText(/Bretlify editor/)).toBeInTheDocument()
    // the newest build leads the list, ahead of CareerPilot
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('bretlify')).toBeGreaterThan(-1)
    expect(order.indexOf('bretlify')).toBeLessThan(order.indexOf('careerpilot'))
  })

  it('features CareerPilot with a live link and screenshot', () => {
    render(<App />)
    const row = document.getElementById('careerpilot') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'CareerPilot' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open CareerPilot/ })).toHaveAttribute('href', 'https://careerpilot-rag.vercel.app')
    expect(within(row).getByAltText(/CareerPilot results page/)).toBeInTheDocument()
    // the newest build leads the list, ahead of Pocketsplit
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('careerpilot')).toBeGreaterThan(-1)
    expect(order.indexOf('careerpilot')).toBeLessThan(order.indexOf('pocketsplit'))
  })

  it('features Pocketsplit with a live link and screenshot', () => {
    render(<App />)
    const row = document.getElementById('pocketsplit') as HTMLElement
    expect(row).not.toBeNull()
    expect(within(row).getByRole('heading', { level: 3, name: 'Pocketsplit' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: /Open Pocketsplit/ })).toHaveAttribute('href', 'https://pocketsplit-chi.vercel.app')
    expect(within(row).getByAltText(/Pocketsplit on a laptop and a phone/)).toBeInTheDocument()
    // the newest solo build leads, ahead of Mesmer
    const order = Array.from(document.querySelectorAll('.feat')).map((el) => el.id)
    expect(order.indexOf('pocketsplit')).toBeGreaterThan(-1)
    expect(order.indexOf('pocketsplit')).toBeLessThan(order.indexOf('mesmer'))
  })

  it('has one pitch for everyone, with no audience switch', () => {
    render(<App />)
    expect(screen.queryByRole('button', { name: 'Recruiter' })).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Job opportunity' })).toBeChecked()
  })

  it('opens the command menu with Ctrl+K and switches theme from it', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.keyboard('{Control>}k{/Control}')
    const box = screen.getByRole('combobox', { name: /command/i })
    await user.type(box, 'terminal')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-theme', 'terminal')
  })

  it('links the intro video walkthrough from the hero and its own section', () => {
    render(<App />)
    const links = screen.getAllByRole('link', { name: /intro video/i }).filter((l) => l.getAttribute('target') === '_blank')
    expect(links.length).toBeGreaterThanOrEqual(2)
    for (const l of links) expect(l).toHaveAttribute('href', 'https://www.capcut.com/sv2/ZS9Uv9xabsgK5-wP3nL/')
  })

  it('offers one-tap call and WhatsApp links', () => {
    render(<App />)
    const calls = screen.getAllByRole('link', { name: /^Call/ })
    expect(calls.length).toBeGreaterThan(0)
    for (const c of calls) expect(c).toHaveAttribute('href', 'tel:+923044292975')
    for (const w of screen.getAllByRole('link', { name: /^WhatsApp/ })) expect(w.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/923044292975/)
  })

  it('runs the stack check on pasted text', async () => {
    const user = userEvent.setup()
    render(<App />)
    const box = screen.getByLabelText(/Job post or brief/)
    await user.clear(box)
    await user.type(box, 'Looking for Node.js, Express, MongoDB, GraphQL and Kubernetes engineers.')
    await user.click(screen.getByRole('button', { name: 'Check fit' }))
    const result = screen.getByTestId('fit-result')
    expect(within(result).getByText('60%')).toBeInTheDocument()
    expect(within(result).getByText('GraphQL')).toBeInTheDocument()
  })

  it('shows field errors instead of sending an incomplete message', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Send message' }))
    expect(screen.getByText('Name is required.')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('confirms a sent message', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"ok":true}', { status: 200 }))
    render(<App />)
    await user.type(screen.getByLabelText(/Your name/), 'Ayesha Malik')
    await user.type(screen.getByLabelText(/^Email/), 'ayesha@northwind.io')
    await user.type(screen.getByLabelText(/^Message/), 'Are you free for a 30-minute call on Tuesday?')
    await user.click(screen.getByRole('button', { name: 'Send message' }))
    expect(await screen.findByText(/Message sent\. I will reply to ayesha@northwind\.io/)).toBeInTheDocument()
  })
})
