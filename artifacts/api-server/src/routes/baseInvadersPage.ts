import type { CommunitySession } from "../admin/communitySession.js";

const registrationForm = `
<div class="bi-form-heading"><div><span class="eyebrow">INSCRIÇÃO OFICIAL</span><h2>Escolha como quer participar.</h2><p>Inscreva um duo, um trio ou cadastre-se sozinho. No início do evento, duos e equipes incompletas recebem jogadores inscritos sem equipe.</p></div><b class="free">GRÁTIS</b></div>
<form id="bi-form" class="bi-form" autocomplete="on">
  <div class="bi-choices" role="group" aria-label="Modalidade de inscrição">
    <label class="bi-choice"><input type="radio" name="registrationMode" value="duo"><span><strong>DUO</strong><small>Inscreva dois jogadores; a equipe completa para três no início do evento.</small></span></label>
    <label class="bi-choice"><input type="radio" name="registrationMode" value="trio" checked><span><strong>TRIO COMPLETO</strong><small>Já tenho uma equipe com três jogadores.</small></span></label>
    <label class="bi-choice"><input type="radio" name="registrationMode" value="random"><span><strong>SEM EQUIPE</strong><small>Inscreva-se sozinho para completar as equipes no início do evento.</small></span></label>
  </div>
  <fieldset id="bi-trio-fields" class="bi-mode-panel">
  <label>Nome da equipe<input name="teamName" maxlength="36" minlength="3" placeholder="Ex.: Frost Raiders" required></label>
  <div class="players">
    <div class="player"><strong><span>01</span> Jogador 1</strong><label>Nome no Rust<input name="name1" maxlength="32" minlength="2" required placeholder="Nick do primeiro jogador"></label><label>SteamID64<input name="steam1" inputmode="numeric" pattern="7656119[0-9]{10}" maxlength="17" required placeholder="7656119xxxxxxxxxx"></label></div>
    <div class="player"><strong><span>02</span> Jogador 2</strong><label>Nome no Rust<input name="name2" maxlength="32" minlength="2" required placeholder="Nick do segundo jogador"></label><label>SteamID64<input name="steam2" inputmode="numeric" pattern="7656119[0-9]{10}" maxlength="17" required placeholder="7656119xxxxxxxxxx"></label></div>
    <div class="player"><strong><span>03</span> Jogador 3</strong><label>Nome no Rust<input name="name3" maxlength="32" minlength="2" required placeholder="Nick do terceiro jogador"></label><label>SteamID64<input name="steam3" inputmode="numeric" pattern="7656119[0-9]{10}" maxlength="17" required placeholder="7656119xxxxxxxxxx"></label></div>
  </div>
  </fieldset>
  <fieldset id="bi-random-fields" class="bi-mode-panel" hidden disabled>
    <p class="bi-random-notice">Sem equipe? Inscreva-se individualmente com seu nick e SteamID64. <strong>No início do evento</strong>, os jogadores sem equipe serão distribuídos entre os duos e demais equipes incompletas.</p>
    <div class="bi-solo-fields"><label>Seu nick no Rust<input name="soloName" maxlength="32" minlength="2" required placeholder="Seu nome no Rust"></label><label>Seu SteamID64<input name="soloSteamId" inputmode="numeric" pattern="7656119[0-9]{10}" maxlength="17" required placeholder="7656119xxxxxxxxxx"></label></div>
  </fieldset>
  <label class="agreement"><input type="checkbox" name="accept" required><span>Li e aceito as regras do evento. Confirmo que os jogadores da minha equipe concordaram em participar e entendo que equipes incompletas serão completadas com inscritos sem equipe no início do evento.</span></label>
  <button id="bi-submit" type="submit">CONFIRMAR INSCRIÇÃO GRATUITA <span>↗</span></button>
  <p class="bi-msg" id="bi-msg" role="status" aria-live="polite"></p>
</form>
<script>
(()=>{
  const form=document.getElementById('bi-form');
  if(!form)return;
  const msg=document.getElementById('bi-msg'),btn=document.getElementById('bi-submit'),team=form.querySelector('#bi-trio-fields'),random=form.querySelector('#bi-random-fields'),third=team.querySelectorAll('.player')[2];
  const set=(s,ok)=>{msg.textContent=s;msg.style.color=ok?'#8eebac':'#ffb5ac'};
  const sync=()=>{const mode=form.querySelector('input[name="registrationMode"]:checked').value,isRandom=mode==='random',isDuo=mode==='duo';team.hidden=isRandom;team.disabled=isRandom;random.hidden=!isRandom;random.disabled=!isRandom;third.hidden=isDuo;third.querySelectorAll('input').forEach(input=>input.disabled=isDuo)};
  form.querySelectorAll('input[name="registrationMode"]').forEach(input=>input.addEventListener('change',sync));
  sync();

  function ownerEditor(reg){
    form.hidden=true;
    const isRandom=reg.registration_mode==='random',editor=document.createElement('form'),style=document.createElement('style');
    style.textContent='.bi-owner-editor{margin-top:22px;padding:22px;border:1px solid #405049;border-radius:10px;background:#0b1111}.bi-owner-editor h3{margin:0 0 8px}.bi-owner-editor p{color:#aab7b1;line-height:1.5}.bi-owner-team{display:block;margin:18px 0}.bi-owner-team input,.bi-owner-player input{width:100%;padding:12px;background:#080d0e;border:1px solid #394641;border-radius:6px;color:#eef3f0}.bi-owner-player{display:grid;grid-template-columns:1fr 1fr auto;gap:9px;align-items:end;margin:10px 0}.bi-owner-player label{min-width:0}.bi-owner-remove{padding:11px;border:0;border-radius:6px;background:#7d2828;color:#fff;cursor:pointer}.bi-owner-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}.bi-owner-actions button{padding:12px 16px;border:0;border-radius:6px;font-weight:900;cursor:pointer}.bi-owner-save{background:#f0b63f;color:#14110c}.bi-owner-add{background:#2c3a37;color:#fff}.bi-owner-message{min-height:20px;margin:14px 0 0}.bi-owner-message.error{color:#ffb5ac}.bi-owner-message.success{color:#8eebac}@media(max-width:700px){.bi-owner-player{grid-template-columns:1fr}.bi-owner-remove{justify-self:start}}';
    editor.className='bi-owner-editor';
    const heading=document.createElement('h3');heading.textContent=isRandom?'Edite sua inscrição':('Edite a equipe '+reg.team_name);
    const status=document.createElement('p');status.textContent='Situação: '+(reg.status==='approved'?'aprovada':'aguardando aprovação')+'. Você pode manter até três jogadores na equipe.';
    const nameLabel=document.createElement('label');nameLabel.className='bi-owner-team';nameLabel.textContent='Nome da equipe';
    const nameInput=document.createElement('input');nameInput.value=reg.team_name;nameInput.minLength=3;nameInput.maxLength=36;nameInput.required=true;nameInput.disabled=isRandom;nameLabel.append(nameInput);nameLabel.hidden=isRandom;
    const rows=document.createElement('div'),add=document.createElement('button');add.type='button';add.className='bi-owner-add';add.textContent='Adicionar jogador';
    function updateRows(){rows.querySelectorAll('.bi-owner-remove').forEach(b=>b.disabled=rows.children.length<=1);add.hidden=isRandom||rows.children.length>=3}
    function addPlayer(player){
      const row=document.createElement('div');row.className='bi-owner-player';
      const nameWrap=document.createElement('label');nameWrap.textContent='Nome no Rust';const name=document.createElement('input');name.value=player.name||'';name.minLength=2;name.maxLength=32;name.required=true;name.placeholder='Nick no Rust';nameWrap.append(name);
      const steamWrap=document.createElement('label');steamWrap.textContent='SteamID64';const steam=document.createElement('input');steam.value=player.steamId||'';steam.required=true;steam.maxLength=17;steam.inputMode='numeric';steam.pattern='7656119[0-9]{10}';steam.placeholder='7656119xxxxxxxxxx';steamWrap.append(steam);
      const remove=document.createElement('button');remove.type='button';remove.className='bi-owner-remove';remove.textContent='Remover';remove.addEventListener('click',()=>{row.remove();updateRows()});
      row.append(nameWrap,steamWrap,remove);rows.append(row);updateRows();
    }
    for(const player of (Array.isArray(reg.players)?reg.players:[]))addPlayer(player);
    add.addEventListener('click',()=>{if(rows.children.length<3)addPlayer({name:'',steamId:''})});
    const actions=document.createElement('div');actions.className='bi-owner-actions';actions.append(add);
    const save=document.createElement('button');save.type='submit';save.className='bi-owner-save';save.textContent='Salvar inscrição';actions.append(save);
    const message=document.createElement('p');message.className='bi-owner-message';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
    editor.append(style,heading,status,nameLabel,rows,actions,message);form.after(editor);
    editor.addEventListener('submit',async e=>{
      e.preventDefault();save.disabled=true;message.className='bi-owner-message';message.textContent='Salvando inscrição...';
      const players=[...rows.children].map(row=>({name:row.querySelector('input').value.trim(),steamId:row.querySelectorAll('input')[1].value.trim()}));
      try{
        const r=await fetch('/api/base-invaders/minha-inscricao',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({teamName:nameInput.value.trim(),players})});
        const d=await r.json();if(!r.ok)throw Error(d.error||'Falha ao salvar a inscrição.');
        reg=d.registration;heading.textContent=isRandom?'Edite sua inscrição':('Edite a equipe '+reg.team_name);status.textContent='Inscrição salva. Situação: '+(reg.status==='approved'?'aprovada':'aguardando aprovação')+'.';
        message.className='bi-owner-message success';message.textContent='Alterações salvas.';
      }catch(error){message.className='bi-owner-message error';message.textContent=error.message||'Falha ao salvar a inscrição.'}
      save.disabled=false;updateRows();
    });
    updateRows();
  }

  fetch('/api/base-invaders/minha-inscricao',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(d=>{if(d?.registration)ownerEditor(d.registration)}).catch(()=>{});
  form.addEventListener('submit',async e=>{e.preventDefault();btn.disabled=true;set('Registrando sua inscrição...',true);const f=new FormData(form),registrationMode=String(f.get('registrationMode')||'trio'),players=registrationMode==='random'?[{name:String(f.get('soloName')||'').trim(),steamId:String(f.get('soloSteamId')||'').trim()}]:[1,2,...(registrationMode==='duo'?[]:[3])].map(i=>({name:String(f.get('name'+i)||'').trim(),steamId:String(f.get('steam'+i)||'').trim()}));try{const r=await fetch('/api/base-invaders/inscricoes',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({registrationMode,teamName:String(f.get('teamName')||'').trim(),players,acceptRules:f.get('accept')==='on'})});const d=await r.json();if(!r.ok)throw Error(d.error||'Falha na inscrição.');window.location.assign('/base-invaders/inscricao-confirmada')}catch(error){set(error.message||'Erro ao realizar inscrição.',false);btn.disabled=false;}});
})();
</script>
`;

