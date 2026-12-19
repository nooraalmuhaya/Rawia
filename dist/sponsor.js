'use strict';
// Sponsor console: campaigns, organiser confirmation, charity delivery and the
// corporate impact dashboard. Everything here is demo data. Amounts are pledges
// in a ledger. No payment is taken, and nothing touches points or donations.
const sponsorSeasons=[
 {id:'general',label:bi('General','عام')},
 {id:'ramadan',label:bi('Ramadan','رمضان')},
 {id:'school',label:bi('Back to school','العودة إلى المدرسة')},
 {id:'flood',label:bi('Flood season','موسم الفيضانات')}
];
let sponsorCampaign='',sponsorForm=false,sponsorThemes=impactThemes.map(theme=>theme.id);
const sponsorMonth=()=>impactNow().slice(0,7);
const sponsorChosen=()=>impactDb().campaigns.find(c=>c.id===sponsorCampaign)||impactDb().campaigns.at(-1);

// Aggregates only: no names, Circle names, ideas or private reports leave here. The one
// exception is sponsorEvidence below, which a Circle and a charity send on purpose.
function sponsorMetrics(campaign,month=''){
 const db=impactDb(),inMonth=date=>!month||String(date).startsWith(month);
 const all=impactRecords(db).filter(r=>impactCounts(campaign,r));
 const people=new Map(),groups=Object.fromEntries([...impactGroups.map(g=>g.id),''].map(id=>[id,new Set()]));
 for(const record of all)for(const person of record.people){
  if(!inMonth(person.week))continue;
  if(!people.has(person.key))people.set(person.key,new Set());
  people.get(person.key).add(person.week);
  (groups[record.group]||groups['']).add(person.key);
 }
 const ledger=db.ledger.filter(e=>e.campaign===campaign.id&&inMonth(e.at)),records=all.filter(r=>inMonth(r.verified?r.verifiedAt:r.week));
 const returning=[...people.values()].filter(weeks=>weeks.size>=2).length;
 return {
  participants:people.size,retention:people.size?Math.round(returning/people.size*100):0,
  challenges:records.reduce((sum,r)=>sum+r.challenges,0),
  initiatives:ledger.length,verifiedActivities:records.filter(r=>r.verified).length,
  beneficiaries:records.reduce((sum,r)=>sum+r.beneficiaries,0),
  organisations:new Set(ledger.filter(e=>e.deliveredAt).map(e=>e.charity)).size,
  used:ledger.reduce((sum,e)=>sum+Math.round(e.amount*100),0)/100,
  groups:Object.fromEntries(Object.entries(groups).map(([id,set])=>[id,set.size])),ledger
 };
}
function sponsorRows(campaign){
 const month=sponsorMetrics(campaign,sponsorMonth()),total=sponsorMetrics(campaign);
 const row=(label,pick)=>[label,pick(month),pick(total)];
 return [
  row(dT('Active participants','المشاركون النشطون'),m=>m.participants),
  row(dT('Completed challenges','التحديات المكتملة'),m=>m.challenges),
  row(dT('Retention rate (active in 2+ weeks)','معدل الاستمرار (نشاط في أسبوعين أو أكثر)'),m=>m.retention+'%'),
  row(dT('Verified activities','الأنشطة الموثّقة'),m=>m.verifiedActivities),
  row(dT('Initiatives funded','المبادرات المدعومة'),m=>m.initiatives),
  row(dT('People who benefited','المستفيدون'),m=>m.beneficiaries),
  row(dT('Verified beneficiary organisations','الجهات المستفيدة الموثّقة'),m=>m.organisations),
  row(dT('Pledge unlocked (RM)','التعهّد المفتوح (RM)'),m=>m.used),
  ...impactGroups.map(g=>row(tr(g.label),m=>m.groups[g.id])),
  row(dT('Group not stated','فئة غير محددة'),m=>m.groups[''])
 ];
}
// Confirmed activities whose Circle chose to share a photo or a note, newest first.
function sponsorEvidence(campaign){
 const db=impactDb();
 return impactRecords(db).filter(r=>r.verified&&impactCounts(campaign,r)).sort((a,b)=>b.verifiedAt.localeCompare(a.verifiedAt)).flatMap(r=>{
  const report=db.submissions.find(x=>x.id===r.id)?.report;
  return report?.forSponsor&&(report.photo||report.note)?[{photo:report.photo,note:report.note||'',date:r.verifiedAt.slice(0,10),theme:tr(impactTheme(r.theme).title),helpers:report.helpers,beneficiaries:r.beneficiaries,by:impactNamed(impactOrganisers,impactVerification(r.id).by)}]:[];
 });
}
const sponsorReceipts=campaign=>sponsorMetrics(campaign).ledger.filter(e=>e.receipt).sort((a,b)=>b.receipt.date.localeCompare(a.receipt.date))
 .map(e=>({...e.receipt,pledge:e.amount,charity:impactNamed(impactPartners,e.charity)}));
