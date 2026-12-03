import React from 'react';
import logo from '../../assets/logo/london_tech_logo.png';

/* ── Brand Colors (London Tech Navy & Red) ── */
const G   = '#0C2C58';   // Navy Primary
const GM  = '#143E78';   // Navy Medium
const GL  = '#E6EEF8';   // Navy Light
const GP  = '#F4F7FB';   // Ice Pale
const GOLD = '#E2282C';  // Crimson Red Accent
const GOLD_L = '#FDECEC'; // Soft Red Tint
const OFF  = '#F8FAFC';
const GRAY = '#E5E7EB';

/* ── Report meta ── */
const REPORT_TITLES_AR = {
  sales:     'تقرير ملخص المبيعات',
  products:  'تقرير أداء المنتجات',
  inventory: 'تقرير المخزون',
  customers: 'تقرير العملاء',
};
const REPORT_TITLES_EN = {
  sales:     'Daily Sales Summary Report',
  products:  'Products Performance Report',
  inventory: 'Inventory Status Report',
  customers: 'Customers Report',
};
const SECTION_LABELS = {
  sales:     'تفاصيل المبيعات اليومية',
  products:  'تفاصيل أداء المنتجات',
  inventory: 'تفاصيل المخزون',
  customers: 'تفاصيل العملاء',
};

