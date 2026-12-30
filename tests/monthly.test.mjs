// Dummy-data tests only. No Firebase access.
import fs from 'node:fs'; import assert from 'node:assert';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const pure=html.match(/\/\*PURE-BEGIN\*\/([\s\S]*?)\/\*PURE-END\*\//)[1];
const api=new Function(pure+';return{monthKey,daysInMonth,firstOffsetMon,normalizeMember,getMonthView,ensureMonth,toggleStamp,editHabit,deleteHabit,stampInfo}')();
const {daysInMonth,firstOffsetMon,normalizeMember,getMonthView,ensureMonth,toggleStamp,editHabit,deleteHabit,stampInfo}=api;
// calendar math incl. 2027+
assert.equal(daysInMonth(2026,12),31); assert.equal(daysInMonth(2027,1),31);
assert.equal(daysInMonth(2027,2),28); assert.equal(daysInMonth(2028,2),29);
assert.equal(firstOffsetMon(2026,12),1); // 2026-12-01 Tue -> Mon offset 1
assert.equal(firstOffsetMon(2027,1),4);  // 2027-01-01 Fri -> offset 4
// existing Dec 2026 member (legacy top-level) preserved untouched by viewing/writing Jan
const legacy={name:'Dummy',goal:'Dec goal',reward:'Dec reward',targetTime:'06:00',toleranceMinutes:30,
 habits:[{id:'study',emoji:'📚',name:'勉強'}],days:{1:['study']},greetings:{1:'05:50'},plans:{},dailyTargets:{},v08:true};
const before=JSON.stringify(legacy);
const m=normalizeMember(JSON.parse(before));
let jan=getMonthView(m,'2027-01');
assert.equal(jan.goal,''); assert.equal(jan.targetTime,'06:00'); assert.equal(jan.toleranceMinutes,30); // inherited
assert.equal(m.months['2027-01'],undefined); // viewing does not create/write
const janW=ensureMonth(m,'2027-01'); janW.goal='Jan goal'; janW.reward='Jan reward';
toggleStamp(m,'2027-01',2,m.habits[0]); janW.greetings[2]='05:55';
assert.equal(m.goal,'Dec goal'); assert.equal(m.reward,'Dec reward');
assert.deepEqual(m.days,{1:['study']}); assert.deepEqual(m.greetings,{1:'05:50'});
assert.equal(m.months['2027-01'].goal,'Jan goal');
assert.deepEqual(m.months['2027-01'].days,{2:['study']});
// Feb inherits Jan target if changed, goal does not carry
janW.targetTime='05:30'; assert.equal(getMonthView(m,'2027-02').targetTime,'05:30');
assert.equal(getMonthView(m,'2027-02').goal,'');
// past month view
assert.equal(getMonthView(m,'2026-12').goal,'Dec goal');
// edit stamp: past snapshot keeps old emoji/name
editHabit(m,'study','英語','🔤');
assert.deepEqual(stampInfo(m,'2026-12',1,'study'),{emoji:'📚',name:'勉強'});
assert.deepEqual(stampInfo(m,'2027-01',2,'study'),{emoji:'📚',name:'勉強'});
toggleStamp(m,'2027-01',3,m.habits[0]);
assert.deepEqual(stampInfo(m,'2027-01',3,'study'),{emoji:'🔤',name:'英語'});
// delete stamp: records survive, timeline info still resolvable via archive/snapshot
deleteHabit(m,'study');
assert.equal(m.habits.length,0); assert.deepEqual(m.days,{1:['study']});
assert.deepEqual(m.months['2027-01'].days[2],['study']);
assert.equal(stampInfo(m,'2026-12',1,'study').emoji,'📚');
// toggle off removes only that day
const m2=normalizeMember(JSON.parse(before)); toggleStamp(m2,'2026-12',1,m2.habits[0]);
assert.deepEqual(m2.days,{}); assert.equal(m2.goal,'Dec goal');
// static guards: no destructive habit-day cleanup, months in payload, coral/ivory UI, month picker
assert.ok(!html.includes("s.days[d]=s.days[d].filter(x=>x!==h.id)"));
assert.ok(html.includes('months')); assert.ok(html.includes('id="monthPicker"'));
for(const c of ['#D58B7C','#BD7569','#FFF8F0','#FFFDFA','#F5E3D8','#F7E2D9','#F2C68E','#76584D','#94766A'])
  assert.ok(html.includes(c),'palette '+c);
assert.ok(!html.includes('#c0392b')); // no vivid primary red
assert.ok(html.includes('stampChip')); // timeline stamps
// original structure restored (screenshot), coral colors only
assert.ok(html.includes('<small>GOOD MORNING CLUB</small><h1 id="mainTitle">KK朝活部 ☀️</h1>'));
assert.ok(html.includes('🎯 12月の朝活目標')); assert.ok(html.includes('🎁 達成したらご褒美'));
assert.ok(html.includes('⏰ 目標おはよう時刻')); assert.ok(html.includes('達成の許容範囲（分）'));
assert.ok(html.includes('id="calTitle">2026年 12月</h2>'));
assert.ok(html.includes("count+' / '+target+T('日',' days')")); // 15 / 26日 format
assert.ok(!html.includes('MY MONTHLY GOAL')); assert.ok(!html.includes('Morning log'));
assert.ok(!html.includes('id="progressBar"')); assert.ok(!html.includes('Good morning!</h1>'));
assert.ok(html.includes('☀️ マイ記録')); assert.ok(html.includes('👋 おはよう'));
assert.ok(html.includes('👥 みんなの目標')); assert.ok(html.includes('⚙️ チーム設定'));
assert.ok(html.includes('おはようタイムライン'));
// home order: goal -> calendar -> hello -> stamps -> daily log -> stamp settings
const order=['id="goal"','id="calendar"','id="dailyRecord"','id="hello"','id="stamps"','id="habits"'].map(x=>html.indexOf(x));
assert.ok(order.every((v,i)=>v>=0&&(i===0||v>order[i-1])),'home section order');
// login / welcome decoration (layout & spacing unchanged)
assert.ok(html.includes('<h1 id="welcomeTitle">☀️ KK朝活部へようこそ！</h1>'));
assert.ok(html.includes('名前と招待コードを入力して朝活を始めよう。'));
assert.ok(html.includes('#welcome .modeTabs button.active'));
assert.ok(html.includes('id="restorePass"')); // personal PASS restore kept
// original (pre-recolor) spacing restored, no circle ring on calendar dates
assert.ok(!html.includes('.dnum::after')); // no ○ stamp ring on dates
for(const s of ['padding:22px 16px 90px','border-radius:22px;padding:18px;margin-top:16px','min-height:54px;padding:5px 2px','h1{font-size:30px;margin:0'])
  assert.ok(html.includes(s),'original spacing '+s);
assert.ok(html.includes("['welcomeJoin','朝活をはじめる','Start your morning']"));
console.log('monthly.test.mjs: all dummy-data tests passed');
