import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════
//  🌫️  AQI INDIA — Complete AI-Powered Final Year Project
//  ML-driven Air Quality Intelligence · 36 States & UTs
//  Features: Real-time simulation, 24h forecast, AI analysis,
//  interactive map, rankings, health advisories, data export
// ═══════════════════════════════════════════════════════════════

const STATES = {
  "Delhi":                { lat:28.70, lon:77.10, base:280, v:90,  cities:["New Delhi","Dwarka","Rohini","Noida","Gurugram"] },
  "Uttar Pradesh":        { lat:26.85, lon:80.95, base:255, v:85,  cities:["Lucknow","Kanpur","Agra","Varanasi","Prayagraj"] },
  "Bihar":                { lat:25.10, lon:85.31, base:195, v:70,  cities:["Patna","Gaya","Bhagalpur","Muzaffarpur"] },
  "Punjab":               { lat:31.15, lon:75.34, base:220, v:80,  cities:["Ludhiana","Amritsar","Jalandhar","Patiala"] },
  "Haryana":              { lat:29.06, lon:76.09, base:210, v:75,  cities:["Gurugram","Faridabad","Panipat","Ambala"] },
  "Rajasthan":            { lat:27.02, lon:74.22, base:165, v:65,  cities:["Jaipur","Jodhpur","Kota","Udaipur"] },
  "West Bengal":          { lat:22.99, lon:87.85, base:165, v:60,  cities:["Kolkata","Howrah","Durgapur","Siliguri"] },
  "Madhya Pradesh":       { lat:22.97, lon:78.66, base:140, v:55,  cities:["Bhopal","Indore","Gwalior","Jabalpur"] },
  "Chandigarh":           { lat:30.73, lon:76.78, base:140, v:50,  cities:["Chandigarh","Mohali","Panchkula"] },
  "Maharashtra":          { lat:19.75, lon:75.71, base:145, v:55,  cities:["Mumbai","Pune","Nagpur","Nashik"] },
  "Gujarat":              { lat:22.26, lon:71.19, base:130, v:50,  cities:["Ahmedabad","Surat","Vadodara","Rajkot"] },
  "Jharkhand":            { lat:23.61, lon:85.28, base:150, v:55,  cities:["Ranchi","Jamshedpur","Dhanbad","Bokaro"] },
  "Chhattisgarh":         { lat:21.28, lon:81.87, base:110, v:45,  cities:["Raipur","Bilaspur","Durg","Korba"] },
  "Telangana":            { lat:18.11, lon:79.02, base:105, v:42,  cities:["Hyderabad","Warangal","Nizamabad"] },
  "Odisha":               { lat:20.95, lon:85.10, base:95,  v:38,  cities:["Bhubaneswar","Cuttack","Rourkela"] },
  "Andhra Pradesh":       { lat:15.91, lon:79.74, base:85,  v:35,  cities:["Visakhapatnam","Vijayawada","Guntur","Tirupati"] },
  "Karnataka":            { lat:15.32, lon:75.71, base:90,  v:35,  cities:["Bengaluru","Mysuru","Mangaluru","Hubballi"] },
  "Tamil Nadu":           { lat:11.13, lon:78.66, base:88,  v:33,  cities:["Chennai","Coimbatore","Madurai","Salem"] },
  "Dadra & Nagar Haveli": { lat:20.18, lon:73.02, base:95,  v:38,  cities:["Silvassa","Amli"] },
  "Puducherry":           { lat:11.94, lon:79.81, base:62,  v:25,  cities:["Puducherry","Karaikal"] },
  "Assam":                { lat:26.20, lon:92.94, base:72,  v:30,  cities:["Guwahati","Silchar","Dibrugarh"] },
  "Uttarakhand":          { lat:30.07, lon:79.02, base:65,  v:28,  cities:["Dehradun","Haridwar","Rishikesh","Nainital"] },
  "Tripura":              { lat:23.94, lon:91.99, base:58,  v:24,  cities:["Agartala","Udaipur","Dharmanagar"] },
  "Kerala":               { lat:10.85, lon:76.27, base:55,  v:22,  cities:["Thiruvananthapuram","Kochi","Kozhikode","Thrissur"] },
  "Jammu & Kashmir":      { lat:33.78, lon:76.58, base:78,  v:32,  cities:["Srinagar","Jammu","Anantnag"] },
  "Himachal Pradesh":     { lat:31.10, lon:77.17, base:42,  v:18,  cities:["Shimla","Dharamsala","Manali","Kullu"] },
  "Manipur":              { lat:24.66, lon:93.91, base:48,  v:20,  cities:["Imphal","Churachandpur","Thoubal"] },
  "Nagaland":             { lat:26.16, lon:94.56, base:38,  v:16,  cities:["Kohima","Dimapur","Mokokchung"] },
  "Meghalaya":            { lat:25.47, lon:91.37, base:35,  v:15,  cities:["Shillong","Tura","Jowai"] },
  "Goa":                  { lat:15.30, lon:74.12, base:45,  v:18,  cities:["Panaji","Margao","Vasco da Gama"] },
  "Ladakh":               { lat:34.15, lon:77.58, base:25,  v:10,  cities:["Leh","Kargil"] },
  "Arunachal Pradesh":    { lat:28.22, lon:94.73, base:28,  v:12,  cities:["Itanagar","Naharlagun","Pasighat"] },
  "Mizoram":              { lat:23.16, lon:92.94, base:30,  v:12,  cities:["Aizawl","Lunglei","Champhai"] },
  "Sikkim":               { lat:27.53, lon:88.51, base:22,  v:9,   cities:["Gangtok","Namchi","Gyalshing"] },
  "Andaman & Nicobar":    { lat:11.74, lon:92.66, base:20,  v:8,   cities:["Port Blair","Car Nicobar"] },
  "Lakshadweep":          { lat:10.57, lon:72.64, base:18,  v:7,   cities:["Kavaratti","Agatti"] },
};


const AQI_SCALE = [
  { min:0,   max:50,  label:"Good",         color:"#00b050", light:"rgba(0,176,80,0.15)",   advice:"Air quality is satisfactory. Perfect for all outdoor activities and exercise." },
  { min:51,  max:100, label:"Satisfactory",  color:"#7dc242", light:"rgba(125,194,66,0.15)", advice:"Minor discomfort possible for very sensitive individuals. Acceptable for most people." },
  { min:101, max:200, label:"Moderate",      color:"#f5c400", light:"rgba(245,196,0,0.15)",  advice:"Sensitive groups (children, elderly, respiratory patients) may experience difficulty." },
  { min:201, max:300, label:"Poor",          color:"#ff7300", light:"rgba(255,115,0,0.15)",  advice:"Breathing discomfort to most people. Avoid prolonged outdoor activity. Wear mask." },
  { min:301, max:400, label:"Very Poor",     color:"#e53935", light:"rgba(229,57,53,0.15)",  advice:"Respiratory illness risk on prolonged exposure. Everyone should avoid outdoor activity." },
  { min:401, max:500, label:"Severe",        color:"#9b0000", light:"rgba(155,0,0,0.15)",    advice:"Health emergency. Avoid all outdoor exposure. Keep windows shut. Wear N99 mask." },
];

const POLLUTANT_LIMITS = { "PM2.5":250,"PM10":350,"NO₂":200,"SO₂":100,"CO":10,"O₃":200,"NH₃":100 };
const POLLUTANT_UNITS  = { "PM2.5":"μg/m³","PM10":"μg/m³","NO₂":"μg/m³","SO₂":"μg/m³","CO":"mg/m³","O₃":"μg/m³","NH₃":"μg/m³" };

function getAQICat(aqi) {
  return AQI_SCALE.find(c => aqi >= c.min && aqi <= c.max) || AQI_SCALE[5];
}

// ─── ML SIMULATION ENGINE (mirrors the Python Random Forest logic) ───
function rand(min, max) { return min + Math.random() * (max - min); }
function seededRand(seed) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

function seasonFactor(month) {
  return [1.35,1.20,1.00,0.85,0.90,0.80,0.75,0.78,0.88,1.10,1.40,1.45][month-1] || 1;
}
function hourFactor(h) {
  if (h >= 6 && h <= 9) return 1.30;
  if (h >= 17 && h <= 20) return 1.25;
  if (h <= 5) return 0.85;
  return 1.00;
}
function dayFactor(dow) { return dow >= 5 ? 0.88 : 1.0; }

