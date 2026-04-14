// Luna Space Agent -- Perception, Reasoning, Actuation
const GEMINI_KEY = 'AIzaSyCZKUUNyGmoeXElCpE2cOM0cSb3dzvFCJE'
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent'

const MISTRAL_KEY = '8zgORcFIhTLjue4G26oe2Fy3KPahEbtg'
const MISTRAL_URL = 'https://api.mistral.ai/v1/chat/completions'
export interface AgentStep {
  id: string
  type: 'navigate'|'click'|'type'|'scroll'|'wait'|'extract'|'search'|'done'
  description: string
  payload?: string
  status: 'pending'|'running'|'done'|'error'
  result?: string
}

export interface AgentPlan { goal: string; steps: AgentStep[] }

export type AgentEvent =
  | { type: 'plan'; plan: AgentPlan }
  | { type: 'step_start'; stepId: string }
  | { type: 'step_done'; stepId: string; result?: string }
  | { type: 'step_error'; stepId: string; error: string }
  | { type: 'observation'; text: string }
  | { type: 'done'; summary: string }
  | { type: 'error'; message: string }

type Emit = (e: AgentEvent) => void

function sendCmd(action: string, payload = '') {
  console.log('[Agent v2.1] sendCmd called:', action, payload)
  
  // Try window.luna.send first (injected by C++)
  const luna = (window as any).luna
  if (luna?.send) {
    console.log('[Agent v2.1] Using window.luna.send')
    luna.send(action, payload)
    return
  }
  
  // Fallback to lunaBridge
  const lunaBridge = (window as any).lunaBridge
  if (lunaBridge) {
    console.log('[Agent v2.1] Using lunaBridge fallback')
    if (action === 'navigate' && lunaBridge.navigate) {
      lunaBridge.navigate(payload)
      return
    }
  }
  
  console.error('[Agent v2.1] NO BRIDGE AVAILABLE!')
  console.error('[Agent v2.1] window.luna:', luna)
  console.error('[Agent v2.1] window.lunaBridge:', lunaBridge)
}

function sleep(ms: number) { return new Promise<void>(r => setTimeout(r, ms)) }
function perceive(): Promise<string> {
  const script = `(function(){try{
    const els=[];const seen=new Set();
    function gt(el){return(el.innerText||el.textContent||el.value||el.placeholder||el.alt||'').trim().substring(0,80);}
    function gs(el){if(el.id)return'#'+el.id;if(el.name)return'[name="'+el.name+'"]';return el.tagName.toLowerCase();}
    document.querySelectorAll('a,button,input,select,textarea,[role="button"]').forEach(el=>{
      if(els.length>=80)return;const t=gt(el);const k=el.tagName+t;
      if(seen.has(k)||!t)return;seen.add(k);
      const r=el.getBoundingClientRect();if(r.width===0)return;
      els.push({tag:el.tagName.toLowerCase(),type:el.type||'',text:t,sel:gs(el),href:el.href||''});
    });
    return JSON.stringify({url:location.href,title:document.title,elements:els,body:document.body.innerText.replace(/\s+/g,' ').trim().substring(0,4000)});
  }catch(e){return JSON.stringify({url:location.href,title:document.title,elements:[],body:''});}})()`
  return new Promise((resolve, reject) => {
    ;(window as any).__agentPerceiveCallback = resolve
    sendCmd('agentPerceive', script)
    setTimeout(() => reject(new Error('Perception timeout')), 8000)
  })
}


