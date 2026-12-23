// Run from any working directory. All network requests are fulfilled in process.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {chromium} = require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const out = __dirname;
const app = path.resolve(out, '../app/eventyay');
const dist = process.env.SCHEDULE_DIST || path.join(app, 'webapp/schedule/dist');
const title = [
  'XML export omits the slide deck and resource link', 'HTML source changes disappear on Save',
  'An older email preview replaces the current draft preview', 'Availability omits the final event date',
  'Bulk time slots extend past the specified end', 'A cleared multiple-choice answer returns after reload',
  'A numeric room filter also selects a different room', 'A shared language filter selects both writing systems',
  'Two sessions in the repeated hour occupy the same grid cell', 'Winter account timestamps carry a summer UTC offset',
];
const script = file => '<script defer src="/assets/'+file+'"></script>';
const css = file => '<link rel="stylesheet" href="/assets/'+file+'">';
const button = (id,label) => '<button type="button" id="'+id+'">'+label+'</button>';
const pause = ms => new Promise(resolve => setTimeout(resolve,ms));
const jquery = script('jquery/js/jquery-3.7.1.min.js');
const moment = script('vendored/moment-with-locales.js');
const zone = script('vendored/moment-timezone-with-data-10-year-range.js');
function calendar() {
  return '<label>Event availability</label><input class="availabilities-editor-data" type="hidden" name="availabilities" value=\''+
    JSON.stringify({event:{timezone:'UTC',date_from:'2026-07-06 15:00:00+00:00',date_to:'2026-07-08 11:00:00+00:00'},availabilities:[]})+
    '\'>'+moment+zone+script('vendored/fullcalendar/fullcalendar.min.js')+script('vendored/fullcalendar/moment-timezone-plugin.min.js')+
    css('common/css/availabilities.css')+script('common/js/availabilities.js');
}
function slots() {
  const fields = [['first','Start of first slot','09:00'],['end','End of time slots','10:00'],['length','Length of slots (minutes)','45'],['break','Break (minutes)','0']];
  return '<div data-formset-prefix="checkinlist_set"></div><section id="subevent_add_many_slots">'+fields.map(([key,label,value])=>'<label>'+label+' <input id="subevent_add_many_slots_'+key+'" value="'+value+'"></label>').join('')+
    button('subevent_add_many_slots_go','Generate slots')+'</section><div id="time-formset" data-formset-prefix="slot"><input name="slot-TOTAL_FORMS" value="0" type="hidden"><input name="slot-MAX_NUM_FORMS" value="100" type="hidden"><div data-formset-body></div><script type="form-template" data-formset-empty-form><section data-formset-form><label>From <input name="slot-__prefix__-time_from"></label><label>To <input name="slot-__prefix__-time_to"></label><input hidden type="checkbox" name="slot-__prefix__-DELETE"></section></script></div>'+jquery+moment+script('rrule/rrule.js')+script('datetimepicker/bootstrap-datetimepicker.js')+'<script defer src="/formset.js"></script>'+
    '<script defer src="/slot-adapter.js"></script>'+script('pretixcontrol/js/ui/subevent.js');
}
const slotAdapter = `
$('#subevent_add_many_slots_first, #subevent_add_many_slots_end').datetimepicker({format:'HH:mm'});
$('#time-formset').on('formAdded', '[data-formset-form]', function(){
  $(this).find('input[name$=time_from],input[name$=time_to]').datetimepicker({format:'HH:mm',useCurrent:false});
});`;
function widget(n) {
  const rooms=[{id:12,name:'101',position:0},{id:101,name:'Main Hall',position:1}];
  const fold=n===9;
  const starts=fold?['2026-11-01T01:00:00-04:00','2026-11-01T01:00:00-05:00']:['2026-07-06T09:00:00Z','2026-07-06T10:00:00Z'];
  const ends=fold?['2026-11-01T01:30:00-04:00','2026-11-01T01:30:00-05:00']:['2026-07-06T09:30:00Z','2026-07-06T10:30:00Z'];
  const talks=starts.map((start,i)=>({code:'TEST'+i,title:(fold?['First hour session','Second hour session']:['Opening workshop','Closing workshop'])[i],
    start,end:ends[i],duration:30,room:rooms[fold?0:i].id,speakers:[],content_locale:['zh-hans','zh-hant'][i],session_type:'Workshop',abstract:'',description:'',track:null}));
  const schedule={timezone:fold?'America/New_York':'UTC',talks,rooms:fold?[rooms[0]]:rooms,tracks:[],speakers:[],breaks:[],content_locales:['zh-hans','zh-hant'],version:'1',event:{name:'QA conference'}};
  return '<script type="application/json" id="pretalx-schedule-data">'+JSON.stringify(schedule)+'</script><div id="pretalx-messages" data-logged-in="false"></div>'+
    '<pretalx-schedule locale="en" event-url="https://fixture.test/demo/" format="'+(fold?'grid':'list')+'" disable-auto-scroll></pretalx-schedule>'+
    '<link rel="stylesheet" href="/dist/pretalx-schedule.css"><script type="module" src="/dist/pretalx-schedule.js"></script>';
}
function body(n) {
  switch(n) {
    case 1:return '<p>Workshop · Public resources</p><ul><li>Workshop notes — web link</li><li>Workshop slides — PDF</li></ul>'+button('inspect','Inspect rendered XML')+'<pre id="xml"></pre>';
    case 2:return '<form><div class="form-group required"><label>Biography</label><div data-tiptap-wrapper><textarea name="biography" data-tiptap-profile="richtext" required>&lt;p&gt;Original biography&lt;/p&gt;</textarea></div></div><button>Save</button></form>'+css('editor/editor.css')+script('editor/editor.js')+script('common/js/richTextRequired.js');
    case 3:return '<form><div class="mail-editor-tabs" data-email-preview-url="/preview"><button type="button" data-mail-editor-mode="edit">Edit</button> <button type="button" data-mail-editor-mode="preview">Preview</button><div id="mail-message-edit"><label>Message</label><div id="id_text"><textarea lang="en">Room A</textarea></div></div><div id="mail-message-preview" hidden><div class="mail-preview" lang="en"></div></div></div></form>'+script('orga/js/mail-editor-tabs.js');
    case 4:return calendar();
    case 5:return slots();
    case 6:return '<form id="cfp-submission-form"><label>Workshop topics (optional)<select multiple size="8" name="question_42">'+['Audio','Design','Events','Language','Maps','Open data','Testing','Video'].map((x,i)=>'<option '+(i===0?'selected':'')+'>'+x+'</option>').join('')+'</select></label></form>'+script('cfp/js/formAutoSave.js');
    case 7:case 8:case 9:return widget(n);
    case 10:return '<table><thead><tr><th>User</th><th>Joined <span data-browser-timezone-label></span></th></tr></thead><tbody><tr><td>Winter fixture</td><td><time data-browser-local-datetime datetime="2026-01-15T12:00:00Z">2026-01-15 12:00 UTC</time></td></tr><tr><td>Summer fixture</td><td><time data-browser-local-datetime datetime="2026-07-15T12:00:00Z">2026-07-15 12:00 UTC</time></td></tr></tbody></table>'+script('cfp/js/localDateTime.js');
  }
}
function html(n) {
  return '<!doctype html><html lang="en"><meta charset="utf-8"><title>'+title[n-1]+'</title><style>body{font:17px system-ui;color:#17232e;max-width:1040px;margin:22px auto;padding:0 24px}header{font-size:13px;color:#465d70}h1{font-size:24px;margin:7px 0 16px}#status{white-space:pre-wrap;background:#edf3f8;padding:12px 16px;border-left:3px solid #427698;font:16px/1.5 ui-monospace,monospace}label{display:block;margin:10px 0}textarea{display:block;width:90%;min-height:60px}select[multiple]{display:block;width:260px}button{cursor:pointer}th,td{padding:10px;text-align:left}pre{white-space:pre-wrap}.availabilities-editor{max-height:410px;overflow:auto}</style><script>window.onReady=f=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",f):f();</script><header>Eventyay dev · 05c7958 · isolated browser fixture</header><h1>'+title[n-1]+'</h1><pre id="status">Test setup</pre>'+body(n)+'</html>';
}
async function note(page, text) {
  await page.locator('#status').evaluate((el,v)=>el.textContent=v,text);
  await pause(1500);
}
async function exercise(n,p) {
  const initial = 'https://fixture.test/demo/schedule/';
  await p.goto(initial,{waitUntil:'load'});
  const context = p.context();
  let observed;
  if(n===1) {
    await note(p,'Input: one link and one PDF on a public session.');
    await p.locator('#inspect').click();
    observed=await p.evaluate(async ()=>{
      const xml=await (await fetch('/fixture.xml')).text();
      const event=new DOMParser().parseFromString(xml,'text/xml').querySelector('event');
      document.querySelector('#xml').textContent=['title','links','attachments'].map(k=>event.querySelector(k).outerHTML).join('\n');
      return [event.querySelectorAll('links link').length,event.querySelectorAll('attachments attachment').length];
    });
    assert.deepEqual(observed,[0,0]); await note(p,'Rendered XML: 0 links and 0 attachments.');
  } else if(n===2) {
    await p.getByRole('button',{name:'Edit HTML source'}).click();
    await p.locator('.tiptap-html-source').fill('<p>Updated biography</p>');
    await note(p,'The source editor contains the updated biography.');
    await p.evaluate(()=>document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();window.postValue=new FormData(e.target).get('biography')}));
    await p.getByRole('button',{name:'Save',exact:true}).click();
    observed=await p.evaluate(()=>window.postValue);
    assert.equal(observed,'<p>Original biography</p>');await note(p,'Value sent by the form: '+observed);
  } else if(n===3) {
    let releaseFirst, receivedFirst;
    const waiting=new Promise(resolve=>receivedFirst=resolve);
    const gate=new Promise(resolve=>releaseFirst=resolve);
    await context.route('**/preview',async route=>{const {html}=route.request().postDataJSON(); if(html==='Room A'){receivedFirst();await gate} await route.fulfill({json:{html:'<p>'+html+'</p>'}})});
    await p.getByRole('button',{name:'Preview'}).click();await waiting;
    await p.getByRole('button',{name:'Edit'}).click();
    await p.locator('textarea').fill('Room B');
    await p.getByRole('button',{name:'Preview'}).click();
    await p.locator('.mail-preview').getByText('Room B').waitFor();
    await note(p,'Current draft: Room B. Its preview has arrived.');
    releaseFirst();
    await p.locator('.mail-preview').getByText('Room A').waitFor();
    observed=await p.locator('.mail-preview').innerText();
    assert.equal(observed,'Room A');await note(p,'The earlier response replaced the preview. The draft still says Room B.');
  } else if(n===4) {
    await p.locator('.fc-col-header-cell[data-date]').first().waitFor();
    observed=await p.locator('.fc-col-header-cell[data-date]').evaluateAll(xs=>xs.map(x=>x.dataset.date));
    assert.deepEqual(observed,['2026-07-06','2026-07-07']);
    await note(p,'Event: Monday July 6, 15:00 → Wednesday July 8, 11:00 UTC.');await note(p,'Available date columns: '+observed.join(', ')+'. Wednesday is missing.');
  } else if(n===5) {
    await note(p,'Window: 09:00–10:00 · slot length: 45 minutes · break: 0.');
    await p.locator('#subevent_add_many_slots_go').click();
    await p.waitForFunction(()=>document.querySelectorAll('[name$="time_to"]')[1]?.value);
    observed=await p.locator('#time-formset input[name$=time_from], #time-formset input[name$=time_to]').evaluateAll(xs=>xs.map(x=>x.value));
    assert.deepEqual(observed,['09:00','09:45','09:45','10:30']);await note(p,'Generated rows: 09:00–09:45 and 09:45–10:30. Closing time: 10:00.');
  } else if(n===6) {
    await p.locator('select').selectOption([]);
    await pause(580);
    assert.deepEqual(await p.locator('option:checked').allTextContents(),[]);
    await note(p,'The speaker cleared all topics. The optional answer is empty.');
    await p.reload();
    observed=await p.locator('option:checked').allTextContents();assert.deepEqual(observed,['Audio']);
    await note(p,'After reload the previously cleared answer is selected again: '+observed[0]);
  } else if(n===7||n===8) {
    await p.getByText('Opening workshop',{exact:true}).first().waitFor();
    const query=n===7?'room=101':'language=zh-hans';
    await note(p,n===7?'Fixture: Room 101 (ID 12) and Main Hall (ID 101).':'Fixture: separate Simplified and Traditional Chinese sessions.');
    const menu=n===7?p.getByRole('button',{name:'Rooms',exact:true}):p.locator('.language-filter-area button');
    await menu.click();
    const options=p.locator('.filter-dropdown-menu:visible input[type=checkbox]');
    await options.first().check();
    await p.waitForURL(url=>url.searchParams.get(n===7?'room':'language')===(n===7?'101':'zh-hans'));
    assert.deepEqual(await options.evaluateAll(xs=>xs.map(x=>x.checked)),[true,false]);
    if(n===7)await p.getByText('Closing workshop',{exact:true}).first().waitFor({state:'hidden'});
    await note(p,'One box selected. The widget generated ?'+query+'.');
    await p.reload();
    await p.getByText('Closing workshop',{exact:true}).first().waitFor();
    observed=await Promise.all(['Opening workshop','Closing workshop'].map(t=>p.getByText(t,{exact:true}).first().isVisible()));
    assert.deepEqual(observed,[true,true]);
    await menu.click();
    const checked=await options.evaluateAll(xs=>xs.map(x=>x.checked));
    assert.deepEqual(checked,[true,true]);
    observed={visibleTalks:observed,selectedAfterReload:checked};
    await note(p,'Shared URL: ?'+query+'\nBoth workshops are visible. Only Opening workshop matches the selected option.');
  } else if(n===9) {
    const a=p.getByText('First hour session',{exact:true}).first(), b=p.getByText('Second hour session',{exact:true}).first();
    await a.waitFor();await b.waitFor();
    observed=await Promise.all([a,b].map(loc=>loc.evaluate(el=>{
      for(let e=el;e;e=e.parentElement){if(e.style.gridRow)return {row:e.style.gridRow,column:e.style.gridColumn,top:e.getBoundingClientRect().top,left:e.getBoundingClientRect().left}}
      return null;
    })));
    assert.ok(observed[0]?.row);assert.deepEqual(observed[0],observed[1]);await note(p,'New York, November 1: 01:00 EDT and 01:00 EST are one hour apart.');await note(p,'Both cards occupy '+observed[0].row+' at the same position.');
  } else {
    await p.locator('time').first().hover();
    observed=await p.locator('time').first().evaluate(el=>({header:document.querySelector('[data-browser-timezone-label]').textContent,time:el.textContent,title:el.title}));
    assert.match(observed.header,/GMT-4/);assert.match(observed.title,/GMT-0500/);await note(p,'Browser: New York · current date pinned to July 15.');await note(p,'January row: '+observed.time+' (GMT-5). Column header: '+observed.header+'.');
  }
  return observed;
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  const selected=process.argv.slice(2).map(Number);
  const results=[];
  try {
    for(const n of selected.length?selected:title.map((_,i)=>i+1)) {
      const dir=path.join(out,String(n).padStart(2,'0')); fs.mkdirSync(dir,{recursive:true});
      const context=await browser.newContext({viewport:{width:1120,height:760}, timezoneId:n===9||n===10?'America/New_York':'UTC',locale:'en-US',recordVideo:{dir,size:{width:1120,height:760}}});
      const p=await context.newPage();p.setDefaultTimeout(6500);
      const errors=[];p.on('pageerror',e=>errors.push(e.message));
      await context.route('**/*',async r=>{
        const url=new URL(r.request().url());let file;
        if(url.hostname!=='fixture.test')return r.abort();
        if(url.pathname.startsWith('/assets/'))file=path.join(app,'static',url.pathname.slice(8));
        if(url.pathname.startsWith('/dist/'))file=path.join(dist,url.pathname.slice(6));
        if(url.pathname==='/formset.js')file=process.env.FORMSET_JS;
        if(url.pathname==='/fixture.xml')file=path.join(out,'01/schedule.xml');
        if(file&&fs.existsSync(file))return r.fulfill({path:file,contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'application/xml'});
        if(url.pathname==='/slot-adapter.js')return r.fulfill({body:slotAdapter,contentType:'text/javascript'});
        if(url.pathname==='/demo/schedule/')return r.fulfill({body:html(n),contentType:'text/html'});
        return r.fulfill({status:404,body:''});
      });
      let passed=false;
      try {
        if(n===10)await p.clock.setFixedTime(new Date('2026-07-15T12:00:00Z'));
        const observed=await exercise(n,p);
        assert.deepEqual(errors,[]);
        await pause(900);
        await p.screenshot({path:path.join(dir,'screenshot.png')});
        fs.writeFileSync(path.join(dir,'observed.json'),JSON.stringify({revision:'05c79581648bcda2288bce914c801e50027ae7d3',browser:browser.version(),observed,errors},null,2)+'\n');
        passed=true;console.log(n,'reproduced',JSON.stringify(observed));
      } catch(e){console.error(n,e.message,errors, (await p.locator('body').innerText()).slice(0,400));process.exitCode=1}
      finally{const video=p.video();await context.close();const raw=await video.path();if(passed){
        execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,'recording.mp4')]);
      }
      fs.unlinkSync(raw);}
      results.push(passed);
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