const loginForm = `
<div class="bi-login"><span class="eyebrow">INSCRIÇÕES GRATUITAS</span><h2>Com duo, trio ou sem equipe, participe!</h2><p>Entre com seu Discord vinculado à Guerra Fria. Duos e equipes incompletas serão completados com jogadores sem equipe no início do evento.</p><a href="/api/admin/auth/login?target=base-invaders">ENTRAR COM DISCORD PARA INSCREVER-SE ↗</a><small>Sem taxa de inscrição. Não é necessário realizar pagamento.</small></div>
`;

const adminSection = `<section class="bi-admin" id="bi-admin" aria-label="Aprovação de inscrições">
<style>
.bi-admin{margin-top:56px;padding:clamp(20px,4vw,36px);border:1px solid #3a3a2a;border-radius:16px;background:#0f1514}
.bi-admin-head{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between}
.bi-admin-head h2{margin:6px 0 0;font-size:clamp(22px,3vw,30px);letter-spacing:-.02em}
.bi-admin-tabs{display:flex;gap:8px;flex-wrap:wrap}
.bi-tab{background:transparent;color:#c9d3cf;border:1px solid #3c4a46;border-radius:999px;padding:8px 14px;font-size:12px;font-weight:800;cursor:pointer}
.bi-tab[aria-pressed="true"]{background:#f0b63f;color:#14110c;border-color:#f0b63f}
.bi-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:22px 0}
.bi-stat{padding:14px 16px;border:1px solid #2c3a37;border-radius:10px;background:#0b1111}
.bi-stat b{display:block;font-size:24px}
.bi-stat small{color:#8f9e9d;font-size:11px;text-transform:uppercase;letter-spacing:.08em}
.bi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}
.bi-card{display:flex;flex-direction:column;gap:12px;padding:18px;border:1px solid #2c3a37;border-radius:12px;background:#111918}
.bi-card-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.bi-card h3{margin:0;font-size:17px;line-height:1.25;word-break:break-word}
.bi-pills{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.bi-meta{color:#8f9e9d;font-size:12px;line-height:1.5}
.bi-pill{display:inline-block;padding:4px 10px;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.bi-pill-pending{background:#3a2e10;color:#ffd478}
.bi-pill-approved{background:#15331f;color:#8ff0b0}
.bi-pill-rejected{background:#3a1717;color:#ffb3ab}
.bi-pill-solo{background:#1c2a3a;color:#9fd0ff}
.bi-pill-trio{background:#2a2a14;color:#f5e08a}
.bi-players{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.bi-players li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;background:#0b1111;border-radius:8px;font-size:13px}
.bi-players code{color:#8f9e9d;font-size:12px;white-space:nowrap}
.bi-edit-name,.bi-player-edit{width:100%;min-width:0;padding:9px;background:#080d0e;border:1px solid #394641;border-radius:6px;color:#eef3f0}
.bi-player-edit{flex:1}
.bi-player-row{display:flex;gap:7px;align-items:center}
.bi-remove-player{background:#7d2828;color:#fff;border:0;border-radius:6px;padding:8px 10px;cursor:pointer}
.bi-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px}
.bi-btn{border:0;border-radius:8px;padding:9px 14px;font-weight:900;font-size:12px;cursor:pointer;color:#fff}
.bi-btn-ok{background:#2f9b5a}
.bi-btn-no{background:#8f2d2d}
.bi-btn-back{background:#2c3a37;color:#e6ece9}
.bi-btn:disabled{opacity:.5;cursor:default}
.bi-empty{grid-column:1/-1;color:#8f9e9d;padding:28px;text-align:center;border:1px dashed #33403d;border-radius:12px}
.bi-admin-msg{min-height:20px;color:#ffb5ac;font-size:13px;margin:12px 0 0}
@media(max-width:700px){.bi-stats{grid-template-columns:repeat(2,1fr)}.bi-card-top{flex-direction:column}.bi-pills{justify-content:flex-start}}
</style>
<div class="bi-admin-head">
<div><span class="eyebrow">ADMINISTRAÇÃO</span><h2>Inscrições e equipes</h2></div>
  <div class="bi-admin-tabs" role="group" aria-label="Filtrar inscrições">
    <button type="button" class="bi-tab" data-filter="pending" aria-pressed="true">Pendentes</button>
    <button type="button" class="bi-tab" data-filter="approved" aria-pressed="false">Aprovadas</button>
    <button type="button" class="bi-tab" data-filter="rejected" aria-pressed="false">Rejeitadas</button>
    <button type="button" class="bi-tab" data-filter="deleted" aria-pressed="false">Excluídas</button>
    <button type="button" class="bi-tab" data-filter="all" aria-pressed="false">Todas</button>
    <button type="button" class="bi-tab" id="bi-admin-refresh">Atualizar</button>
  </div>
</div>
<div class="bi-stats" id="bi-admin-stats"></div>
<div class="bi-grid" id="bi-admin-grid"></div>
<p class="bi-admin-msg" id="bi-admin-msg" role="status" aria-live="polite"></p>
</section>
<script>
(()=>{
  const root=document.getElementById('bi-admin');
  if(!root)return;
  const grid=document.getElementById('bi-admin-grid');
  const stats=document.getElementById('bi-admin-stats');
  const msg=document.getElementById('bi-admin-msg');
  const tabs=root.querySelectorAll('.bi-tab[data-filter]');
  const LABEL={pending:'Pendente',approved:'Aprovada',rejected:'Rejeitada',deleted:'Excluída'};
  let all=[];
  let filter='pending';
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
  const fmtDate=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})};

  function renderStats(){
    const c={pending:0,approved:0,rejected:0};
    for(const t of all)c[t.status]=(c[t.status]||0)+1;
    const items=[['Total',all.length],['Pendentes',c.pending],['Aprovadas',c.approved],['Rejeitadas',c.rejected]];
    stats.replaceChildren(...items.map(([label,value])=>{const box=el('div','bi-stat');box.append(el('b','',String(value)),el('small','',label));return box}));
  }

  function card(t){
    const random=t.registration_mode==='random';
    const article=el('article','bi-card');
    const top=el('div','bi-card-top');
    top.append(el('h3','',random?'Inscrição sem equipe':t.team_name));
    const pills=el('div','bi-pills');
    pills.append(el('span','bi-pill '+(random?'bi-pill-solo':'bi-pill-trio'),random?'Solo':t.registration_mode==='duo'?'Duo':(t.players||[]).length+'/3'));
    pills.append(el('span','bi-pill '+(t.status==='deleted'?'bi-pill-rejected':'bi-pill-'+t.status),LABEL[t.status]||t.status));
    top.append(pills);
    const meta=el('div','bi-meta','Capitão: '+t.captain_discord_name+' • #'+t.id+' • '+fmtDate(t.created_at));
    const teamName=el('input','bi-edit-name');teamName.value=t.team_name;teamName.maxLength=36;teamName.disabled=random;teamName.setAttribute('aria-label','Nome da equipe');
    const list=el('ul','bi-players');
    for(const p of (Array.isArray(t.players)?t.players:[])){
      list.append(playerRow(p));
    }
    const actions=el('div','bi-actions');
    const button=(label,cls,next)=>{const b=el('button','bi-btn '+cls,label);b.type='button';b.addEventListener('click',()=>setStatus(t.id,next,b));return b};
    const add=el('button','bi-btn bi-btn-back','Adicionar jogador');add.type='button';add.hidden=random;add.addEventListener('click',()=>{if(list.children.length>=3){msg.textContent='Cada equipe pode ter no máximo 3 jogadores.';return}list.append(playerRow({name:'',steamId:''}))});
    const save=el('button','bi-btn bi-btn-ok','Salvar equipe');save.type='button';save.addEventListener('click',()=>saveTeam(t.id,{teamName:teamName.value,players:[...list.querySelectorAll('li')].map(row=>({name:row.querySelector('[data-player-name]').value,steamId:row.querySelector('[data-player-steam]').value}))},save));
    if(t.status==='deleted'){
      actions.append(button('Restaurar para pendente','bi-btn-back','pending'));
    }else{
      if(t.status!=='approved')actions.append(button('Aprovar','bi-btn-ok','approved'));
      if(t.status!=='rejected')actions.append(button('Rejeitar','bi-btn-no','rejected'));
      if(t.status!=='pending')actions.append(button('Voltar a pendente','bi-btn-back','pending'));
      const remove=el('button','bi-btn bi-btn-no',random?'Excluir inscrição':'Excluir equipe');
      remove.type='button';remove.addEventListener('click',()=>deleteTeam(t.id,t.team_name,remove));
      actions.append(remove);
    }
    article.append(top,meta,teamName,list,add,actions,save);
    return article;
  }

  function playerRow(player){
    const li=el('li','bi-player-row'),name=el('input','bi-player-edit'),steam=el('input','bi-player-edit'),remove=el('button','bi-remove-player','Remover');
    name.value=player.name||'';name.maxLength=32;name.placeholder='Nick no Rust';name.dataset.playerName='';
    steam.value=player.steamId||'';steam.maxLength=17;steam.inputMode='numeric';steam.placeholder='SteamID64';steam.dataset.playerSteam='';
    remove.type='button';remove.addEventListener('click',()=>li.remove());li.append(name,steam,remove);return li;
  }

  function render(){
    renderStats();
    const list=all.filter(t=>filter==='all'||t.status===filter);
    if(!list.length){grid.replaceChildren(el('div','bi-empty','Nenhuma inscrição nesta lista.'))}
    else{grid.replaceChildren(...list.map(card))}
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  }

  async function load(){
    msg.textContent='';
    try{
      const r=await fetch('/api/base-invaders/inscricoes',{credentials:'same-origin'});
      const j=await r.json();
      if(!r.ok)throw Error(j.error||'Falha ao carregar as inscrições.');
      all=j.teams||[];
      render();
    }catch(e){msg.textContent=e.message||'Falha ao carregar as inscrições.'}
  }

  async function setStatus(id,status,btn){
    btn.disabled=true;
    msg.textContent='';
    try{
      const r=await fetch('/api/base-invaders/inscricoes/'+encodeURIComponent(id)+'/status',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});
      const j=await r.json();
      if(!r.ok)throw Error(j.error||'Falha ao atualizar a inscrição.');
      const t=all.find(x=>x.id===id);
      if(t)t.status=status;
      render();
    }catch(e){msg.textContent=e.message||'Falha ao atualizar a inscrição.';btn.disabled=false}
  }

  async function deleteTeam(id,name,btn){
    if(!window.confirm('Excluir '+(name||'esta inscrição')+'? Ela sairá da lista ativa e da sincronização do evento.'))return;
    btn.disabled=true;msg.textContent='';
    try{
      const r=await fetch('/api/base-invaders/inscricoes/'+encodeURIComponent(id),{method:'DELETE',credentials:'same-origin'});
      const j=await r.json();if(!r.ok)throw Error(j.error||'Falha ao excluir a equipe.');
      const item=all.find(t=>t.id===id);if(item)item.status='deleted';
      render();
    }catch(e){msg.textContent=e.message||'Falha ao excluir a equipe.';btn.disabled=false}
  }

  async function saveTeam(id,body,btn){
    btn.disabled=true;msg.textContent='';
    try{
      const r=await fetch('/api/base-invaders/inscricoes/'+encodeURIComponent(id),{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const j=await r.json();if(!r.ok)throw Error(j.error||'Falha ao salvar a equipe.');
      const index=all.findIndex(t=>t.id===id);if(index!==-1)all[index]=Object.assign(all[index],j.team);render();
    }catch(e){msg.textContent=e.message||'Falha ao salvar a equipe.';btn.disabled=false}
  }

  tabs.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render()}));
  document.getElementById('bi-admin-refresh').addEventListener('click',load);
  load();
})();
</script>
`;

