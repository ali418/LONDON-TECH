import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { useSelector } from 'react-redux';
import { selectCurrency, selectStoreSettings } from '../../redux/slices/settingsSlice';
import apiService from '../../api/apiService';
import { Box, Button, IconButton, CircularProgress, Typography } from '@mui/material';
import { ArrowBack as ArrowBackIcon, Print as PrintIcon, Receipt as ReceiptIcon } from '@mui/icons-material';
import logo from '../../assets/logo/london_tech_logo.png';

/* ─── Design tokens (London Tech Navy & Red) ──────────── */
const G   = '#0C2C58';
const GM  = '#143E78';
const GL  = '#E6EEF8';
const GP  = '#F4F7FB';
const RED = '#E2282C';
const BD  = '#E5E7EB';

/* ─── Arabic helpers ─────────────────────────────────── */
const AR_O = ['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
const AR_T = ['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
function n2ar(n){
  n=Math.round(n);
  if(n===0)return'صفر';
  if(n<20)return AR_O[n];
  if(n<100){const t=Math.floor(n/10),o=n%10;return o?AR_O[o]+' و'+AR_T[t]:AR_T[t];}
  if(n<1000){const h=Math.floor(n/100),r=n%100;const hw=h===1?'مئة':h===2?'مئتان':AR_O[h]+' مئة';return r?hw+' و'+n2ar(r):hw;}
  if(n<1e6){const t=Math.floor(n/1000),r=n%1000;const tw=t===1?'ألف':t===2?'ألفان':t<11?AR_O[t]+' آلاف':n2ar(t)+' ألف';return r?tw+' و'+n2ar(r):tw;}
  const m=Math.floor(n/1e6),r=n%1e6;const mw=m===1?'مليون':n2ar(m)+' مليون';return r?mw+' و'+n2ar(r):mw;
}

const AR_M=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const fmtDate=s=>{if(!s)return'غير متاح';const d=new Date(s);return`${d.getDate()} ${AR_M[d.getMonth()]} ${d.getFullYear()}`;};
const fmtTime=s=>{if(!s)return'غير متاح';const d=new Date(s);let h=d.getHours(),m=d.getMinutes(),sc=d.getSeconds();const ap=h>=12?'م':'ص';h=h%12||12;return`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sc).padStart(2,'0')} ${ap}`;};
const invNum=id=>`INV-${new Date().getFullYear()}-${String(id).padStart(6,'0')}`;
const fmtNum=n=>Number(n||0).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2});

const STATUS={completed:{label:'مكتملة',bg:GM},pending:{label:'قيد الانتظار',bg:'#D97706'},cancelled:{label:'ملغاة',bg:RED}};
const PAY={cash:'نقدي',card:'بطاقة',credit_card:'بطاقة',transfer:'تحويل',credit:'آجل'};

/* ─── Inline-SVG icons ───────────────────────────────── */
const Ico=({d,s=18,c='currentColor',sw=1.8})=><svg viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={sw} width={s} height={s}><path d={d} strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IconDoc   =()=><Ico d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8"/>;
const IconCal   =()=><Ico d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>;
const IconClock =()=><Ico d="M12 2a10 10 0 100 20A10 10 0 0012 2zm0 5v5l3 3"/>;
const IconCheck =()=><Ico d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>;
const IconWallet=()=><Ico d="M3 10h18M3 6h18a2 2 0 012 2v8a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2z"/>;
const IconUser  =()=><Ico d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"/>;
const IconPhone =({c})=><Ico c={c||'currentColor'} d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19 19 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>;
const IconMail  =({c})=><Ico c={c||'currentColor'} d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm18 2l-10 7L2 6"/>;
const IconGlobe =({c})=><Ico c={c||'currentColor'} d="M12 2a10 10 0 100 20A10 10 0 0012 2zm0 0c-1.657 0-3 4.477-3 10s1.343 10 3 10 3-4.477 3-10S13.657 2 12 2zM2 12h20"/>;
const IconPin   =({c})=><Ico c={c||'currentColor'} d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zm-9 3a3 3 0 100-6 3 3 0 000 6z"/>;

