// Dummy previews only: strips Firebase module, seeds dummy data, stubs auth buttons.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const dummy = {
  name:'まぐ', goal:'引き続き起きれなかったを1桁！朝から運動！\n休日は7時起き！', reward:'甘い飲み物を飲む！！',
  targetTime:'05:00', toleranceMinutes:15,
  habits:[{id:'study',emoji:'📚',name:'勉強'},{id:'read',emoji:'📖',name:'読書'},{id:'exercise',emoji:'🏃',name:'運動'}],
  days:{1:['study'],4:['exercise'],30:['study','exercise']},
  greetings:{1:'04:55',2:'05:02',3:'05:10',4:'05:20',30:'05:32'},
  plans:{5:true,6:true}, dailyTargets:{30:'05:00'}, stampSnapshots:{}, archivedHabits:[], v08:true,
  months:{'2027-01':{goal:'1月も朝から運動',reward:'新しい本',targetTime:'05:00',toleranceMinutes:15,
    days:{1:['exercise']},greetings:{1:'05:05'},plans:{},dailyTargets:{},stampSnapshots:{}}},
};
const seed = `<script>try{localStorage.setItem('ohayou-dec26',${JSON.stringify(JSON.stringify(dummy))});localStorage.setItem('kk-language','ja')}catch(e){}</script>`;
const stub = `<script>
// Preview stub: no backend. Buttons/tabs react but nothing is sent.
(function(){const q=id=>document.getElementById(id);
 const msg=t=>{q('welcomeStatus').textContent=t};
 q('joinToggle').textContent='初めて参加'; q('restoreToggle').textContent='記録を引き継ぐ';
 q('restoreGo').textContent='ログインして引き継ぐ';
 q('passTitle').textContent='🔑 個人用引き継ぎPASS';
 q('passHelp').textContent='プレビューでは発行されません。';
 q('issuePass').textContent='PASSを発行'; q('logout').textContent='ログアウト';
 q('currentTeam').textContent='所属チーム：KK朝活部（ダミー）';
 const setMode=r=>{q('restorePanel').hidden=!r;q('welcomeJoin').hidden=r;
   q('joinToggle').classList.toggle('active',!r);q('restoreToggle').classList.toggle('active',r);
   q('welcomeIntro').textContent=r?'登録済みのニックネーム・招待コード・個人用PASSの3つを入力してください。':'名前と招待コードを入力して朝活を始めよう。';
   q('welcomeNameLabel').textContent=r?'① 登録済みのニックネーム':'ニックネーム';
   q('welcomeCodeLabel').textContent=r?'② 共通招待コード':'共通招待コード';
   q('restoreLabel').textContent='③ 個人用PASS';msg('')};
 q('joinToggle').onclick=()=>setMode(false);
 q('restoreToggle').onclick=()=>setMode(true);
 q('welcomeJoin').onclick=()=>{const n=q('welcomeName').value.trim(),c=q('welcomeCode').value.trim();
   if(!n){msg('名前を入力してください');q('welcomeName').focus();return}
   if(!c){msg('招待コードを入力してください');q('welcomeCode').focus();return}
   msg('プレビューでは送信されません（ダミー表示です）')};
 q('restoreGo').onclick=()=>msg('プレビューでは送信されません（ダミー表示です）');
 q('welcomeCode').onkeydown=e=>{if(e.key==='Enter'){if(q('restorePanel').hidden)q('welcomeJoin').click();else q('restorePass').focus()}};
 q('restorePass').onkeydown=e=>{if(e.key==='Enter')q('restoreGo').click()};
 q('issuePass').onclick=()=>{q('passStatus').textContent='プレビューでは発行されません'};
 q('logout').onclick=()=>{q('welcome').style.display='flex';setMode(false)};
 q('copyTeam').onclick=()=>{q('teamState').textContent='プレビューではコピーされません'};
 setMode(false);
})();
</script>`;
function build(login){
  let html = src.replace(/<script type="module">[\s\S]*?<\/script>/, '');
  html = html.replace('<script>', seed + '<script>', 1);
  if(!login){
    html = html.replace('id="welcome" role="dialog"', 'id="welcome" data-preview-hidden="1" role="dialog"');
    html = html.replace('</style>', '#welcome[data-preview-hidden]{display:none!important}</style>', 1);
    html = html.replace('<p id="status">未接続 · チーム設定から参加</p>', '<p id="status">チームに接続済み</p>');
  }
  html = html.replace('</html>', stub + '</html>');
  return html;
}
const out = process.env.PREVIEW_DIR || new URL('../../your_files/', import.meta.url).pathname;
fs.mkdirSync(out, {recursive:true});
fs.writeFileSync(out + 'KK_MorningClub-preview-dummy.html', build(false));
fs.writeFileSync(out + 'KK_MorningClub-preview-login-dummy.html', build(true));
console.log('previews written to', out);
