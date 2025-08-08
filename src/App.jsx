
import React, { useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import { Phone, Video, MoreVertical, Smile, Paperclip, Camera, Mic, Wifi, SignalHigh, BatteryFull, ArrowUp, ArrowDown, Trash2, Download, Edit3, Image } from 'lucide-react'

const readFileAsDataURL = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(file)
})

const TICKS = { none: null, sent: '✓', delivered: '✓✓', read: '✓✓' }

export default function App(){
  const [contactName, setContactName] = useState('Waldemar Pretusco')
  const [contactAvatar, setContactAvatar] = useState(null)
  const [isOnline, setIsOnline] = useState(true)
  const [battery, setBattery] = useState(47)
  const [carrier, setCarrier] = useState('vivo')
  const [time, setTime] = useState('14:10')

  const [wallpaperColor, setWallpaperColor] = useState('#0b141a')
  const [wallpaperImage, setWallpaperImage] = useState('')

  const [deviceColor, setDeviceColor] = useState('#0a1f16')

  const [form, setForm] = useState({ side: 'sent', text: '', timestamp: '11:19', status: 'read', media: null })
  const [messages, setMessages] = useState([])
  const [editIndex, setEditIndex] = useState(null)
  const phoneRef = useRef(null)

  const onAddOrUpdate = () => {
    const payload = { ...form }
    if(editIndex !== null){
      const next = [...messages]; next[editIndex] = payload
      setMessages(next); setEditIndex(null)
    } else setMessages(prev => [...prev, payload])
    setForm({ side: 'sent', text: '', timestamp: '11:19', status: 'read', media: null })
  }

  const move = (i, dir) => {
    const n = [...messages]; const t = i + dir
    if(t < 0 || t >= n.length) return
    const tmp = n[i]; n[i] = n[t]; n[t] = tmp; setMessages(n)
  }

  const exportPNG = async () => {
    if(!phoneRef.current) return
    const canvas = await html2canvas(phoneRef.current, { backgroundColor: null, scale: 2 })
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a'); a.href = url; a.download = `whats-mock-${Date.now()}.png`; a.click()
  }

  const exportJSON = () => {
    const payload = { meta: { contactName, isOnline, battery, carrier, time, deviceColor, wallpaperColor, wallpaperImage, contactAvatar }, messages }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a')
    a.href = url; a.download = `whats-mock-data-${Date.now()}.json`; a.click(); URL.revokeObjectURL(url)
  }

  const importJSON = async (file) => {
    const text = await file.text(); const data = JSON.parse(text)
    if(data.meta){
      setContactName(data.meta.contactName ?? contactName)
      setIsOnline(data.meta.isOnline ?? isOnline)
      setBattery(data.meta.battery ?? battery)
      setCarrier(data.meta.carrier ?? carrier)
      setTime(data.meta.time ?? time)
      setDeviceColor(data.meta.deviceColor ?? deviceColor)
      setWallpaperColor(data.meta.wallpaperColor ?? wallpaperColor)
      setWallpaperImage(data.meta.wallpaperImage ?? '')
      setContactAvatar(data.meta.contactAvatar ?? null)
    }
    if(Array.isArray(data.messages)) setMessages(data.messages)
  }

  const doodles = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' width='360' height='640' opacity='0.08'>
      <defs>
        <pattern id='p' width='120' height='120' patternUnits='userSpaceOnUse'>
          <g fill='white'>
            <circle cx='12' cy='12' r='3'/>
            <rect x='60' y='20' width='10' height='10' rx='2'/>
            <path d='M90 80 l15 0 l-7 12 z'/>
          </g>
        </pattern>
      </defs>
      <rect width='100%' height='100%' fill='url(#p)' />
    </svg>`)

  const chatBgStyle = wallpaperImage ? { backgroundImage: `url(${wallpaperImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: wallpaperColor }

  return (
    <div className="container">
      <div className="card">
        <div className="content">
          <h1 className="h1">Simulador de Conversas WhatsApp</h1>
          <div className="small">Avatar do contato, icons atualizados, export PNG e import/export JSON (lote).</div>

          <div className="grid2">
            <div>
              <label>Contato</label>
              <input type="text" value={contactName} onChange={e=>setContactName(e.target.value)} />
            </div>
            <div className="row">
              <div>
                <label>Foto do contato</label>
                <button className="secondary small" onClick={()=>document.getElementById('avatarInput').click()}><Image className="icon" /> Upload</button>
                <input id="avatarInput" className="hidden" type="file" accept="image/*" style={{display:'none'}} onChange={async e=>{
                  const f = e.target.files?.[0]; if(!f) return; const d = await readFileAsDataURL(f); setContactAvatar(d)
                }}/>
              </div>
              {contactAvatar && <div className="avatar-preview"><img src={contactAvatar} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div>}
            </div>
            <div>
              <label>Hora (topo)</label>
              <input type="text" value={time} onChange={e=>setTime(e.target.value)} />
            </div>
            <div>
              <label>Bateria: {battery}%</label>
              <input type="range" min="1" max="100" value={battery} onChange={e=>setBattery(parseInt(e.target.value))} />
            </div>
            <div>
              <label>Operadora</label>
              <input type="text" value={carrier} onChange={e=>setCarrier(e.target.value)} />
            </div>
            <div>
              <label>Cor do aparelho</label>
              <input type="color" value={deviceColor} onChange={e=>setDeviceColor(e.target.value)} />
            </div>
          </div>

          <div className="card" style={{marginTop:12}}>
            <div className="content">
              <h3 className="h1" style={{fontSize:18}}>Wallpaper do chat</h3>
              <div className="grid2">
                <div>
                  <label>Cor sólida</label>
                  <input type="color" value={wallpaperColor} onChange={e=>setWallpaperColor(e.target.value)} />
                </div>
                <div className="row">
                  <div>
                    <label>Upload de imagem</label>
                    <button className="secondary small" onClick={()=>document.getElementById('wpInput').click()}><Image className="icon" /> Upload</button>
                    <input id="wpInput" type="file" accept="image/*" style={{display:'none'}} onChange={async e=>{
                      const f = e.target.files?.[0]; if(!f) return; const d = await readFileAsDataURL(f); setWallpaperImage(d)
                    }}/>
                  </div>
                  {wallpaperImage && <button className="ghost small" onClick={()=>setWallpaperImage('')}>Remover</button>}
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{marginTop:12}}>
            <div className="content">
              <h3 className="h1" style={{fontSize:18}}>Nova mensagem</h3>
              <div className="grid2">
                <div>
                  <label>Lado</label>
                  <select value={form.side} onChange={e=>setForm(f=>({...f, side:e.target.value}))}>
                    <option value="sent">Enviada (verde)</option>
                    <option value="received">Recebida (cinza)</option>
                  </select>
                </div>
                <div>
                  <label>Status</label>
                  <select value={form.status} onChange={e=>setForm(f=>({...f, status:e.target.value}))}>
                    <option value="none">Sem ticks</option>
                    <option value="sent">Enviado (✓)</option>
                    <option value="delivered">Entregue (✓✓)</option>
                    <option value="read">Lido (✓✓ azul)</option>
                  </select>
                </div>
                <div className="grid2" style={{gridColumn:'1 / span 2'}}>
                  <div style={{gridColumn:'1 / span 2'}}>
                    <label>Texto</label>
                    <textarea rows="3" value={form.text} onChange={e=>setForm(f=>({...f, text:e.target.value}))} placeholder="Digite a mensagem..."/>
                  </div>
                  <div>
                    <label>Hora (balão)</label>
                    <input type="text" value={form.timestamp} onChange={e=>setForm(f=>({...f, timestamp:e.target.value}))} />
                  </div>
                  <div className="row">
                    <label style={{margin:0}}>Mídia (opcional)</label>
                    <button className="secondary small" onClick={()=>document.getElementById('mediaInput').click()}><Image className="icon" /> Adicionar</button>
                    <input id="mediaInput" type="file" accept="image/*" style={{display:'none'}} onChange={async e=>{
                      const f = e.target.files?.[0]; if(!f) return; const d = await readFileAsDataURL(f); setForm(prev=>({...prev, media:d}))
                    }}/>
                    {form.media && <span style={{fontSize:12, color:'#6b7280'}}>imagem adicionada</span>}
                  </div>
                  <div style={{gridColumn:'1 / span 2'}} className="row">
                    <button onClick={onAddOrUpdate}>Adicionar</button>
                    <button className="secondary" onClick={()=>{setForm({ side: 'sent', text: '', timestamp: '11:19', status: 'read', media: null }); setEditIndex(null)}}>Limpar</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="list" style={{marginTop:10}}>
            <h3 className="h1" style={{fontSize:18}}>Mensagens</h3>
            {messages.length===0 && <div className="small">Nenhuma mensagem ainda.</div>}
            {messages.map((m,i)=>(
              <div key={i} className="item">
                <div style={{fontSize:14}}>
                  <div style={{fontWeight:600}}>{m.side==='sent'?'Você':contactName} — {m.timestamp} ({m.status})</div>
                  <div className="truncate">{m.text || (m.media? '[imagem]':'')}</div>
                </div>
                <div className="row">
                  <button className="ghost small" onClick={()=>move(i,-1)}><ArrowUp className="icon"/></button>
                  <button className="ghost small" onClick={()=>move(i,1)}><ArrowDown className="icon"/></button>
                  <button className="ghost small" onClick={()=>{setForm(m); setEditIndex(i)}}><Edit3 className="icon"/></button>
                  <button className="ghost small" onClick={()=>setMessages(msgs=>msgs.filter((_,idx)=>idx!==i))}><Trash2 className="icon"/></button>
                </div>
              </div>
            ))}
          </div>

          <div className="row" style={{marginTop:8}}>
            <button onClick={exportPNG}><Download className="icon"/> Exportar PNG</button>
            <button className="secondary" onClick={exportJSON}>Exportar JSON</button>
            <button className="secondary" onClick={()=>document.getElementById('importJsonInput').click()}>Importar JSON</button>
            <input id="importJsonInput" type="file" accept="application/json" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0]; if(f) importJSON(f)}}/>
          </div>
        </div>
      </div>

      <div className="phone-wrap">
        <div className="frame" style={{background:deviceColor}}>
          <div className="screen" ref={phoneRef}>
            <div className="status">
              <span>{time}</span>
              <div className="row" style={{color:'#fff',opacity:.9}}>
                <span style={{letterSpacing:'.5px'}}>{carrier}</span>
                <SignalHigh className="icon"/><Wifi className="icon"/>
                <div className="row"><BatteryFull className="icon"/><span>{battery}%</span></div>
              </div>
            </div>

            <div className="header">
              <div className="left">
                <div className="avatar">
                  {contactAvatar && <img src={contactAvatar} style={{width:'100%',height:'100%',objectFit:'cover'}}/>}
                </div>
                <div className="name">
                  <div className="title">{contactName}</div>
                  <div className="sub">{isOnline ? 'online' : 'últ. vez hoje'}</div>
                </div>
              </div>
              <div className="icons">
                <Video className="icon"/><Phone className="icon"/><MoreVertical className="icon"/>
              </div>
            </div>

            <div className="chat" style={chatBgStyle}>
              <div className="doodles" style={{backgroundImage:`url(${doodles})`}}/>
              <div className="inner">
              {messages.map((m,i)=>(
                <div key={i} className={`bubble ${m.side==='sent'?'sent':'recv'}`}>
                  {m.text && <div style={{whiteSpace:'pre-wrap'}}>{m.text}</div>}
                  {m.media && <img className="previewimg" src={m.media}/>}
                  <div className="meta">
                    <span>{m.timestamp}</span>
                    {m.status !== 'none' && <span style={{color: m.side==='sent' && m.status==='read' ? '#7dd3fc' : 'inherit'}}>{TICKS[m.status]}</span>}
                  </div>
                </div>
              ))}
              </div>
            </div>

            <div className="inputbar">
              <div className="inputfake">
                <Smile className="icon"/><span style={{flex:1,opacity:.7}}>Mensagem</span>
                <Paperclip className="icon"/><Camera className="icon"/>
              </div>
              <button className="fab" title="Exportar imagem" onClick={exportPNG}><Mic className="icon" style={{color:'#000'}}/></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
