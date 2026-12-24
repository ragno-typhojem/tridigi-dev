const roman=['','I','II','III','IV','V','VI'];
const stations=[
 ['Briefing','The Library',1,'library'],
 ['Forecast','The Observatory',2,'observatory'],
 ['Committee','The Council Table',3,'committee'],
 ['Decision','The Vault',4,'vault'],
 ['Press','The Printing Press',10,'press'],
 ['Debrief','The Counting House',6,'report']
];
const institutions = {
 library:'<path d="M9 24 31 7l23 17z" fill="#8c3027"/><path d="M14 24h34v30H14z" fill="#d7b879"/><path d="M23 54V34h15v20" fill="#51352b"/><path d="M8 54h48v5H8z" fill="#a88046"/><path d="M19 28h23" stroke="#fae6ac" stroke-width="3"/>',
 observatory:'<path d="M8 33a24 24 0 0 1 48 0" fill="#40566d"/><path d="M14 32h36v23H14z" fill="#d1ad68"/><path d="m25 29 15-17 6 5-15 17z" fill="#e4bc59"/><path d="M27 55V40h12v15" fill="#2e3945"/><path d="M8 55h48v5H8z" fill="#7d5f3b"/>',
 committee:'<path d="M10 32h44l-5 17H15z" fill="#94633d"/><path d="M19 49v8m26-8v8" stroke="#543727" stroke-width="4"/><circle cx="16" cy="23" r="6" fill="#8c3027"/><circle cx="32" cy="19" r="7" fill="#bc9150"/><circle cx="48" cy="23" r="6" fill="#415844"/><path d="M9 33h46" stroke="#e0bd79" stroke-width="3"/>',
 vault:'<rect x="7" y="9" width="50" height="48" rx="5" fill="#4c5b64"/><rect x="12" y="14" width="40" height="38" rx="2" fill="#647580" stroke="#c5a365" stroke-width="2"/><circle cx="32" cy="33" r="12" fill="#3e4850" stroke="#d9b667" stroke-width="3"/><path d="M32 21v24m-12-12h24m-20-8 16 16m0-16L24 41" stroke="#d9b667" stroke-width="2"/>',
 report:'<path d="m7 24 25-16 25 16z" fill="#4c6853"/><path d="M12 25h40v29H12z" fill="#d5b980"/><path d="M26 54V33h13v21" fill="#8a342b"/><path d="M17 32v14m29-14v14M8 56h48" stroke="#7f633d" stroke-width="4"/>',
 press:'<path d="M12 13h40m-36 0v42m32-42v42m-39 0h46M32 8v21m-11-16h22" stroke="#783629" stroke-width="4"/><path d="M22 30h20v10H22z" fill="#ae8447"/><path d="M20 43h25v6H20z" fill="#f1dbab" stroke="#99784a"/>',
 flag:'<path d="M15 54V9m0 5c14-10 20 6 38-2l-7 10 7 8c-21 6-26-9-38 0" fill="#922f24" stroke="#5b3427" stroke-width="2.5"/><path d="M6 57h21" stroke="#8b683a" stroke-width="4"/>',
 storm:'<path d="M9 34a8 8 0 0 1 2-15 11 11 0 0 1 18-6 10 10 0 0 1 17 7 7 7 0 0 1 4 14z" fill="#5e5449"/><path d="m30 33-12 14h10l-4 11 18-18H30l6-7" fill="#b9872c"/>',
 hall:'<path d="M14 25a18 18 0 0 1 36 0" fill="#cb9b40" stroke="#5c3927" stroke-width="2"/><path d="M32 5v6m-13 13h26" stroke="#5c3927" stroke-width="2"/><path d="M5 36 32 24l27 12z" fill="#873027"/><path d="M9 37h46v18H9" fill="#ead29a"/><path d="M15 38v17m9-17v17m16-17v17m9-17v17M5 58h54" stroke="#654b35" stroke-width="3"/><path d="M29 54V42h6v12" fill="#662c23"/>'
};
const landmark = (name) => `<svg viewBox="0 0 64 64" aria-hidden="true">${institutions[name]}</svg>`;
function ledgerPanel() {
 const r=run(),e=r.e,prev=r.history.at(-1)?.before;
 const rows=[['Unemployment',pct(e.jobs)],['GDP growth',pct(e.gdp)],['Policy rate',e.rate.toFixed(2)+'%'],['Expected inflation',pct(e.expect)]];
 const extra=r.chapter===4?[['FX reserves',e.fx.toFixed(1)+' bn'],['Exchange rate',e.mark.toFixed(1)],['Import cover',e.cover.toFixed(1)+' months']]:[];
 const fiscal=[['Spending adjustment',signed(e.spend)+' pp of GDP'],['Income tax adjustment',signed(e.tax)+' pp of GDP'],['Budget deficit',pct(e.def)],['Public debt',pct(e.debt)],...extra];
 rows.push(['Output gap',pct(e.y)],['Real rate',pct(e.rate-e.expect)]);
 if(r.chapter>=3)rows.push(['Core inflation',pct(e.core)],['Primary balance',pct(e.primary)],['Interest bill',pct(e.primary+e.def)]);
 if(r.chapter===4)rows.push(['Current account',pct(e.currentAccount??e.nx-1.5)],['CDS spread',Math.round(e.cds)+' bp'],['Global rate',pct(e.foreignRate??5)]);
 const definitions=['Workers seeking a job as a share of the labour force.','Annualised change in real output.','The central bank’s nominal rate.','Inflation households expect.','Output relative to potential.','Policy rate minus expected inflation.','Inflation excluding immediate shocks.','Revenue less non-interest spending.','Interest payments as a share of GDP.','Net exports plus net income from abroad.','Extra yield for country risk.','Valdora’s benchmark rate.'];
 const pending=e.pipeline.filter(x=>x.due===r.q+(r.step===6||r.step===11?1:0));
 const upcoming=pending.map(pendingText).join(' · ');
 const latest=r.history.at(-1);
 return `<aside class="ledger-panel" aria-label="Economic ledger"><header><strong>The Ledger</strong><span>Year 1 · Quarter ${r.q+1}</span></header>
 ${gauge(e)}<div class="ledger-main"><div><small>Inflation · ${e.inf>=10?"Fever zone":e.inf<0?"Deflation":e.inf>=7?"Elevated":"Stable zone"}</small><strong class="inflation-value">${pct(e.inf)}</strong>${prev?`<span class="change-chip">${signed(e.inf-prev.inf)} pts</span>`:''}</div><p>${scenario().target}</p></div>
 <div class="ledger-label">KEY INDICATORS</div><div class="ledger-indicators">${rows.slice(0,4).map(([k,v],i)=>`<div><small title="${definitions[i]}">${k}</small><strong>${v}</strong></div>`).join('')}</div>
 <details class="ledger-fiscal"><summary>More indicators & accounts${r.chapter===1?' · View only':''}</summary><dl>${[...rows.slice(4),...fiscal].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></details>
 <div class="emblems"><div><img class="trust-art" src="assets/art/trust-shield.png" alt=""><b>${Math.round(e.cred)}</b><small>Credibility</small></div><div><img class="trust-art" src="assets/art/trust-stamp.png" alt=""><b>${Math.round(e.approval)}</b><small>Public approval</small></div><aside><b>Trust &amp; support</b><small>Confidence threshold: 25</small></aside></div>
 ${e.approval<40||e.cred<35||e.debt>135?callout('Threshold warning',e.approval<40?'Approval below 40. Political pressure is rising.':e.cred<35?'Credibility is close to 25.':'Debt is approaching 150%.','warn'):''}
 <div class="ledger-note"><strong>Promise on record</strong><p>${e.promise?escapeHTML(e.guidance||'Active commitment'):'No active public commitment'}</p></div>
 <div class="ledger-note"><strong>Policy pipeline</strong><p>${upcoming?`${upcoming} due next simulation`:'No delayed policy effects due at the next decision.'}</p></div>
 ${latest?.headline?button(`<strong>The Metunia Ledger</strong><span>${escapeHTML(latest.headline)}</span>`,'last-edition','','last-edition'):''}</aside>`;
}