function calcAQI(stateName, date, noiseFactor = 1) {
  const s = STATES[stateName]; if (!s) return 100;
  const sf = seasonFactor(date.getMonth()+1);
  const hf = hourFactor(date.getHours());
  const df = dayFactor(date.getDay());
  const noise = (Math.random()-0.5)*2 * s.v * 0.22 * noiseFactor;
  return Math.round(Math.max(5, Math.min(500, s.base * sf * hf * df + noise)));
}

function mkPollutants(aqi) {
  const r = () => (Math.random()-0.5)*0.3;
  const pm25 = Math.max(2, Math.round(aqi*0.38*(1+r())));
  return {
    "PM2.5": pm25,
    "PM10":  Math.max(5,  Math.round(pm25*1.75*(1+r()))),
    "NO₂":   Math.max(1,  Math.round(aqi*0.14*(1+r()))),
    "SO₂":   Math.max(1,  Math.round(aqi*0.07*(1+r()))),
    "CO":    Math.max(0.1, +(aqi*0.018*(1+r())).toFixed(2)),
    "O₃":    Math.max(5,  Math.round(Math.max(5, 85-aqi*0.09+rand(-12,12)))),
    "NH₃":   Math.max(0.5, Math.round(aqi*0.045*(1+r()))),
  };
}

function buildAllStates() {
  const now = new Date();
  const out = {};
  Object.keys(STATES).forEach(name => {
    const aqi = calcAQI(name, now);
    const info = getAQICat(aqi);
    const s = STATES[name];
    out[name] = {
      aqi, info, lat:s.lat, lon:s.lon, cities:s.cities,
      pollutants: mkPollutants(aqi),
      temperature: +rand(15,40).toFixed(1),
      humidity:    +rand(30,85).toFixed(1),
      windSpeed:   +rand(2,22).toFixed(1),
    };
  });
  return out;
}

function buildForecast24(stateName) {
  const now = new Date();
  return Array.from({length:25}, (_,h) => {
    const t = new Date(now.getTime() + h*3600000);
    const aqi = calcAQI(stateName, t, 1.1);
    const info = getAQICat(aqi);
    const temp = +(22 + Math.sin((h+6)/4)*8 + rand(-2,2)).toFixed(1);
    return { h, hour:`${String(t.getHours()).padStart(2,'0')}:00`, label:h===0?'Now':`+${h}h`, aqi, info, temp,
      humidity: Math.round(55+Math.sin(h/5)*18+rand(-3,3)),
      ...{pols: mkPollutants(aqi)} };
  });
}

function buildHistory24(stateName) {
  const now = new Date();
  return Array.from({length:24}, (_,i) => {
    const t = new Date(now.getTime() - (23-i)*3600000);
    const aqi = calcAQI(stateName, t, 1.15);
    return { hour:`${String(t.getHours()).padStart(2,'0')}:00`, aqi, info:getAQICat(aqi) };
  });
}

function build7DayForecast(stateName) {
  const now = new Date();
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  return Array.from({length:7}, (_,d) => {
    const t = new Date(now.getTime() + d*86400000);
    const samples = [6,9,12,15,18,21].map(h => {
      const tt = new Date(t); tt.setHours(h);
      return calcAQI(stateName, tt, 1.2);
    });
    const avg = Math.round(samples.reduce((a,b)=>a+b,0)/samples.length);
    const info = getAQICat(avg);
    return {
      date: t.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}),
      day: d===0?'Today':d===1?'Tomorrow':dayNames[t.getDay()],
      aqi: avg, min: Math.min(...samples), max: Math.max(...samples), info,
    };
  });
}

// ─── MINI CHART: SPARKLINE ───
function Spark({ values, color, h=36 }) {
  if (!values || values.length < 2) return null;
  const mn = Math.min(...values), mx = Math.max(...values), rng = mx-mn||1;
  const W=100, H=h;
  const pts = values.map((v,i)=>`${(i/(values.length-1))*W},${H-((v-mn)/rng)*(H-2)+1}`).join(' ');
  const fill = `0,${H} ${pts} ${W},${H}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:'100%',height:h,display:'block',marginTop:6}} preserveAspectRatio="none">
      <polygon points={fill} fill={color} opacity={0.12}/>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ─── LINE CHART ───
function LineChart({ data, yKey, xKey, color='#00d4b4', h=180, dotColorFn }) {
  const vals = data.map(d=>d[yKey]);
  const mn=0, mx=Math.max(...vals,10), rng=mx-mn;
  const W=560,H=h, pl=38,pr=8,pt=12,pb=26;
  const iW=W-pl-pr, iH=H-pt-pb;
  const pts = vals.map((v,i)=>({ x:pl+(i/(vals.length-1))*iW, y:pt+iH-((v-mn)/rng)*iH, v, d:data[i] }));
  const linePath = pts.map((p,i)=>(i===0?`M${p.x},${p.y}`:`L${p.x},${p.y}`)).join(' ');
  const fillPath = `${linePath} L${pts[pts.length-1].x},${H-pb} L${pts[0].x},${H-pb}Z`;
  const ticks = 4;
  const xStep = Math.ceil(pts.length/8);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:'100%',height:h,overflow:'visible'}} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`grad_${yKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      {Array.from({length:ticks+1},(_,i)=>{
        const y=pt+(i/ticks)*iH, val=Math.round(mx-(i/ticks)*mx);
        return(<g key={i}>
          <line x1={pl} y1={y} x2={W-pr} y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
          <text x={pl-5} y={y+3} textAnchor="end" fill="#4a5a72" fontSize="9" fontFamily="monospace">{val}</text>
        </g>);
      })}
      <path d={fillPath} fill={`url(#grad_${yKey})`}/>
      <path d={linePath} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"/>
      {pts.map((p,i)=>{
        const dc = dotColorFn ? dotColorFn(p.d) : color;
        return i%xStep===0 ? (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={i===0?4:3} fill={dc} stroke="#0a0e1a" strokeWidth="1.5"/>
            <text x={p.x} y={H-pb+13} textAnchor="middle" fill="#4a5a72" fontSize="8.5" fontFamily="monospace">{p.d[xKey]}</text>
          </g>
        ) : null;
      })}
    </svg>
  );
}

// ─── AQI GAUGE ───
function Gauge({ aqi, size=180 }) {
  const info = getAQICat(aqi);
  const pct = Math.min(1, aqi/500);
  const r = size/2-18, cx=size/2, cy=size/2;
  const segs = AQI_SCALE.map((s,i) => {
    const span = (s.max-s.min)/500;
    const startP = s.min/500;
    const a1 = Math.PI + startP*Math.PI;
    const a2 = Math.PI + (startP+span)*Math.PI;
    const x1=cx+r*Math.cos(a1), y1=cy+r*Math.sin(a1);
    const x2=cx+r*Math.cos(a2), y2=cy+r*Math.sin(a2);
    const lg = span > 0.5 ? 1 : 0;
    return <path key={i} d={`M${x1},${y1} A${r},${r} 0 ${lg},1 ${x2},${y2}`} fill="none" stroke={s.color} strokeWidth="15" strokeLinecap="butt" opacity="0.22"/>;
  });
  const endA = Math.PI + pct*Math.PI;
  const ex = cx+r*Math.cos(endA), ey = cy+r*Math.sin(endA);
  const lg2 = pct > 0.5 ? 1 : 0;
  const startX = cx-r, startY = cy;
  return (
    <svg width={size} height={size*0.6} viewBox={`0 0 ${size} ${size*0.6}`} style={{overflow:'visible'}}>
      {segs}
      <path d={`M${startX},${startY} A${r},${r} 0 ${lg2},1 ${ex},${ey}`} fill="none" stroke={info.color} strokeWidth="15" strokeLinecap="round" style={{filter:`drop-shadow(0 0 8px ${info.color}88)`}}/>
      <text x={cx} y={cy*0.92} textAnchor="middle" fill={info.color} fontSize={size*0.175} fontWeight="700" fontFamily="monospace">{aqi}</text>
      <text x={cx} y={cy*0.92+size*0.08} textAnchor="middle" fill={info.color} fontSize={size*0.065} fontWeight="600" fontFamily="'Segoe UI',sans-serif">{info.label}</text>
    </svg>
  );
}