/* ─── QR / Barcode visual ─────────────────────────────── */
function BarcodeBox({value=''}){
  const seed=value.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  const bars=Array.from({length:30},(_,i)=>{const w=(((seed*i*7+i*13)%3)+1)*2;return{w,x:i*4};});
  return(
    <div style={{textAlign:'center'}}>
      <svg width={130} height={55} viewBox="0 0 130 55">
        {bars.map((b,i)=><rect key={i} x={b.x} y={0} width={b.w} height={50} fill={G} rx={0.5}/>)}
        <rect x={0} y={52} width={130} height={1} fill={G}/>
      </svg>
      <div style={{fontSize:9,color:G,letterSpacing:2,marginTop:2,fontFamily:'monospace'}}>{value}</div>
    </div>
  );
}

/* ─── Sub-components ─────────────────────────────────── */
function InfoChip({icon,label,value,badge}){
  return(
    <div style={{flex:'1 1 0',borderRight:`1px solid ${BD}`,padding:'10px 14px',textAlign:'center',minWidth:0}}>
      <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:5,color:'#6B7280',marginBottom:4,fontSize:11}}>
        {icon}<span style={{fontWeight:600}}>{label}</span>
      </div>
      {badge
        ?<span style={{background:STATUS[badge]?.bg||GM,color:'#fff',borderRadius:20,padding:'2px 10px',fontSize:11,fontWeight:700,display:'inline-flex',alignItems:'center',gap:4}}><IconCheck/>{value}</span>
        :<div style={{fontWeight:700,fontSize:12}}>{value}</div>
      }
    </div>
  );
}

function Panel({title,icon,children}){
  return(
    <div style={{flex:1,border:`1px solid ${BD}`,borderRadius:10,overflow:'hidden'}}>
      <div style={{background:GP,borderBottom:`1px solid ${BD}`,padding:'10px 16px',display:'flex',alignItems:'center',gap:8}}>
        <span style={{color:GM}}>{icon}</span>
        <span style={{fontWeight:800,fontSize:13,color:G}}>{title}</span>
      </div>
      <div style={{padding:'14px 16px'}}>{children}</div>
    </div>
  );
}