const fmt = (n) => {
  const num = parseFloat(n);
  if (isNaN(num)) return n ?? '—';
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

/* ── Inline SVG Icons ── */
const Ico = ({ d, size = 22 }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" width={size} height={size}>
    <path d={d} />
  </svg>
);
const CartIco  = () => <Ico d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />;
const TrendIco = () => <Ico d="M23 6L13.5 15.5 8.5 10.5 1 18M17 6h6v6" />;
const PctIco   = () => <Ico d="M19 5L5 19" />;
const BoxIco   = () => <Ico d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />;
const StarIco  = () => <Ico d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />;

const ICONS = [<CartIco/>, <TrendIco/>, <PctIco/>, <BoxIco/>, <StarIco/>];

/* ── Print CSS ── */
const PRINT_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap');
  @media print {
    body * { visibility: hidden !important; }
    #nasma-report, #nasma-report * { visibility: visible !important; }
    #nasma-report {
      display: block !important;
      position: fixed !important;
      top: 0; left: 0; right: 0;
      width: 210mm;
      min-height: 297mm;
      padding: 10mm 14mm 14mm;
      box-sizing: border-box;
      background: #fff !important;
      font-family: 'Cairo', 'Tajawal', 'Noto Sans Arabic', sans-serif;
      direction: rtl;
      unicode-bidi: embed;
      color: #111827;
      font-size: 10.5pt;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @page { size: A4 portrait; margin: 0; }
    table { page-break-inside: auto; }
    tr    { page-break-inside: avoid; page-break-after: auto; }
  }
`;

/* ═══════════════════════════════════════════════ */
const PrintableReport = React.forwardRef(({
  reportType,
  data,
  summary,
  startDate,
  endDate,
  currency,
  t,
  formatDate,
  topProducts,
}, ref) => {

  const titleAr = REPORT_TITLES_AR[reportType] || 'تقرير';
  const titleEn = REPORT_TITLES_EN[reportType] || 'Report';
  const sectionLbl = SECTION_LABELS[reportType] || 'تفاصيل التقرير';
  const curr = currency?.symbol || 'AED';

  /* Top 5 products for bar chart */
  const top5 = Array.isArray(topProducts)
    ? [...topProducts].sort((a, b) => (b.revenue || 0) - (a.revenue || 0)).slice(0, 5)
    : [];
  const maxRev = top5.reduce((m, p) => Math.max(m, p.revenue || 0), 1);

  const wrapStyle = {
    display:         'none',
    fontFamily:      "'Cairo','Tajawal','Noto Sans Arabic',sans-serif",
    direction:       'rtl',
    color:           '#111827',
    backgroundColor: '#ffffff',
  };

  return (
    <>
      <style>{PRINT_CSS}</style>
      <div id="nasma-report" ref={ref} style={wrapStyle}>

        {/* ── Watermark ── */}
        <div style={{
          position:'fixed', top:'50%', left:'50%',
          transform:'translate(-50%,-50%) rotate(-20deg)',
          opacity:0.025, zIndex:-1, pointerEvents:'none',
        }}>
          <img src={logo} alt="" style={{width:380}} />
        </div>

        {/* ══ HEADER ══ */}
        <div style={{
          background:`linear-gradient(135deg, ${G} 0%, ${GM} 100%)`,
          borderRadius:10, padding:'16px 20px', marginBottom:14,
          display:'flex', alignItems:'center', justifyContent:'space-between',
          color:'#fff',
        }}>
          {/* Logo + name */}
          <div style={{display:'flex', alignItems:'center', gap:12}}>
            <div style={{
              background:'rgba(255,255,255,0.15)', borderRadius:8,
              padding:6, display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <img src={logo} alt="Logo" style={{height:52, width:52, objectFit:'contain'}} />
            </div>
            <div>
              <div style={{fontSize:15, fontWeight:800, letterSpacing:0.5}}>النسمة الهادي</div>
              <div style={{fontSize:11, fontWeight:600, color:GOLD_L, letterSpacing:1}}>AL NASMA AL HADI</div>
              <div style={{fontSize:9, color:'rgba(255,255,255,0.6)', marginTop:2}}>Dubai — Al Sabkha</div>
            </div>
          </div>

          {/* Title */}
          <div style={{textAlign:'center', flex:1}}>
            <div style={{
              fontSize:17, fontWeight:800, color:GOLD_L,
              borderBottom:`1.5px solid ${GOLD}`, paddingBottom:4, marginBottom:4,
            }}>{titleAr}</div>
            <div style={{fontSize:11, color:'rgba(255,255,255,0.75)', fontWeight:600}}>{titleEn}</div>
          </div>

          {/* Dates */}
          <div style={{textAlign:'left', minWidth:140}}>
            <div style={{
              background:'rgba(255,255,255,0.1)', borderRadius:6,
              padding:'6px 10px', fontSize:10,
            }}>
              <div style={{color:GOLD_L, fontWeight:700, marginBottom:3}}>📅 الفترة / Period</div>
              <div style={{direction:'ltr', textAlign:'left'}}>
                {formatDate(startDate)} → {formatDate(endDate)}
              </div>
              <div style={{color:GOLD_L, fontWeight:700, marginTop:5, marginBottom:2}}>🕒 تاريخ الإنشاء</div>
              <div style={{direction:'ltr', textAlign:'left'}}>{formatDate(new Date())}</div>
            </div>
          </div>
        </div>

        {/* ══ KPI CARDS ══ */}
        {summary && summary.length > 0 && (
          <div style={{
            display:'grid',
            gridTemplateColumns:`repeat(${Math.min(summary.length,4)}, 1fr)`,
            gap:10, marginBottom:16,
          }}>
            {summary.map((item, idx) => (
              <KpiCard key={idx} icon={ICONS[idx % ICONS.length]}
                label={item.label} value={item.value} curr={curr} />
            ))}
          </div>
        )}

        {/* ══ SECTION TITLE ══ */}
        <div style={{
          display:'flex', alignItems:'center', gap:10, marginBottom:10,
        }}>
          <div style={{flex:1, height:1.5, background:`linear-gradient(to left, ${GOLD}, transparent)`}} />
          <div style={{
            fontSize:12, fontWeight:800, color:G,
            padding:'4px 16px',
            border:`1px solid ${GOLD}`,
            borderRadius:20,
            background:GOLD_L,
          }}>
            ◆ {sectionLbl} ◆
          </div>
          <div style={{flex:1, height:1.5, background:`linear-gradient(to right, ${GOLD}, transparent)`}} />
        </div>

        {/* ══ TABLE ══ */}
        <table style={{
          width:'100%', borderCollapse:'collapse',
          fontSize:10, marginBottom:18,
          boxShadow:'0 1px 6px rgba(15,61,46,0.08)',
          borderRadius:6, overflow:'hidden',
        }}>
          <thead>
            <tr>
              {data.columns.map((col, i) => (
                <th key={i} style={{
                  padding:'9px 10px',
                  background:G, color:'#fff',
                  textAlign: col.align || 'center',
                  fontWeight:700, fontSize:10.5,
                  border:`1px solid ${GM}`,
                  borderBottom:`2px solid ${GOLD}`,
                }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, i) => (
              <tr key={i} style={{background: i % 2 === 0 ? '#ffffff' : GP}}>
                {data.columns.map((col, j) => (
                  <td key={j} style={{
                    padding:'7px 10px',
                    textAlign: col.align || 'center',
                    border:`1px solid ${GRAY}`,
                    fontWeight: j === 0 ? 700 : 400,
                    fontSize:10,
                    color: j === 0 ? G : '#374151',
                    direction: j === 0 ? 'rtl' : 'ltr',
                  }}>
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}

            {/* Total row */}
            {data.totalRow && (
              <tr style={{background:GL}}>
                {data.totalRow.map((cell, j) => (
                  <td key={j} colSpan={cell.colSpan || 1} style={{
                    padding:'8px 10px',
                    textAlign: cell.align || 'center',
                    border:`1px solid ${GRAY}`,
                    borderTop:`2px solid ${GOLD}`,
                    fontWeight:800, color:G, fontSize:10.5,
                  }}>
                    {cell.value}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>

        {/* ══ TOP PRODUCTS BAR CHART (products report only) ══ */}
        {reportType === 'products' && top5.length > 0 && (
          <div style={{marginBottom:18}}>
            <div style={{
              display:'flex', alignItems:'center', gap:10, marginBottom:10,
            }}>
              <div style={{flex:1, height:1.5, background:`linear-gradient(to left, ${GOLD}, transparent)`}} />
              <div style={{
                fontSize:12, fontWeight:800, color:G,
                padding:'4px 16px',
                border:`1px solid ${GOLD}`,
                borderRadius:20,
                background:GOLD_L,
              }}>
                ⭐ أفضل المنتجات — Top Products ⭐
              </div>
              <div style={{flex:1, height:1.5, background:`linear-gradient(to right, ${GOLD}, transparent)`}} />
            </div>

            <div style={{
              background:GP, border:`1px solid ${GL}`,
              borderRadius:8, padding:'12px 16px',
            }}>
              {top5.map((p, i) => {
                const barPct = Math.round(((p.revenue || 0) / maxRev) * 100);
                return (
                  <div key={i} style={{
                    display:'flex', alignItems:'center',
                    gap:10, marginBottom: i < top5.length - 1 ? 10 : 0,
                  }}>
                    {/* Rank badge */}
                    <div style={{
                      minWidth:24, height:24, borderRadius:'50%',
                      background: i === 0 ? GOLD : G,
                      color: i === 0 ? G : '#fff',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontWeight:800, fontSize:11,
                    }}>{i + 1}</div>

                    {/* Name */}
                    <div style={{
                      minWidth:130, maxWidth:130, fontSize:10, fontWeight:700,
                      color:G, overflow:'hidden', textOverflow:'ellipsis',
                      whiteSpace:'nowrap', textAlign:'right',
                    }}>
                      {p.name || p.Product?.name || '—'}
                    </div>

                    {/* Bar */}
                    <div style={{flex:1, background:'#e5e7eb', borderRadius:4, height:14, overflow:'hidden'}}>
                      <div style={{
                        width:`${barPct}%`, height:'100%',
                        background: i === 0
                          ? `linear-gradient(to left, ${GOLD}, #e5c55a)`
                          : `linear-gradient(to left, ${G}, ${GM})`,
                        borderRadius:4, minWidth:4,
                        transition:'width 0.3s',
                      }} />
                    </div>

                    {/* Value */}
                    <div style={{
                      minWidth:90, textAlign:'left', direction:'ltr',
                      fontSize:10, fontWeight:700,
                      color: i === 0 ? '#92400e' : G,
                    }}>
                      {fmt(p.revenue)} {curr}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ NOTES ══ */}
        <div style={{
          background:'#F9FAFB',
          border:`1px solid ${GRAY}`,
          borderRight:`4px solid ${G}`,
          borderRadius:6, padding:'8px 14px',
          marginBottom:16, fontSize:10, color:'#6B7280', lineHeight:1.8,
        }}>
          <div style={{fontWeight:700, color:G, marginBottom:4, fontSize:11}}>
            📋 ملاحظات / Notes
          </div>
          • هذا التقرير مخصص للاستخدام الداخلي ويعرض ملخص البيانات خلال الفترة المحددة.<br/>
          • This report is for internal use and reflects data for the selected period.
          {!data.rows.length && (
            <><br/>• لا توجد بيانات متاحة لهذه الفترة — No data available for this period.</>
          )}
        </div>

        {/* ══ FOOTER ══ */}
        <div style={{
          background:`linear-gradient(135deg, ${G} 0%, ${GM} 100%)`,
          borderRadius:8, padding:'8px 16px',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          color:'rgba(255,255,255,0.85)', fontSize:9,
        }}>
          <div style={{display:'flex', gap:16, alignItems:'center'}}>
            <span>📍 Dubai — Al Sabkha</span>
            <span>📞 0502497632</span>
            <span>✉️ mahil213213@gmail.com</span>
          </div>
          <div style={{
            background:'rgba(255,255,255,0.15)', borderRadius:12,
            padding:'2px 10px', fontWeight:700, color:'#fff', fontSize:10,
          }}>
            Page 1 / 1
          </div>
          <div style={{color:GOLD_L, fontWeight:700, fontSize:10}}>
            النسمة الهادي — AL NASMA AL HADI
          </div>
        </div>

      </div>
    </>
  );
});