async function mistralCall(system: string, user: string): Promise<string> {
  const res = await fetch(MISTRAL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${MISTRAL_KEY}` },
    body: JSON.stringify({ model: 'mistral-small-latest', messages: [{ role: 'system', content: system }, { role: 'user', content: user }], temperature: 0.3, max_tokens: 2048 })
  })
  if (!res.ok) throw new Error('Mistral ' + res.status)
  const data = await res.json()
  return data.choices[0].message.content.trim()
}

async function geminiCall(system: string, user: string): Promise<string> {
  // Try Mistral first (reliable), Gemini as upgrade
  try { return await mistralCall(system, user) } catch {}
  const res = await fetch(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 2048 }
    })
  })
  if (!res.ok) throw new Error(`Gemini ${res.status}`)
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''
}

async function planSteps(goal: string, domJson: string, history: string): Promise<AgentStep[]> {
  const system = `You are Luna, an AI browser agent. Plan actions to accomplish the goal.
Actions: navigate(url), search(query), click(selector or text), type(selector|text), scroll(down/up/top/bottom), wait(ms), extract(), done(summary)
Rules: wait 2000ms after navigate, use extract to read content, 3-8 steps max.
Return ONLY a JSON array, no markdown.`
  const text = await geminiCall(system, `Goal: ${goal}\n${history ? `History:\n${history}\n` : ''}\nDOM:\n${domJson}\n\nPlan as JSON array:`)
  const match = text.match(/\[[\s\S]*\]/)
  if (!match) throw new Error('No plan from Gemini')
  const raw: any[] = JSON.parse(match[0])
  return raw.map((s: any, i: number) => ({
    id: `s${i}`,
    type: (s.type || 'done') as AgentStep['type'],
    description: s.description || s.type,
    payload: s.payload || '',
    status: 'pending' as const
  }))
}

async function summarize(goal: string, content: string): Promise<string> {
  return geminiCall(
    'You are Luna. Summarize what was found in relation to the goal. Be concise. No markdown.',
    `Goal: ${goal}\n\nContent:\n${content.substring(0, 4000)}\n\nSummarize:`
  ).catch(() => content.substring(0, 400))
}
async function execStep(step: AgentStep): Promise<string> {
  console.log('[Agent] Executing step:', step.type, step.payload)
  switch (step.type) {
    case 'navigate': {
      console.log('[Agent] Calling sendCmd navigate with:', step.payload)
      sendCmd('navigate', step.payload || '')
      await sleep(2500)
      console.log('[Agent] Navigate complete')
      return `Navigated to ${step.payload}`
    }
    case 'search': {
      const q = JSON.stringify(step.payload || '')
      sendCmd('agentExec', `(function(){const inputs=document.querySelectorAll('input[type="search"],input[type="text"],input[name="q"],input[placeholder*="earch" i]');for(const inp of inputs){const r=inp.getBoundingClientRect();if(r.width>0){inp.focus();inp.value=${q};inp.dispatchEvent(new Event('input',{bubbles:true}));const f=inp.closest('form');if(f){f.submit();return;}inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return;}}})()`)
      await sleep(2500)
      return `Searched: ${step.payload}`
    }
    case 'click': {
      // Comet-style: try coordinate click first, fall back to JS click
      const payload = step.payload || ''
      // Check if payload has coordinates "x,y"
      const coordMatch = payload.match(/^(\d+),(\d+)$/)
      if (coordMatch) {
        sendCmd('agentClick', payload)
        await sleep(1000)
        return `Clicked at ${payload}`
      }
      // Find element and click by coordinates (more reliable than JS click)
      const sel = JSON.stringify(payload)
      sendCmd('agentExec', `(function(){
        let el=null;
        try{el=document.querySelector(${sel});}catch(e){}
        if(!el){
          for(const e of document.querySelectorAll('a,button,[role="button"],input[type="submit"],[role="menuitem"],[role="tab"]')){
            if((e.getAttribute('aria-label')||e.innerText||e.textContent||e.value||'').trim().toLowerCase().includes(${sel}.toLowerCase())){el=e;break;}
          }
        }
        if(el){
          const r=el.getBoundingClientRect();
          const x=Math.round(r.left+r.width/2);
          const y=Math.round(r.top+r.height/2);
          el.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:x,clientY:y}));
          el.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,clientX:x,clientY:y}));
          el.click();
        }
      })()`)
      await sleep(1500)
      return `Clicked: ${payload}`
    }
    case 'type': {
      const parts = (step.payload || '').split('|')
      const sel = JSON.stringify(parts[0] || '')
      const txt = JSON.stringify(parts[1] || '')
      sendCmd('agentExec', `(function(){let el=null;try{el=document.querySelector(${sel});}catch(e){}if(!el){for(const i of document.querySelectorAll('input,textarea')){if((i.placeholder||i.name||i.id||'').toLowerCase().includes(${sel}.toLowerCase())){el=i;break;}}}if(el){el.focus();el.value=${txt};el.dispatchEvent(new Event('input',{bubbles:true}));}})()`)
      await sleep(800)
      return `Typed into ${parts[0]}`
    }
    case 'scroll': {
      const d = step.payload || 'down'
      sendCmd('agentExec', d==='top'?'window.scrollTo(0,0)':d==='bottom'?'window.scrollTo(0,document.body.scrollHeight)':d==='up'?'window.scrollBy(0,-600)':'window.scrollBy(0,600)')
      await sleep(600)
      return `Scrolled ${d}`
    }
    case 'wait':
      await sleep(Math.min(parseInt(step.payload||'1000'),5000))
      return 'Waited'
    case 'extract': {
      const dom = await perceive()
      return JSON.parse(dom).body || ''
    }
    case 'done':
      return step.payload || 'Done'
    default:
      return 'Unknown'
  }
}

export class AgentService {
  private aborted = false
  abort() { this.aborted = true }

  async run(goal: string, emit: Emit): Promise<void> {
    this.aborted = false
    try {
      emit({ type: 'observation', text: 'Perceiving page...' })
      const domJson = await perceive().catch(() => JSON.stringify({ url:'', title:'', elements:[], body:'' }))
      emit({ type: 'observation', text: 'Planning with Gemini 2.5 Flash...' })
      const steps = await planSteps(goal, domJson, '')
      const agentPlan: AgentPlan = { goal, steps }
      emit({ type: 'plan', plan: agentPlan })
      let lastContent = ''
      let history = ''
      for (const step of steps) {
        if (this.aborted) break
        emit({ type: 'step_start', stepId: step.id })
        try {
          const result = await execStep(step)
          step.status = 'done'
          history += `done ${step.type}: ${step.description}\n`
          if (step.type === 'extract') lastContent = result
          emit({ type: 'step_done', stepId: step.id, result })
          if (step.type === 'done') { emit({ type: 'done', summary: step.payload || result }); return }
        } catch (err: any) {
          step.status = 'error'
          history += `error ${step.type}: ${err.message}\n`
          emit({ type: 'step_error', stepId: step.id, error: err.message })
        }
      }
      if (!this.aborted) {
        if (!lastContent) { const dom = await perceive().catch(() => '{}'); lastContent = JSON.parse(dom).body || '' }
        const summary = await summarize(goal, lastContent)
        emit({ type: 'done', summary })
      }
    } catch (err: any) {
      emit({ type: 'error', message: err.message })
    }
  }
}

export const agentService = new AgentService()






