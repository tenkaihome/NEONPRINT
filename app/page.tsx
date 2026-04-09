"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UploadCloud, Copy, Download, Layers, Coffee, X, Image as ImageIcon } from 'lucide-react';
import QRCode from 'react-qr-code';

export default function NeonPrint() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [density, setDensity] = useState<number>(110);
  const [contrast, setContrast] = useState<number>(1);
  const [charSet, setCharSet] = useState<string>('◆◇▲△○●◉ ');
  const [asciiArt, setAsciiArt] = useState<string>('');
  const colors = ['#38bdf8', '#818cf8', '#34d399', '#fb7185', '#ffffff'];
  const [activeColor, setActiveColor] = useState<string>(colors[0]);
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const DONATE_URL = "https://buymeacoffee.com/0xejebduoo";

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { const r = new FileReader(); r.onload = ev => { if (ev.target?.result) setImageSrc(ev.target.result as string); }; r.readAsDataURL(file); }
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith('image/')) { const r = new FileReader(); r.onload = ev => { if (ev.target?.result) setImageSrc(ev.target.result as string); }; r.readAsDataURL(file); }
  };
  const generateASCII = useCallback((src: string, d: number, c: number, chars: string) => {
    const img = new Image(); img.src = src;
    img.onload = () => {
      const canvas = canvasRef.current; if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true }); if (!ctx) return;
      const width = Math.max(10, d);
      const height = Math.floor((img.height/img.width)*width*0.61);
      canvas.width = width; canvas.height = Math.max(1, height);
      ctx.drawImage(img,0,0,width,height);
      const {data} = ctx.getImageData(0,0,width,height);
      let ascii='';
      for(let y=0;y<height;y++){
        for(let x=0;x<width;x++){
          const o=(y*width+x)*4;
          let v=data[o]*0.299+data[o+1]*0.587+data[o+2]*0.114;
          v=Math.max(0,Math.min(255,(v-128)*c+128));
          const norm=(255-v)/255;
          let ci=Math.floor(norm*chars.length);
          if(ci>=chars.length)ci=chars.length-1;
          ascii+=chars.length===0?' ':chars[ci];
        }
        ascii+='\n';
      }
      setAsciiArt(ascii);
    };
  },[]);
  useEffect(()=>{if(imageSrc)generateASCII(imageSrc,density,contrast,charSet);},[imageSrc,density,contrast,charSet,generateASCII]);
  const copy=()=>{if(asciiArt){navigator.clipboard.writeText(asciiArt);alert('Copied!');}};
  const save=()=>{
    if(!asciiArt)return;
    const b=new Blob([asciiArt],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(b);
    const a=document.createElement('a');a.href=url;a.download='neonprint.txt';a.click();URL.revokeObjectURL(url);
  };

  return (
    <div className="app-root">
      <header className="glass-header">
        <div className="g-logo">
          <div className="g-icon-wrap"><Layers size={22} /></div>
          <div className="g-name-wrap">
            <span className="g-name">NEON<span>PRINT</span></span>
            <span className="g-sub">shape character studio</span>
          </div>
        </div>
        <button className="coffee-btn" onClick={()=>setIsDonateOpen(true)}><Coffee size={15}/> Buy me a coffee</button>
      </header>

      <div className="g-workspace">
        <aside className="g-sidebar">
          <div className="g-card">
            <div className="g-card-title">Upload</div>
            <div className={`g-dropzone ${imageSrc?'active':''}`}
              onClick={()=>fileInputRef.current?.click()}
              onDragOver={e=>e.preventDefault()} onDrop={handleDrop}>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" hidden />
              {imageSrc?<><ImageIcon size={28}/><span>Layer Loaded</span></>:<><UploadCloud size={28}/><span>Drop image</span></>}
            </div>
          </div>
          <div className="g-card">
            <div className="g-card-title">Settings</div>
            <div className="g-field">
              <div className="g-field-label">DENSITY <span>{density}px</span></div>
              <input type="range" min="20" max="300" value={density} onChange={e=>setDensity(Number(e.target.value))} />
            </div>
            <div className="g-field">
              <div className="g-field-label">CONTRAST <span>{contrast.toFixed(1)}x</span></div>
              <input type="range" min="0.1" max="3.0" step="0.1" value={contrast} onChange={e=>setContrast(Number(e.target.value))} />
            </div>
            <div className="g-field">
              <div className="g-field-label">CHARSET</div>
              <input type="text" className="g-input" value={charSet} onChange={e=>setCharSet(e.target.value)} />
            </div>
          </div>
          <div className="g-actions">
            <button className="g-btn" onClick={copy} disabled={!imageSrc}><Copy size={14}/> Copy</button>
            <button className="g-btn" onClick={save} disabled={!imageSrc}><Download size={14}/> Export</button>
          </div>
          <div className="g-tip">
            <strong>TIP</strong> — Try shape symbols like <code>◆◇▲○</code> for a geometric art style!
          </div>
        </aside>

        <main className="g-canvas">
          <div className="g-canvas-header">
            <span className="g-canvas-tag">NEONPRINT RENDER</span>
            <div className="g-palette">
              {colors.map(c=><div key={c} className={`g-sw ${c===activeColor?'active':''}`} style={{background:c}} onClick={()=>setActiveColor(c)} />)}
            </div>
          </div>
          <div className="g-canvas-body">
            <pre className="g-output" style={{color:activeColor}}>{asciiArt||'Upload an image\nto see your shapes rendered here...'}</pre>
          </div>
        </main>
      </div>

      <canvas ref={canvasRef} hidden />

      <div className={`overlay ${isDonateOpen?'show':''}`} onClick={()=>setIsDonateOpen(false)}>
        <div className="modal" onClick={e=>e.stopPropagation()}>
          <button className="close-btn" onClick={()=>setIsDonateOpen(false)}><X size={18}/></button>
          <Coffee size={36} color="var(--accent)"/>
          <h2>Buy me a coffee</h2>
          <p>Support NEONPRINT</p>
          <div className="qr-wrap"><QRCode value={DONATE_URL} size={140} level="M"/></div>
          <a href={DONATE_URL} target="_blank" rel="noopener noreferrer">{DONATE_URL}</a>
        </div>
      </div>
    </div>
  );
}
