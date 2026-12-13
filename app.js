(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const STORAGE = { entries: 'gullak_entries_v1', goal: 'gullak_goal_v1', budget: 'gullak_budget_v1' };
  const categories = {
    income: ['Pocket money', 'Gift', 'Allowance', 'Other income'],
    expense: ['Food & snacks', 'Travel', 'Books & stationery', 'Entertainment', 'Shopping', 'Other expense']
  };
  const palette = ['#15966b','#e99a4b','#8872d8','#4b91c9','#e27b83','#8c9b61','#55b9b0','#b58b65'];
  let entries = load(STORAGE.entries, []);
  let goal = load(STORAGE.goal, null);
  let editingId = null;
  let toastTimer;

  function load(key, fallback) { try { let raw=localStorage.getItem(key); if(raw===null){ const legacyKey=key.replace('gullak_','moneywise_'); raw=localStorage.getItem(legacyKey); if(raw!==null) localStorage.setItem(key,raw); } const v=JSON.parse(raw); return v ?? fallback; } catch { return fallback; } }
  function persist() { localStorage.setItem(STORAGE.entries, JSON.stringify(entries)); localStorage.setItem(STORAGE.goal, JSON.stringify(goal)); }
  function money(n) { return new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:2 }).format(Number(n)||0); }
  function localISO(d = new Date()) { const x = new Date(d.getTime() - d.getTimezoneOffset()*60000); return x.toISOString().slice(0,10); }
  function parseDate(s) { if (s instanceof Date) return new Date(s.getFullYear(),s.getMonth(),s.getDate()); const [y,m,d] = String(s).split('-').map(Number); return new Date(y,m-1,d); }
  function validDate(s) { if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d=parseDate(s); return d.getFullYear()===+s.slice(0,4)&&d.getMonth()===+s.slice(5,7)-1&&d.getDate()===+s.slice(8,10); }
  function formatDate(s) { return parseDate(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}); }
  function escapeHTML(s) { return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function showToast(msg) { const t=$('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('show'),2600); }
  function openModal(id) { $(id).classList.add('open'); $(id).setAttribute('aria-hidden','false'); }
  function closeModal(id) { $(id).classList.remove('open'); $(id).setAttribute('aria-hidden','true'); }
  function totals(list=entries) { const income=list.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0); const expense=list.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0); return {income,expense,balance:income-expense}; }
  function getGoalSaved() { return Math.max(0, totals().balance); }
  function dateDiff(a,b) { return Math.round((parseDate(b)-parseDate(a))/86400000); }

  function render() {
    const t=totals();
    $('balanceValue').textContent=money(t.balance); $('incomeValue').textContent=money(t.income); $('expenseValue').textContent=money(t.expense);
    const saved=getGoalSaved(); $('savedValue').textContent=money(saved); $('savedFoot').textContent=goal?`of ${money(goal.amount)} target`:'Available balance';
    renderChart(); renderGoal(); renderInsights(); renderRows(); updateCategoryFilter();
  }
  function renderChart() {
    const period=$('chartPeriod').value; const now=parseDate(localISO());
    const list=entries.filter(x=>x.type==='expense'&&(period==='all'||dateDiff(parseDate(x.date),now)>=0&&dateDiff(parseDate(x.date),now)<Number(period)));
    const grouped={}; list.forEach(x=>grouped[x.category]=(grouped[x.category]||0)+x.amount);
    const items=Object.entries(grouped).sort((a,b)=>b[1]-a[1]); const total=items.reduce((s,x)=>s+x[1],0);
    $('chartTotal').textContent=money(total);
    if(!total){$('donutChart').style.background='conic-gradient(#e9edf1 0 100%)';$('chartLegend').innerHTML='<div class="empty-note">Add expenses to see your spending breakdown.</div>';return;}
    let cursor=0; const stops=items.map(([name,val],i)=>{const start=cursor;cursor+=val/total*100;return `${palette[i%palette.length]} ${start}% ${cursor}%`;});
    $('donutChart').style.background=`conic-gradient(${stops.join(',')})`;
    $('chartLegend').innerHTML=items.map(([name,val],i)=>`<div class="legend-item"><span class="legend-dot" style="background:${palette[i%palette.length]}"></span><span>${escapeHTML(name)}</span><strong>${Math.round(val/total*100)}%</strong></div>`).join('');
  }
  function renderGoal() {
    const saved=getGoalSaved();
    if(!goal){$('goalName').textContent='Your next big thing';$('goalTarget').textContent='Set a target to get started';$('goalProgress').style.width='0%';$('goalPercent').textContent='0%';$('goalRemaining').textContent='Set your goal';$('goalDate').textContent='Not set';$('goalCta').innerHTML='Set a savings goal <span>→</span>';return;}
    const pct=Math.min(100,Math.max(0,saved/goal.amount*100)); const left=Math.max(0,goal.amount-saved);
    $('goalName').textContent=goal.name; $('goalTarget').textContent=`${money(saved)} saved of ${money(goal.amount)}`;
    $('goalProgress').style.width=pct+'%'; $('goalPercent').textContent=Math.round(pct)+'%';
    $('goalRemaining').textContent=left===0?'Goal reached!':`${money(left)} to go`; $('goalDate').textContent=formatDate(goal.date); $('goalCta').innerHTML='Update savings goal <span>→</span>';
  }
  function renderInsights() {
    const t=totals(); const expenses=entries.filter(x=>x.type==='expense'); const insights=[];
    if(goal){
      const saved=getGoalSaved(), left=Math.max(0,goal.amount-saved), today=localISO(), days=dateDiff(today,goal.date);
      if(left===0) insights.push(['🏆','You reached your savings goal!',`Your current balance covers your ${escapeHTML(goal.name)} target. Great planning!`]);
      else if(days>0) insights.push(['◎','Your daily savings plan',`Save ${money(left/days)} a day to reach your goal in ${days} days.`]);
      else if(days===0) insights.push(['⏳','Your goal date is today',`${money(left)} is still needed to reach your target today.`]);
      else insights.push(['◷','Your target date has passed',`${money(left)} remains. Update your target date to make a fresh plan.`]);
    } else insights.push(['◎','Give your savings a destination','Set a goal and a target date to get a daily savings plan.']);
    if(expenses.length){
      const by={}; expenses.forEach(x=>by[x.category]=(by[x.category]||0)+x.amount);
      const [name,val]=Object.entries(by).sort((a,b)=>b[1]-a[1])[0]; const share=t.expense?Math.round(val/t.expense*100):0;
      insights.push(['◈',`${escapeHTML(name)} are ${share}% of your spending.`,`You've spent ${money(val)} on ${escapeHTML(name.toLowerCase())} out of ${money(t.expense)} in total expenses.`]);
    } else insights.push(['✦','Your spending picture is waiting','Add an expense to discover which category takes the biggest share.']);
    const last=entries.reduce((max,x)=>!max||x.date>max?x.date:max,null);
    if(last){const gap=dateDiff(parseDate(last),parseDate(localISO())); if(gap>=3) insights.push(['☀','A quick check-in goes a long way',`It's been ${gap} days since your latest entry. Add recent activity to keep your picture up to date.`]);}
    $('insightsGrid').innerHTML=insights.slice(0,3).map(([ico,title,desc])=>`<article class="insight-card"><span class="insight-symbol">${ico}</span><div><strong>${title}</strong><p>${desc}</p></div></article>`).join('');
  }
  function updateCategoryFilter() {
    const select=$('categoryFilter'), current=select.value; const cats=[...new Set(entries.map(x=>x.category))].sort();
    select.innerHTML='<option value="all">All categories</option>'+cats.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join('');
    if(cats.includes(current))select.value=current;
  }
  function renderRows() {
    const q=$('searchInput').value.trim().toLowerCase(), cat=$('categoryFilter').value, from=$('fromDate').value, to=$('toDate').value;
    let list=[...entries].sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
    list=list.filter(x=>(cat==='all'||x.category===cat)&&(!from||x.date>=from)&&(!to||x.date<=to)&&(!q||`${x.category} ${x.note} ${x.type} ${x.amount}`.toLowerCase().includes(q)));
    $('recordCount').textContent=`${list.length} ${list.length===1?'record':'records'}`;
    if(!list.length){$('transactionRows').innerHTML=`<tr><td colspan="5" class="empty-row">${entries.length?'No matching transactions. Try clearing your filters.':'No transactions yet. Add your first entry to get started.'}</td></tr>`;return;}
    $('transactionRows').innerHTML=list.map(x=>`<tr><td><div class="transaction-name"><span class="transaction-icon">${x.type==='income'?'↙':'↗'}</span><span>${escapeHTML(x.note||x.category)}</span></div></td><td><span class="category-tag">${escapeHTML(x.category)}</span></td><td>${formatDate(x.date)}</td><td class="${x.type==='income'?'amount-in':'amount-out'}">${x.type==='income'?'+':'−'}${money(x.amount)}</td><td><div class="row-actions"><button class="row-action" data-edit="${x.id}" aria-label="Edit transaction">✎</button><button class="row-action" data-delete="${x.id}" aria-label="Delete transaction">×</button></div></td></tr>`).join('');
  }
  function fillCategories(type, selected) { const sel=$('entryCategory');sel.innerHTML=categories[type].map(c=>`<option value="${c}">${c}</option>`).join('');if(selected&&categories[type].includes(selected))sel.value=selected; }
  function openEntry(id=null) {
    editingId=id; $('entryForm').reset(); $('entryError').textContent='';
    const item=id?entries.find(x=>x.id===id):null;
    $('entryModalTitle').textContent=item?'Edit transaction':'Add a transaction';
    document.querySelector(`input[name="type"][value="${item?.type||'income'}"]`).checked=true;
    fillCategories(item?.type||'income',item?.category); $('amountInput').value=item?.amount??''; $('dateInput').value=item?.date||localISO(); $('noteInput').value=item?.note||'';
    $('saveEntryBtn').textContent=item?'Save changes':'Save transaction'; openModal('entryModal');
  }
  function saveEntry(e) {
    e.preventDefault(); const type=document.querySelector('input[name="type"]:checked').value; const amount=Number($('amountInput').value); const date=$('dateInput').value; const category=$('entryCategory').value; const note=$('noteInput').value.trim();
    let error=''; if(!Number.isFinite(amount)||amount<=0||amount>10000000)error='Enter an amount greater than ₹0 and no more than ₹1,00,00,000.';
    else if(!category)error='Please choose a category.'; else if(!validDate(date))error='Please enter a valid calendar date.'; else if(date>localISO())error='A transaction date cannot be in the future.';
    if(error){$('entryError').textContent=error;return;}
    const record={id:editingId||`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,type,amount,category,date,note,createdAt:editingId?(entries.find(x=>x.id===editingId)?.createdAt||Date.now()):Date.now()};
    if(editingId)entries=entries.map(x=>x.id===editingId?record:x);else entries.push(record);
    persist();render();closeModal('entryModal');showToast(editingId?'Transaction updated':'Transaction saved');
  }
  function saveGoal(e){e.preventDefault();const name=$('goalNameInput').value.trim(),amount=Number($('goalAmountInput').value),date=$('goalDateInput').value;let error='';if(!name)error='Give your savings goal a name.';else if(!Number.isFinite(amount)||amount<=0||amount>100000000)error='Enter a valid target amount greater than ₹0.';else if(!validDate(date))error='Choose a valid target date.';else if(date<localISO())error='Choose today or a future target date.';if(error){$('goalError').textContent=error;return;}goal={name,amount,date};persist();render();closeModal('goalModal');showToast('Savings goal updated');}
  function openGoal(){ $('goalError').textContent='';$('goalNameInput').value=goal?.name||'';$('goalAmountInput').value=goal?.amount||'';$('goalDateInput').value=goal?.date||localISO();openModal('goalModal'); }
  function demoData(){if(entries.length&&!confirm('Replace your current transactions with fictional demo data? Your current goal will stay.'))return;const today=parseDate(localISO());const sample=[['income','Pocket money',800,'Weekly pocket money',-12],['expense','Food & snacks',120,'After-school snacks',-11],['expense','Travel',60,'Bus fare',-10],['expense','Books & stationery',180,'Notebook and pens',-9],['income','Gift',500,'Birthday gift',-8],['expense','Food & snacks',90,'Juice and sandwich',-7],['expense','Entertainment',150,'Movie ticket',-5],['expense','Travel',50,'Bus fare',-3],['income','Pocket money',700,'Pocket money',-2],['expense','Food & snacks',110,'Weekend snacks',-1]];entries=sample.map((a,i)=>({id:`demo-${i}-${Date.now()}`,type:a[0],category:a[1],amount:a[2],note:a[3],date:localISO(new Date(today.getFullYear(),today.getMonth(),today.getDate()+a[4])),createdAt:Date.now()+i}));if(!goal)goal={name:'New headphones',amount:2000,date:localISO(new Date(today.getFullYear(),today.getMonth(),today.getDate()+20))};persist();render();showToast('Fictional demo data loaded');}

  $('entryForm').addEventListener('submit',saveEntry);$('goalForm').addEventListener('submit',saveGoal);
  document.querySelectorAll('input[name="type"]').forEach(el=>el.addEventListener('change',e=>fillCategories(e.target.value)));
  ['addTopBtn','addTableBtn'].forEach(id=>$(id).addEventListener('click',()=>openEntry()));$('editGoalBtn').addEventListener('click',openGoal);$('goalCta').addEventListener('click',openGoal);$('demoBtn').addEventListener('click',demoData);
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));
  document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal(m.id);}));
  $('transactionRows').addEventListener('click',e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit)openEntry(edit.dataset.edit);if(del){const id=del.dataset.delete;if(confirm('Delete this transaction? This cannot be undone.')){entries=entries.filter(x=>x.id!==id);persist();render();showToast('Transaction deleted');}}});
  ['searchInput','categoryFilter','fromDate','toDate'].forEach(id=>$(id).addEventListener(id==='searchInput'?'input':'change',renderRows));$('chartPeriod').addEventListener('change',renderChart);
  $('clearFilters').addEventListener('click',()=>{$('searchInput').value='';$('categoryFilter').value='all';$('fromDate').value='';$('toDate').value='';renderRows();});


  $('todayLabel').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  $('dateInput').max=localISO();$('goalDateInput').min=localISO();fillCategories('income');render();
})();