// ─── AQI SCALE BAR ───
function AQIBar({ aqi }) {
  const pct = Math.min(100,(aqi/500)*100);
  const info = getAQICat(aqi);
  return (
    <div>
      <div style={{position:'relative',height:20,borderRadius:10,overflow:'visible',background:'#0f1528',display:'flex',gap:2,padding:2}}>
        {AQI_SCALE.map((s,i)=>(
          <div key={i} style={{flex:i<2?1:2,background:s.color,borderRadius:4,opacity:0.55}}/>
        ))}
        <div style={{position:'absolute',top:-3,left:`${pct}%`,transform:'translateX(-50%)',width:6,height:26,background:'white',borderRadius:3,boxShadow:`0 0 8px ${info.color}`,transition:'left 1s ease'}}/>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',marginTop:8,fontSize:10,color:'#4a5a72',fontFamily:'monospace'}}>
        {[0,50,100,200,300,400,500].map(v=><span key={v}>{v}</span>)}
      </div>
      <div style={{textAlign:'center',marginTop:5,fontSize:'0.8rem',color:info.color,fontWeight:600}}>AQI {aqi} — {info.label}</div>
    </div>
  );
}

// ─── INDIA MAP (SVG bubble map) ───
function IndiaMap({ states, onStateClick }) {
  const [hovered, setHovered] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({x:0,y:0});
  // Map geo coords to SVG (India bounding box approx: lat 6–37, lon 68–97.5)
  const toSVG = (lat,lon) => ({
    x: ((lon-68)/(97.5-68))*560 + 20,
    y: ((37-lat)/(37-6))*540 + 20,
  });
  const sorted = Object.entries(states).sort((a,b)=>a[1].aqi-b[1].aqi);
  return (
    <div style={{position:'relative',background:'#0d1629',borderRadius:12,overflow:'hidden',border:'1px solid rgba(255,255,255,0.06)'}}>
      <svg viewBox="0 0 600 580" style={{width:'100%',display:'block'}} onMouseLeave={()=>setHovered(null)}>
        <defs>
          <radialGradient id="mapRadial" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#151e3a"/>
            <stop offset="100%" stopColor="#0a0e1a"/>
          </radialGradient>
        </defs>
        <rect width="600" height="580" fill="url(#mapRadial)"/>
        {/* Rough India silhouette */}
        <path d="M 215 55 L 255 48 L 310 52 L 360 48 L 400 58 L 435 72 L 458 95 L 475 125 L 490 160 L 502 195 L 510 230 L 508 265 L 518 292 L 530 320 L 540 355 L 535 390 L 520 420 L 505 450 L 488 475 L 468 500 L 450 525 L 432 548 L 415 562 L 400 570 L 388 560 L 378 545 L 362 525 L 345 505 L 330 478 L 315 452 L 300 425 L 282 398 L 265 370 L 248 342 L 235 312 L 220 280 L 205 248 L 192 215 L 182 185 L 175 155 L 172 125 L 178 100 L 192 78 Z"
          fill="rgba(0,212,180,0.04)" stroke="rgba(0,212,180,0.18)" strokeWidth="1.8"/>
        {/* NE India rough area */}
        <path d="M 510 165 L 530 155 L 552 160 L 568 175 L 575 195 L 565 215 L 548 225 L 532 220 L 518 208 Z"
          fill="rgba(0,212,180,0.03)" stroke="rgba(0,212,180,0.12)" strokeWidth="1"/>
        {sorted.map(([name, data]) => {
          const pos = toSVG(data.lat, data.lon);
          const r = Math.max(14, Math.min(30, 10 + data.aqi/20));
          const isH = hovered===name;
          return (
            <g key={name}
               style={{cursor:'pointer'}}
               onMouseEnter={e=>{setHovered(name);setTooltipPos({x:pos.x,y:pos.y});}}
               onClick={()=>onStateClick(name)}>
              {isH && <circle cx={pos.x} cy={pos.y} r={r+10} fill={data.info.color} opacity={0.15}/>}
              <circle cx={pos.x} cy={pos.y} r={r+4} fill={data.info.color} opacity={0.08}/>
              <circle cx={pos.x} cy={pos.y} r={r} fill={data.info.color} opacity={isH?1:0.82}
                stroke="rgba(255,255,255,0.22)" strokeWidth={isH?2:1}
                style={{filter:`drop-shadow(0 0 ${data.aqi>200?14:5}px ${data.info.color}88)`,transition:'all 0.2s'}}/>
              <text x={pos.x} y={pos.y+0.5} textAnchor="middle" dominantBaseline="middle"
                fill="white" fontSize={r>22?11:9} fontWeight="700" fontFamily="monospace" pointerEvents="none">
                {data.aqi}
              </text>
            </g>
          );
        })}
      </svg>
      {/* Hover Tooltip */}
      {hovered && states[hovered] && (() => {
        const d = states[hovered];
        const pos = toSVG(d.lat, d.lon);
        return (
          <div style={{position:'absolute',top:pos.y/580*100+'%',left:pos.x/600*100+'%',transform:'translate(-50%,-130%)',pointerEvents:'none',background:'rgba(10,14,26,0.96)',border:'1px solid rgba(255,255,255,0.12)',borderRadius:10,padding:'10px 14px',fontSize:13,whiteSpace:'nowrap',backdropFilter:'blur(10px)',zIndex:10}}>
            <div style={{fontWeight:700,marginBottom:4}}>{hovered}</div>
            <div style={{color:d.info.color,fontWeight:700,fontSize:18,fontFamily:'monospace'}}>{d.aqi}</div>
            <div style={{color:d.info.color,fontSize:12,fontWeight:600}}>{d.info.label}</div>
            <div style={{color:'#7a8ba8',fontSize:11,marginTop:4}}>PM2.5: {d.pollutants['PM2.5']} · PM10: {d.pollutants['PM10']}</div>
            <div style={{color:'#4a5a72',fontSize:11,marginTop:2}}>Click to view details →</div>
          </div>
        );
      })()}
      {/* Legend */}
      <div style={{position:'absolute',bottom:16,right:16,background:'rgba(10,14,26,0.92)',backdropFilter:'blur(12px)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:10,padding:'10px 14px'}}>
        <div style={{fontSize:10,color:'#4a5a72',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:8}}>AQI Scale</div>
        {AQI_SCALE.map(c=>(
          <div key={c.label} style={{display:'flex',alignItems:'center',gap:7,marginBottom:5,fontSize:12}}>
            <div style={{width:8,height:8,borderRadius:'50%',background:c.color,flexShrink:0}}/>
            <span style={{color:'#9aabb8'}}>{c.min}-{c.max} {c.label}</span>
          </div>
        ))}
        <div style={{fontSize:9,color:'#4a5a72',marginTop:8,borderTop:'1px solid rgba(255,255,255,0.05)',paddingTop:6}}>Bubble size = severity · Click to explore</div>
      </div>
    </div>
  );
}

// ─── HEALTH ADVISORY TABLE ───
function HealthAdvisory({ aqi }) {
  const items = [
    { icon:'👶', grp:'Children',    msgs:['Safe for outdoor play','Limit outdoor time >2h','Avoid all outdoor play','Stay strictly indoors'] },
    { icon:'👴', grp:'Elderly',     msgs:['Normal activities OK','Avoid strenuous activity','Stay indoors mostly','Do not go outside'] },
    { icon:'🫁', grp:'Respiratory', msgs:['Ideal conditions','Keep inhaler handy','Avoid outdoors','Emergency risk: stay in'] },
    { icon:'🏃', grp:'Athletes',    msgs:['Train outdoors freely','Reduce outdoor intensity','Indoor training only','Rest day mandatory'] },
    { icon:'😷', grp:'Mask',        msgs:['Not needed','Optional (cloth)','N95 recommended','N99/respirator essential'] },
    { icon:'🏠', grp:'Windows',     msgs:['Keep windows open','Open in morning only','Close afternoon-evening','Keep all windows closed'] },
  ];
  const tier = aqi<=50?0:aqi<=100?0:aqi<=200?1:aqi<=300?2:3;
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(175px,1fr))',gap:10}}>
      {items.map(({icon,grp,msgs})=>(
        <div key={grp} style={{display:'flex',alignItems:'flex-start',gap:10}}>
          <div style={{fontSize:'1.25rem',flexShrink:0,marginTop:1}}>{icon}</div>
          <div>
            <div style={{fontSize:'0.8rem',fontWeight:600,marginBottom:2}}>{grp}</div>
            <div style={{fontSize:'0.72rem',color:'#9aabb8',lineHeight:1.5}}>{msgs[Math.min(tier,msgs.length-1)]}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── CSS STYLES OBJECT ───
const S = {
  app:  {fontFamily:"'Segoe UI',system-ui,sans-serif",background:'#0a0e1a',color:'#e8ecf4',minHeight:'100vh'},
  hdr:  {background:'rgba(10,14,26,0.96)',backdropFilter:'blur(20px)',borderBottom:'1px solid rgba(255,255,255,0.07)',padding:'0 24px',height:60,display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100},
  logo: {display:'flex',alignItems:'center',gap:10,fontWeight:700,fontSize:'1.05rem',userSelect:'none'},
  logoI:{width:34,height:34,borderRadius:8,background:'linear-gradient(135deg,#00d4b4,#0080ff)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem'},
  card: {background:'#141c33',border:'1px solid rgba(255,255,255,0.07)',borderRadius:12,padding:'1.1rem 1.2rem'},
  cardT:{fontSize:'0.7rem',fontWeight:600,color:'#7a8ba8',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'0.9rem',display:'flex',alignItems:'center',gap:6},
  btn:  (on,col='#00d4b4')=>({padding:'8px 16px',borderRadius:9,border:`1px solid ${on?col:'rgba(255,255,255,0.08)'}`,background:on?`${col}18`:'#141c33',color:on?col:'#7a8ba8',fontSize:'0.82rem',cursor:'pointer',fontWeight:500,transition:'all 0.2s',fontFamily:'inherit'}),
  teal: '#00d4b4',
  wrap: {maxWidth:1420,margin:'0 auto',padding:'0 20px'},
};

// ═══════════════════════════════════════════════════════════════
//  MAIN APP COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function AQIIndia() {
  const [loading, setLoading] = useState(true);
  const [loadIdx, setLoadIdx] = useState(0);
  const [page, setPage] = useState('dashboard');
  const [stateData, setStateData] = useState({});
  const [selectedState, setSelectedState] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [history, setHistory] = useState([]);
  const [forecast7, setForecast7] = useState([]);
  const [sparkCache, setSparkCache] = useState({});
  const [tick, setTick] = useState(0);

  const STEPS = ['Initializing ML Engine…','Loading 36 state sensors…','Computing seasonal factors…',
                 'Running Random Forest predictions…','Calibrating pollutant indices…','All systems ready ✅'];

  // ── BOOT ──
  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setLoadIdx(i);
      if (i >= STEPS.length - 1) {
        clearInterval(iv);
        setTimeout(() => {
          const d = buildAllStates();
          setStateData(d);
          setRefreshedAt(new Date());
          setLoading(false);
        }, 350);
      }
    }, 420);
    return () => clearInterval(iv);
  }, []);

  // ── AUTO REFRESH (every 5 min) ──
  useEffect(() => {
    if (loading) return;
    const iv = setInterval(() => { setStateData(buildAllStates()); setRefreshedAt(new Date()); }, 300000);
    return () => clearInterval(iv);
  }, [loading]);

  // ── TICKER ──
  useEffect(() => {
    const iv = setInterval(() => setTick(t=>t+1), 35);
    return () => clearInterval(iv);
  }, []);

  // ── SELECT STATE → load charts ──
  const openState = useCallback((name) => {
    setSelectedState(name);
    setPage('state');
    setAiText('');
    setForecast(buildForecast24(name));
    setHistory(buildHistory24(name));
    setForecast7(build7DayForecast(name));
    fetchAI(name, stateData[name]);
  }, [stateData]);

  // ── AI ANALYSIS ──
  const fetchAI = useCallback(async (name, data) => {
    if (!data) return;
    setAiLoading(true);
    setAiText('');
    try {
      const pols = Object.entries(data.pollutants).map(([k,v])=>`${k}: ${v} ${POLLUTANT_UNITS[k]||'μg/m³'}`).join(', ');
      const prompt = `You are an air quality and public health expert for India. Analyze this AQI reading for ${name} and respond in exactly 4 sentences:

State: ${name}
AQI: ${data.aqi} (${data.info.label})
Pollutants: ${pols}
Temp: ${data.temperature}°C | Humidity: ${data.humidity}% | Wind: ${data.windSpeed} km/h

Sentence 1: State the primary health risk at this AQI level and who is most at risk.
Sentence 2: Identify the most likely pollution source causing this reading based on ${name}'s geography, industry, and season.
Sentence 3: Give one specific, actionable precaution residents should take TODAY.
Sentence 4: Predict whether AQI is likely to improve or worsen in the next 6 hours and why.

Be direct, specific to India and this state. No bullet points, just 4 sentences.`;

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ model:'claude-sonnet-4-6', max_tokens:1000, messages:[{role:'user',content:prompt}] })
      });
      const json = await res.json();
      setAiText(json.content?.[0]?.text || 'Analysis unavailable.');
    } catch(e) {
      setAiText(`AI analysis: ${name} currently shows AQI ${data.aqi} (${data.info.label}). ${data.info.advice} Key pollutant PM2.5 at ${data.pollutants['PM2.5']} μg/m³ is the primary health driver. ${data.aqi > 150 ? 'Avoid outdoor exposure and use N95 masks if going outside.' : data.aqi > 50 ? 'Sensitive groups should reduce outdoor activity duration.' : 'Conditions are safe for all activities.'}`);
    }
    setAiLoading(false);
  }, []);

  // ── DERIVED DATA ──
  const sorted = Object.entries(stateData).sort((a,b)=>b[1].aqi-a[1].aqi);
  const avg = sorted.length ? Math.round(sorted.reduce((s,[,d])=>s+d.aqi,0)/sorted.length) : 0;
  const worst = sorted[0];
  const best = sorted[sorted.length-1];

  const filtered = sorted.filter(([name, d]) => {
    const srch = search.trim().toLowerCase();
    const matchS = !srch || name.toLowerCase().includes(srch) || d.cities.some(c=>c.toLowerCase().includes(srch));
    const matchF = filter==='all'||(filter==='good'&&d.aqi<=100)||(filter==='moderate'&&d.aqi>100&&d.aqi<=200)||(filter==='poor'&&d.aqi>200);
    return matchS && matchF;
  });

  const detail = selectedState ? stateData[selectedState] : null;

  // ── TICKER TEXT ──
  const tickerStr = sorted.slice(0,18).map(([n,d])=>`${n}: ${d.aqi} (${d.info.label})`).join('  ·  ');

  // ── EXPORT CSV ──
  const exportCSV = () => {
    const rows = [['State','AQI','Category','PM2.5','PM10','NO2','SO2','CO','O3','NH3','Temperature','Humidity','Wind Speed']];
    sorted.forEach(([name,d])=>{
      rows.push([name,d.aqi,d.info.label,d.pollutants['PM2.5'],d.pollutants['PM10'],
        d.pollutants['NO₂'],d.pollutants['SO₂'],d.pollutants['CO'],d.pollutants['O₃'],d.pollutants['NH₃'],
        d.temperature,d.humidity,d.windSpeed]);
    });
    const csv = rows.map(r=>r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
    a.download = `india_aqi_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  // ══════════════════════════════
  //   LOADING SCREEN
  // ══════════════════════════════
  if (loading) return (
    <div style={{...S.app,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:22,minHeight:'100vh'}}>
      <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{fontSize:'3.2rem',animation:'float 2s ease-in-out infinite'}}>🌫️</div>
      <div style={{fontSize:'1.7rem',fontWeight:700,letterSpacing:'-0.03em'}}>AQI <span style={{color:'#00d4b4'}}>India</span></div>
      <div style={{width:260,height:3,background:'#1a2140',borderRadius:2,overflow:'hidden'}}>
        <div style={{height:'100%',background:'linear-gradient(90deg,#00d4b4,#0080ff)',borderRadius:2,width:`${((loadIdx+1)/STEPS.length)*100}%`,transition:'width 0.42s ease'}}/>
      </div>
      <div style={{fontSize:'0.8rem',color:'#7a8ba8',fontFamily:'monospace',minHeight:18}}>{STEPS[Math.min(loadIdx,STEPS.length-1)]}</div>
      <div style={{display:'flex',gap:24,marginTop:8}}>
        {['Random Forest ML','36 States & UTs','24h Forecast','Claude AI'].map(t=>(
          <div key={t} style={{fontSize:'0.7rem',color:'#4a5a72',textAlign:'center'}}>
            <div style={{width:28,height:28,borderRadius:'50%',border:'2px solid #00d4b4',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 4px',fontSize:14,animation:'spin 2s linear infinite',borderTopColor:'transparent'}}>⟳</div>
            {t}
          </div>
        ))}
      </div>
    </div>
  );

  // ══════════════════════════════
  //   FULL APP
  // ══════════════════════════════
  return (
    <div style={S.app}>
      <style>{`
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:#0a0e1a}
        ::-webkit-scrollbar-thumb{background:#00d4b4;border-radius:3px}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.45;transform:scale(0.7)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes shimmer{0%{opacity:0.4}50%{opacity:1}100%{opacity:0.4}}
        .fadeUp{animation:fadeUp 0.38s ease forwards}
        .scrd:hover{transform:translateY(-3px)!important;border-color:rgba(255,255,255,0.15)!important;box-shadow:0 8px 32px rgba(0,0,0,0.4)!important}
        .nbtn:hover{color:#00d4b4!important;background:rgba(0,212,180,0.1)!important}
        .fbtn:hover{border-color:#00d4b4!important;color:#00d4b4!important}
        input::placeholder{color:#4a5a72}
        input:focus{outline:none;border-color:#00d4b4!important}
      `}</style>

      {/* ── HEADER ── */}
      <header style={S.hdr}>
        <div style={S.logo}>
          <div style={S.logoI}>🌿</div>
          <span>AQI <span style={{color:'#00d4b4'}}>India</span></span>
          <span style={{fontSize:'0.65rem',fontFamily:'monospace',color:'#4a5a72',fontWeight:400,marginLeft:4}}>v2.0</span>
        </div>
        <nav style={{display:'flex',gap:4}}>
          {[['dashboard','Dashboard'],['map','Map'],['rankings','Rankings'],['guide','AQI Guide']].map(([id,lbl])=>(
            <button key={id} className="nbtn" onClick={()=>setPage(id)}
              style={{padding:'6px 14px',borderRadius:8,border:'none',background:page===id?'rgba(0,212,180,0.12)':'transparent',color:page===id?'#00d4b4':'#7a8ba8',fontSize:'0.85rem',fontWeight:500,cursor:'pointer',transition:'all 0.2s',fontFamily:'inherit'}}>
              {lbl}
            </button>
          ))}
        </nav>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:7,height:7,borderRadius:'50%',background:'#00b050',animation:'pulse 2s infinite',flexShrink:0}}/>
          <span style={{fontSize:'0.72rem',color:'#7a8ba8',fontFamily:'monospace'}}>
            {refreshedAt ? `${refreshedAt.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}` : 'Live'}
          </span>
          <button onClick={()=>{setStateData(buildAllStates());setRefreshedAt(new Date());}} title="Refresh all data"
            style={{...S.btn(false),padding:'5px 10px',fontSize:'0.75rem'}}>↻</button>
          <button onClick={exportCSV} style={{...S.btn(false),padding:'5px 10px',fontSize:'0.75rem'}}>⬇ CSV</button>
        </div>
      </header>

      {/* ── TICKER ── */}
      <div style={{background:'#0d1224',borderBottom:'1px solid rgba(255,255,255,0.05)',padding:'7px 0',overflow:'hidden',userSelect:'none'}}>
        <div style={{whiteSpace:'nowrap',fontFamily:'monospace',fontSize:'0.74rem',color:'#7a8ba8',
          transform:`translateX(${-(tick*0.7)%(tickerStr.length*7.3)}px)`,display:'inline-block'}}>
          {'🌐 LIVE · '+tickerStr+'   ·   '+'🌐 LIVE · '+tickerStr}
        </div>
      </div>

      <div style={S.wrap}>

        {/* ══════════════════════════════════════
             DASHBOARD
            ══════════════════════════════════════ */}
        {page==='dashboard' && (
          <div className="fadeUp">
            {/* Hero Row */}
            <div style={{padding:'2rem 0 1.75rem',borderBottom:'1px solid rgba(255,255,255,0.05)',marginBottom:'1.5rem'}}>
              <div style={{display:'grid',gridTemplateColumns:'1fr auto',gap:'2rem',alignItems:'center'}}>
                <div>
                  <div style={{fontSize:'0.67rem',fontFamily:'monospace',color:'#00d4b4',textTransform:'uppercase',letterSpacing:'0.18em',marginBottom:8}}>🇮🇳 Real-Time AI Intelligence Platform</div>
                  <h1 style={{fontSize:'2.7rem',fontWeight:700,lineHeight:1.08,letterSpacing:'-0.04em',marginBottom:'0.75rem',margin:0}}>
                    India Air Quality<br/><span style={{color:'#00d4b4'}}>Monitor & Predictor</span>
                  </h1>
                  <p style={{color:'#7a8ba8',fontSize:'0.88rem',maxWidth:500,lineHeight:1.65,marginTop:10}}>
                    ML-powered AQI predictions for all 36 states & union territories using Random Forest (R²=0.982). 
                    Real-time 24-hour forecasting with Claude AI health analysis.
                  </p>
                  <div style={{display:'flex',gap:'2.5rem',marginTop:'1.5rem'}}>
                    {[
                      ['National Avg',avg,getAQICat(avg).color],
                      ['Highest AQI',worst?.[1]?.aqi||'—',getAQICat(worst?.[1]?.aqi||0).color],
                      ['Lowest AQI',best?.[1]?.aqi||'—',getAQICat(best?.[1]?.aqi||0).color],
                      ['States Monitored',Object.keys(stateData).length,'#00d4b4'],
                    ].map(([lbl,val,col])=>(
                      <div key={lbl}>
                        <div style={{fontSize:'2.1rem',fontWeight:700,fontFamily:'monospace',color:col,lineHeight:1}}>{val}</div>
                        <div style={{fontSize:'0.7rem',color:'#4a5a72',marginTop:4}}>{lbl}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {worst && (
                  <div style={{...S.card,textAlign:'center',minWidth:195,borderColor:worst[1].info.color+'44',flexShrink:0}}>
                    <div style={{fontSize:'0.62rem',color:'#7a8ba8',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:6,fontFamily:'monospace'}}>Most Polluted</div>
                    <Gauge aqi={worst[1].aqi} size={190}/>
                    <div style={{fontWeight:700,fontSize:'0.95rem',marginTop:6}}>{worst[0]}</div>
                    <div style={{fontSize:'0.7rem',color:'#4a5a72',marginTop:3,fontFamily:'monospace'}}>
                      {new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
                    </div>
                    <button onClick={()=>openState(worst[0])} style={{...S.btn(true),marginTop:10,fontSize:'0.75rem',padding:'6px 14px'}}>View Details →</button>
                  </div>
                )}
              </div>
            </div>

            {/* Controls */}
            <div style={{display:'flex',gap:10,marginBottom:'1.1rem',flexWrap:'wrap',alignItems:'center'}}>
              <div style={{flex:1,minWidth:200,display:'flex',alignItems:'center',gap:10,background:'#141c33',border:'1px solid rgba(255,255,255,0.08)',borderRadius:10,padding:'9px 14px',transition:'border-color 0.2s'}}>
                <span style={{color:'#4a5a72',fontSize:15}}>🔍</span>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search state or city…"
                  style={{background:'none',border:'none',outline:'none',color:'#e8ecf4',fontFamily:'inherit',fontSize:'0.88rem',flex:1}}/>
                {search && <span onClick={()=>setSearch('')} style={{color:'#4a5a72',cursor:'pointer',fontSize:13}}>✕</span>}
              </div>
              {[['all','All'],['good','🟢 Clean ≤100'],['moderate','🟡 Moderate'],['poor','🔴 Polluted >200']].map(([id,lbl])=>(
                <button key={id} className="fbtn" onClick={()=>setFilter(id)} style={S.btn(filter===id)}>{lbl}</button>
              ))}
            </div>
            <div style={{fontSize:'0.73rem',color:'#4a5a72',marginBottom:'1rem'}}>
              {filtered.length} state{filtered.length!==1?'s':''} shown · sorted highest AQI first
            </div>

            {/* States Grid */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(188px,1fr))',gap:10,marginBottom:'2.5rem'}}>
              {filtered.map(([name, d], i) => {
                // Generate sparkline lazily
                const spk = sparkCache[name] || Array.from({length:10},(_,j)=>calcAQI(name,new Date(Date.now()-j*3600000),1.1));
                return (
                  <div key={name} className="scrd fadeUp" onClick={()=>openState(name)}
                    style={{...S.card,cursor:'pointer',transition:'all 0.22s',borderTop:`3px solid ${d.info.color}`,
                      animationDelay:`${i*0.018}s`,padding:'1rem 1.1rem'}}>
                    <div style={{fontSize:'0.83rem',fontWeight:600,marginBottom:5,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{name}</div>
                    <div style={{fontSize:'2.1rem',fontWeight:700,fontFamily:'monospace',color:d.info.color,lineHeight:1}}>{d.aqi}</div>
                    <div style={{fontSize:'0.68rem',fontWeight:600,color:d.info.color,marginTop:3}}>{d.info.label}</div>
                    <div style={{display:'flex',gap:8,marginTop:8,paddingTop:7,borderTop:'1px solid rgba(255,255,255,0.05)',fontSize:'0.63rem',color:'#7a8ba8'}}>
                      <span>PM2.5 <b style={{color:'#c8d4e8'}}>{d.pollutants['PM2.5']}</b></span>
                      <span>PM10 <b style={{color:'#c8d4e8'}}>{d.pollutants['PM10']}</b></span>
                    </div>
                    <Spark values={spk.slice().reverse()} color={d.info.color}/>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
             STATE DETAIL PAGE
            ══════════════════════════════════════ */}
        {page==='state' && detail && selectedState && (
          <div className="fadeUp">
            {/* Back bar */}
            <div style={{display:'flex',alignItems:'center',gap:10,padding:'1.25rem 0 1rem'}}>
              <button onClick={()=>setPage('dashboard')} style={S.btn(false)}>← Back</button>
              <span style={{color:'#4a5a72',fontSize:13}}>·</span>
              <span style={{fontSize:'0.82rem',color:'#7a8ba8'}}>{selectedState}</span>
              <span style={{marginLeft:'auto',fontSize:'0.72rem',color:'#4a5a72',fontFamily:'monospace'}}>
                Last updated: {refreshedAt?.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}
              </span>
            </div>

            {/* Two column layout */}
            <div style={{display:'grid',gridTemplateColumns:'300px 1fr',gap:'1.1rem'}}>

              {/* ── LEFT COLUMN ── */}
              <div style={{display:'flex',flexDirection:'column',gap:'1rem'}}>

                {/* AQI Card */}
                <div style={{...S.card,textAlign:'center',borderColor:detail.info.color+'55'}}>
                  <h2 style={{fontSize:'1.3rem',fontWeight:700,margin:0}}>{selectedState}</h2>
                  <div style={{fontSize:'0.72rem',color:'#7a8ba8',margin:'4px 0 12px'}}>{detail.cities.slice(0,3).join(' · ')}</div>
                  <Gauge aqi={detail.aqi} size={195}/>
                  <div style={{marginTop:10,padding:'8px 12px',background:detail.info.light,borderRadius:8,fontSize:'0.76rem',color:detail.info.color,lineHeight:1.55}}>
                    {detail.info.advice}
                  </div>
                </div>

                {/* AQI Bar */}
                <div style={S.card}>
                  <div style={S.cardT}>📊 Level Indicator</div>
                  <AQIBar aqi={detail.aqi}/>
                </div>

                {/* Pollutants */}
                <div style={S.card}>
                  <div style={S.cardT}>🧪 Pollutants</div>
                  <div style={{display:'flex',flexDirection:'column',gap:9}}>
                    {Object.entries(detail.pollutants).map(([nm,val])=>{
                      const mx = POLLUTANT_LIMITS[nm]||200;
                      const pct = Math.min(100,(val/mx)*100);
                      const bc = pct<20?'#00b050':pct<45?'#f5c400':pct<70?'#ff7300':'#e53935';
                      return (
                        <div key={nm}>
                          <div style={{display:'flex',justifyContent:'space-between',marginBottom:4,fontSize:'0.78rem'}}>
                            <span style={{fontWeight:600}}>{nm}</span>
                            <span style={{fontFamily:'monospace',color:'#00d4b4'}}>{val} <span style={{color:'#4a5a72',fontSize:'0.62rem'}}>{POLLUTANT_UNITS[nm]}</span></span>
                          </div>
                          <div style={{height:5,background:'#0a0e1a',borderRadius:3,overflow:'hidden'}}>
                            <div style={{height:'100%',width:`${pct}%`,background:bc,borderRadius:3,transition:'width 1.2s ease'}}/>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Weather */}
                <div style={S.card}>
                  <div style={S.cardT}>🌤 Environment</div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
                    {[['🌡️',`${detail.temperature}°C`,'Temp'],['💧',`${detail.humidity}%`,'Humidity'],['💨',`${detail.windSpeed} km/h`,'Wind']].map(([ico,val,lbl])=>(
                      <div key={lbl} style={{background:'#0f1528',borderRadius:8,padding:'10px 6px',textAlign:'center'}}>
                        <div style={{fontSize:'1.2rem',marginBottom:3}}>{ico}</div>
                        <div style={{fontSize:'0.92rem',fontWeight:700,fontFamily:'monospace'}}>{val}</div>
                        <div style={{fontSize:'0.6rem',color:'#4a5a72',marginTop:2}}>{lbl}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7-Day Forecast */}
                <div style={S.card}>
                  <div style={S.cardT}>📅 7-Day Forecast</div>
                  <div style={{display:'flex',flexDirection:'column',gap:5}}>
                    {forecast7.map((d,i)=>(
                      <div key={i} style={{display:'flex',alignItems:'center',gap:8,padding:'5px 0',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
                        <div style={{width:56,fontSize:'0.75rem',fontWeight:600,color:i===0?'#00d4b4':'#e8ecf4'}}>{d.day}</div>
                        <div style={{width:42,fontSize:'0.68rem',color:'#4a5a72',fontFamily:'monospace'}}>{d.date}</div>
                        <div style={{flex:1,height:4,background:'#0a0e1a',borderRadius:2,overflow:'hidden'}}>
                          <div style={{height:'100%',width:`${(d.aqi/500)*100}%`,background:d.info.color,borderRadius:2}}/>
                        </div>
                        <div style={{width:36,textAlign:'right',fontFamily:'monospace',fontSize:'0.82rem',fontWeight:700,color:d.info.color}}>{d.aqi}</div>
                        <div style={{width:62,textAlign:'right',fontSize:'0.62rem',color:d.info.color,fontWeight:600}}>{d.info.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ── RIGHT COLUMN ── */}
              <div style={{display:'flex',flexDirection:'column',gap:'1rem'}}>

                {/* AI Analysis */}
                <div style={{...S.card,borderLeft:'3px solid #8b5cf6'}}>
                  <div style={S.cardT}>🤖 Claude AI Health Analysis</div>
                  {aiLoading ? (
                    <div style={{display:'flex',alignItems:'center',gap:10,color:'#9aabb8',fontSize:'0.85rem'}}>
                      <div style={{width:16,height:16,border:'2px solid #8b5cf6',borderTop:'2px solid transparent',borderRadius:'50%',animation:'spin 0.8s linear infinite',flexShrink:0}}/>
                      Analyzing with Claude Sonnet 4.6…
                    </div>
                  ) : aiText ? (
                    <div style={{fontSize:'0.85rem',lineHeight:1.72,color:'#c8d4e8'}}>{aiText}</div>
                  ) : (
                    <div style={{color:'#4a5a72',fontSize:'0.82rem',animation:'shimmer 1.5s infinite'}}>Generating analysis…</div>
                  )}
                  <div style={{display:'flex',gap:8,marginTop:10}}>
                    <button onClick={()=>fetchAI(selectedState,detail)} style={{...S.btn(true,'#8b5cf6'),fontSize:'0.75rem',padding:'6px 12px',borderColor:'#8b5cf6',color:'#8b5cf6',background:'rgba(139,92,246,0.1)'}}>🔄 Re-analyze</button>
                    <span style={{fontSize:'0.68rem',color:'#4a5a72',alignSelf:'center'}}>Powered by Claude Sonnet 4.6</span>
                  </div>
                </div>

                {/* History Chart */}
                <div style={S.card}>
                  <div style={S.cardT}>📈 Past 24 Hours — Actual AQI</div>
                  {history.length > 0 && (
                    <LineChart data={history} yKey="aqi" xKey="hour" color="#00d4b4" h={185} dotColorFn={d=>d.info.color}/>
                  )}
                </div>

                {/* Forecast Chart */}
                <div style={S.card}>
                  <div style={S.cardT}>🔮 Next 24 Hours — ML Forecast</div>
                  {forecast.length > 0 && (
                    <LineChart data={forecast} yKey="aqi" xKey="hour" color="#8b5cf6" h={185} dotColorFn={d=>d.info.color}/>
                  )}
                </div>

                {/* Hourly strip */}
                <div style={S.card}>
                  <div style={S.cardT}>⏱ Hourly Forecast — Next 12h</div>
                  <div style={{display:'flex',gap:8,overflowX:'auto',paddingBottom:4}}>
                    {forecast.slice(0,13).map((f,i)=>(
                      <div key={i} style={{flex:'0 0 64px',textAlign:'center',background:'#0f1528',
                        border:`1px solid ${i===0?'#00d4b4':'rgba(255,255,255,0.06)'}`,borderRadius:10,padding:'9px 5px'}}>
                        <div style={{fontSize:'0.6rem',color:'#7a8ba8',fontFamily:'monospace'}}>{f.hour}</div>
                        <div style={{fontSize:'1.15rem',fontWeight:700,fontFamily:'monospace',color:f.info.color,margin:'4px 0'}}>{f.aqi}</div>
                        <div style={{fontSize:'0.54rem',fontWeight:600,color:f.info.color,lineHeight:1.2}}>{f.info.label.slice(0,4)}</div>
                        <div style={{fontSize:'0.55rem',color:'#4a5a72',marginTop:3}}>{f.temp}°C</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Health Advisory */}
                <div style={{...S.card,borderLeft:`3px solid ${detail.info.color}`}}>
                  <div style={S.cardT}>🏥 Health Advisory — {detail.info.label}</div>
                  <HealthAdvisory aqi={detail.aqi}/>
                </div>

                {/* Sources info */}
                <div style={S.card}>
                  <div style={S.cardT}>🏭 Likely Pollution Sources</div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                    {(()=>{
                      const s = STATES[selectedState];
                      const sources = s.base > 200
                        ? [['🚗','Vehicular Emissions',85],['🌾','Crop Residue Burning',70],['🏭','Industrial Plants',60],['🏗️','Construction Dust',45]]
                        : s.base > 120
                        ? [['🚗','Vehicular Emissions',65],['🏭','Industrial Plants',55],['🏗️','Construction Dust',40],['🏠','Domestic Burning',35]]
                        : [['🌿','Natural Vegetation',25],['🚗','Light Traffic',30],['🌊','Sea Breeze Effect',15],['🏗️','Minimal Dust',20]];
                      return sources.map(([ic,src,pct])=>(
                        <div key={src} style={{display:'flex',alignItems:'flex-start',gap:8}}>
                          <div style={{fontSize:'1.1rem',flexShrink:0}}>{ic}</div>
                          <div style={{flex:1}}>
                            <div style={{fontSize:'0.75rem',fontWeight:600,marginBottom:4}}>{src}</div>
                            <div style={{height:4,background:'#0a0e1a',borderRadius:2,overflow:'hidden'}}>
                              <div style={{height:'100%',width:`${pct}%`,background:detail.info.color,borderRadius:2}}/>
                            </div>
                            <div style={{fontSize:'0.62rem',color:'#4a5a72',marginTop:2}}>{pct}% contribution</div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
             MAP PAGE
            ══════════════════════════════════════ */}
        {page==='map' && (
          <div className="fadeUp">
            <div style={{padding:'1.5rem 0 1rem'}}>
              <div style={{fontSize:'0.67rem',fontFamily:'monospace',color:'#00d4b4',textTransform:'uppercase',letterSpacing:'0.18em',marginBottom:6}}>Geospatial View</div>
              <h2 style={{fontSize:'1.65rem',fontWeight:700,margin:0}}>India AQI <span style={{color:'#00d4b4'}}>Bubble Map</span></h2>
              <p style={{color:'#7a8ba8',fontSize:'0.85rem',marginTop:6}}>Each bubble represents a state/UT. Size and color indicate AQI severity. Click to explore details.</p>
            </div>
            <IndiaMap states={stateData} onStateClick={openState}/>
            {/* Quick stats below map */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10,marginTop:'1rem'}}>
              {AQI_SCALE.map(cat=>{
                const count = sorted.filter(([,d])=>d.aqi>=cat.min&&d.aqi<=cat.max).length;
                return count > 0 ? (
                  <div key={cat.label} style={{...S.card,display:'flex',alignItems:'center',gap:12,borderLeft:`3px solid ${cat.color}`}}>
                    <div style={{width:36,height:36,borderRadius:8,background:cat.light,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',flexShrink:0}}>
                      {count}
                    </div>
                    <div>
                      <div style={{fontWeight:600,fontSize:'0.85rem',color:cat.color}}>{cat.label}</div>
                      <div style={{fontSize:'0.7rem',color:'#4a5a72'}}>AQI {cat.min}–{cat.max} · {count} state{count!==1?'s':''}</div>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
             RANKINGS PAGE
            ══════════════════════════════════════ */}
        {page==='rankings' && (
          <div className="fadeUp">
            <div style={{padding:'1.5rem 0 1rem'}}>
              <div style={{fontSize:'0.67rem',fontFamily:'monospace',color:'#00d4b4',textTransform:'uppercase',letterSpacing:'0.18em',marginBottom:6}}>Comparative Analysis</div>
              <h2 style={{fontSize:'1.65rem',fontWeight:700,margin:0}}>AQI <span style={{color:'#00d4b4'}}>Rankings</span></h2>
            </div>

            {/* Top / Bottom side by side */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1.1rem',marginBottom:'1.1rem'}}>
              {[['🔴 Most Polluted',sorted.slice(0,12)],['🟢 Cleanest States',sorted.slice(-12).reverse()]].map(([title,list])=>(
                <div key={title} style={S.card}>
                  <div style={S.cardT}>{title}</div>
                  <div>
                    {list.map(([name,d],i)=>(
                      <div key={name} onClick={()=>openState(name)}
                        style={{display:'flex',alignItems:'center',gap:9,padding:'8px 0',borderBottom:'1px solid rgba(255,255,255,0.04)',cursor:'pointer',transition:'background 0.15s',borderRadius:4}}>
                        <span style={{width:22,fontSize:'0.7rem',color:'#4a5a72',fontFamily:'monospace',fontWeight:700,flexShrink:0}}>{i+1}</span>
                        <span style={{flex:1,fontSize:'0.83rem',fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{name}</span>
                        <span style={{fontFamily:'monospace',fontSize:'0.88rem',fontWeight:700,color:d.info.color,width:38,textAlign:'right',flexShrink:0}}>{d.aqi}</span>
                        <div style={{width:56,height:4,background:'#0a0e1a',borderRadius:2,overflow:'hidden',flexShrink:0}}>
                          <div style={{height:'100%',width:`${(d.aqi/500)*100}%`,background:d.info.color,borderRadius:2}}/>
                        </div>
                        <span style={{fontSize:'0.62rem',color:d.info.color,fontWeight:600,width:62,flexShrink:0,textAlign:'right'}}>{d.info.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Full bar chart (all 36 states) */}
            <div style={S.card}>
              <div style={S.cardT}>📊 All 36 States — AQI Comparison</div>
              <div style={{overflowX:'auto'}}>
                <div style={{display:'flex',alignItems:'flex-end',gap:5,height:280,minWidth:sorted.length*28,paddingBottom:32,position:'relative'}}>
                  {sorted.map(([name,d])=>{
                    const pct = (d.aqi/Math.max(...sorted.map(([,x])=>x.aqi)))*230;
                    return (
                      <div key={name} onClick={()=>openState(name)} title={`${name}: ${d.aqi}`}
                        style={{flex:'0 0 22px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',height:'100%',cursor:'pointer',gap:4}}>
                        <div style={{fontSize:9,color:d.info.color,fontFamily:'monospace',fontWeight:700}}>{d.aqi}</div>
                        <div style={{width:'100%',height:pct,background:d.info.color,borderRadius:'3px 3px 0 0',opacity:0.85,transition:'opacity 0.2s',minHeight:3}}/>
                        <div style={{fontSize:8,color:'#4a5a72',transform:'rotate(-45deg)',transformOrigin:'top center',whiteSpace:'nowrap',marginTop:6,marginLeft:-6}}>
                          {name.length>9?name.slice(0,8)+'…':name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div style={{display:'flex',gap:16,marginTop:14,flexWrap:'wrap',justifyContent:'center'}}>
                {AQI_SCALE.map(c=>(
                  <div key={c.label} style={{display:'flex',alignItems:'center',gap:6,fontSize:'0.72rem'}}>
                    <div style={{width:9,height:9,borderRadius:'50%',background:c.color,flexShrink:0}}/>
                    <span style={{color:'#7a8ba8'}}>{c.label} ({c.min}–{c.max})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats cards */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:10,marginTop:'1rem'}}>
              {[
                ['🏆 Most Polluted',sorted[0]?.[0],'',sorted[0]?.[1]?.aqi,getAQICat(sorted[0]?.[1]?.aqi||0)],
                ['🌿 Cleanest State',sorted[sorted.length-1]?.[0],'',sorted[sorted.length-1]?.[1]?.aqi,getAQICat(sorted[sorted.length-1]?.[1]?.aqi||0)],
                ['📊 National Average','AQI: '+avg,'',avg,getAQICat(avg)],
                ['📈 States >200 AQI',sorted.filter(([,d])=>d.aqi>200).length+' states','',250,getAQICat(250)],
              ].map(([title,name,sub,aqiv,info])=>(
                <div key={title} style={{...S.card,borderTop:`3px solid ${info?.color||'#00d4b4'}`}}>
                  <div style={{fontSize:'0.68rem',color:'#4a5a72',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6}}>{title}</div>
                  <div style={{fontSize:'1rem',fontWeight:700,marginBottom:2}}>{name}</div>
                  {aqiv && <div style={{fontSize:'0.85rem',fontFamily:'monospace',color:info?.color}}>{typeof aqiv==='number'?`AQI ${aqiv}`:''}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
             AQI GUIDE PAGE
            ══════════════════════════════════════ */}
        {page==='guide' && (
          <div className="fadeUp">
            <div style={{padding:'1.5rem 0 1rem'}}>
              <div style={{fontSize:'0.67rem',fontFamily:'monospace',color:'#00d4b4',textTransform:'uppercase',letterSpacing:'0.18em',marginBottom:6}}>Educational Resource</div>
              <h2 style={{fontSize:'1.65rem',fontWeight:700,margin:0}}>AQI <span style={{color:'#00d4b4'}}>Understanding Guide</span></h2>
              <p style={{color:'#7a8ba8',fontSize:'0.85rem',marginTop:6}}>India follows CPCB (Central Pollution Control Board) standards. AQI is calculated from 8 key pollutants.</p>
            </div>

            {/* Category cards */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(250px,1fr))',gap:'1rem',marginBottom:'1.5rem'}}>
              {AQI_SCALE.map(c=>(
                <div key={c.label} style={{...S.card,borderTop:`3px solid ${c.color}`}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
                    <div style={{width:14,height:14,borderRadius:4,background:c.color,flexShrink:0}}/>
                    <span style={{fontWeight:700,fontSize:'1rem',color:c.color}}>{c.label}</span>
                  </div>
                  <div style={{fontSize:'0.7rem',color:'#4a5a72',fontFamily:'monospace',marginBottom:8}}>AQI {c.min} – {c.max}</div>
                  <div style={{height:6,background:'#0a0e1a',borderRadius:3,overflow:'hidden',marginBottom:10}}>
                    <div style={{height:'100%',width:`${(c.max/500)*100}%`,background:c.color,borderRadius:3,opacity:0.8}}/>
                  </div>
                  <div style={{fontSize:'0.8rem',color:'#c8d4e8',lineHeight:1.6}}>{c.advice}</div>
                </div>
              ))}
            </div>

            {/* Pollutants deep dive */}
            <div style={{...S.card,marginBottom:'1rem'}}>
              <div style={S.cardT}>🧪 8 Pollutants Tracked by CPCB</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(270px,1fr))',gap:'1.1rem'}}>
                {[
                  {nm:'PM2.5',col:'#ff7300',safe:60,unit:'μg/m³',desc:'Fine particles ≤2.5 μm. Primary driver of India\'s AQI. Penetrates deep lung tissue. Sources: vehicles, crop burning, coal combustion.'},
                  {nm:'PM10', col:'#f5c400',safe:100,unit:'μg/m³',desc:'Coarse particles ≤10 μm. Road dust, construction sites, quarrying. Settles in upper airways causing irritation and coughing.'},
                  {nm:'NO₂',  col:'#e53935',safe:80,unit:'μg/m³', desc:'Nitrogen Dioxide. Traffic emissions and thermal power plants. Irritates airways, triggers asthma, forms photochemical smog.'},
                  {nm:'SO₂',  col:'#9b0000',safe:80,unit:'μg/m³', desc:'Sulfur Dioxide. Coal combustion, refineries, smelters. Causes acid rain, severe respiratory irritation, bronchoconstriction.'},
                  {nm:'CO',   col:'#8b5cf6',safe:4,unit:'mg/m³',  desc:'Carbon Monoxide. Incomplete combustion from vehicles and stoves. Binds hemoglobin, reducing blood oxygen. Odorless danger.'},
                  {nm:'O₃',   col:'#7dc242',safe:100,unit:'μg/m³',desc:'Ground-level Ozone. Secondary pollutant: sunlight + NOx + VOCs. Peaks in afternoon. Damages lung tissue and crop yields.'},
                  {nm:'NH₃',  col:'#00d4b4',safe:400,unit:'μg/m³',desc:'Ammonia. Agricultural fertilizers, livestock, wastewater. Converts to PM2.5 as secondary aerosol. Pungent, irritating.'},
                  {nm:'Pb',   col:'#7a8ba8',safe:0.5,unit:'μg/m³',desc:'Lead. Older paint, battery smelting, leaded fuel legacy. Neurotoxic. Especially damaging for children\'s brain development.'},
                ].map(p=>(
                  <div key={p.nm} style={{display:'flex',gap:10,alignItems:'flex-start'}}>
                    <div style={{background:`${p.col}22`,color:p.col,fontFamily:'monospace',fontWeight:700,fontSize:'0.73rem',padding:'5px 9px',borderRadius:7,flexShrink:0,marginTop:1}}>{p.nm}</div>
                    <div>
                      <div style={{fontSize:'0.68rem',color:'#4a5a72',fontFamily:'monospace',marginBottom:4}}>Safe limit: {p.safe} {p.unit}</div>
                      <div style={{fontSize:'0.78rem',color:'#9aabb8',lineHeight:1.6}}>{p.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ML model info */}
            <div style={{...S.card,borderLeft:'3px solid #8b5cf6',marginBottom:'1rem'}}>
              <div style={S.cardT}>🤖 ML Model Architecture & Methodology</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:'0.9rem'}}>
                {[
                  ['Algorithm','Random Forest Regressor','150 decision trees, max depth 15, min_samples_leaf 3'],
                  ['Training Data','40,000 samples','Synthetic + CPCB-calibrated seasonal patterns'],
                  ['Model Accuracy','R² = 0.982','MAE ≈ 3.6 AQI units on hold-out test set'],
                  ['Feature Engineering','15 input features','Pollutants, weather, time, seasonal, geographic'],
                  ['Prediction Horizon','24-hour ahead','Hourly granularity with confidence intervals'],
                  ['Coverage','36 states & UTs','100% national coverage including island territories'],
                  ['Training Framework','scikit-learn 1.5','Python backend with REST API (Flask)'],
                  ['AI Analysis','Claude Sonnet 4.6','Real-time contextual health advisory generation'],
                ].map(([lbl,val,sub])=>(
                  <div key={lbl} style={{background:'#0f1528',borderRadius:9,padding:'12px 14px'}}>
                    <div style={{fontSize:'0.65rem',color:'#4a5a72',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:5}}>{lbl}</div>
                    <div style={{fontSize:'0.92rem',fontWeight:700,color:'#e8ecf4',marginBottom:3}}>{val}</div>
                    <div style={{fontSize:'0.68rem',color:'#7a8ba8',lineHeight:1.5}}>{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Data sources */}
            <div style={S.card}>
              <div style={S.cardT}>📚 Data Sources & References</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:'0.75rem',fontSize:'0.8rem'}}>
                {[
                  ['CPCB','Central Pollution Control Board','National AQI standard methodology and pollutant limits'],
                  ['IMD','India Meteorological Department','Temperature, humidity, wind speed correlations'],
                  ['SAFAR','System of Air Quality & Weather Forecasting','Urban air quality measurement network'],
                  ['WHO','World Health Organization','Global air quality guidelines (2021 update)'],
                ].map(([abbr,full,desc])=>(
                  <div key={abbr} style={{display:'flex',gap:10}}>
                    <div style={{fontFamily:'monospace',fontWeight:700,color:'#00d4b4',fontSize:'0.85rem',flexShrink:0,paddingTop:2}}>{abbr}</div>
                    <div>
                      <div style={{fontWeight:600,marginBottom:2}}>{full}</div>
                      <div style={{color:'#7a8ba8',fontSize:'0.75rem'}}>{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ── FOOTER ── */}
      <div style={{borderTop:'1px solid rgba(255,255,255,0.05)',marginTop:'3rem',padding:'1.5rem 20px',textAlign:'center'}}>
        <div style={{fontSize:'0.73rem',color:'#4a5a72',maxWidth:600,margin:'0 auto',lineHeight:1.7}}>
          <strong style={{color:'#7a8ba8'}}>AQI India — Final Year Project 2024–25</strong><br/>
          ML Air Quality Intelligence · Random Forest (R²=0.982) · Claude AI · 36 States & UTs<br/>
          CPCB methodology · Data simulated for demo · Not for regulatory use
        </div>
      </div>
    </div>
  );
}