export function renderBaseInvadersPage(session: CommunitySession | null): string {
  const html = String.raw`<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Guerra Fria Invaders: inscrição por trio fechado ou aleatória para quem não tem equipe. Sorteio de trios no dia do evento. Grátis."><title>Guerra Fria Invaders | Guerra Fria Rust</title>
<style>
:root{color-scheme:dark;font-family:Inter,Arial,Helvetica,sans-serif;background:#07090b;color:#f3f5f3}*{box-sizing:border-box}body{margin:0;background:#07090b;color:#f2f3f1}a{color:inherit}.bi-wrap{width:min(1180px,calc(100% - 36px));margin:auto}.bi-hero{position:relative;overflow:hidden;border-bottom:1px solid #2b3335;background:radial-gradient(circle at 80% 20%,#62431955,transparent 35%),linear-gradient(140deg,#171b1a,#090d0e 64%)}.bi-hero:before{content:"";position:absolute;inset:0;opacity:.09;background:repeating-linear-gradient(115deg,transparent 0 80px,#f8b331 81px,transparent 82px)}.bi-hero .bi-wrap{position:relative;padding:88px 0 78px}.eyebrow{font-size:11px;color:#ffca57;font-weight:900;letter-spacing:.2em}.bi-hero h1{font-size:clamp(57px,10vw,120px);line-height:.85;letter-spacing:-.07em;margin:22px 0 25px;font-weight:1000}.bi-hero h1 em{font-style:normal;color:#ffc44c}.bi-hero p{max-width:680px;font-size:18px;line-height:1.65;color:#b7c1c3}.bi-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}.bi-actions a,.bi-login a{display:inline-flex;padding:16px 23px;background:#f4b738;color:#10100b;font-size:12px;font-weight:950;letter-spacing:.06em;text-decoration:none;border-radius:7px}.bi-actions a.outline{background:transparent;border:1px solid #56605b;color:#f2f3ee}.bi-details{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:42px}.bi-detail{padding:20px;border:1px solid #3f4134;background:#141713c9;border-radius:9px}.bi-detail b{display:block;font-size:25px}.bi-detail small{display:block;color:#9da49a;margin-top:7px;text-transform:uppercase;font-size:10px;letter-spacing:.1em}.bi-content{padding:66px 0 80px}.bi-content h2{font-size:clamp(28px,4vw,43px);margin:8px 0 14px;letter-spacing:-.035em}.lead{font-size:16px;line-height:1.7;color:#b2bbbc;max-width:850px}.phases{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-top:27px}.phase{padding:28px;background:linear-gradient(160deg,#192022,#101516);border:1px solid #303c3d;border-radius:11px}.phase span{color:#ebb85b;font-size:11px;letter-spacing:.13em;font-weight:900}.phase strong{display:block;font-size:25px;margin:15px 0 8px}.phase p{color:#b1babb;font-size:14px;line-height:1.65}.phase i{font-style:normal;color:#ffc24a;font-weight:900}.bi-event-layout{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:22px;margin-top:46px;align-items:start}.bi-column{min-width:0;padding:clamp(20px,2.5vw,30px);border:1px solid #293635;border-radius:14px;background:linear-gradient(160deg,#121a1a,#0e1415)}.bi-column-heading{margin-bottom:22px}.bi-column-heading .eyebrow{color:#f1c250}.bi-column-heading h2{margin:8px 0 10px;font-size:clamp(25px,3vw,34px);letter-spacing:-.03em;line-height:1.16}.bi-column-heading p{margin:0;color:#aeb9b8;line-height:1.6;font-size:14px}.bi-rules-list{display:grid;gap:9px}.bi-rule-section{overflow:hidden;border:1px solid #2a3837;border-radius:9px;background:#0c1313}.bi-rule-section summary{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 16px;cursor:pointer;color:#edf1eb;font-size:14px;font-weight:850;line-height:1.45;list-style:none}.bi-rule-section summary::-webkit-details-marker{display:none}.bi-rule-section summary::after{content:'+';flex:0 0 24px;width:24px;height:24px;display:grid;place-items:center;border:1px solid #48524a;border-radius:50%;color:#f1c250;font-size:17px;line-height:1}.bi-rule-section[open] summary{color:#f3c65b;border-bottom:1px solid #293635}.bi-rule-section[open] summary::after{content:'−'}.bi-rule-body{padding:8px 16px 14px}.bi-rule-paragraph{margin:10px 0;color:#bbc4c4;line-height:1.65;font-size:13px}.bi-rule-list{display:grid;gap:8px;margin:10px 0 14px;padding:0;list-style:none}.bi-rule-list li{display:grid;grid-template-columns:14px minmax(0,1fr);gap:6px;color:#bbc4c4;line-height:1.6;font-size:13px}.bi-rule-bullet{color:#f1c250}.bi-rule-subheading{margin:18px 0 8px;color:#f3c65b;font-size:12px;letter-spacing:.06em;line-height:1.45}.bi-how-column{position:sticky;top:20px}.bi-phase-list{display:grid;gap:10px;margin:20px 0 23px}.bi-phase-step{display:grid;grid-template-columns:38px minmax(0,1fr);gap:12px;padding:15px;border:1px solid #2c3938;border-radius:10px;background:#0c1313}.bi-phase-number{display:grid;place-items:center;width:34px;height:34px;border:1px solid #6d5726;border-radius:50%;color:#f1c250;font-weight:900;font-size:12px}.bi-phase-title{display:flex;align-items:center;justify-content:space-between;gap:10px}.bi-phase-title h3{margin:0;color:#f3c65b;font-size:16px}.bi-phase-title span{color:#a7b2ad;font-size:10px;font-weight:900;letter-spacing:.08em;white-space:nowrap}.bi-phase-step p{margin:7px 0 0;color:#bbc4c4;font-size:13px;line-height:1.6}.bi-how-block{margin-top:13px;padding:16px;border:1px solid #2c3938;border-radius:10px;background:#101718}.bi-how-block h3{margin:0 0 10px;color:#f3c65b;font-size:13px;letter-spacing:.04em}.bi-how-block ul{display:grid;gap:8px;margin:0;padding-left:19px;color:#bbc4c4;font-size:13px;line-height:1.6}.bi-how-block li::marker{color:#f1c250}.bi-points-table{width:100%;border-collapse:collapse;color:#bbc4c4;font-size:13px}.bi-points-table th{padding:0 8px 10px;text-align:left;color:#8f9e9d;font-size:10px;text-transform:uppercase;letter-spacing:.08em}.bi-points-table th:last-child,.bi-points-table td:last-child{text-align:right;white-space:nowrap}.bi-points-table td{padding:10px 8px;border-top:1px solid #2c3938;line-height:1.45}.bi-points-table td:last-child{color:#f3c65b;font-weight:900}.bi-points-note{margin:12px 0 0;color:#bbc4c4;font-size:12px;line-height:1.6}.bi-registration{margin-top:65px;scroll-margin-top:100px;background:linear-gradient(140deg,#161c19,#101416);border:1px solid #a47834;border-radius:14px;padding:clamp(22px,4vw,43px);box-shadow:0 15px 65px #0004}.bi-form-heading{display:flex;justify-content:space-between;gap:20px;align-items:flex-start}.bi-form-heading p,.bi-login p{color:#b0b8b6;line-height:1.65;max-width:680px}.free{border:1px solid #467956;background:#173322;color:#a0f0b1;padding:11px 14px;font-size:13px;border-radius:6px}.bi-form{margin-top:20px}.bi-form label{display:block;font-size:12px;font-weight:800;color:#dde5e0}.bi-form input:not([type=checkbox]):not([type=radio]){display:block;width:100%;margin-top:9px;padding:15px;background:#090d0e;border:1px solid #384541;border-radius:7px;color:#fff;font-size:14px;outline:none}.bi-form input:focus{border-color:#eeb64c}.players{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:22px 0}.player{padding:19px;background:#0b1111;border:1px solid #313d3c;border-radius:8px}.player strong{display:block;margin-bottom:21px}.player strong span{color:#f1ba4f}.player label+label{margin-top:16px}.agreement{display:flex!important;align-items:flex-start;gap:12px;line-height:1.6;max-width:830px;margin:24px 0;color:#c2cbca!important}.agreement input{width:18px;height:18px;accent-color:#f3b737;flex:0 0 18px;margin-top:2px}.bi-form button,.adminTeams button{padding:17px 24px;background:#f0b63f;color:#14110c;border:0;border-radius:7px;font-weight:950;font-size:12px;cursor:pointer}.bi-form button:disabled{opacity:.55;cursor:default}.bi-msg{min-height:22px;font-size:14px}.bi-login a{margin:12px 0;max-width:100%}.bi-login small{display:block;color:#8f9e9d;margin-top:13px}.adminTeams{padding:24px;margin-top:45px;border:1px solid #34443f;border-radius:10px}.adminTeams p{padding:12px;border-bottom:1px solid #263432;overflow-wrap:anywhere;font-size:13px}.bi-footer{text-align:center;border-top:1px solid #26302c;padding:28px;color:#8d9899;font-size:12px}.bi-footer b{color:#f6bd4e}
.bi-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 24px}.bi-choice{display:flex!important;gap:12px;align-items:flex-start;padding:18px;border:1px solid #414941;border-radius:9px;background:#0b1110;cursor:pointer}.bi-choice:has(input:checked){border-color:#f0b63f;background:#232416}.bi-choice input{margin:2px 0 0;accent-color:#f0b63f;flex:0 0 auto}.bi-choice strong{display:block;color:#f3c65b;font-size:14px}.bi-choice small{display:block;font-weight:400;color:#bac5c0;margin-top:7px;font-size:12px;line-height:1.5}.bi-mode-panel{border:0;min-width:0;padding:0;margin:0}.bi-mode-panel[hidden]{display:none!important}.bi-random-notice{line-height:1.7;background:#151c19;color:#c9d3cf;padding:17px;border:1px solid #35443d;border-radius:8px}.bi-solo-fields{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:23px}.bi-signup-info{margin-top:55px}.bi-confirm-link{display:inline-block;margin-top:7px;color:#f7c65e;font-size:12px;font-weight:900}
.bi-count-line{display:inline-flex;align-items:center;gap:10px;margin:22px 0 0;padding:10px 16px;border:1px solid #6b5420;border-radius:999px;background:#17140b;color:#ffd478;font-weight:800;font-size:13px;letter-spacing:.02em}.bi-count-line:empty{display:none}.bi-count-line:not(:empty)::before{content:"";width:8px;height:8px;border-radius:50%;background:#4fe38a;box-shadow:0 0 12px #4fe38a}
@media(max-width:800px){.bi-choices,.bi-solo-fields{grid-template-columns:1fr}.bi-hero .bi-wrap{padding:60px 0}.bi-hero p{font-size:15px}.bi-details,.phases,.players,.bi-event-layout{grid-template-columns:1fr}.bi-how-column{position:static}.bi-details{gap:8px}.bi-detail{padding:16px}.bi-content{padding:40px 0}.bi-registration{margin-top:40px}.bi-form-heading{flex-direction:column}.bi-hero h1{font-size:clamp(56px,14vw,94px)}}
</style></head><body>
<header class="bi-hero"><div class="bi-wrap"><span class="eyebrow">GUERRA FRIA RUST • EVENTO ESPECIAL</span><h1>BASE<br><em>INVADERS.</em></h1><p>Construa sua fortaleza. Domine o PvP. Invada seus adversários. Em cinco horas de competição, equipes de até três jogadores disputam a vitória.</p><div class="bi-actions"><a href="#inscricao">INSCREVA-SE GRÁTIS ↗</a><a class="outline" href="#regras">CONHECER AS REGRAS</a></div><div class="bi-details"><div class="bi-detail"><b>SÁBADO</b><small>Data e horário a definir</small></div><div class="bi-detail"><b>5 HORAS</b><small>Duração do evento</small></div><div class="bi-detail"><b>DUOS E TRIOS • GRÁTIS</b><small>Equipes de até 3 jogadores</small></div></div><p class="bi-count-line" id="bi-count-line">Contando inscrições...</p></div></header>
<main class="bi-wrap bi-content"><section><span class="eyebrow">O DESAFIO</span><h2>Como funciona o Guerra Fria Invaders?</h2><p class="lead">No Guerra Fria Invaders, equipes de até três jogadores constroem uma base, disputam objetivos e enfrentam adversários em três fases. Proteja o TC da sua equipe: a sobrevivência e os pontos conquistados definem a classificação.</p></section>
<div class="bi-event-layout">
<section class="bi-column bi-rules-column" id="regras" aria-labelledby="bi-rules-heading"><header class="bi-column-heading"><span class="eyebrow">REGULAMENTO OFICIAL</span><h2 id="bi-rules-heading">📜 REGRAS OFICIAIS — GUERRA FRIA INVADERS</h2><p>Abra cada seção para consultar o regulamento completo.</p></header><div class="bi-rules-list"><details class="bi-rule-section" open><summary>1. CONHECIMENTO DAS REGRAS</summary><div class="bi-rule-body"><p class="bi-rule-paragraph">Todos os participantes devem ler e conhecer as regras antes de participar.</p><p class="bi-rule-paragraph">Não conhecer as regras não impede a aplicação de punições ou a desclassificação da equipe.</p><p class="bi-rule-paragraph">Caso encontre algum problema durante o evento, comunique à administração.</p></div></details><details class="bi-rule-section"><summary>2. EQUIPES</summary><div class="bi-rule-body"><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Cada equipe poderá ter até 3 jogadores.</span></li><li><span class="bi-rule-bullet">•</span><span>O evento poderá receber até 50 equipes.</span></li><li><span class="bi-rule-bullet">•</span><span>Para entrar no servidor, o jogador precisa estar cadastrado e autorizado.</span></li><li><span class="bi-rule-bullet">•</span><span>As equipes são organizadas pelo sistema do evento.</span></li><li><span class="bi-rule-bullet">•</span><span>Não é permitido criar, alterar ou desfazer equipes por conta própria.</span></li><li><span class="bi-rule-bullet">•</span><span>Jogadores avulsos poderão completar equipes com vagas ou formar equipes aleatórias.</span></li></ul></div></details><details class="bi-rule-section"><summary>3. JOGO LIMPO</summary><div class="bi-rule-body"><p class="bi-rule-paragraph">É proibido:</p><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Usar cheats, scripts ou programas que concedam vantagens indevidas.</span></li><li><span class="bi-rule-bullet">•</span><span>Explorar bugs ou falhas do mapa, dos plugins ou das mecânicas do servidor.</span></li><li><span class="bi-rule-bullet">•</span><span>Usar contas alternativas para contornar regras, punições ou eliminações.</span></li><li><span class="bi-rule-bullet">•</span><span>Manipular o resultado do evento.</span></li><li><span class="bi-rule-bullet">•</span><span>Tentar burlar os limites de construção, itens ou equipes.</span></li><li><span class="bi-rule-bullet">•</span><span>Ofender, ameaçar ou desrespeitar outros participantes.</span></li></ul><p class="bi-rule-paragraph">Aproveitar-se de bugs pode resultar na desclassificação da equipe.</p></div></details><details class="bi-rule-section"><summary>4. FASES E COMBATE</summary><div class="bi-rule-body"><p class="bi-rule-paragraph">O evento possui três fases: Builder, PvP e Raid.</p><h4 class="bi-rule-subheading">🔨 BUILDER</h4><p class="bi-rule-paragraph">Os jogadores podem farmar e construir. O PvP e o dano às bases ficam desativados.</p><h4 class="bi-rule-subheading">⚔️ PVP</h4><p class="bi-rule-paragraph">Os jogadores podem lutar entre si. As bases continuam protegidas.</p><h4 class="bi-rule-subheading">🚀 RAID</h4><p class="bi-rule-paragraph">O PvP e os ataques às bases ficam liberados.</p><p class="bi-rule-paragraph">É proibido tentar contornar as proteções antes da fase de Raid.</p></div></details><details class="bi-rule-section"><summary>5. ARMÁRIO PRINCIPAL</summary><div class="bi-rule-body"><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Cada equipe poderá ter somente 1 armário de construção.</span></li><li><span class="bi-rule-bullet">•</span><span>O armário colocado pela equipe será o armário principal.</span></li><li><span class="bi-rule-bullet">•</span><span>A área da base principal aparecerá no mapa com uma auréola azul e o nome da equipe.</span></li><li><span class="bi-rule-bullet">•</span><span>Depois que a equipe colocar seu armário, não será permitido colocar outro.</span></li><li><span class="bi-rule-bullet">•</span><span>Se o armário principal for destruído durante a fase de Raid, a equipe será eliminada.</span></li><li><span class="bi-rule-bullet">•</span><span>Os jogadores eliminados serão removidos do servidor e não poderão retornar àquela partida.</span></li></ul></div></details><details class="bi-rule-section"><summary>6. ACESSO AO ARMÁRIO</summary><div class="bi-rule-body"><p class="bi-rule-paragraph">É proibido grifar ou lacrar completamente o armário principal.</p><p class="bi-rule-paragraph">Deve existir uma abertura de acesso por pelo menos uma das seguintes opções:</p><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Estrutura de porta simples ou dupla.</span></li><li><span class="bi-rule-bullet">•</span><span>Janela.</span></li><li><span class="bi-rule-bullet">•</span><span>Estrutura de escotilha.</span></li></ul><p class="bi-rule-paragraph">Não é permitido usar paredes, meias paredes ou outras peças para impedir completamente o acesso ao armário.</p></div></details><details class="bi-rule-section"><summary>7. CONSTRUÇÃO E DEFESA</summary><div class="bi-rule-body"><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>É proibido melhorar estruturas para blindado.</span></li><li><span class="bi-rule-bullet">•</span><span>É proibido colocar portas blindadas.</span></li><li><span class="bi-rule-bullet">•</span><span>São permitidas até 5 portas de garagem por base.</span></li><li><span class="bi-rule-bullet">•</span><span>As demais portas permitidas podem ser usadas livremente.</span></li><li><span class="bi-rule-bullet">•</span><span>É permitida 1 torreta automática e 1 shotgun trap por equipe, dentro da área do armário principal.</span></li><li><span class="bi-rule-bullet">•</span><span>Durante um raid, estruturas reconstruídas podem começar com vida reduzida e recuperar vida gradualmente.</span></li></ul></div></details><details class="bi-rule-section"><summary>8. BANDEIRAS</summary><div class="bi-rule-body"><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Cada bandeira guardada no armário principal vale 20 pontos.</span></li><li><span class="bi-rule-bullet">•</span><span>Ao retirar uma bandeira do armário, a equipe perde os 20 pontos correspondentes.</span></li><li><span class="bi-rule-bullet">•</span><span>Bandeiras podem ser encontradas nas caixas dos eventos.</span></li><li><span class="bi-rule-bullet">•</span><span>Quem estiver carregando uma bandeira poderá ser identificado no mapa.</span></li><li><span class="bi-rule-bullet">•</span><span>As bandeiras devem ser guardadas no armário principal. Não podem ser guardadas em baús, mochilas ou outros recipientes.</span></li><li><span class="bi-rule-bullet">•</span><span>É proibido craftar bandeiras.</span></li></ul></div></details><details class="bi-rule-section"><summary>9. ITENS PROIBIDOS</summary><div class="bi-rule-body"><p class="bi-rule-paragraph">Os itens abaixo não podem ser craftados nem utilizados durante o evento. Também é proibido obtê-los por meio de bugs ou falhas.</p><h4 class="bi-rule-subheading">🔫 ARMAS E ACESSÓRIOS</h4><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>HMLMG e M16A2.</span></li><li><span class="bi-rule-bullet">•</span><span>Escopeta de cano duplo.</span></li><li><span class="bi-rule-bullet">•</span><span>Mini Crossbow e Speargun.</span></li><li><span class="bi-rule-bullet">•</span><span>As cinco variantes de rifle de cristal.</span></li><li><span class="bi-rule-bullet">•</span><span>Todos os silenciadores.</span></li><li><span class="bi-rule-bullet">•</span><span>Mira 8x.</span></li></ul><h4 class="bi-rule-subheading">💥 EXPLOSIVOS E MUNIÇÕES</h4><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Satchel Charge.</span></li><li><span class="bi-rule-bullet">•</span><span>Granada F1, granada de fumaça, flashbang e granada de abelhas.</span></li><li><span class="bi-rule-bullet">•</span><span>Molotov, Firebomb e bomba de propano.</span></li><li><span class="bi-rule-bullet">•</span><span>Munição incendiária de rifle e pistola.</span></li><li><span class="bi-rule-bullet">•</span><span>Foguete incendiário.</span></li><li><span class="bi-rule-bullet">•</span><span>Scattershot, Pitchfork Bolt, Piercer Bolt e Hammerhead Bolt.</span></li></ul><h4 class="bi-rule-subheading">🛡️ ARMADURAS</h4><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Conjunto Heavy Plate completo.</span></li><li><span class="bi-rule-bullet">•</span><span>Conjunto balístico completo.</span></li><li><span class="bi-rule-bullet">•</span><span>Hazmat Plague Doctor.</span></li></ul><h4 class="bi-rule-subheading">🪤 ARMADILHAS E CONSTRUÇÕES</h4><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Mina terrestre, armadilha de urso e espinhos pequenos.</span></li><li><span class="bi-rule-bullet">•</span><span>Torreta industrial e Shotgun Trap Bar Games.</span></li><li><span class="bi-rule-bullet">•</span><span>Torre de vigilância e Legacy Wood Shelter.</span></li><li><span class="bi-rule-bullet">•</span><span>Portão industrial de garagem.</span></li><li><span class="bi-rule-bullet">•</span><span>Barricadas de sacos de areia.</span></li></ul><h4 class="bi-rule-subheading">⚡ ENERGIA E EQUIPAMENTOS</h4><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Baterias pequena, média e grande.</span></li><li><span class="bi-rule-bullet">•</span><span>Painel solar grande, turbina eólica, Igniter, gerador de biocombustível e roda d’água.</span></li><li><span class="bi-rule-bullet">•</span><span>Estação de computador, holofote, detector de metais, algemas, transmissor RF e cilindro duplo de mergulho.</span></li></ul><h4 class="bi-rule-subheading">🏹 EQUIPAMENTOS DE CERCO, EMBARCAÇÕES E VEÍCULOS</h4><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Aríete, catapulta, torre de cerco, balista e morteiro, incluindo suas munições.</span></li><li><span class="bi-rule-bullet">•</span><span>Itens de construção naval e embarcações, incluindo motores, velas, leme, âncora, canhão, munições e prancha.</span></li><li><span class="bi-rule-bullet">•</span><span>Carros e chassis de 2, 3 e 4 módulos.</span></li></ul><h4 class="bi-rule-subheading">📦 OUTROS ITENS</h4><ul class="bi-rule-list"><li><span class="bi-rule-bullet">•</span><span>Salvage Workbench e seus upgrades Surplus, Defensive, Prototype, Efficiency e Accelerated.</span></li><li><span class="bi-rule-bullet">•</span><span>Todos os fogos de artifício.</span></li><li><span class="bi-rule-bullet">•</span><span>Piñata e calendário do advento.</span></li><li><span class="bi-rule-bullet">•</span><span>Frigobar Bar Games, alvo de dardos, jukebox, mesa de sinuca, bancos de bar e escultura de pedra.</span></li><li><span class="bi-rule-bullet">•</span><span>Cercas e portões para animais.</span></li><li><span class="bi-rule-bullet">•</span><span>Lã, leite, creme, carne bovina, carne ovina, tortas e chás com leite ou creme.</span></li></ul></div></details><details class="bi-rule-section"><summary>10. PENALIDADES</summary><div class="bi-rule-body"><p class="bi-rule-paragraph">O descumprimento das regras poderá resultar em advertência, remoção de itens, expulsão ou desclassificação da equipe, conforme a gravidade.</p></div></details><details class="bi-rule-section"><summary>11. CLASSIFICAÇÃO</summary><div class="bi-rule-body"><p class="bi-rule-paragraph">Digite /top no chat para abrir a classificação e consultar os pontos de todas as equipes.</p><p class="bi-rule-paragraph">O placar na tela mostra as três primeiras colocadas, a fase atual e o tempo restante.</p><h4 class="bi-rule-subheading">TABELA DE PONTUAÇÃO</h4><table class="bi-points-table"><thead><tr><th>Objetivo</th><th>Pontos</th></tr></thead><tbody><tr><td>Bandeira guardada no armário principal</td><td>20</td></tr><tr><td>Raid realizado</td><td>40</td></tr><tr><td>Defesa de raid com o TC intacto ao fim do evento</td><td>20</td></tr><tr><td>Desbloqueio do Chinook</td><td>3</td></tr><tr><td>Drop</td><td>3</td></tr><tr><td>Patrol</td><td>5</td></tr><tr><td>Bradley</td><td>5</td></tr></tbody></table></div></details></div></section>
<section class="bi-column bi-how-column" id="fases" aria-labelledby="bi-how-heading"><header class="bi-column-heading"><span class="eyebrow">COMO JOGAR</span><h2 id="bi-how-heading">As fases do evento</h2><p>A competição dura cinco horas e avança por três fases. Cada fase libera ações diferentes no mapa.</p></header><div class="bi-phase-list"><article class="bi-phase-step"><span class="bi-phase-number">01</span><div><div class="bi-phase-title"><h3>Builder</h3><span>90 MINUTOS</span></div><p>Os jogadores podem farmar e construir. O PvP e o dano às bases ficam desativados.</p></div></article><article class="bi-phase-step"><span class="bi-phase-number">02</span><div><div class="bi-phase-title"><h3>PvP</h3><span>90 MINUTOS</span></div><p>Os jogadores podem lutar entre si. As bases continuam protegidas.</p></div></article><article class="bi-phase-step"><span class="bi-phase-number">03</span><div><div class="bi-phase-title"><h3>Raid</h3><span>120 MINUTOS</span></div><p>O PvP e os ataques às bases ficam liberados.</p></div></article></div><div class="bi-how-block"><h3>ANTES DO EVENTO</h3><ul><li>Cada equipe poderá ter até 3 jogadores.</li><li>O evento poderá receber até 50 equipes.</li><li>Para entrar no servidor, o jogador precisa estar cadastrado e autorizado.</li><li>Jogadores avulsos poderão completar equipes com vagas ou formar equipes aleatórias.</li></ul></div><div class="bi-how-block"><h3>PONTUAÇÃO E CLASSIFICAÇÃO</h3><table class="bi-points-table"><thead><tr><th>Objetivo</th><th>Pontos</th></tr></thead><tbody><tr><td>Bandeira guardada no armário principal</td><td>20</td></tr><tr><td>Raid realizado</td><td>40</td></tr><tr><td>Defesa de raid com o TC intacto ao fim do evento</td><td>20</td></tr><tr><td>Desbloqueio do Chinook</td><td>3</td></tr><tr><td>Drop</td><td>3</td></tr><tr><td>Patrol</td><td>5</td></tr><tr><td>Bradley</td><td>5</td></tr></tbody></table><p class="bi-points-note">Digite /top no chat para abrir a classificação e consultar os pontos de todas as equipes. O placar na tela mostra as três primeiras colocadas, a fase atual e o tempo restante.</p></div></section>
</div>
<section class="bi-signup-info"><span class="eyebrow">DUAS FORMAS DE PARTICIPAR</span><h2>Duo, trio ou inscrição sem equipe</h2><p class="lead">Inscreva um duo, trio ou cadastre-se sozinho. No início do evento, os jogadores sem equipe serão distribuídos entre duos e demais equipes incompletas. As inscrições são gratuitas.</p></section><section class="bi-registration" id="inscricao"><!--REGISTRATION_FORM--></section><!--ADMIN_SECTION-->
</main><footer class="bi-footer">GUERRA FRIA RUST • <b>GUERRA FRIA INVADERS</b> • EVENTO DA COMUNIDADE</footer>
<script>(()=>{const el=document.getElementById('bi-count-line');if(!el)return;fetch('/api/base-invaders/contagem',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(!d){el.textContent='';return;}const eq=d.trioTeams,so=d.soloPlayers;if(typeof eq!=="number"||typeof so!=="number"){el.textContent="";return;}el.textContent=eq+(eq===1?' equipe inscrita':' equipes inscritas')+' • '+so+(so===1?' jogador sem equipe':' jogadores sem equipe');}).catch(()=>{el.textContent='';});})();</script></body></html>`;
  return html
    .replace("<!--REGISTRATION_FORM-->", session ? registrationForm : loginForm)
    .replace("<!--ADMIN_SECTION-->", session?.isAdmin ? adminSection : "");
}