function PanelRow({label,value,badge}){
  return(
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:`1px solid ${BD}`,padding:'7px 0',fontSize:12}}>
      <span style={{color:'#6B7280',fontWeight:500}}>{label}:</span>
      {badge
        ?<span style={{background:STATUS[badge]?.bg||GM,color:'#fff',borderRadius:20,padding:'2px 10px',fontSize:11,fontWeight:700,display:'inline-flex',alignItems:'center',gap:4}}><IconCheck/>{value}</span>
        :<span style={{fontWeight:700,color:'#111827'}}>{value||'غير متاح'}</span>
      }
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════ */
const SaleDetails = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const location  = useLocation();
  const printRef  = useRef();
  const receiptRef = useRef();
  const didPrint  = useRef(false);
  const currency  = useSelector(selectCurrency);
  const storeSettings = useSelector(selectStoreSettings);

  const [sale,    setSale]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(()=>{
    (async()=>{
      try{
        setLoading(true);
        const d = await apiService.getSaleById(id);
        setSale(d);
      }catch(e){
        setError(e.userMessage||e.message||'فشل تحميل تفاصيل الفاتورة');
      }finally{
        setLoading(false);
      }
    })();
  },[id]);

  const handlePrint = useReactToPrint({ content:()=>printRef.current });
  const handlePrintReceipt = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Receipt-${sale?.receiptNumber || sale?.id || ''}`,
    pageStyle: `
      @page { size: auto; margin: 2mm; }
      @media print {
        html, body { margin: 0 !important; padding: 0 !important; width: 100% !important; background: #fff !important; color: #000 !important; }
        #sale-receipt-print { width: 100% !important; max-width: 72mm !important; margin: 0 auto !important; padding: 2mm 3mm !important; box-sizing: border-box !important; }
      }
    `,
  });

  useEffect(()=>{
    const p=new URLSearchParams(location.search);
    if(p.get('print')&&sale&&!loading&&!didPrint.current){
      didPrint.current=true;
      setTimeout(()=>handlePrintReceipt&&handlePrintReceipt(),200);
    }
  },[location.search,sale,loading]);

  if(loading) return <Box sx={{display:'flex',justifyContent:'center',alignItems:'center',height:400}}><CircularProgress/></Box>;
  if(error)   return <Box sx={{p:4}}><Typography color="error">{error}</Typography></Box>;
  if(!sale)   return <Box sx={{p:4}}><Typography>لم يتم العثور على الفاتورة</Typography></Box>;

  /* ── Derived values ── */
  const invId      = invNum(sale.id);
  const dateStr    = fmtDate(sale.saleDate);
  const timeStr    = fmtTime(sale.saleDate);
  const status     = sale.status||'completed';
  const payMethod  = PAY[sale.paymentMethod]||sale.paymentMethod||'نقدي';
  const subtotal   = Number(sale.subtotal||0);
  const discount   = Number(sale.discount||sale.discountAmount||0);
  const tax        = Number(sale.tax||sale.taxAmount||0);
  const total      = Number(sale.total||sale.totalAmount||0);
  const totalWords = n2ar(Math.round(total));

  const items = Array.isArray(sale.items)?sale.items:[];

  /* ── Item helpers ── */
  const itemPrice=(it)=>Number(it.unitPrice??it.unit_price??it.price??it.Product?.price??0);
  const itemTotal=(it)=>{
    const q=Number(it.quantity)||0;
    const up=itemPrice(it);
    return Number(it.totalPrice??it.total_price??it.subtotal??it.total??(up*q-(Number(it.discount)||0)));
  };

  /* ─────────────────────────────────────────────────────
     PRINT CSS
  ───────────────────────────────────────────────────── */
  const printCSS=`
    @media print{
      body *{visibility:hidden!important;}
      #inv-print,#inv-print *{visibility:visible!important;}
      #inv-print{
        position:fixed!important;top:0;left:0;
        width:210mm;min-height:297mm;
        padding:12mm 15mm;box-sizing:border-box;
        background:#fff!important;
        font-family:"Cairo","Noto Sans Arabic",sans-serif;
        direction:rtl;color:#111827;
      }
      @page{size:A4 portrait;margin:0;}
    }
  `;

  /* ─────────────────────────────────────────────────────
     INVOICE TEMPLATE (shared screen+print)
  ───────────────────────────────────────────────────── */
  const InvoiceBody = (
    <div id="inv-print" ref={printRef} style={{
      fontFamily:'"Cairo","Noto Sans Arabic","Tajawal",sans-serif',
      direction:'rtl',color:'#111827',background:'#fff',
      maxWidth:820,margin:'0 auto',
      borderRadius:12,boxShadow:'0 2px 24px rgba(0,0,0,0.10)',
      overflow:'hidden',
    }}>
      <style>{printCSS}</style>

      {/* ══ HEADER ══════════════════════════════════════ */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',padding:'28px 32px 20px',borderBottom:`1px solid ${BD}`,background:'#fff'}}>
        {/* Right: Title */}
        <div style={{textAlign:'right'}}>
          <div style={{fontSize:36,fontWeight:900,color:G,lineHeight:1.1,letterSpacing:-0.5}}>فاتورة مبيعات</div>
          <div style={{display:'flex',alignItems:'center',gap:8,marginTop:6,justifyContent:'flex-end'}}>
            <div style={{height:1.5,width:50,background:GM}}/>
            <span style={{fontSize:13,color:GM,fontWeight:600,letterSpacing:1}}>Sales Invoice</span>
            <div style={{height:1.5,width:50,background:GM}}/>
          </div>
        </div>
        {/* Left: Logo */}
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div>
            <div style={{fontSize:18,fontWeight:800,color:G}}>London Tech</div>
            <div style={{fontSize:14,fontWeight:700,color:GM}}>لندن أستور</div>
            <div style={{fontSize:11,color:'#6B7280'}}>QUALITY &amp; TRUST • جودة تستحقها</div>
          </div>
          <img src={logo} alt="logo" style={{width:64,height:64,objectFit:'contain'}}/>
        </div>
      </div>

      {/* ══ INFO BAR ════════════════════════════════════ */}
      <div style={{display:'flex',borderBottom:`1px solid ${BD}`,background:'#fff'}}>
        <InfoChip icon={<IconDoc/>}    label="رقم الفاتورة"  value={invId}/>
        <InfoChip icon={<IconCal/>}    label="التاريخ"       value={dateStr}/>
        <InfoChip icon={<IconClock/>}  label="الوقت"         value={timeStr}/>
        <InfoChip icon={<IconCheck/>}  label="حالة الفاتورة" value={STATUS[status]?.label||status} badge={status}/>
        <InfoChip icon={<IconWallet/>} label="طريقة الدفع"   value={payMethod}/>
      </div>

      {/* ══ PANELS ══════════════════════════════════════ */}
      <div style={{display:'flex',gap:16,padding:'20px 28px'}}>
        <Panel title="معلومات الفاتورة" icon={<IconDoc/>}>
          <PanelRow label="رقم الفاتورة"  value={invId}/>
          <PanelRow label="تاريخ الإصدار" value={dateStr}/>
          <PanelRow label="وقت الإصدار"   value={timeStr}/>
          <PanelRow label="حالة الفاتورة" value={STATUS[status]?.label||status} badge={status}/>
          <PanelRow label="طريقة الدفع"   value={payMethod}/>
          <PanelRow label="الكاشير / المحاسب" value={sale.createdBy?.fullName || sale.createdBy?.name || sale.user?.fullName || sale.user?.name || 'غير متاح'}/>
        </Panel>
        <Panel title="معلومات العميل" icon={<IconUser/>}>
          <PanelRow label="اسم العميل"        value={sale.customer?.name||sale.customerName}/>
          <PanelRow label="الهاتف"             value={sale.customer?.phone}/>
          <PanelRow label="البريد الإلكتروني" value={sale.customer?.email}/>
          <PanelRow label="العنوان"            value={sale.customer?.address}/>
        </Panel>
      </div>

      {/* ══ ITEMS TABLE ═════════════════════════════════ */}
      <div style={{padding:'0 28px 20px'}}>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
          <thead>
            <tr style={{background:G,color:'#fff'}}>
              {['#','المنتج','الكمية','الوحدة','السعر','الإجمالي'].map((h,i)=>(
                <th key={i} style={{padding:'10px 12px',textAlign:i>1?'center':'right',fontWeight:700,border:`1px solid ${GM}`}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.length>0?items.map((it,i)=>(
              <tr key={it.id||i} style={{background:i%2===0?'#fff':GP}}>
                <td style={{padding:'8px 12px',textAlign:'right',border:`1px solid ${BD}`,fontWeight:700,color:G}}>{i+1}</td>
                <td style={{padding:'8px 12px',textAlign:'right',border:`1px solid ${BD}`,fontWeight:600}}>{it.Product?.name||it.product?.name||it.product||'غير متاح'}</td>
                <td style={{padding:'8px 12px',textAlign:'center',border:`1px solid ${BD}`}}>{it.quantity||0}</td>
                <td style={{padding:'8px 12px',textAlign:'center',border:`1px solid ${BD}`}}>{it.unit||'غير متاح'}</td>
                <td style={{padding:'8px 12px',textAlign:'center',border:`1px solid ${BD}`}}>{fmtNum(itemPrice(it))}</td>
                <td style={{padding:'8px 12px',textAlign:'center',border:`1px solid ${BD}`,fontWeight:600}}>{fmtNum(itemTotal(it))}</td>
              </tr>
            )):(
              <tr><td colSpan={6} style={{padding:16,textAlign:'center',color:'#9CA3AF',border:`1px solid ${BD}`}}>لا توجد أصناف</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ══ TOTALS ══════════════════════════════════════ */}
      <div style={{display:'flex',gap:0,padding:'0 28px 24px',alignItems:'stretch'}}>
        {/* Left: decorative */}
        <div style={{flex:'0 0 200px',background:GP,borderRadius:10,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:16,marginLeft:20}}>
          <div style={{width:70,height:70,borderRadius:'50%',background:GL,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:8}}>
            <svg viewBox="0 0 24 24" fill="none" stroke={GM} strokeWidth={1.5} width={38} height={38}>
              <path d="M12 2a10 10 0 100 20A10 10 0 0012 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="12" cy="12" r="10"/>
              <path d="M9 8h2v8H9zM13 8h2v8h-2z"/>
            </svg>
          </div>
          <div style={{fontSize:11,color:'#6B7280',textAlign:'center'}}>ملخص الفاتورة</div>
        </div>
        {/* Right: amounts */}
        <div style={{flex:1,border:`1px solid ${BD}`,borderRadius:10,padding:'16px 20px'}}>
          <div style={{display:'flex',justifyContent:'space-between',borderBottom:`1px solid ${BD}`,padding:'8px 0',fontSize:13}}>
            <span style={{fontWeight:700,color:'#374151'}}>المجموع الفرعي</span>
            <span style={{fontWeight:600}}>{fmtNum(subtotal)}</span>
          </div>
          {tax>0&&(
            <div style={{display:'flex',justifyContent:'space-between',borderBottom:`1px solid ${BD}`,padding:'8px 0',fontSize:13}}>
              <span style={{fontWeight:700,color:'#374151'}}>الضريبة</span>
              <span style={{fontWeight:600}}>{fmtNum(tax)}</span>
            </div>
          )}
          {discount>0&&(
            <div style={{display:'flex',justifyContent:'space-between',borderBottom:`1px solid ${BD}`,padding:'8px 0',fontSize:13}}>
              <span style={{fontWeight:700,color:'#374151'}}>الخصم</span>
              <span style={{fontWeight:700,color:RED}}>-{fmtNum(discount)}</span>
            </div>
          )}
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 0 4px'}}>
            <span style={{fontSize:16,fontWeight:900,color:G}}>المجموع الكلي</span>
            <span style={{fontSize:26,fontWeight:900,color:G}}>{fmtNum(total)}</span>
          </div>
          <div style={{fontSize:11,color:'#6B7280',textAlign:'left',borderTop:`1px solid ${BD}`,paddingTop:6}}>
            {totalWords} {currency?.name||currency?.symbol||''} فقط لا غير
          </div>
        </div>
      </div>

      {/* ══ FOOTER ══════════════════════════════════════ */}
      <div style={{display:'flex',justifyContent:'space-between',padding:'18px 28px',borderTop:`1px solid ${BD}`,background:GP,gap:16}}>
        {/* Right: Notes */}
        <div style={{flex:1}}>
          <div style={{fontWeight:800,fontSize:13,color:G,marginBottom:8,display:'flex',alignItems:'center',gap:6}}>
            <IconDoc/> ملاحظات
          </div>
          <div style={{fontSize:11,color:'#6B7280',lineHeight:1.8}}>
            {sale.notes||'• هذه الفاتورة صادرة إلكترونياً ولا تحتاج إلى توقيع.'}
          </div>
        </div>
        {/* Center: Barcode + thanks */}
        <div style={{flex:'0 0 160px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6}}>
          <BarcodeBox value={invId}/>
          <div style={{fontSize:13,fontWeight:800,color:G}}>♥ شكراً لتسوقكم معنا</div>
          <div style={{fontSize:11,color:'#6B7280'}}>نحن نقدر ثقتكم بنا</div>
        </div>
        {/* Left: Contact */}
        <div style={{flex:1,textAlign:'left'}}>
          <div style={{fontWeight:800,fontSize:13,color:G,marginBottom:8}}>تواصل معنا</div>
          {[
            {ic:<IconPhone c={GM}/>, txt: storeSettings?.phone || '0780333373 / 07883411111'},
            ...(storeSettings?.email ? [{ic:<IconMail c={GM}/>, txt: storeSettings.email}] : []),
            ...(storeSettings?.website ? [{ic:<IconGlobe c={GM}/>, txt: storeSettings.website}] : []),
            {ic:<IconPin c={GM}/>, txt: storeSettings?.address || 'London Tech Store'},
          ].map((r,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:8,marginBottom:5,fontSize:11,color:'#374151'}}>
              {r.ic}<span>{r.txt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────
     THERMAL / NORMAL RECEIPT TEMPLATE (58mm / 80mm safe)
  ───────────────────────────────────────────────────── */
  const ThermalReceiptBody = (
    <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
      <div
        id="sale-receipt-print"
        ref={receiptRef}
        dir="rtl"
        style={{
          width: '100%',
          maxWidth: '72mm',
          margin: '0 auto',
          padding: '2mm 3mm',
          boxSizing: 'border-box',
          background: '#fff',
          color: '#000',
          fontFamily: '"Tajawal", "Cairo", "Segoe UI", Arial, sans-serif',
          fontSize: '11px',
          lineHeight: 1.4,
          wordBreak: 'break-word',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 6 }}>
          {storeSettings?.receiptShowLogo && (
            <img
              src={storeSettings?.logoUrl || logo}
              alt="London Tech"
              style={{ maxHeight: 46, maxWidth: '100%', objectFit: 'contain', marginBottom: 4 }}
            />
          )}
          <div style={{ fontWeight: 800, fontSize: '14px' }}>
            {storeSettings?.name && storeSettings.name !== 'My Store' ? storeSettings.name : 'London Tech'}
          </div>
          {storeSettings?.address && <div style={{ fontSize: '10px' }}>{storeSettings.address}</div>}
          <div style={{ fontSize: '10px' }}>Tel: {storeSettings?.phone || '0780333373 / 07883411111'}</div>
        </div>
        <div style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
        <div style={{ fontSize: '10.5px', marginBottom: 6 }}>
          <div>رقم الفاتورة: <strong>{sale.receiptNumber || invId}</strong></div>
          <div>التاريخ: {dateStr} {timeStr}</div>
          <div>العميل: {sale.customer?.name || sale.customerName || 'زبون عادي'}</div>
          <div>الدفع: {payMethod}</div>
        </div>
        <div style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
        <div>
          {items.map((it, i) => (
            <div key={it.id || i} style={{ marginBottom: 5 }}>
              <div style={{ fontWeight: 700, fontSize: '11px' }}>
                {it.Product?.name || it.product?.name || it.product || 'منتج'} × {it.quantity || 0}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, fontSize: '10.5px' }}>
                <span>{fmtNum(itemPrice(it))} × {it.quantity || 0}</span>
                <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{fmtNum(itemTotal(it))} {currency?.symbol || 'UGX'}</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 2 }}>
            <span>المجموع الفرعي:</span>
            <span style={{ whiteSpace: 'nowrap' }}>{fmtNum(subtotal)} {currency?.symbol || 'UGX'}</span>
          </div>
          {tax > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 2 }}>
              <span>الضريبة:</span>
              <span style={{ whiteSpace: 'nowrap' }}>{fmtNum(tax)} {currency?.symbol || 'UGX'}</span>
            </div>
          )}
          {discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: 2 }}>
              <span>الخصم:</span>
              <span style={{ whiteSpace: 'nowrap' }}>-{fmtNum(discount)} {currency?.symbol || 'UGX'}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '12.5px', marginTop: 4 }}>
            <span>المجموع الكلي:</span>
            <span style={{ whiteSpace: 'nowrap' }}>{fmtNum(total)} {currency?.symbol || 'UGX'}</span>
          </div>
        </div>
        <div style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
        <div style={{ textAlign: 'center', fontSize: '10px', fontStyle: 'italic' }}>
          {storeSettings?.receiptFooterText || 'شكراً لتسوقكم معنا - London Tech'}
        </div>
      </div>
    </div>
  );

  /* ─────────────────────────────────────────────────────
     SCREEN WRAPPER
  ───────────────────────────────────────────────────── */
  return (
    <Box sx={{p:{xs:1,md:3}}}>
      {/* Toolbar */}
      <Box sx={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:1,mb:2}}>
        <Box sx={{display:'flex',alignItems:'center',gap:1}}>
          <IconButton onClick={()=>navigate('/sales')}><ArrowBackIcon/></IconButton>
          <Typography variant="h5" fontWeight={700}>تفاصيل الفاتورة</Typography>
        </Box>
        <Box sx={{display:'flex',gap:1,flexWrap:'wrap'}}>
          <Button variant="contained" startIcon={<ReceiptIcon/>} onClick={handlePrintReceipt}
            sx={{bgcolor:G,'&:hover':{bgcolor:GM},borderRadius:2,fontWeight:700}}>
            طباعة فاتورة عادية (إيصال)
          </Button>
          <Button variant="outlined" startIcon={<PrintIcon/>} onClick={handlePrint}
            sx={{borderColor:G,color:G,borderRadius:2,fontWeight:700}}>
            طباعة A4
          </Button>
        </Box>
      </Box>
      {ThermalReceiptBody}
      {InvoiceBody}
    </Box>
  );
};

export default SaleDetails;