/* ── KPI Card ── */
function KpiCard({ icon, label, value }) {
  return (
    <div style={{
      border:`1.5px solid ${GOLD}`,
      borderRadius:10,
      padding:'10px 8px',
      textAlign:'center',
      position:'relative',
      overflow:'hidden',
      background:`linear-gradient(135deg, #ffffff 60%, ${GOLD_L} 100%)`,
      boxShadow:`0 2px 8px rgba(201,162,39,0.15)`,
    }}>
      {/* Top gold line */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, height:3,
        background:`linear-gradient(to right, ${G}, ${GOLD})`,
      }}/>

      {/* Icon circle */}
      <div style={{
        width:38, height:38, borderRadius:'50%',
        background:G,
        display:'flex', alignItems:'center', justifyContent:'center',
        margin:'6px auto 8px',
        boxShadow:`0 2px 8px rgba(15,61,46,0.3)`,
      }}>
        {React.cloneElement(icon, { size: 20 })}
      </div>

      <div style={{fontSize:10, fontWeight:700, color:'#374151', marginBottom:4, lineHeight:1.3}}>
        {label}
      </div>
      <div style={{fontSize:15, fontWeight:800, color:G, letterSpacing:0.3}}>
        {value}
      </div>
    </div>
  );
}

PrintableReport.displayName = 'PrintableReport';
export default PrintableReport;