const sponsorLedgerRows=campaign=>[...sponsorMetrics(campaign).ledger].sort((a,b)=>b.at.localeCompare(a.at)).map(e=>[e.at.slice(0,10),e.amount,impactNamed(impactPartners,e.charity),impactNamed(impactOrganisers,e.verifiedBy),e.receipt?.date||(e.deliveredAt?e.deliveredAt.slice(0,10):dT('Not yet','ليس بعد')),e.receipt?e.receipt.amount:'–']);
const sponsorLedgerHead=()=>[dT('Released','تاريخ الفتح'),'RM',dT('Charity partner','الشريك الخيري'),dT('Verified by','أكّدته'),dT('Delivered','تاريخ التسليم'),dT('Receipt (RM)','الإيصال (RM)')];
const sponsorBanner=campaign=>t('simulatedMoney')+'. '+(campaign.sample||showcaseMode?dT('SAMPLE DATA. These results are invented for the demo.','بيانات نموذجية. هذه النتائج مختلقة لأغراض العرض.'):dT('Demo data. Amounts are pledges, not payments.','بيانات تجريبية. المبالغ تعهّدات وليست مدفوعات.'));
function sponsorCsv(campaign){
 // A leading quote stops spreadsheets from running user text as a formula.
 const cell=value=>{const text=String(value);return '"'+(/^[=+\-@\t\r]/.test(text)?"'":'')+text.replaceAll('"','""')+'"'};
 const table=[[sponsorBanner(campaign)],[dT('Campaign','الحملة'),campaign.name],[dT('Sponsor','الراعي'),campaign.sponsor],[dT('Goal','الهدف'),campaign.goal],[dT('Campaign theme','موضوع الحملة'),campaign.title?.filter(Boolean).join(' · ')||'–'],[dT('Milestone bonuses released (RM)','مكافآت المحطات المفتوحة (RM)'),campaignUnlock(campaign,impactRecords()).bonus],[dT('Total cap (RM)','الحد الأقصى (RM)'),campaign.cap],[],
  [dT('Measure','المؤشر'),sponsorMonth(),dT('Campaign to date','منذ بدء الحملة')],...sponsorRows(campaign),[],sponsorLedgerHead(),...sponsorLedgerRows(campaign),[],
  [dT('Activity evidence','أدلة الأنشطة')],[dT('Confirmed','تاريخ التأكيد'),dT('Theme','الموضوع'),dT('Helped','ساعدوا'),dT('Benefited','استفادوا'),dT('Note','ملاحظة'),dT('Photo','صورة')],...sponsorEvidence(campaign).map(x=>[x.date,x.theme,x.helpers,x.beneficiaries,x.note,x.photo?dT('Yes','نعم'):dT('No','لا')])];
 return '﻿'+table.map(row=>row.map(cell).join(',')).join('\r\n');
}
// The same two galleries serve the dashboard and the report.
const sponsorFigure=(photo,alt,lines)=>'<figure class="proof">'+(impactPhotoView(photo,alt)||'<div class="proof-none">'+dT('No photo','لا توجد صورة')+'</div>')+'<figcaption>'+lines.filter(Boolean).join('<br>')+'</figcaption></figure>';
const sponsorEvidenceHtml=campaign=>sponsorEvidence(campaign).map(x=>sponsorFigure(x.photo,dT('Photo of the activity','صورة النشاط'),['<strong>'+impactEsc(x.theme)+'</strong>',x.note&&'<span dir="auto">'+impactEsc(x.note)+'</span>',impactEsc(x.helpers)+' '+dT('helped','ساعدوا')+' · '+impactEsc(x.beneficiaries)+' '+dT('benefited','استفادوا'),impactEsc(x.date)+' · '+dT('Confirmed by ','أكّدته ')+impactEsc(x.by)])).join('');
const sponsorReceiptHtml=campaign=>sponsorReceipts(campaign).map(x=>sponsorFigure(x.photo,dT('Delivery receipt','إيصال التسليم'),['<strong>RM '+impactEsc(x.amount)+'</strong> '+dT('of','من')+' RM '+impactEsc(x.pledge),impactEsc(x.date),impactEsc(x.charity)])).join('');
function sponsorReportHtml(campaign){
 const table=(head,rows)=>'<table><thead><tr>'+head.map(x=>'<th>'+impactEsc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+impactEsc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const ledger=sponsorLedgerRows(campaign);
 return '<!doctype html><html lang="'+(state.lang?'ar':'en')+'" dir="'+(state.lang?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'+impactEsc(campaign.name)+' · '+sponsorMonth()+'</title><style>body{font:16px/1.6 Georgia,"Noto Naskh Arabic",serif;color:#2a211d;max-width:800px;margin:40px auto;padding:0 20px}h1{margin:0}table{width:100%;border-collapse:collapse;margin:16px 0 28px}td:first-child{white-space:nowrap}th,td{text-align:start;padding:8px;border-bottom:1px solid #cdb994}.banner{border:2px solid #a75c44;padding:8px 12px;font-weight:bold}.proofs{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}.proof{margin:0;border:1px solid #cdb994;padding:10px;break-inside:avoid;overflow-wrap:anywhere}.proof img{width:100%;height:auto}.proof-none{padding:40px 0;text-align:center;background:#f3ead8}figcaption{font-size:14px;margin-top:8px}@media print{body{margin:0}button{display:none}}</style></head><body>'+
  '<p class="banner">'+impactEsc(sponsorBanner(campaign))+'</p><h1 dir="auto">'+impactEsc(campaign.name)+'</h1><p><bdi>'+impactEsc(campaign.sponsor)+'</bdi> · '+sponsorMonth()+'</p>'+(campaignTitle(campaign)?'<p><strong><bdi>'+campaignTitle(campaign)+'</bdi></strong></p>':'')+'<p dir="auto">'+impactEsc(campaign.goal)+'</p><p>'+dT('Milestone bonuses released: ','مكافآت المحطات المفتوحة: ')+'RM '+campaignUnlock(campaign,impactRecords()).bonus+'</p>'+
  table([dT('Measure','المؤشر'),sponsorMonth(),dT('Campaign to date','منذ بدء الحملة')],sponsorRows(campaign))+'<h2>'+dT('Pledge ledger','سجل التعهّدات')+'</h2>'+
  (ledger.length?table(sponsorLedgerHead(),ledger):'<p>'+dT('No pledges released yet.','لم يُفتح أي تعهّد بعد.')+'</p>')+
  '<h2>'+dT('Activity evidence','أدلة الأنشطة')+'</h2>'+(sponsorEvidenceHtml(campaign)?'<div class="proofs">'+sponsorEvidenceHtml(campaign)+'</div>':'<p>'+dT('No photos or notes shared yet.','لم تُشارك أي صور أو ملاحظات بعد.')+'</p>')+
  '<h2>'+dT('Delivery receipts','إيصالات التسليم')+'</h2>'+(sponsorReceiptHtml(campaign)?'<div class="proofs">'+sponsorReceiptHtml(campaign)+'</div>':'<p>'+dT('No receipts yet.','لا توجد إيصالات بعد.')+'</p>')+
  '<p>'+dT('Numbers are totals. Names and Circle names are never included. Photos and notes were shared by Circles for this report.','الأرقام مجاميع، ولا تُذكر الأسماء ولا أسماء الحلقات أبدًا. الصور والملاحظات شاركتها الحلقات لهذا التقرير.')+'</p><button onclick="print()">'+dT('Print','اطبع')+'</button></body></html>';
}
function sponsorDownload(text,type,name){
 const url=URL.createObjectURL(new Blob([text],{type})),link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function sponsorReport(campaign){
 const name='rawiya-impact-'+sponsorMonth()+(campaign.sample?'-SAMPLE':'');
 const page=sponsorReportHtml(campaign),url=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));
 // Open the printable page first, while the click still allows a new tab.
 if(!window.open(url,'_blank'))sponsorDownload(page,'text/html;charset=utf-8',name+'.html');
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 sponsorDownload(sponsorCsv(campaign),'text/csv;charset=utf-8',name+'.csv');
}

// Sample results live in their own campaign. They never mix with real play.
function sponsorLoadSample(){
 sponsorRemoveSample();
 const db=impactDb(),monday=back=>weekKey(new Date(Date.now()-back*604800000)),id='sample-campaign';
 db.campaigns.push(impactTouch({id,sample:true,name:'Knowledge for Good (sample results)',sponsor:'Nusantara Telco (demo)',goal:'See how the dashboard looks after three weeks of activity',seats:60,themes:impactThemes.map(x=>x.id),cap:400,rateLearn:2,rateShare:10,rateActivity:20,charity:'kitchen',season:'general',from:monday(3)+'T00:00:00.000Z',closedAt:''}));
 [['family',4,3,24],['student',5,3,40],['youth',5,2,18],['community',3,1,12]].forEach(([group,size,weeks,helped],n)=>{
  const circle='SAMPLE '+(n+1);
  db.submissions.push({id:'circle:'+circle,type:'circle',circle,group,organiser:'',sample:id});
  for(let w=0;w<weeks;w++){
   const week=monday(w),theme=impactThemeFor(week),members={},votes={};
   for(let m=0;m<size-(w%2);m++){members['m:'+m]={challenges:theme.learn.map(x=>x.job.id)};votes['m:'+m]='i1'}
   const row={id:'sample:'+circle+':'+week,type:'weekly',sample:id,circle,week,theme:theme.id,size,members,ideas:[0,1,2].map(i=>({id:'i'+(i+1),by:'m:'+i,name:'',text:''})),votes,chosen:'i1',report:{what:'',helpers:size,beneficiaries:helped,photo:''},returned:false};
   db.submissions.push(row);
   if(w>0||n<2){
    const at=w?new Date(Date.parse(week)+(4+n/10)*86400000).toISOString():impactNow();
    for(const entry of impactConfirm(row,n%2?'campus':'mosque',at))if(w>0){entry.deliveredAt=at;entry.deliveredBy=entry.charity}
   }
  }
 });
 sponsorCampaign=id;
}
function sponsorRemoveSample(){
 const db=impactDb(),ids=db.campaigns.filter(c=>c.sample).map(c=>c.id);
 db.campaigns=db.campaigns.filter(c=>!c.sample);
 db.submissions=db.submissions.filter(r=>!r.sample);
 db.verifications=db.verifications.filter(v=>!v.sample);
 db.ledger=db.ledger.filter(e=>!ids.includes(e.campaign));
 if(ids.includes(sponsorCampaign))sponsorCampaign='';
}

// ---------------------------------------------------------------- Pages
const sponsorTile=(tone,symbol,label,value,note)=>'<div class="dash-summary-tile '+tone+'"><span class="dash-stat-ico '+tone+'">'+dashIcon(symbol)+'</span><div><small>'+label+'</small><strong>'+value+'</strong><span>'+note+'</span></div></div>';
function sponsorFormPage(){
 const field=(id,label,options)=>ifield('sponsor'+id,label,options);
 return icard(dT('NEW CAMPAIGN','حملة جديدة'),dT('Set a goal, a budget and a result','حدّد هدفًا وميزانية ونتيجة'),
  '<div class="impact-pair">'+field('Name',dT('Campaign name','اسم الحملة'),{max:60,value:'Knowledge for Good'})+field('Company',dT('Sponsor (fictional demo name)','الراعي (اسم تجريبي خيالي)'),{max:60,value:'Nusantara Telco (demo)'})+'</div>'+
  '<h3>'+dT('Campaign theme','موضوع الحملة')+'</h3><div class="impact-pair">'+field('TitleEn',dT('Your own theme title, in English (optional)','عنوان خاص بالإنجليزية (اختياري)'),{max:60})+field('TitleAr',dT('Your own theme title, in Arabic (optional)','عنوان خاص بالعربية (اختياري)'),{max:60})+'</div>'+
  inote(dT('Circles see your title above the week’s lessons. The lessons themselves are not changed.','ترى الحلقات عنوانك فوق دروس الأسبوع، ولا تتغيّر الدروس نفسها.'),'book')+
  field('Goal',dT('What should this campaign achieve?','ماذا ينبغي أن تحقق هذه الحملة؟'),{max:220,long:true})+
  '<div class="impact-pair">'+field('Seats',dT('Target number of people','العدد المستهدف من الأشخاص'),{number:true,max:7,value:500})+field('Cap',dT('Total cap (RM)','الحد الأقصى (RM)'),{number:true,max:10,value:5000})+'</div>'+
  '<h3>'+dT('Funding rules','قواعد الدعم')+'</h3><div class="impact-pair three">'+field('Learn',dT('RM for each completed learning challenge','RM لكل تحدي تعلّم مكتمل'),{number:true,max:8,value:2})+field('Share',dT('RM for each Circle that completes Apply + Share','RM لكل حلقة تكمل «طبّق» و«شارك»'),{number:true,max:8,value:10})+field('Activity',dT('Extra RM for a verified community activity','RM إضافية لكل نشاط مجتمعي موثّق'),{number:true,max:8,value:20})+'</div>'+
  '<h3>'+dT('Milestone bonuses','مكافآت المحطات')+'</h3><p>'+dT('Extra funding when enough of the target number of people have a confirmed activity. Enter 0 for no bonus.','تمويل إضافي حين يبلغ عدد من لهم نشاط موثّق نسبة كافية من العدد المستهدف. أدخل 0 لإلغاء المكافأة.')+'</p>'+
  [1,2].map(i=>'<div class="impact-pair">'+field('At'+i,dT('Participation (%)','نسبة المشاركة (%)'),{number:true,max:3,value:i*50})+field('Bonus'+i,dT('Bonus (RM)','المكافأة (RM)'),{number:true,max:8,value:i*250})+'</div>').join('')+
  inote(dT('Every amount stays pending until an organiser confirms the activity. The total, bonuses included, never passes the cap.','يبقى كل مبلغ معلّقًا حتى تؤكد جهة منظمة النشاط، ولا يتجاوز المجموع مع المكافآت الحد الأقصى أبدًا.'),'shield')+
  '<h3>'+dT('Linked themes','الموضوعات المرتبطة')+'</h3>'+iactions(...impactThemes.map((theme,i)=>{
   const on=sponsorThemes.includes(theme.id);
   return '<button class="dash-btn small '+(on?'teal':'ghost')+'" data-act="sponsorTheme'+i+'" aria-pressed="'+on+'">'+(on?dashIcon('check'):'')+'<span>'+tr(theme.title)+'</span></button>';
  }))+
  '<div class="impact-pair">'+field('Charity',dT('Charity partner','الشريك الخيري'),{choices:impactPartners.map(x=>[x.id,tr(x.label)]),value:'kitchen'})+field('Season',dT('Season','الموسم'),{choices:sponsorSeasons.map(x=>[x.id,tr(x.label)]),value:'general'})+'</div>'+
  iactions(ibtn('sponsorLaunch',dT('Launch campaign','أطلق الحملة'),'gold','play'),ibtn('sponsorCancel',dT('Cancel','إلغاء'))),'wide');
}
function sponsorDashboard(){
 const db=impactDb(),campaign=sponsorChosen();
 const manage=iactions(ibtn('sponsorNew',dT('New campaign','حملة جديدة'),'gold','plus'),showcaseMode?'':db.campaigns.some(c=>c.sample)?ibtn('sponsorSampleOff',dT('Remove sample data','أزل البيانات النموذجية')):ibtn('sponsorSample',dT('Load sample data','حمّل بيانات نموذجية')));
 const pick='<div class="dash-filter-pills impact-choices impact-wide" role="group" aria-label="'+dT('Choose a campaign','اختر حملة')+'">'+db.campaigns.map(c=>'<button data-act="sponsorPick:'+encodeURIComponent(c.id)+'" class="'+(c===campaign?'on':'')+'" aria-pressed="'+(c===campaign)+'"><bdi>'+impactEsc(c.name)+'</bdi></button>').join('')+'</div>';
 const m=sponsorMetrics(campaign),result=campaignUnlock(campaign,impactRecords(db)),used=campaign.cap?Math.round(result.unlocked/campaign.cap*100):0;
 const status=campaign.closedAt?dashPill(dT('Ended','انتهت'),'','coral'):dashPill(dT('Active','نشطة'),'check','teal');
 const most=Math.max(1,...Object.values(m.groups)),ledgerName=dT('Pledge ledger','سجل التعهّدات');
 const report=style=>iactions(ibtn('sponsorReport',dT('Download monthly report','نزّل التقرير الشهري'),style,'book'));
 return pick+(campaign.sample?'<p class="impact-banner impact-wide" role="note">'+sponsorBanner(campaign)+'</p>':'')+
 icard(dT('1 · WHAT PROBLEM ARE WE HELPING TO SOLVE?','١ · ما المشكلة التي نساعد في حلها؟'),'<bdi>'+impactEsc(campaign.name)+'</bdi>',(campaignTitle(campaign)?'<p>'+dT('Campaign theme: ','موضوع الحملة: ')+'<strong><bdi>'+campaignTitle(campaign)+'</bdi></strong></p>':'')+'<p dir="auto">'+impactEsc(campaign.goal)+'</p><div class="impact-pills">'+status+dashPill('<bdi>'+impactEsc(campaign.sponsor)+'</bdi>','star','gold')+dashPill(impactNamed(sponsorSeasons,campaign.season),'moon','plum')+dashPill(impactNamed(impactPartners,campaign.charity),'heart','coral')+campaign.themes.map(id=>dashPill(tr(impactTheme(id).title),impactTheme(id).icon,'teal')).join('')+'</div>'+manage,'main')+
 icard(dT('2 · WHO ARE WE REACHING?','٢ · إلى من نصل؟'),dashNum(m.participants+' / '+campaign.seats)+' '+dT('people','شخص'),dashBar(campaign.seats?m.participants/campaign.seats*100:0,'teal')+[...impactGroups,{id:'',label:bi('Not stated','غير محددة')}].map(g=>'<div class="dash-progress-row"><span>'+tr(g.label)+'</span><strong>'+dashNum(m.groups[g.id])+'</strong></div>'+dashBar(m.groups[g.id]/most*100,'gold')).join('')+inote(dT('Numbers of people only. Names are never shown here.','أعداد الأشخاص فقط، ولا تظهر الأسماء هنا أبدًا.'),'shield'))+
 '<section class="impact-wide"><div class="dash-section-title"><h2>'+dT('3 · Did the money make an impact?','٣ · هل صنع الدعم أثرًا؟')+'</h2></div><div class="dash-summary-tiles">'+
  sponsorTile('teal','circle',dT('Active participants','المشاركون النشطون'),dashNum(m.participants),dT('took part in a Circle activity','شاركوا في نشاط مع حلقة'))+
  sponsorTile('gold','puzzle',dT('Completed challenges','التحديات المكتملة'),dashNum(m.challenges),dT('learning challenges solved','تحديات تعلّم تم حلها'))+
  sponsorTile('coral','flame',dT('Retention rate','معدل الاستمرار'),dashNum(m.retention+'%'),dT('active in two weeks or more','نشطوا في أسبوعين أو أكثر'))+
  sponsorTile('gold','hands',dT('Initiatives funded','المبادرات المدعومة'),dashNum(m.initiatives),dT('after confirmation','بعد التوثيق'))+
  sponsorTile('coral','heart',dT('People who benefited','المستفيدون'),dashNum(m.beneficiaries),dT('in confirmed reports','في التقارير الموثّقة'))+
  sponsorTile('teal','shield',dT('Verified organisations','الجهات الموثّقة'),dashNum(m.organisations),dT('confirmed delivery','أكّدت التسليم'))+'</div></section>'+
 icard(dT('4 · HOW DO WE PROVE IT?','٤ · كيف نثبت ذلك؟'),ledgerName,m.ledger.length?'<div class="impact-scroll" tabindex="0" role="region" aria-label="'+ledgerName+'"><table class="impact-table"><thead><tr>'+sponsorLedgerHead().map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+sponsorLedgerRows(campaign).map(r=>'<tr>'+r.map(x=>'<td>'+impactEsc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+report('gold'):'<p>'+dT('No pledges released yet. Each one will appear here with its date and who verified it.','لم يُفتح أي تعهّد بعد. سيظهر كل تعهّد هنا مع تاريخه والجهة التي أكّدته.')+'</p>'+report('ghost'),'main')+
 icard(dT('BUDGET','الميزانية'),impactRm(result.unlocked)+' '+dT('of','من')+' '+impactRm(campaign.cap),'<div class="dash-journey-top">'+dashRing(used,dashNum(used+'%'))+'<div class="dash-journey-copy"><strong>'+impactRm(result.remaining)+' '+dT('remaining','متبقٍ')+'</strong><p>'+impactRm(result.pending)+' '+dT('pending confirmation','بانتظار التوثيق')+'</p></div></div>'+
  [[1,dT('Learn','تعلّم')],[2,dT('Apply + Share','طبّق وشارك')],[3,dT('Verified activity','نشاط موثّق')]].map(([i,label])=>'<div class="dash-progress-row"><span>'+label+'</span><strong>'+impactRm(result.byTier[i])+'</strong></div>').join('')+(campaign.milestones?.length?'<div class="dash-progress-row"><span>'+dT('Milestone bonuses released','مكافآت المحطات المفتوحة')+'</span><strong>'+impactRm(result.bonus)+'</strong></div>'+campaignMilestones(campaign,result):''))+
 icard(dT('EVIDENCE','الأدلة'),dT('What the Circles did','ما فعلته الحلقات'),sponsorEvidenceHtml(campaign)?'<div class="proofs">'+sponsorEvidenceHtml(campaign)+'</div>':'<p>'+dT('Photos and notes will appear here after an organiser confirms an activity.','ستظهر الصور والملاحظات هنا بعد أن تؤكد جهة منظمة أحد الأنشطة.')+'</p>','wide')+
 icard(dT('RECEIPTS','الإيصالات'),dT('What the charity delivered','ما سلّمته الجهة الخيرية'),sponsorReceiptHtml(campaign)?'<div class="proofs">'+sponsorReceiptHtml(campaign)+'</div>':'<p>'+dT('Delivery receipts from the charity will appear here.','ستظهر هنا إيصالات التسليم من الجهة الخيرية.')+'</p>','wide')+
 icard(dT('5 · CAN WE DO IT AGAIN?','٥ · هل يمكننا تكرارها؟'),dT('Repeat or end','كرّر الحملة أو أنهِها'),'<p>'+dT('Start the same campaign again for another month or season. The new one gets its own budget and results.','ابدأ الحملة نفسها من جديد لشهر أو موسم آخر، وستكون لها ميزانيتها ونتائجها الخاصة.')+'</p>'+iactions(ibtn('sponsorDuplicate',dT('Duplicate campaign','كرّر الحملة'),'ghost','plus'),campaign.closedAt||campaign.sample?'':ibtn('sponsorEnd',dT('End campaign','أنهِ الحملة'))),'main')+
 icard(dT('BUSINESS MODEL','نموذج العمل'),dT('How Rawiya could earn income','كيف يمكن لراوية أن تحقق دخلًا'),'<p>'+dT('Possible income comes from organisation subscriptions and campaign management fees. Donation money is always kept separate and transparent.','قد يأتي الدخل من اشتراكات المؤسسات ورسوم إدارة الحملات. أما أموال التبرعات فتبقى دائمًا منفصلة وواضحة.')+'</p>')+
 icard(dT('HONEST NOTE','توضيح'),dT('What is new here','ما الجديد هنا'),'<p>'+dT('Participation-based funding and matched giving already exist, and Rawiya does not claim to have invented them. What is new is combining them with group Islamic learning and reviewed local content.','الدعم المبني على المشاركة والتبرع المماثل نموذجان موجودان من قبل، ولا تدّعي راوية ابتكارهما. الجديد هو الجمع بينهما وبين التعلّم الإسلامي الجماعي والمحتوى المحلي المُراجَع.')+'</p>','wide');
}
function organiserPage(user){
 const orgId=user.org,own=club=>sessionOwnCircle(club,user),ownNote=()=>inote(dT('This is your own Circle. An organiser from another group must confirm it.','هذه حلقتك. يجب أن تؤكدها جهة منظمة أخرى.'),'lock');
 const db=impactDb(),mine=club=>{const by=impactCircleRow(club).organiser;return !by||by===orgId};
 const rows=db.submissions.filter(r=>!r.sample&&mine(r.circle)&&!impactVerification(r.id));
 const reports=rows.filter(r=>r.type==='weekly'&&r.report&&!r.returned),sessions=rows.filter(r=>r.type==='legacy'&&r.session),items=db.submissions.filter(r=>r.type==='legacy-item'&&r.status==='pending');
 const clubs=[...new Set([...journey.profiles.map(p=>p.club),...db.submissions.filter(r=>!r.sample).map(r=>r.circle)].filter(Boolean))];
 const empty=text=>'<p>'+text+'</p>';
 return icard(dT('CONFIRM ACTIVITIES','توثيق الأنشطة'),dashNum(reports.length)+' '+dT('waiting','بالانتظار'),reports.length?reports.map(r=>{
  const id=encodeURIComponent(r.id);
  return '<div class="impact-item"><h3><bdi>'+impactEsc(r.circle)+'</bdi> · '+tr(impactTheme(r.theme).title)+'</h3><blockquote class="impact-quote" dir="auto">'+impactEsc(r.ideas.find(x=>x.id===r.chosen)?.text||'')+'</blockquote>'+impactReportView(r)+(own(r.circle)?ownNote():iactions(ibtn('orgConfirm:'+id,dT('Confirm activity','أكّد النشاط'),'gold','shield'),ibtn('orgReturn:'+id,dT('Ask for more detail','اطلب تفاصيل أكثر'))))+'</div>';
 }).join(''):empty(dT('Circle reports will appear here when they are ready to confirm.','ستظهر تقارير الحلقات هنا عندما تصبح جاهزة للتوثيق.')),'main')+
 icard(dT('CIRCLES','الحلقات'),dT('Adopt a Circle','تبنَّ حلقة'),(clubs.length?clubs.map(club=>{
  const row=impactCircleRow(club),id=encodeURIComponent(club),size=impactMembers(club).length;
  return '<div class="impact-line"><div><strong><bdi>'+impactEsc(club)+'</bdi></strong><small>'+[size?dashNum(size+' / 5'):'',row.organiser?impactNamed(impactOrganisers,row.organiser):''].filter(Boolean).join(' · ')+'</small></div>'+(own(club)?dashPill(dT('Your Circle','حلقتك'),'lock','coral'):row.organiser?(row.organiser===orgId?dashPill(dT('Adopted','متبنّاة'),'check','teal'):''):'<div class="dash-actions">'+ibtn('orgAdopt:'+id,dT('Adopt','تبنَّ'),'ghost small')+ibtn('orgMine:'+id,dT('I am a member','أنا عضو فيها'),'ghost small')+'</div>')+'</div>';
 }).join(''):empty(dT('There are no Circles on this browser yet.','لا توجد حلقات على هذا المتصفح بعد.')))+inote(dT('After you adopt a Circle, only you can confirm its activities. You can never confirm a Circle you belong to.','بعد أن تتبنى حلقة، لا يستطيع غيرك توثيق أنشطتها. ولا يمكنك أبدًا توثيق حلقة تنتمي إليها.')))+
 icard(dT('SHARING SESSIONS','جلسات المشاركة'),dT('Confirm a session','أكّد جلسة'),sessions.length?sessions.map(r=>{
  const ready=r.session.date<=today();
  return '<div class="impact-item"><h3><bdi>'+impactEsc(r.circle)+'</bdi> · <span dir="auto">'+impactEsc(r.session.place)+'</span></h3><p>'+dashNum(r.session.date)+' · '+dashNum(r.session.expected)+' '+dT('expected','متوقعون')+'</p>'+(own(r.circle)?ownNote():ready?iactions(ibtn('orgConfirm:'+encodeURIComponent(r.id),dT('Confirm it was held','أكّد إقامتها'),'gold','shield')):inote(dT('You can confirm it on or after its date.','يمكنك تأكيدها في يومها أو بعده.'),'clock'))+'</div>';
 }).join(''):empty(dT('Planned sessions will appear here.','ستظهر الجلسات المخطط لها هنا.')),'main')+
 icard(dT('LEGACY QUESTIONS','أسئلة الأثر الممتد'),dT('Review a question','راجع سؤالًا'),items.length?items.map(r=>own(r.circle)?'<div class="impact-item"><p dir="auto">'+impactEsc(r.prompt[0])+'</p>'+ownNote()+'</div>':impactItemReview(r,'org')).join(''):empty(dT('Questions written by Circles will appear here.','ستظهر هنا الأسئلة التي تكتبها الحلقات.')));
}
// A delivery needs a receipt: a picture, the amount and the date.
let receiptFor='';
const charityReceiptForm=e=>'<div class="impact-item"><h3>'+dT('Delivery receipt for ','إيصال تسليم بقيمة ')+impactRm(e.amount)+'</h3><div class="impact-pair">'+ifield('receiptAmount',dT('Amount delivered (RM)','المبلغ المُسلَّم (RM)'),{number:true,max:10,value:e.amount})+ifield('receiptDate',dT('Delivery date','تاريخ التسليم'),{type:'date',value:today()})+'</div>'+
 impactPhotoField('receiptPhoto',dT('Picture of the receipt','صورة الإيصال'),impactPhoto)+iactions(ibtn('charityDeliver:'+encodeURIComponent(e.id),dT('Save receipt and mark as delivered','احفظ الإيصال وسجّل التسليم'),'gold','check'),ibtn('charityCancel',dT('Cancel','إلغاء')))+'</div>';
function charityPage(user){
 const charityId=user.org,samples=impactDb().campaigns.filter(c=>c.sample).map(c=>c.id),rows=impactDb().ledger.filter(e=>e.charity===charityId&&!samples.includes(e.campaign));
 return icard(dT('FUNDED ACTIVITIES','الأنشطة المدعومة'),dT('Confirm delivery','أكّد التسليم'),rows.length?rows.map(e=>!e.deliveredAt&&receiptFor===e.id?charityReceiptForm(e):'<div class="impact-line"><div><strong>'+impactRm(e.amount)+' · <bdi>'+impactEsc(e.sponsor)+'</bdi></strong><small>'+dT('Verified by ','أكّدته ')+impactNamed(impactOrganisers,e.verifiedBy)+' · '+dashNum(e.at.slice(0,10))+'</small></div>'+(e.deliveredAt?dashPill(dT('Delivered','سُلّم')+' '+(e.receipt?impactRm(e.receipt.amount)+' · ':'')+dashNum(e.receipt?.date||e.deliveredAt.slice(0,10)),'check','teal'):ibtn('charityReceipt:'+encodeURIComponent(e.id),dT('Add the receipt','أضف الإيصال'),'teal small','plus'))+'</div>'+(e.receipt?impactPhotoView(e.receipt.photo,dT('Delivery receipt','إيصال التسليم')):'')).join(''):'<p>'+dT('Pledges for your organisation will appear here after an organiser confirms an activity.','ستظهر التعهّدات المخصصة لجهتكم هنا بعد أن تؤكد جهة منظمة أحد الأنشطة.')+'</p>','wide')+charityHarvests();
}
// Harvest projects chosen by Circles. The partner moves them to Sent and Confirmed.
function charityHarvests(){
 const rows=Object.values(journey.circles||{}).flatMap(c=>c.harvests.filter(h=>h.project));
 return icard(dT('HARVEST PROJECTS','مشاريع الحصاد'),dT('Update the impact record','حدّث سجل الأثر'),'<div class="impact-pills">'+dashSimulated()+'</div>'+(rows.length?rows.map(h=>'<div class="impact-line"><div><strong>'+impactRm(h.amount)+' · '+dTr(impactProject(h.project).title)+'</strong><small><bdi>'+impactEsc(h.id)+'</bdi> · '+dTr(impactProject(h.project).partner)+'</small></div>'+(h.status==='confirmed'?harvestPill(h):ibtn('charityHarvest:'+encodeURIComponent(h.id),h.status==='committed'?dT('Mark as sent','سجّله مُرسَلًا'):dT('Confirm with evidence','أكّده مع إثبات'),'teal small',h.status==='committed'?'arrow':'check'))+'</div>').join(''):'<p>'+dT('Projects chosen by Circles will appear here.','ستظهر هنا المشاريع التي تختارها الحلقات.')+'</p>'),'wide');
}
// The role comes from the signed-in person. There is no way to change it on this page.
function sponsorPage(){
 const user=sessionStaff();
 if(!user)return loginPage();
 const [kicker,heading,sub,body]={
  organiser:[dT('ORGANISER','الجهة المنظمة'),dT('Confirm what really happened','أكّد ما حدث فعلًا'),dT('Your confirmation is what unlocks sponsor funding.','تأكيدك هو ما يفتح تمويل الراعي.'),organiserPage],
  charity:[dT('CHARITY PARTNER','الشريك الخيري'),dT('Show where the support went','بيّن أين وصل الدعم'),dT('Record each delivery so the sponsor can see the result.','سجّل كل عملية تسليم ليرى الراعي النتيجة.'),charityPage],
  sponsor:[dT('IMPACT CAMPAIGNS','حملات الأثر'),t('sponsorConsole'),dT('Fund learning that leads to documented community action.','ادعم تعلّمًا يقود إلى عمل مجتمعي موثّق.'),()=>sponsorForm?sponsorFormPage():sponsorDashboard()]
 }[user.role];
 return consoleShell(t('sponsorConsole'),kicker,heading,sub,body(user),moneyNote());
}
// One frame for sign-in and every console.
function consoleShell(label,kicker,heading,sub,body,top=''){
 const user=sessionUser(),who=user?'<div class="login-now"><span class="row-ico">'+dashIcon(sessionRole(user).icon)+'</span><span class="row-text"><strong><bdi>'+escapeText(tr(user.name))+'</bdi> · '+tr(sessionRole(user).label)+'</strong><small>'+sessionOrg(user)+'</small></span>'+(screen==='login'||!sessionStaff()?'':ibtn('sessionOpen',dT('Switch user','بدّل المستخدم'),'ghost small','profile'))+'</div>':'';
 return '<section class="dashboard" aria-label="'+label+'"><div class="dash-bg" aria-hidden="true"></div>'+demoBanner()+'<header class="dash-top"><span class="dash-brand-mark"><img src="'+(state.lang?'art/rawiya-ar.svg':'art/rawiya-en.svg')+'" alt="Rawiya"></span><div class="dash-top-actions"><button class="dash-chipbtn" data-act="language">'+dashIcon('globe')+'<span>'+(state.lang?'English':'العربية')+'</span></button><button class="dash-exitbtn" data-act="home" aria-label="'+dT('Main menu','القائمة الرئيسية')+'">'+dashIcon('exit')+'<span>'+dT('Main menu','القائمة الرئيسية')+'</span></button></div></header>'+
 '<main class="impact-console">'+top+'<div class="dash-page-head"><div><p class="dash-kicker">'+dashIcon('hands')+'<span>'+kicker+'</span></p><h1>'+heading+'</h1><p class="dash-sub">'+sub+'</p></div>'+who+'</div><div class="impact-grid">'+body+'</div></main></section>';
}
const sponsorFields=['TitleEn','TitleAr','At1','Bonus1','At2','Bonus2','Name','Company','Goal','Seats','Cap','Learn','Share','Activity','Charity','Season'];
function sponsorLaunch(){
 const value=id=>ivalue('sponsor'+id),amounts=['Cap','Learn','Share','Activity'].map(id=>impactNumber(value(id))),seats=impactNumber(value('Seats'));
 const name=value('Name').slice(0,60),goal=value('Goal').slice(0,220);
 let sponsor=value('Company').slice(0,60);
 if(!name||!sponsor||!goal||!sponsorThemes.length||!Number.isInteger(seats)||seats<1||amounts.some(Number.isNaN)||amounts[0]<=0)return impactNeed();
 // An empty bonus means none. Two bonuses need two different points between 1% and 100%.
 const milestones=[1,2].map(i=>({at:impactNumber(value('At'+i)||i*50),bonus:impactNumber(value('Bonus'+i)||0)})).filter(m=>m.bonus!==0).sort((a,b)=>a.at-b.at);
 if(milestones.some(m=>Number.isNaN(m.bonus)||!Number.isInteger(m.at)||m.at<1||m.at>100)||(milestones.length===2&&milestones[0].at===milestones[1].at))return impactNeed();
 const title=[value('TitleEn').slice(0,60),value('TitleAr').slice(0,60)];
 // Only fictional sponsors belong in the demo, so every name says so.
 if(!/\(demo\)|\(تجريبي\)/i.test(sponsor))sponsor+=' '+dT('(demo)','(تجريبي)');
 const row=impactTouch({id:'campaign-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,title,milestones,sponsor,goal,seats,themes:[...sponsorThemes],cap:amounts[0],rateLearn:amounts[1],rateShare:amounts[2],rateActivity:amounts[3],
  charity:impactPartners.some(x=>x.id===value('Charity'))?value('Charity'):'kitchen',season:sponsorSeasons.some(x=>x.id===value('Season'))?value('Season'):'general',from:impactNow(),closedAt:''});
 impactDb().campaigns.push(row);
 sponsorCampaign=row.id;sponsorForm=false;iclear(...sponsorFields.map(id=>'sponsor'+id));
 impactSave();reward();impactRedraw(true);notice(dT('Your campaign is live.','انطلقت حملتك.'));
 return true;
}
function sponsorAction(act){
 const [name,raw='']=act.split(':'),id=decodeURIComponent(raw),digit=Number(name.match(/\d+$/)?.[0]??-1);
 if(name==='sponsorOpen'){tone(392);sponsorForm=false;show(sessionStaff()?'sponsor':'login');ui.scrollTop=0;impactPull();return true}
 if(screen!=='sponsor')return false;
 tone(392);
 // Each action belongs to one role. The check is here, not only in what is drawn.
 const user=sessionStaff(),needs=name.startsWith('org')?'organiser':name.startsWith('charity')?'charity':'sponsor';
 if(user?.role!==needs){notice(dT('Your role cannot do this.','دورك لا يسمح بهذا الإجراء.'));impactRedraw(true);return true}
 const orgId=user.org,charityId=user.org,ownCircle=club=>sessionOwnCircle(club,user);
 const refuseOwn=()=>{notice(dT('You cannot decide for your own Circle.','لا يمكنك اتخاذ القرار بشأن حلقتك.'));tone(175);return true};
 if(name==='sponsorLaunch')return sponsorLaunch();
 if(name==='sponsorReport'){sponsorReport(sponsorChosen());return true}
 if(name==='sponsorPick')sponsorCampaign=id;
 else if(name==='sponsorNew'){
  sponsorForm=true;sponsorThemes=impactThemes.map(x=>x.id);sponsorFields.forEach(key=>delete impactDrafts['sponsor'+key]);
  impactRedraw(true);return true;
 }else if(name==='sponsorCancel')sponsorForm=false;
 else if(/^sponsorTheme\d+$/.test(name)&&impactThemes[digit]){
  const theme=impactThemes[digit].id;
  sponsorThemes=sponsorThemes.includes(theme)?sponsorThemes.filter(x=>x!==theme):[...sponsorThemes,theme];
  impactRedraw();ui.querySelector('[data-act="'+name+'"]')?.focus({preventScroll:true});return true;
 }else if(name==='sponsorDuplicate'){
  const c=sponsorChosen(),values={Name:c.name,Company:c.sponsor,Goal:c.goal,Seats:c.seats,Cap:c.cap,Learn:c.rateLearn,Share:c.rateShare,Activity:c.rateActivity,Charity:c.charity,Season:c.season,TitleEn:c.title?.[0]||'',TitleAr:c.title?.[1]||'',...Object.fromEntries([0,1].flatMap(i=>[['At'+(i+1),c.milestones?.[i]?.at??(c.milestones?.[0]?.at===100&&i?50:(i+1)*50)],['Bonus'+(i+1),c.milestones?.[i]?.bonus??0]]))};
  for(const [key,value] of Object.entries(values))impactDrafts['sponsor'+key]=String(value);
  sponsorThemes=[...c.themes];sponsorForm=true;impactRedraw(true);return true;
 }else if(name==='sponsorEnd'){
  const c=sponsorChosen();
  if(!c.closedAt&&!c.sample){c.closedAt=impactNow();impactTouch(c);impactSave()}
 }else if(name==='sponsorSample'){sponsorLoadSample();impactSave()}
 else if(name==='sponsorSampleOff'){sponsorRemoveSample();impactSave()}
 else if(name==='orgMine'){
  // Membership is declared once and stays. Their organisation also lets go of the Circle.
  const row=impactCircleRow(id,true);
  row.staff=[...new Set([...(row.staff||[]),user.id])];
  if(row.organiser===orgId)row.organiser='';
  impactTouch(row);impactSave();
 }else if(name==='orgAdopt'){
  if(ownCircle(id))return refuseOwn();
  const row=impactCircleRow(id,true);
  if(!row.organiser){row.organiser=orgId;impactTouch(row);impactSave()}
 }else if(name==='orgConfirm'||name==='orgReturn'){
  const row=impactRow(id),by=row&&impactCircleRow(row.circle).organiser;
  if(!row||(by&&by!==orgId)||impactVerification(id))return true;
  if(ownCircle(row.circle))return refuseOwn();
  if(name==='orgReturn'){if(row.type==='weekly'&&row.report){row.returned=true;impactTouch(row);impactSave()}}
  else if(row.type!=='legacy'||(row.session&&row.session.date<=today())){
   const entries=impactConfirm(row,orgId);
   if(impactVerification(id)){
    impactSave();reward();impactRedraw();
    notice(entries.length?dT('Confirmed. Pledge unlocked: ','تم التوثيق. التعهّد المفتوح: ')+'RM '+entries.reduce((sum,e)=>sum+Math.round(e.amount*100),0)/100:dT('Confirmed. No sponsor budget was available.','تم التوثيق. لم تكن هناك ميزانية متاحة.'));
    return true;
   }
  }
 }else if(name==='orgItemApprove'||name==='orgItemReject'){
  const item=impactRow(id);
  if(item&&ownCircle(item.circle))return refuseOwn();
  if(item?.status==='pending'){item.status=name==='orgItemApprove'?'approved':'rejected';item.reviewedBy=orgId;impactTouch(item);impactSave()}
 }else if(name==='charityHarvest'){
  const c=Object.values(journey.circles||{}).find(x=>x.harvests.some(y=>y.id===id)),h=c?.harvests.find(x=>x.id===id);
  if(c?.online)onlineChange('circle_advance',{p_harvest:id}).then(()=>{if(screen==='sponsor')impactRedraw()});
  else if(h&&advanceHarvest(h)){save();reward()}
 }else if(name==='charityDeliver'){
  const entry=impactDb().ledger.find(e=>e.id===id);
  if(!entry||entry.deliveredAt||entry.charity!==charityId)return true;
  const amount=impactNumber(ivalue('receiptAmount')),date=ivalue('receiptDate');
  if(!(amount>0)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>today()||!impactPhotoOk(impactPhoto)){notice(dT('Add a picture, an amount and a date that is not in the future.','أضف صورة ومبلغًا وتاريخًا ليس في المستقبل.'));tone(175);return true}
  if(amount>entry.amount){notice(dT('The receipt cannot be more than the pledge.','لا يمكن أن يتجاوز الإيصال قيمة التعهّد.'));tone(175);return true}
  entry.receipt={photo:impactPhoto,amount,date};entry.deliveredAt=impactNow();entry.deliveredBy=charityId;
  // Without room for the picture there is no receipt, so the delivery is not recorded either.
  if(!impactSave()){delete entry.receipt;entry.deliveredAt='';entry.deliveredBy='';return true}
  receiptFor='';impactPhoto='';iclear('receiptAmount','receiptDate');reward();
 }else if(name==='charityReceipt'||name==='charityCancel'){receiptFor=name==='charityReceipt'?id:'';impactPhoto='';iclear('receiptAmount','receiptDate')}
 else if(name==='charitySample'){
  const entry=impactDb().ledger.find(e=>e.id===receiptFor);
  if(entry)impactShowPhoto(impactSampleReceipt(ivalue('receiptAmount')||entry.amount,ivalue('receiptDate')||today(),impactPartners.find(x=>x.id===charityId).label[0]));
  return true;
 }
 impactRedraw();return true;
}
