import React,{useMemo} from 'react';
const num=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
const fmt=(v,d=0)=>num(v)===null?'—':Number(v).toLocaleString('zh-TW',{minimumFractionDigits:d,maximumFractionDigits:d});
const moneyShares=v=>num(v)===null?'—':(v/1e8).toFixed(2)+' 億股';
const localDate=v=>v?String(v).slice(0,10):'日期未提供';
export default function MarketOverview({universe=[],snapshot={},flows={},futures,updatedAt}){
 const indexFor=market=>Object.values(snapshot||{}).find(x=>x?.type==='INDEX'&&x?.market===market)||null;
 const snapshotRows=Object.values(snapshot||{}),marketCoverage={TSE:snapshotRows.filter(x=>x.market==='TSE').length,OTC:snapshotRows.filter(x=>x.market==='OTC').length,ESB:snapshotRows.filter(x=>x.market==='ESB').length,TIB:snapshotRows.filter(x=>x.market==='TIB').length},indexCount=snapshotRows.filter(x=>x.type==='INDEX').length;
 const taiex=indexFor('TSE'),otcIndex=indexFor('OTC');
 const breadth=useMemo(()=>{
  const rows=Object.values(snapshot||{}).filter(x=>num(x.changePct)!==null);
  const up=rows.filter(x=>x.changePct>0).length,down=rows.filter(x=>x.changePct<0).length,flat=rows.filter(x=>x.changePct===0).length;
  return {up,down,flat,count:rows.length};
 },[snapshot]);
 const institution=useMemo(()=>{
  const all=Object.entries(flows||{}).map(([symbol,f])=>({symbol,stock:universe.find(s=>s.symbol===symbol),...f}));
  const total=key=>{const values=all.map(x=>num(x[key])).filter(x=>x!==null);return values.length?values.reduce((sum,x)=>sum+x,0):null;};
  const coverage={foreign:all.filter(x=>num(x.foreignNet)!==null).length,trust:all.filter(x=>num(x.trustNet)!==null).length,dealer:all.filter(x=>num(x.dealerNet)!==null).length,net:all.filter(x=>num(x.institutionalNet)!==null).length,net5d:all.filter(x=>num(x.institutionalNet5d)!==null).length};
  return {all,coverage,foreign:total('foreignNet'),trust:total('trustNet'),dealer:total('dealerNet'),net:total('institutionalNet'),net5d:total('institutionalNet5d'),buy:all.filter(x=>num(x.institutionalNet)!==null).sort((a,b)=>b.institutionalNet-a.institutionalNet).slice(0,5),sell:all.filter(x=>num(x.institutionalNet)!==null).sort((a,b)=>a.institutionalNet-b.institutionalNet).slice(0,5),asOf:all.map(x=>x.asOf).filter(Boolean).sort().at(-1)};
 },[flows,universe]);
 const futuresData=futures?.data||{};
 const card={background:'#111a2b',border:'1px solid #293951',borderRadius:12,padding:13,minWidth:0};
 const tone=v=>v===null?'#91a1b8':v>0?'#fb4545':v<0?'#22c55e':'#a1a1aa';
 const bar=(value,max)=>({height:7,borderRadius:8,background:'#263244',overflow:'hidden',marginTop:6,flex:1, minWidth:0,position:'relative',});

 return <section style={{display:'grid',gap:12,marginBottom:14,color:'#e8eef8'}}>
  <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',flexWrap:'wrap'}}><b style={{fontSize:17}}>📊 台股市場總覽</b><small style={{color:'#91a1b8'}}>行情更新 {updatedAt?new Date(updatedAt).toLocaleTimeString('zh-TW'):'—'}｜各資料依各自日期標示</small></div>
  <small style={{color:'#91a1b8'}}>行情快照覆蓋：上市 {marketCoverage.TSE}｜上櫃 {marketCoverage.OTC}｜興櫃 {marketCoverage.ESB}｜創新板 {marketCoverage.TIB}｜指數 {indexCount}（未回傳不補值）</small>
  <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
   <div style={{...card,background:'linear-gradient(145deg,#18352f,#111a2b)'}}><small style={{color:'#a9b8c9'}}>台指期日盤</small><b style={{display:'block',fontSize:21,marginTop:7}}>{fmt(futuresData.daySession?.last??futuresData.last,0)}</b><small style={{color:tone(num(futuresData.daySession?.changePct??futuresData.changePct))}}>{num(futuresData.daySession?.changePct??futuresData.changePct)===null?'未取得有效報價':(num(futuresData.daySession?.changePct??futuresData.changePct)>0?'+':'')+fmt(futuresData.daySession?.changePct??futuresData.changePct,2)+'%'}</small></div>
   <div style={{...card,background:'linear-gradient(145deg,#18352f,#111a2b)'}}><small style={{color:'#a9b8c9'}}>加權指數</small><b style={{display:'block',fontSize:21,marginTop:7}}>{taiex?fmt(taiex.price,2):'未取得指數資料'}</b><small style={{color:taiex?tone(num(taiex.changePct)):'#91a1b8'}}>{taiex&&num(taiex.changePct)!==null?(num(taiex.changePct)>0?'+':'')+fmt(taiex.changePct,2)+'%':'不以個股平均冒充大盤'}</small><small style={{display:'block',color:'#91a1b8',marginTop:3}}>{taiex?.timestamp?new Date(taiex.timestamp).toLocaleTimeString('zh-TW'):'等待官方指數快照'}</small></div>
   <div style={{...card,background:'linear-gradient(145deg,#18352f,#111a2b)'}}><small style={{color:'#a9b8c9'}}>櫃買指數</small><b style={{display:'block',fontSize:21,marginTop:7}}>{otcIndex?fmt(otcIndex.price,2):'未取得指數資料'}</b><small style={{color:otcIndex?tone(num(otcIndex.changePct)):'#91a1b8'}}>{otcIndex&&num(otcIndex.changePct)!==null?(num(otcIndex.changePct)>0?'+':'')+fmt(otcIndex.changePct,2)+'%':'不以個股平均冒充大盤'}</small><small style={{display:'block',color:'#91a1b8',marginTop:3}}>{otcIndex?.timestamp?new Date(otcIndex.timestamp).toLocaleTimeString('zh-TW'):'等待官方指數快照'}</small></div>
  </div>
  <div style={{...card,display:'grid',gridTemplateColumns:'1fr',gap:14}}>
   <div><b>▥ 漲跌家數</b><small style={{display:'block',color:'#91a1b8',marginTop:3}}>僅統計有漲跌幅的快照股票 {breadth.count.toLocaleString('zh-TW')} 檔</small><div style={{display:'flex',justifyContent:'space-between',marginTop:10,gap:4}}><span style={{color:'#fb4545'}}>上漲 <b>{breadth.up}</b></span><span style={{color:'#a1a1aa'}}>平盤 <b>{breadth.flat}</b></span><span style={{color:'#22c55e'}}>下跌 <b>{breadth.down}</b></span></div><div style={{display:'flex',height:8,overflow:'hidden',borderRadius:9,marginTop:9,background:'#263244'}}><div style={{width:breadth.count?breadth.up/breadth.count*100+'%':0,background:'#ef3030'}}/><div style={{width:breadth.count?breadth.flat/breadth.count*100+'%':0,background:'#888'}}/><div style={{width:breadth.count?breadth.down/breadth.count*100+'%':0,background:'#20bf6b'}}/></div></div>
  </div>
  <div style={card}>
   <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><b>🏦 法人資金動向</b><small style={{color:'#91a1b8'}}>資料日 {localDate(institution.asOf)}｜單位：股數</small></div>
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:8,marginTop:12}}><span style={{color:'#91a1b8',fontSize:12}}>三大法人合計買賣超（有效 {institution.coverage.net}/{institution.all.length} 檔）</span><b style={{fontSize:22,color:tone(institution.net)}}>{moneyShares(institution.net)}</b></div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8,marginTop:12}}>{[['外資',institution.foreign],['投信',institution.trust],['自營商',institution.dealer]].map(([label,v])=><div key={label} style={{minWidth:0,borderTop:'1px solid #293951',paddingTop:9}}><small style={{color:'#91a1b8'}}>{label}</small><b style={{display:'block',fontSize:14,color:tone(v),marginTop:4,overflowWrap:'anywhere'}}>{moneyShares(v)}</b></div>)}</div>
   <div style={{marginTop:12,paddingTop:10,borderTop:'1px solid #293951'}}><small style={{color:'#91a1b8'}}>近五個交易日三大法人合計</small><b style={{display:'block',fontSize:17,color:tone(institution.net5d),marginTop:3}}>{moneyShares(institution.net5d)}</b></div>
  </div>
  <div style={{...card,display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
   <div><b style={{color:'#fb4545'}}>法人買超排行</b>{institution.buy.length?institution.buy.map(x=><div key={x.symbol} style={{display:'flex',justifyContent:'space-between',gap:5,borderBottom:'1px solid #293951',padding:'8px 0',fontSize:12}}><span>{x.symbol} {x.stock?.name||''}</span><b style={{color:'#fb4545',whiteSpace:'nowrap'}}>{moneyShares(x.institutionalNet)}</b></div>):<small style={{display:'block',color:'#91a1b8',marginTop:8}}>暫無可用資料</small>}</div>
   <div><b style={{color:'#22c55e'}}>法人賣超排行</b>{institution.sell.length?institution.sell.map(x=><div key={x.symbol} style={{display:'flex',justifyContent:'space-between',gap:5,borderBottom:'1px solid #293951',padding:'8px 0',fontSize:12}}><span>{x.symbol} {x.stock?.name||''}</span><b style={{color:'#22c55e',whiteSpace:'nowrap'}}>{moneyShares(x.institutionalNet)}</b></div>):<small style={{display:'block',color:'#91a1b8',marginTop:8}}>暫無可用資料</small>}</div>
  </div>
 </section>;
}
