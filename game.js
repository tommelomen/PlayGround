// Apex GP — core state and initialization
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));

const DEFAULT_STATE={
  team:{name:'Apex Grand Prix',driver:'Mara Voss',principal:'Riley Shaw',color:'#c5fa55'},
  manager:{name:'Riley Shaw',nationality:'Nova Scotia',background:'Veteran'},
  money:42.8,
  season:2026,
  startYear:2026,
  round:1,
  careerWeek:1,
  development:{progress:0,level:0},
  breakthroughs:{},
  randomizedBreakthroughTiming:false,
  breakthroughSchedule:null,
  upgrades:{power:2,aero:2,reliability:2,tyres:1},
  hq:{windTunnel:1,simulator:1,academy:1,manufacturing:1,dataCenter:1,pitGarage:1,fitnessCenter:1,sustainabilityLab:1},
  staff:[],
  staffProfiles:{},
  sponsors:['Apex Energy','Northstar'],
  drivers:[
    {name:'Mara Voss',nationality:'German',age:24,potential:88,pacing:85,racecraft:84,consistency:82,tireManagement:81,feedback:86,fitness:88,wetWeather:79,adaptability:83,focus:85,overtaking:84,defense:82,development:80,teamwork:81,signed:true,cost:0},
    {name:'Elias Novak',nationality:'Czech',age:22,potential:91,pacing:82,racecraft:79,consistency:80,tireManagement:77,feedback:84,fitness:89,wetWeather:80,adaptability:86,focus:78,overtaking:80,defense:78,development:88,teamwork:79,signed:false,cost:8.4},
    {name:'Noa Serrano',nationality:'Spanish',age:27,potential:86,pacing:84,racecraft:87,consistency:83,tireManagement:86,feedback:82,fitness:84,wetWeather:85,adaptability:81,focus:88,overtaking:87,defense:86,development:75,teamwork:85,signed:false,cost:7.1},
    {name:'Imani Okafor',nationality:'Nigerian',age:25,potential:89,pacing:86,racecraft:82,consistency:81,tireManagement:80,feedback:88,fitness:86,wetWeather:83,adaptability:88,focus:84,overtaking:83,defense:80,development:84,teamwork:82,signed:false,cost:9.2},
    {name:'Theo Laurent',nationality:'French',age:29,potential:84,pacing:82,racecraft:85,consistency:88,tireManagement:89,feedback:80,fitness:82,wetWeather:87,adaptability:78,focus:89,overtaking:81,defense:88,development:72,teamwork:87,signed:false,cost:5.8},
    {name:'Keiko Tanaka',nationality:'Japanese',age:23,potential:90,pacing:83,racecraft:80,consistency:84,tireManagement:83,feedback:87,fitness:91,wetWeather:82,adaptability:90,focus:82,overtaking:79,defense:81,development:89,teamwork:84,signed:false,cost:8.8}
  ],
  race:{phase:'qualifying',lap:0,position:11,pit:false,paused:false,started:false,
        tyre:'soft',pace:'balanced',speed:1,view:'track',points:24,season:1}
};

function loadState(){
  try{
    const saved=JSON.parse(localStorage.getItem('apex-save'));
    if(saved&&typeof saved==='object'){
      return {...DEFAULT_STATE,...saved,
        team:{...DEFAULT_STATE.team,...(saved.team||{})},
        manager:{...DEFAULT_STATE.manager,...(saved.manager||{})},
        upgrades:{...DEFAULT_STATE.upgrades,...(saved.upgrades||{})},
        hq:{...DEFAULT_STATE.hq,...(saved.hq||{})},
        staffProfiles:Object.fromEntries(Object.entries(saved.staffProfiles||{}).map(([name,profile])=>[name,{...profile}])),
        breakthroughs:{...DEFAULT_STATE.breakthroughs,...(saved.breakthroughs||{})},
        drivers:Array.isArray(saved.drivers)?saved.drivers.map((savedDriver,i)=>{
          const fallback=DEFAULT_STATE.drivers[i]||DEFAULT_STATE.drivers[0];
          return {...fallback,...savedDriver,
            tireManagement:savedDriver.tireManagement??fallback.tireManagement,
            feedback:savedDriver.feedback??fallback.feedback,
            fitness:savedDriver.fitness??fallback.fitness,
            wetWeather:savedDriver.wetWeather??fallback.wetWeather,
            adaptability:savedDriver.adaptability??fallback.adaptability,
            focus:savedDriver.focus??fallback.focus,
            overtaking:savedDriver.overtaking??fallback.overtaking,
            defense:savedDriver.defense??fallback.defense,
            development:savedDriver.development??fallback.development,
            teamwork:savedDriver.teamwork??fallback.teamwork
          }
        }):DEFAULT_STATE.drivers.map(d=>({...d})),
        staff:Array.isArray(saved.staff)?saved.staff:[],
        development:{...DEFAULT_STATE.development,...(saved.development||{})},
        sponsors:Array.isArray(saved.sponsors)?saved.sponsors:[],
        race:{...DEFAULT_STATE.race,...(saved.race||{})}
      };
    }
  }catch(e){console.warn('Could not restore Apex GP save',e)}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}
let state=loadState();
let page='overview';
let simClock=state.race.lap||0;

const EVENTS=[
  {name:'Ember Desert',circuit:'Emberfall Ring',country:'Borealis',laps:57},
  {name:'Aurora',circuit:'Aurora Ring',country:'Nordica',laps:52},
  {name:'Celestia',circuit:'Celestia Park',country:'Valeria',laps:49},
  {name:'Cinder Coast',circuit:'Cinder Coast',country:'Kestrel',laps:61},
  {name:'Redwood',circuit:'Redwood Forum',country:'Pacifica',laps:55},
  {name:'Meridian',circuit:'Meridian Circuit',country:'Santora',laps:58}
];
function eventName(){const e=EVENTS[(Math.max(1,state.round)-1)%EVENTS.length];return `${e.name} Grand Prix`}
function eventDetails(){return EVENTS[(Math.max(1,state.round)-1)%EVENTS.length]}

const TECHNOLOGY_BREAKTHROUGHS={
  2008:[['Kinetic Recovery','Hybrid energy recovery system',3.2],['Adaptive Aero','Active airflow control',2.8]],
  2014:[['Energy Dense ERS','High-output hybrid power unit',4.2],['Turbo Heat Mapping','Precision engine thermal control',3.4]],
  2018:[['Dual-Axis DAS','Driver-controlled geometry system',4.8],['Halo Safety','Integrated cockpit protection',2.2]],
  2022:[['Ground Effect 2.0','Venturi floor optimization',5.4],['Overtake Logic','Predictive battery deployment',3.8]],
  2026:[['Synthetic Fuel Ready','Low-carbon combustion calibration',4.6],['AI Race Control','Real-time strategy simulation',5.1]],
  2030:[['Solid-State Power','High-density race battery',6.2],['Morphing Wing','Shape-changing aerodynamic surface',5.8]],
  2035:[['Quantum Telemetry','Near-instant vehicle data analysis',7.4],['Regenerative All-Wheel','Adaptive four-wheel recovery',6.7]],
  2040:[['Photon Aerodynamics','Light-reactive surface control',8.5],['Zero-Lag AI Copilot','Proactive autonomous optimization',7.9]]
};

function breakthroughSchedule(){
  if(state.randomizedBreakthroughTiming){
    if(!state.breakthroughSchedule||typeof state.breakthroughSchedule!== 'object')state.breakthroughSchedule=createRandomBreakthroughSchedule();
    return state.breakthroughSchedule;
  }
  const schedule={};
  Object.keys(TECHNOLOGY_BREAKTHROUGHS).forEach(year=>{schedule[year]=Number(year)});
  return schedule;
}

function createRandomBreakthroughSchedule(){
  const schedule={},used=new Set(),historicalYears=Object.keys(TECHNOLOGY_BREAKTHROUGHS).map(Number);
  historicalYears.forEach(year=>{
    let arrival;
    do{arrival=Math.floor(Math.random()*33)+2008}while(used.has(arrival));
    used.add(arrival);schedule[year]=arrival;
  });
  return schedule;
}

function availableBreakthroughs(){
  const entries=[],schedule=breakthroughSchedule();
  Object.entries(TECHNOLOGY_BREAKTHROUGHS).forEach(([historicalYear,items])=>{
    const arrivalYear=Number(schedule[historicalYear]);
    if(arrivalYear<=state.season)items.forEach((item,index)=>entries.push({year:arrivalYear,historicalYear:Number(historicalYear),id:`${historicalYear}-${index}`,name:item[0],description:item[1],cost:item[2]}));
  });
  return entries;
}
function breakthroughCost(item){return item.cost*(1+(item.year<state.season?0.12*(state.season-item.year):0))}
function breakthroughBonus(){return availableBreakthroughs().reduce((bonus,item)=>bonus+(state.breakthroughs[item.id]?.researched?item.year<=state.season?1:0:0),0)}

function save(){try{localStorage.setItem('apex-save',JSON.stringify(state));}catch(e){console.warn('Could not save game',e)}}

function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function teamName(){return state.team.name||DEFAULT_STATE.team.name}
function shortTeamName(){return teamName().toUpperCase().replace(/\\b(GRAND PRIX|RACING|MOTORSPORTS?)\\b/g,'').trim().slice(0,16)||teamName().toUpperCase()}
function applyTeamIdentity(){
  const safeName=escapeHTML(teamName()),safeDriver=escapeHTML(state.team.driver||DEFAULT_STATE.team.driver),safePrincipal=escapeHTML(state.team.principal||DEFAULT_STATE.team.principal),color=/^#[0-9a-f]{6}$/i.test(state.team.color)?state.team.color:DEFAULT_STATE.team.color;
  const card=$('.team-card');if(card){card.querySelector('.team-crest').textContent=teamName().trim().charAt(0).toUpperCase();card.querySelector('strong').textContent=teamName().toUpperCase();const rank=Number((state.race.points||0)>=0?Math.max(1,10-Math.floor((Number(state.race.points)||0)/12)):8);card.querySelector('small').textContent=`Constructors · ${String(rank).padStart(2,'0')}`;card.querySelector('.team-crest').style.color=color;card.querySelector('.team-crest').style.borderColor=color}
  const own=$('.standing-row.own');if(own){const name=own.querySelector('.standing-name');if(name)name.innerHTML=`${safeDriver}<small>${safeName.toUpperCase()}</small>`;const colorMark=own.querySelector('.driver-color');if(colorMark)colorMark.style.background=color}
  const topDriver=$$('.driver-avatars b');if(topDriver.length>1)topDriver[1].textContent=(state.team.driver||DEFAULT_STATE.team.driver).split(/\\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase();
  const avatar=$('.topbar .avatar');if(avatar){avatar.textContent=safePrincipal.split(/\\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase();avatar.title=safePrincipal}
  const labels=$$('.standing-row.own .standing-name small');labels.forEach(label=>label.textContent=teamName().toUpperCase());
  const teamColor=color;document.documentElement.style.setProperty('--team-accent',teamColor);
}
function saveAvailable(){try{return Boolean(localStorage.getItem('apex-save'))}catch(e){return false}}
function mountStartScreen(){
  const screen=document.createElement('div');screen.id='start-screen';screen.className='start-screen';screen.innerHTML=`<div class="start-orbit orbit-one"></div><div class="start-orbit orbit-two"></div><header class="start-brand"><span class="brand-mark"><i></i><i></i><i></i></span><span class="brand-name">APEX<span>GP</span></span><small>TEAM PRINCIPAL SIMULATOR</small></header><main class="start-content"><div class="start-kicker"><i></i> THE APEX GRAND PRIX CHAMPIONSHIP</div><h1>BUILD YOUR<br><em>LEGACY.</em></h1><p>Every decision matters. Build the team, develop the car and fight your way to the top of the grid.</p><div class="start-actions"><button class="start-button start-continue" ${saveAvailable()?'':'disabled'}><span>CONTINUE</span><small>${saveAvailable()?'RESUME YOUR CAREER':'NO CAREER SAVE FOUND'}</small><b>→</b></button><button class="start-button start-new"><span>NEW GAME</span><small>CREATE A TEAM & START YOUR CAREER</small><b>＋</b></button><button class="start-more">MORE <span>INFORMATION & CREDITS</span><b>↗</b></button></div></main><footer class="start-footer"><span>APEX GP <i>·</i> MOTORSPORT MANAGEMENT</span><span>V1.0 <i>·</i> LOCAL SAVE</span></footer>`;
  document.body.appendChild(screen);
  screen.querySelector('.start-continue').onclick=()=>{if(saveAvailable())enterGame()};
  screen.querySelector('.start-new').onclick=showTeamCreator;
  screen.querySelector('.start-more').onclick=showMore;
}
function careerYearOptions(){
  return Array.from({length:33},(_,index)=>2008+index).map(year=>{
    const era=year<2014?'Hybrid Era':year<2018?'Turbo Hybrid Era':year<2022?'Downforce Era':year<2026?'Ground Effect Era':year<2030?'Next-Generation Formula':year<2035?'Advanced Battery Era':year<2040?'Quantum Systems Era':'Future Aerodynamics Era';
    return `<option value="${year}" ${year===2026?'selected':''}>${year} — ${era}</option>`;
  }).join('');
}
function showTeamCreator(){
  const screen=$('#start-screen');if(!screen)return;
  screen.innerHTML=`<button class="start-back" data-back>← MAIN MENU</button><main class="creator-card"><div class="start-kicker"><i></i> YOUR CAREER STARTS HERE</div><h1>CREATE YOUR <em>TEAM</em></h1><p>Choose your identity and era. The grid is waiting.</p><form id="team-form"><label>START YEAR<select name="startYear" required>${careerYearOptions()}</select></label><label>TEAM NAME<input name="team" maxlength="28" required value="" placeholder="e.g. Nova Racing" autocomplete="organization"></label><label>LEAD DRIVER<input name="driver" maxlength="24" required value="" placeholder="e.g. Mara Voss" autocomplete="off"></label><label>TEAM PRINCIPAL / MANAGER<input name="principal" maxlength="24" required value="" placeholder="Your name" autocomplete="name"></label><label>MANAGER NATIONALITY<input name="nationality" maxlength="24" required value="" placeholder="e.g. Brazilian"></label><fieldset><legend>TEAM LIVERY</legend><div class="color-options"><label><input type="radio" name="color" value="#c5fa55" checked><i style="--swatch:#c5fa55"></i><span>LIME</span></label><label><input type="radio" name="color" value="#48c8ff"><i style="--swatch:#48c8ff"></i><span>ICE</span></label><label><input type="radio" name="color" value="#ff5c69"><i style="--swatch:#ff5c69"></i><span>SCARLET</span></label><label><input type="radio" name="color" value="#ffad4d"><i style="--swatch:#ffad4d"></i><span>AMBER</span></label><label><input type="radio" name="color" value="#c18aff"><i style="--swatch:#c18aff"></i><span>VIOLET</span></label></div></fieldset><label class="timing-option"><input type="checkbox" name="randomizedBreakthroughTiming"><span><b>RANDOMIZE AI TECHNOLOGY TIMING</b><small>Generate one unpredictable breakthrough schedule for this career.</small></span></label><button class="creator-submit" type="submit">START YOUR CAREER <span>→</span></button></form></main>`;
  screen.querySelector('[data-back]').onclick=()=>{screen.remove();mountStartScreen()};
  screen.querySelector('#team-form').onsubmit=event=>{event.preventDefault();const form=new FormData(event.currentTarget);const principal=String(form.get('principal')).trim(),driver=String(form.get('driver')).trim(),startYear=Number(form.get('startYear'))||2026;state=JSON.parse(JSON.stringify(DEFAULT_STATE));state.team={name:String(form.get('team')).trim(),driver,principal,color:String(form.get('color'))};state.manager={name:principal,nationality:String(form.get('nationality')).trim()||'International',background:'Custom'};state.season=startYear;state.startYear=startYear;state.round=1;state.careerWeek=1;state.randomizedBreakthroughTiming=form.get('randomizedBreakthroughTiming')==='on';state.breakthroughSchedule=state.randomizedBreakthroughTiming?createRandomBreakthroughSchedule():null;state.drivers[0]={...state.drivers[0],name:driver,signed:true};simClock=0;save();enterGame()};
}
function showMore(){
  const screen=$('#start-screen');if(!screen)return;
  screen.innerHTML=`<button class="start-back" data-back>← MAIN MENU</button><main class="more-card"><div class="start-kicker"><i></i> APEX GP</div><h1>THE TEAM BEHIND<br><em>THE TEAM.</em></h1><p>A single-player motorsport management experience. Develop your car, sign staff and sponsors, then take control of race weekend.</p><div class="more-facts"><span>CAREER DATA <b>SAVED LOCALLY</b></span><span>BUILD <b>V1.0</b></span><span>RACE WEEKEND <b>MANUAL CONTROL</b></span></div><button class="creator-submit" data-back>BACK TO MENU <span>→</span></button></main>`;
  screen.querySelectorAll('[data-back]').forEach(button=>button.onclick=()=>{screen.remove();mountStartScreen()});
}
function enterGame(){
  $('#start-screen')?.remove();document.body.classList.add('game-started');
  applyTeamIdentity();updateMoney();renderPage('overview');
  paint();
}

function racePage(){
  const r=state.race,phase=r.phase;
  const event=eventName();
  const status=phase==='qualifying'?'QUALIFYING SESSION':phase==='ready'?'GRID SET':phase==='running'?'MANUAL RACE CONTROL':phase==='finished'?'CHEQUERED FLAG · RACE COMPLETE':'RACE CONTROL';
  const btn=phase==='qualifying'?'RUN QUALIFYING':phase==='ready'?'START GRAND PRIX':phase==='running'?'ADVANCE 1 LAP':phase==='finished'?'NEXT GRAND PRIX':'ENTER RACE';
  const pos=phase==='running'||phase==='finished'?`${String(r.position).padStart(2,'0')}<small> / 20</small>`:'<small>GRID POSITION</small>';
  const tyreWear=phase==='running'||phase==='finished'?Math.max(0,100-r.lap*(r.tyre==='soft'?2.2:r.tyre==='medium'?1.5:1))+'%':'NEW';
  return `${pageHead(`SEASON ${state.season} · ROUND ${String(state.round).padStart(2,'0')} · ${event.toUpperCase()} · ${status}`,`RACE <em>CONTROL</em>`,'Every click advances the session. Set your strategy, then progress when you are ready.',`<div class="control-row"><button class="control-button ${r.view==='track'?'active':''}" data-view="track">TRACK</button><button class="control-button ${r.view==='cockpit'?'active':''}" data-view="cockpit">DRIVER VIEW</button></div>`)}<div class="race-control-layout"><div><div class="race-screen"><canvas id="race-canvas"></canvas><div class="race-hud-top"><div class="race-badge">${event.toUpperCase()} <b>· ROUND ${String(state.round).padStart(2,'0')}</b><br><span id="race-status-label">${phase==='running'?'GREEN FLAG · MANUAL':'SESSION CONTROL'}</span></div><div class="race-position" id="race-position">${pos}</div></div><div class="race-hud-bottom"><div class="hud-data"><div class="hud-box"><small>LAP</small><b id="hud-lap">${String(r.lap).padStart(2,'0')} <span>/ ${eventDetails().laps}</span></b></div><div class="hud-box"><small>TYRES</small><b id="hud-tyre">${r.tyre.toUpperCase()} <span>· ${tyreWear}</span></b></div><div class="hud-box"><small>FUEL</small><b id="hud-fuel">${Math.max(0,100-Math.floor(r.lap*1.7))}<span> KG</span></b></div><div class="hud-box"><small>GAP TO P1</small><b id="hud-gap">${phase==='running'||phase==='finished'?`+${(28+Math.max(0,r.position-1)*1.8).toFixed(1)}`:'—'}<span> SEC</span></b></div></div><div class="race-badge"><b>DRS</b> ${phase==='running'&&r.lap>3?'AVAILABLE':'DISABLED'}</div></div></div><div class="telemetry-line"><span>ENGINE <b>${r.pace==='push'?'HIGH':'OPTIMAL'}</b></span><span>ERS <b>${r.pace==='push'?'DEPLOY':'HARVEST'}</b></span><span>TRACK <b>DRY</b></span><span>PROGRESSION <b>MANUAL</b></span></div></div><aside class="race-side"><article class="panel mini-timing"><h3>${phase==='running'?'RACE TIMING':'STARTING GRID'} <span class="chip" style="float:right">${phase==='running'?'LAP '+r.lap:'GRID'}</span></h3>${timingRows()}</article><article class="panel race-controls"><h3>STRATEGY &amp; TACTICS</h3><label class="control-label">DRIVER PACE</label><div class="race-control-buttons"><button data-pace="conserve" class="${r.pace==='conserve'?'active':''}">CONSERVE</button><button data-pace="balanced" class="${r.pace==='balanced'?'active':''}">BALANCED</button><button data-pace="push" class="${r.pace==='push'?'active':''}">PUSH</button></div><label class="control-label">TYRE COMPOUND</label><select class="tactic-select" id="tyre-select"><option value="soft" ${r.tyre==='soft'?'selected':''}>SOFT</option><option value="medium" ${r.tyre==='medium'?'selected':''}>MEDIUM</option><option value="hard" ${r.tyre==='hard'?'selected':''}>HARD</option></select><label class="control-label">RACE COMMAND</label><div class="race-control-buttons"><button id="pit-button" ${phase!=='running'||r.pit?'disabled':''}>${r.pit?'PIT USED':'PIT NOW · $2.5M'}</button></div><button id="session-button" class="primary-button full-width">${btn} <span>→</span></button><p class="muted-copy">No timers or auto-advance. The race moves only when you give the command.</p></article></aside></div>`
}
function timingRows(){let r=state.race,ownTeam=shortTeamName(),ownDriver=(state.team.driver||DEFAULT_STATE.team.driver).toUpperCase();let names=[['1','R. KESTREL','ORION'],['2','J. VALE','NOVA'],['3','S. ITO','HAZARD'],['4','A. QUILL','PULSAR'],[String(Math.max(1,r.position)),ownDriver,ownTeam]];if(r.phase==='running'){names=names.map((n,i)=>i===4?[String(r.position),ownDriver,ownTeam]:n);names.sort((a,b)=>Number(a[0])-Number(b[0]))}return names.map((n,i)=>`<div class="timing-row"><span class="pos">${String(n[0]).padStart(2,'0')}</span><span class="team-bar" style="background:${n[2]===ownTeam?'var(--team-accent)':n[2]==='NOVA'?'#ff974a':'#ed4c53'}"></span><strong>${n[1]}</strong><em>${i===0?'LEADER':i===4&&r.phase==='running'?`+${(28+Math.max(0,r.position-1)*1.8).toFixed(1)}s`:'+'+(i*1.34).toFixed(1)+'s'}</em></div>`).join('')}
function bindDynamic(){
  const advanceWeek=$('#advance-week');if(advanceWeek)advanceWeek.onclick=advanceCareerWeek;
  $$('[data-upgrade]').forEach(b=>b.onclick=()=>{let k=b.dataset.upgrade,l=state.upgrades[k],cost=upgradeCost(l);if(l<5&&state.money>=cost){state.money-=cost;state.upgrades[k]++;save();renderPage('car');notify(`${k.toUpperCase()} upgrade commissioned · ${fmtMoney(cost)}`)}});
  $$('[data-hq]').forEach(b=>b.onclick=()=>{const k=b.dataset.hq,level=state.hq[k]||0,cost=hqCost(k,level);if(level<5&&state.money>=cost){state.money-=cost;state.hq[k]=level+1;save();renderPage('people');notify(`${b.dataset.label||k.toUpperCase()} HQ upgraded to level ${level+1}`)}});
  $$('[data-hire]').forEach(b=>b.onclick=()=>{let cost=Number(b.dataset.cost),name=b.dataset.hire;if(state.money>=cost&&!state.staff.includes(name)){state.money-=cost;state.staff.push(name);state.staffProfiles[name]=state.staffProfiles[name]||staffProfileByName(name);save();renderPage('people');notify(`${name} signed to ${teamName()}`)}});
  $$('[data-sign-driver]').forEach(b=>b.onclick=()=>{const index=Number(b.dataset.signDriver),driver=state.drivers[index];if(!driver||driver.signed||state.money<driver.cost)return;if(state.drivers.filter(d=>d.signed).length>=2){notify('Both race seats are already filled');return}state.money-=driver.cost;driver.signed=true;save();renderPage('people');notify(`${driver.name} signed for ${fmtMoney(driver.cost)}`)});
  $$('[data-sponsor]').forEach(b=>b.onclick=()=>{let amount=Number(b.dataset.signing),name=b.dataset.sponsor;if(state.money>=0&&!state.sponsors.includes(name)&&state.sponsors.length<4){state.money+=amount;state.sponsors.push(name);save();renderPage('sponsors');notify(`${name} partnership signed · +$${amount.toFixed(1)}M`)}});
  $$('[data-breakthrough]').forEach(b=>b.onclick=()=>{
    const item=availableBreakthroughs().find(x=>x.id===b.dataset.breakthrough);
    if(!item||state.breakthroughs[item.id]?.researched)return;
    const cost=breakthroughCost(item);
    if(state.money<cost)return notify(`Not enough funds · ${fmtMoney(cost)} required`);
    state.money-=cost;
    state.breakthroughs[item.id]={researched:true,researchedIn:state.season};
    save();renderPage('car');notify(`${item.name} breakthrough researched · +competitive edge`);
  });
  $$('[data-view]').forEach(b=>b.onclick=()=>{state.race.view=b.dataset.view;renderPage('race')});
  $$('[data-pace]').forEach(b=>b.onclick=()=>{state.race.pace=b.dataset.pace;$$('[data-pace]').forEach(x=>x.classList.toggle('active',x.dataset.pace===state.race.pace));notify(`Driver pace set to ${state.race.pace.toUpperCase()}`)});
  const ts=$('#tyre-select');if(ts)ts.onchange=()=>{state.race.tyre=ts.value;notify(`Strategy updated · ${ts.value.toUpperCase()} tyres`)};
  const sb=$('#session-button');if(sb)sb.onclick=advanceSession;
  const pb=$('#pit-button');if(pb)pb.onclick=pitStop;
}
function advanceSession(){
  const r=state.race;
  if(r.phase==='qualifying'){
    const modifier=qualifyingModifier();
    r.position=Math.max(1,Math.min(20,11-Math.floor(modifier)+Math.floor(Math.random()*5)-2));r.phase='ready';save();renderPage('race');notify(`Qualifying complete · P${r.position} on the grid`);
  }else if(r.phase==='ready'){
    r.phase='running';r.started=true;r.lap=0;r.pit=false;r.paused=false;simClock=0;save();renderPage('race');notify(`Lights out · ${eventName()} has started`);
  }else if(r.phase==='running'){
    r.lap=Math.min(eventDetails().laps,r.lap+1);simClock=r.lap;
    const d=activeDriver(),paceRisk=r.pace==='push'?0.18:r.pace==='conserve'?0.05:0.1;
    const consistency=(Number(d.consistency)||75)/100,tyre=(Number(d.tireManagement)||75)/100;
    const reliability=state.upgrades.reliability||0,manufacturing=state.hq.manufacturing||0;
    if(r.pace==='push'&&Math.random()<Math.max(.06,paceRisk-(reliability+manufacturing)*.012))r.position=Math.min(20,r.position+1);
    else if(r.pace!=='conserve'&&Math.random()<.12+(1-consistency)*.12)r.position=Math.max(1,r.position-1);
    if(r.tyre==='soft'&&r.lap>eventDetails().laps*.65&&Math.random()<.12*(1-tyre))r.position=Math.min(20,r.position+1);
    if(r.lap>=eventDetails().laps)finishRace();
    else {save();updateRaceHud();paint();}
  }else if(r.phase==='finished'){
    r.phase='qualifying';r.lap=0;r.position=11;r.pit=false;r.started=false;
    state.round+=1;if(state.round>24){state.round=1;state.season+=1}
    state.careerWeek+=1;save();nav('overview');syncCareerLabels();notify('Next round loaded · your team is ready for the challenge');
  }
}
function finishRace(){
  const r=state.race;r.phase='finished';r.lap=eventDetails().laps;
  const pts=r.position<=10?Math.max(0,11-r.position)*2:0;
  if(r.position<=10){state.money+=2.4;r.points+=pts;state.sponsors.forEach(()=>state.money+=.8);notify(`Chequered flag! P${r.position} · ${pts} points · +$${(2.4+state.sponsors.length*.8).toFixed(1)}M`)}
  else notify(`Chequered flag! P${r.position} · tough race, regroup for the next round`);
  save();renderPage('race');
}
function startSimulation(){return advanceSession()}
function updateRaceHud(){if(page!=='race')return;const r=state.race;let l=$('#hud-lap');if(l)l.innerHTML=`${String(r.lap).padStart(2,'0')} <span>/ ${eventDetails().laps}</span>`;let t=$('#hud-tyre');if(t)t.innerHTML=`${r.tyre.toUpperCase()} <span>· ${Math.max(0,100-r.lap*2)}%</span>`;let f=$('#hud-fuel');if(f)f.innerHTML=`${Math.max(0,100-Math.floor(r.lap*1.7))}<span> KG</span>`;let g=$('#hud-gap');if(g)g.innerHTML=`+${(28+Math.max(0,r.position-1)*1.8).toFixed(1)}<span> SEC</span>`;let p=$('#race-position');if(p)p.innerHTML=`${String(r.position).padStart(2,'0')}<small> / 20</small>`;let status=$('#race-status-label');if(status)status.textContent=r.phase==='finished'?'CHEQUERED FLAG':'GREEN FLAG';let timing=$('.mini-timing');if(timing)timing.innerHTML=`<h3>LIVE TIMING <span class="chip" style="float:right">${r.phase==='running'?'LIVE':'GRID'}</span></h3>${timingRows()}`;let btn=$('#session-button');if(btn){btn.innerHTML=r.phase==='finished'?'NEXT GRAND PRIX <span>→</span>':r.paused?'RESUME RACE <span>→</span>':'PAUSE RACE <span>→</span>';const pit=$('#pit-button');if(pit)pit.disabled=r.phase!=='running'||r.pit}}
function pitStop(){let r=state.race;if(r.phase!=='running'||r.pit)return;r.pit=true;const crewLevel=state.hq.pitGarage||0,staffEffect=staffBonus();const positionsLost=Math.max(1,2-Math.floor(crewLevel/2)-Math.floor(staffEffect*2));simClock=Math.max(simClock-positionsLost,0);r.position=Math.min(20,r.position+positionsLost);state.money-=2.5;save();updateRaceHud();const b=$('#pit-button');if(b){b.disabled=true;b.textContent='PIT USED'}notify(`Pit stop complete · ${positionsLost} grid places lost · fresh tyres fitted`)}
function setupRaceCanvas(){let c=$('#race-canvas');if(!c)return;resizeCanvas(c);drawRace(c.getContext('2d'),c.width,c.height);}
function resizeCanvas(c){const r=c.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
function drawTrack(ctx,w,h){if(w<1||h<1)return;ctx.clearRect(0,0,w,h);if($('#track-canvas')?.dataset.mode==='cockpit'){drawCockpit(ctx,w,h,0);return}const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#26383b');g.addColorStop(.5,'#1a302f');g.addColorStop(1,'#293b31');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);let rng=17;for(let i=0;i<150;i++){rng=(rng*9301+49297)%233280;let x=rng/233280*w;rng=(rng*9301+49297)%233280;let y=rng/233280*h;ctx.fillStyle=i%3?'#94a07212':'#e4d4aa14';ctx.fillRect(x,y,2,1)}ctx.fillStyle='#26343a';ctx.fillRect(w*.6,0,w*.4,h*.38);for(let i=0;i<18;i++){ctx.fillStyle=i%2?'#47555a':'#566267';ctx.fillRect(w*.62+i*w*.022,h*.07,w*.014,h*.25)}ctx.fillStyle='#b9c6ba';ctx.fillRect(w*.64,h*.30,w*.28,2);const pts=[[.12,.60],[.17,.45],[.29,.40],[.36,.29],[.50,.28],[.56,.37],[.72,.36],[.83,.45],[.85,.60],[.77,.68],[.68,.67],[.65,.78],[.49,.79],[.43,.69],[.32,.70],[.26,.78],[.16,.75],[.11,.67]];let path=ctx=>{ctx.beginPath();pts.forEach((p,i)=>{let x=p[0]*w,y=p[1]*h;if(i===0)ctx.moveTo(x,y);else{let prev=pts[i-1];ctx.quadraticCurveTo(prev[0]*w,prev[1]*h,(prev[0]+p[0])*w/2,(prev[1]+p[1])*h/2)}});ctx.closePath()};path(ctx);ctx.lineJoin='round';ctx.strokeStyle='#c8cdba';ctx.lineWidth=h*.13;ctx.stroke();ctx.strokeStyle='#efefdc';ctx.lineWidth=h*.105;ctx.stroke();ctx.strokeStyle='#303a3a';ctx.lineWidth=h*.095;ctx.stroke();ctx.strokeStyle='#687271';ctx.lineWidth=1;ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([]);path(ctx);ctx.strokeStyle='#c94744';ctx.lineWidth=h*.009;ctx.stroke();let colors=['#d9eb3a','#ff5557','#f0f4e7','#ff9847','#67bbef'];for(let i=0;i<12;i++){let p=pts[(i*3+Math.floor(Date.now()/1500))%pts.length],x=p[0]*w,y=p[1]*h;ctx.save();ctx.translate(x,y);ctx.rotate(i*.53);ctx.fillStyle='#080c0d';ctx.fillRect(-4,-3,9,7);ctx.fillStyle=colors[i%colors.length];ctx.fillRect(-5,-2,10,4);ctx.restore()}for(let i=0;i<12;i++){let x=w*(.08+i*.075),y=h*(i%2?.10:.16);ctx.fillStyle='#ffc66855';ctx.fillRect(x,y,2,3);ctx.fillStyle='#fff6bd';ctx.fillRect(x,y,1,1)}ctx.fillStyle='#b5c4b8';ctx.font=`${Math.max(8,h*.028)}px monospace`;ctx.fillText('SAKHIR INTERNATIONAL CIRCUIT',w*.67,h*.91)}
function drawCockpit(ctx,w,h,lap){let grd=ctx.createLinearGradient(0,0,0,h*.65);grd.addColorStop(0,'#73899a');grd.addColorStop(.53,'#c2a977');grd.addColorStop(1,'#69766a');ctx.fillStyle=grd;ctx.fillRect(0,0,w,h);ctx.fillStyle='#a77f52';ctx.beginPath();ctx.moveTo(0,h*.62);ctx.lineTo(w*.31,h*.45);ctx.lineTo(w*.7,h*.45);ctx.lineTo(w,h*.62);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();ctx.fillStyle='#242a2c';ctx.beginPath();ctx.moveTo(w*.40,h*.44);ctx.lineTo(w*.60,h*.44);ctx.lineTo(w*.88,h);ctx.lineTo(w*.12,h);ctx.closePath();ctx.fill();ctx.strokeStyle='#eee8d6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w*.40,h*.44);ctx.lineTo(w*.12,h);ctx.moveTo(w*.60,h*.44);ctx.lineTo(w*.88,h);ctx.stroke();ctx.strokeStyle='#d9c444';ctx.setLineDash([14,18]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w*.50,h*.48);ctx.lineTo(w*.50,h);ctx.stroke();ctx.setLineDash([]);for(let i=0;i<24;i++){let y=h*.51+i*h*.019,dx=(y/h)*w*.22;ctx.fillStyle=i%2?'#cf3437':'#f2f0e8';ctx.fillRect(w*.5-dx-6,y,6,Math.max(2,h*.009));ctx.fillRect(w*.5+dx,y,6,Math.max(2,h*.009))}ctx.fillStyle='#111518';ctx.beginPath();ctx.moveTo(0,h*.76);ctx.quadraticCurveTo(w*.25,h*.68,w*.37,h*.8);ctx.lineTo(w*.42,h);ctx.lineTo(0,h);ctx.fill();ctx.beginPath();ctx.moveTo(w,h*.76);ctx.quadraticCurveTo(w*.75,h*.68,w*.63,h*.8);ctx.lineTo(w*.58,h);ctx.lineTo(w,h);ctx.fill();ctx.fillStyle='#090c0e';ctx.beginPath();ctx.ellipse(w*.5,h*.96,w*.22,h*.18,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#889397';ctx.lineWidth=Math.max(3,w*.008);ctx.beginPath();ctx.arc(w*.5,h*.96,w*.18,Math.PI*1.12,Math.PI*1.88);ctx.stroke();ctx.fillStyle='#d5f276';ctx.font=`bold ${Math.max(11,h*.033)}px monospace`;ctx.fillText(`LAP ${String(lap).padStart(2,'0')}  ·  ${state.race.pace.toUpperCase()}  ·  DRS`,w*.39,h*.87);for(let i=0;i<5;i++){ctx.fillStyle=i<3?'#c8f44f':'#687276';ctx.beginPath();ctx.arc(w*.46+i*w*.02,h*.92,3,0,Math.PI*2);ctx.fill()}}
function drawRace(ctx,w,h){ctx.clearRect(0,0,w,h);const r=state.race;if(r.view==='cockpit'){drawCockpit(ctx,w,h,r.lap);return}const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#334f58');bg.addColorStop(.55,'#465b53');bg.addColorStop(1,'#172329');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.fillStyle='#222c2f';for(let i=0;i<15;i++){let x=i*w/12;ctx.fillRect(x,h*.28,w*.035,h*.09);ctx.fillStyle=i%2?'#c75b45':'#556875'}ctx.fillStyle='#b68e55';ctx.fillRect(0,h*.45,w,h*.55);for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#eadbb4':'#a78557';ctx.fillRect((i*137)%w,h*.48+(i%3)*h*.09,w*.08,h*.012)}ctx.save();ctx.translate(w*.5,h*.45);ctx.scale(w/900,h/420);ctx.translate(-450,-185);let pts=[[120,205],[180,130],[280,110],[330,67],[435,62],[485,94],[605,91],[705,128],[738,183],[695,220],[620,214],[590,270],[470,277],[420,237],[315,240],[260,280],[160,267],[112,230]];ctx.beginPath();pts.forEach((p,i)=>{if(!i)ctx.moveTo(...p);else{let q=pts[i-1];ctx.quadraticCurveTo(...q,(q[0]+p[0])/2,(q[1]+p[1])/2)}});ctx.closePath();ctx.strokeStyle='#ded9c4';ctx.lineWidth=63;ctx.stroke();ctx.strokeStyle='#313839';ctx.lineWidth=52;ctx.stroke();ctx.setLineDash([10,12]);ctx.strokeStyle='#777d78';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);for(let i=0;i<18;i++){let p=pts[(i*4+Math.floor(r.lap/2))%pts.length];ctx.fillStyle=i%2?'#d94b47':'#e8e4d7';ctx.fillRect(p[0]-4,p[1]-25,8,50)}const colors=['#d5ef43','#ef464c','#f3f2e8','#ff8c49','#50a9eb'];for(let i=0;i<20;i++){let p=pts[(i*3+Math.floor(r.lap/2))%pts.length];ctx.save();ctx.translate(p[0]+(i%3)*3,p[1]+(i%2)*6);ctx.rotate(i*.44);ctx.fillStyle='#070b0c';ctx.fillRect(-11,-6,22,12);ctx.fillStyle=colors[i%5];ctx.fillRect(-10,-4,19,8);ctx.restore()}ctx.restore();ctx.fillStyle='#e6eadb';ctx.font=`${Math.max(10,h*.025)}px monospace`;ctx.fillText(`${eventDetails().circuit.toUpperCase()}  ·  ${eventDetails().name.toUpperCase()}`,w*.05,h*.93);ctx.fillStyle='#d2e77b';ctx.fillRect(w*.05,h*.88,w*.11,2)}
function paint(){let c=$('#track-canvas');if(c){resizeCanvas(c);drawTrack(c.getContext('2d'),c.width,c.height)}let rc=$('#race-canvas');if(rc){resizeCanvas(rc);drawRace(rc.getContext('2d'),rc.width,rc.height)}}
window.addEventListener('resize',paint);


function fmtMoney(value){
  const n=Number(value)||0;
  return `$${n.toFixed(1)}M`;
}

function upgradeCost(level){
  return [2.4,3.2,4.6,6.1,8.5][Math.max(0,Math.min(4,level))]||8.5;
}

function activeDriver(){
  return state.drivers.find(d=>d.name===state.team.driver&&d.signed)
    || state.drivers.find(d=>d.signed)
    || state.drivers[0]
    || {pacing:75,racecraft:75,consistency:75,tireManagement:75,feedback:75,fitness:75,wetWeather:75,adaptability:75,focus:75,overtaking:75,defense:75,development:75,teamwork:75,potential:75};
}

function staffBonus(){
  const staffStats=state.staff.map(name=>state.staffProfiles[name]).filter(Boolean);
  const average=(values)=>values.length?values.reduce((sum,value)=>sum+(Number(value)||0),0)/values.length:0;
  return average(staffStats.flatMap(profile=>Object.values(profile)))/100;
}

function carPerformance(){
  const upgradePoints=Object.values(state.upgrades).reduce((sum,level)=>sum+(Number(level)||0),0);
  return 78+upgradePoints+breakthroughBonus()+hqTeamBonus()/4;
}

function qualifyingModifier(){
  const d=activeDriver();
  const car=carPerformance();
  const staff=staffBonus()*5;
  const tyre=state.hq.sustainabilityLab||0;
  return Math.round((d.pacing+d.racecraft+d.consistency+d.feedback)/4/20 + car/100*2 + staff + tyre*.12);
}

function updateMoney(){
  const top=$('#money-top'),stat=$('#money-stat');
  if(top)top.textContent=fmtMoney(state.money);
  if(stat)stat.innerHTML=`${fmtMoney(state.money).replace('M','')}<small>M</small>`;
}

function notify(message){
  const toast=$('#toast');
  if(!toast)return;
  toast.textContent=message;
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer=setTimeout(()=>toast.classList.remove('show'),3200);
}

function pageHead(kicker,title,subtitle,actions=''){
  return `<div class="page-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span>${kicker}</div><h1>${title}</h1>${subtitle?`<p class="page-subtitle">${subtitle}</p>`:''}</div>${actions}</div>`;
}

function carPage(){
  const labels={power:['POWER UNIT','Power'],aero:['AERODYNAMICS','Aerodynamics'],reliability:['RELIABILITY','Reliability'],tyres:['TYRE DEVELOPMENT','Tyres']};
  const cards=Object.keys(labels).map(key=>{
    const level=state.upgrades[key]||0,cost=upgradeCost(level),atMax=level>=5;
    const icon=key==='power'?'PU':key==='aero'?'AR':key==='reliability'?'RL':'TY';
    const pips=[1,2,3,4,5].map(n=>`<i class="${n<=level?'filled':''}"></i>`).join('');
    return `<article class="panel upgrade-card"><div class="upgrade-icon">${icon}</div><div class="upgrade-copy"><div class="section-kicker">${labels[key][0]}</div><h3>${labels[key][1]}</h3><div class="level-pips">${pips}</div></div><div class="upgrade-action"><span>${atMax?'MAX LEVEL':`LVL ${level} / 5`}</span><button class="primary-button compact" data-upgrade="${key}" ${atMax?'disabled':''}>${atMax?'MAXED':`${fmtMoney(cost)} · UPGRADE`}</button></div></article>`;
  }).join('');
  const breakthroughs=availableBreakthroughs().map(item=>{const researched=Boolean(state.breakthroughs[item.id]?.researched),cost=breakthroughCost(item),timingLabel=state.randomizedBreakthroughTiming?`ARRIVAL ${item.year} · HISTORICAL ${item.historicalYear}`:`HISTORICAL BREAKTHROUGH · ${item.historicalYear}`;return `<article class="panel upgrade-card"><div class="upgrade-icon">${item.year}</div><div class="upgrade-copy"><div class="section-kicker">${timingLabel}</div><h3>${escapeHTML(item.name)}</h3><p class="muted-copy">${escapeHTML(item.description)}</p></div><div class="upgrade-action"><span>${researched?'RESEARCHED':'COMPETITIVE EDGE'}</span><button class="primary-button compact" data-breakthrough="${item.id}" ${researched?'disabled':''}>${researched?'ACTIVE':fmtMoney(cost)+' · RESEARCH'}</button></div></article>`}).join('');
  const rivalGap=Math.max(0,availableBreakthroughs().filter(item=>item.year<state.season&&!state.breakthroughs[item.id]?.researched).length);
  return `${pageHead('ENGINE & CHASSIS','CAR <em>&amp; R&amp;D</em>','Develop the machine and close the performance gap.')}<div class="management-grid"><section><div class="section-heading"><h2>DEVELOPMENT TREE</h2><span>SEASON ${state.season}</span></div>${cards}<div class="section-heading"><h2>KNOWN TECHNOLOGY BREAKTHROUGHS</h2><span>${rivalGap?'RIVAL EDGE '+rivalGap:'TECHNOLOGY CAUGHT UP'}</span></div>${breakthroughs}</section><aside class="panel panel-pad car-spec"><div class="panel-title"><h3>CAR SPECIFICATION</h3><span>AP${String(state.season).slice(-2)}</span></div><div class="spec-row"><span>PERFORMANCE</span><b>${78+Object.values(state.upgrades).reduce((a,b)=>a+b,0)+breakthroughBonus()} / 100</b></div><div class="spec-row"><span>CHASSIS</span><b>COMPETITIVE</b></div><div class="spec-row"><span>WEIGHT</span><b>800 KG</b></div><div class="spec-row"><span>POWER UNIT</span><b>HYBRID V6</b></div></aside></div>`;
}

function staffProfileByName(name){
  const staff=[
    {name:(state.team.principal||DEFAULT_STATE.team.principal).trim().toUpperCase(),stats:{Leadership:94,Strategy:88,Commercial:82}},
    {name:'MAYA PETERS',stats:{Aerodynamics:92,Analysis:89,Reliability:87}},
    {name:'LUCA RICCI',stats:{Feedback:90,Strategy:84,Consistency:88}},
    {name:'S. MORGAN',stats:{Tactics:91,Tyres:87,Data:93}}
  ];
  return staff.find(s=>s.name===name)?.stats||{Leadership:75,Strategy:75,Analysis:75};
}

const HQ_FACILITIES={
  windTunnel:['WIND TUNNEL','Aerodynamics','Aerodynamic development speed',3.2],simulator:['DRIVER SIMULATOR','Simulator','Racecraft and consistency gain',4.1],academy:['DRIVER ACADEMY','Development','Young driver development',2.8],manufacturing:['MANUFACTURING','Reliability','Build quality and reliability',3.6],dataCenter:['DATA CENTER','Strategy','Telemetry insight and race pace',3.8],pitGarage:['PIT GARAGE','Pit crew','Faster, safer pit stops',3.4],fitnessCenter:['FITNESS CENTER','Driver fitness','Focus and race endurance',2.9],sustainabilityLab:['SUSTAINABILITY LAB','Efficiency','ERS, tyres and operating efficiency',3.6]
};
function hqCost(key,level){const base=HQ_FACILITIES[key]?.[3]||3.2;return Number((base*(level+1)).toFixed(1))}
function hqTeamBonus(){return Object.entries(state.hq).reduce((bonus,[key,level])=>bonus+(Number(level)||0)*(key==='windTunnel'||key==='simulator'||key==='manufacturing'||key==='dataCenter'?1.1:0.7),0)}

function peoplePage(){
  const principal=(state.team.principal||DEFAULT_STATE.team.principal).trim().toUpperCase();
  const staff=[
    {name:principal,role:'TEAM PRINCIPAL',department:'Leadership',stats:{Leadership:94,Strategy:88,Commercial:82}},
    {name:'MAYA PETERS',role:'CHIEF ENGINEER',department:'Engineering',stats:{Aerodynamics:92,Analysis:89,Reliability:87}},
    {name:'LUCA RICCI',role:'RACE ENGINEER',department:'Race engineering',stats:{Feedback:90,Strategy:84,Consistency:88}},
    {name:'S. MORGAN',role:'HEAD OF STRATEGY',department:'Strategy',stats:{Tactics:91,Tyres:87,Data:93}}
  ];
  const cards=staff.map((s,i)=>{const cost=[0,1.8,2.6,1.4,2.1][i+1]||0,signed=i===0||state.staff.includes(s.name);const profile=state.staffProfiles[s.name]||s.stats;const statTags=Object.entries(profile).slice(0,3).map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('');return `<article class="panel person-card profile-card"><div class="person-avatar">${s.name.split(' ').map(x=>x[0]).join('')}</div><div><div class="section-kicker">${s.department.toUpperCase()}</div><h3>${escapeHTML(s.name)}</h3><p>${s.role}</p><div class="profile-stats">${statTags}</div></div><button class="primary-button compact" data-hire="${escapeHTML(s.name)}" data-cost="${cost}" ${signed?'disabled':''}>${signed?'SIGNED':fmtMoney(cost)}</button></article>`}).join('');
  const hqCards=Object.entries(HQ_FACILITIES).map(([k,[name,category,effect,base]])=>{const level=state.hq[k]||0,cost=hqCost(k,level),pips=[1,2,3,4,5].map(n=>`<i class="${n<=level?'filled':''}"></i>`).join('');return `<article class="panel upgrade-card"><div class="upgrade-icon">HQ</div><div class="upgrade-copy"><div class="section-kicker">${category.toUpperCase()} · ${effect}</div><h3>${name}</h3><div class="level-pips">${pips}</div></div><div class="upgrade-action"><span>LVL ${level} / 5 · +${level*(category==='Aerodynamics'?2:1)}%</span><button class="primary-button compact" data-hq="${k}" data-label="${name}" ${level>=5?'disabled':''}>${level>=5?'MAXED':fmtMoney(cost)+' · BUILD'}</button></div></article>`}).join('');
  const signedCount=state.drivers.filter(d=>d.signed).length;
  const driverCards=state.drivers.map((d,i)=>{const overall=Math.round((d.pacing+d.racecraft+d.consistency+d.potential)/4);const stats=[['Pace',d.pacing],['Racecraft',d.racecraft],['Consistency',d.consistency],['Potential',d.potential],['Tyres',d.tireManagement],['Feedback',d.feedback],['Fitness',d.fitness],['Wet',d.wetWeather],['Focus',d.focus],['Overtake',d.overtaking],['Defence',d.defense],['Develop',d.development],['Team',d.teamwork]];return `<article class="panel person-card driver-profile"><div class="person-avatar">${d.name.split(/\s+/).map(x=>x[0]).join('')}</div><div><div class="section-kicker">${d.nationality.toUpperCase()} · AGE ${d.age} · OVR ${overall}</div><h3>${escapeHTML(d.name)}</h3><div class="profile-stats">${stats.map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('')}</div></div><button class="primary-button compact" data-sign-driver="${i}" ${d.signed?'disabled':''}>${d.signed?'SIGNED':fmtMoney(d.cost)}</button></article>`}).join('');
  return `${pageHead('OPERATIONS','PERSONNEL','Build a world-class team and headquarters.')}<div class="section-heading"><h2>TEAM DIRECTORY</h2><span>${4+state.staff.length} MEMBERS</span></div><div class="people-grid">${cards}</div><div class="section-heading"><h2>HEADQUARTERS</h2><span>BASE TECHNOLOGY · +${hqTeamBonus().toFixed(1)} TEAM BONUS</span></div><div class="management-grid"><section>${hqCards}</section></div><div class="section-heading"><h2>DRIVER MARKET</h2><span>${signedCount} / 2 SEATS FILLED</span></div><div class="people-grid">${driverCards}</div>`;
}

function financePage(){
  const expenses=state.staff.length*1.15+Object.values(state.upgrades).reduce((a,b)=>a+b,0)*.18;
  return `${pageHead('COMMERCIAL','FINANCES','Monitor liquidity and race-weekend income.')}<div class="management-grid"><section class="panel panel-pad"><div class="panel-title"><h3>CASHFLOW</h3><span>CAREER WEEK ${state.careerWeek} · ${state.season}</span></div><div class="finance-value">${fmtMoney(state.money)}</div><div class="spec-row"><span>RACE REVENUE</span><b class="positive">+$3.2M</b></div><div class="spec-row"><span>SALARY &amp; OPERATIONS</span><b>-${expenses.toFixed(1)}M</b></div><div class="spec-row"><span>R&amp;D SPEND</span><b>-${(Object.values(state.upgrades).reduce((a,b)=>a+b,0)*.12).toFixed(1)}M</b></div></section><aside class="panel panel-pad"><div class="panel-title"><h3>TEAM VALUE</h3></div><div class="finance-value">$86.4M</div><p class="muted-copy">Available capital is preserved locally across sessions.</p></aside></div>`;
}

function sponsorsPage(){
  const offers=[['APEX ENERGY',3.8],['NORTHSTAR',2.7],['VELOCITY LABS',4.4],['ORBITAL BANK',3.1]];
  const cards=offers.map(([name,amount])=>{const signed=state.sponsors.includes(name);return `<article class="panel sponsor-card"><div class="sponsor-logo">${name.split(' ').map(x=>x[0]).join('')}</div><div><div class="section-kicker">COMMERCIAL PARTNER</div><h3>${name}</h3><p>Season partnership · ${fmtMoney(amount)} signing bonus</p></div><button class="primary-button compact" data-sponsor="${name}" data-signing="${amount}" ${signed?'disabled':''}>${signed?'PARTNERED':'SIGN DEAL'}</button></article>`}).join('');
  return `${pageHead('COMMERCIAL','SPONSORS','Secure partners and strengthen the team balance sheet.')}<div class="section-heading"><h2>AVAILABLE PARTNERS</h2><span>${state.sponsors.length} ACTIVE</span></div><div class="people-grid">${cards}</div>`;
}

function standingsPage(){
  const ownName=escapeHTML(teamName().toUpperCase()),ownDriver=escapeHTML((state.team.driver||DEFAULT_STATE.team.driver).toUpperCase());
  const drivers=[['01','R. KESTREL','ORION MOTORSPORT','86'],['02','J. VALE','NOVA WORKS','78'],['03','S. ITO','HAZARD GP','65'],['04','A. QUILL','PULSAR RACING','54'],['05','N. SERRANO','VANTAGE','49'],['08',ownDriver,ownName,String(state.race.points)]];
  const rows=drivers.map(d=>`<div class="standing-row ${d[2]===ownName?'own':''}"><span class="rank">${d[0]}</span><span class="standing-name">${d[1]}<small>${d[2]}</small></span><b>${d[3]} <small>PTS</small></b></div>`).join('');
  return `${pageHead('CHAMPIONSHIP','STANDINGS',`SEASON ${state.season} world championship table.`)}<div class="management-grid"><section class="panel standings-full"><div class="panel-title"><h3>DRIVER CHAMPIONSHIP</h3><span>AFTER ROUND ${String(state.round).padStart(2,'0')}</span></div>${rows}</section><aside class="panel panel-pad"><div class="panel-title"><h3>CONSTRUCTORS</h3></div><div class="spec-row"><span>${ownName}</span><b>${String(state.race.points)} PTS</b></div></aside></div>`;
}

function advanceCareerWeek(){
  state.careerWeek=Math.max(1,Number(state.careerWeek)||1)+1;
  const academy=state.hq.academy||0,simulator=state.hq.simulator||0,developmentGain=2+academy+simulator*.5;
  state.development.progress=(Number(state.development.progress)||0)+developmentGain;
  if(state.development.progress>=100){
    state.development.progress-=100;
    state.development.level=(Number(state.development.level)||0)+1;
  }
  const active=activeDriver();
  if(active){
    ['pacing','racecraft','consistency','tireManagement','feedback','fitness','focus','teamwork'].forEach(key=>{
      active[key]=Math.min(99,(Number(active[key])||75)+(key==='consistency'?0.08:0.05)*(1+academy*.15));
    });
  }
  save();syncCareerLabels();notify(`Career advanced to week ${state.careerWeek} · development +${developmentGain.toFixed(1)}%`);
}
function syncOverviewLabels(e){
  const r=state.race,driver=(state.team.driver||DEFAULT_STATE.team.driver).trim(),driverParts=driver.split(/\\s+/),points=Number(r.points)||0;
  const rating=Math.min(100,78+Object.values(state.upgrades).reduce((sum,value)=>sum+(Number(value)||0),0)+breakthroughBonus());
  const rank=Math.max(1,10-Math.floor(points/12));
  const metrics=state.drivers.find(item=>item.name===state.team.driver)||state.drivers.find(item=>item.signed)||DEFAULT_STATE.drivers[0];
  const form=Math.round((metrics.pacing+metrics.racecraft+metrics.consistency)/3);
  const formGrade=form>=90?'A+':form>=85?'A':form>=80?'A−':form>=75?'B+':'B';
  const formText=form>=90?'ELITE':form>=85?'EXCELLENT':form>=80?'STRONG':form>=75?'SOLID':'DEVELOPING';
  const position=$('#constructors-position');if(position)position.innerHTML=`${String(rank).padStart(2,'0')}<small> / 10</small><i class="stat-delta">LIVE</i>`;
  const pointLabel=$('#overview-points');if(pointLabel)pointLabel.textContent=`${points} PTS THIS SEASON`;
  const performance=$('#overview-performance');if(performance)performance.innerHTML=`${rating}<small class="unit">/ 100</small>`;
  const performanceBar=$('#performance-progress');if(performanceBar)performanceBar.style.width=`${rating}%`;
  const performanceLabel=$('#performance-label');if(performanceLabel)performanceLabel.textContent=`SEASON ${state.season} CAR RATING`;
  const driverForm=$('#overview-driver-form');if(driverForm)driverForm.innerHTML=`${formGrade}<small> ${formText}</small>`;
  const initials=$('#overview-driver-initials');if(initials)initials.textContent=driverParts.map(part=>part[0]).join('').slice(0,2).toUpperCase();
  const short=$('#overview-driver-short');if(short)short.textContent=(driverParts.at(-1)||driver).toUpperCase();
  const driverTeam=$('#overview-driver-team');if(driverTeam)driverTeam.innerHTML=`${escapeHTML(shortTeamName())} · <span id="overview-driver-short">${escapeHTML((driverParts.at(-1)||driver).toUpperCase())}</span>`;
  const ownDriver=$('#overview-own-driver');if(ownDriver)ownDriver.innerHTML=`${escapeHTML(driverParts.map(part=>part[0]).join('. ')+'.')}<small>${escapeHTML(teamName().toUpperCase())}</small>`;
  const ownRank=$('#overview-own-rank');if(ownRank)ownRank.textContent=String(rank).padStart(2,'0');
  const ownPoints=$('#overview-own-points');if(ownPoints)ownPoints.innerHTML=`${points} <small>PTS</small>`;
  const objective=$('#overview-objective'),objectiveDetail=$('#overview-objective-detail');
  if(objective)objective.textContent=r.phase==='finished'?'Race complete — prepare for next round':'Score championship points';
  const remaining=Math.max(0,24-state.round+(r.phase==='finished'?0:1));
  if(objectiveDetail)objectiveDetail.innerHTML=r.phase==='finished'?`Next event · ${escapeHTML(eventName())}`:`Reward <b>$2.4M</b> · ${remaining} ${remaining===1?'race':'races'} remaining`;
  const phaseLabels={qualifying:'QUALIFYING',ready:'GRID SET',running:`LAP ${r.lap} / ${eventDetails().laps}`,finished:'CHEQUERED FLAG'};
  const countdown=$('#countdown');if(countdown)countdown.textContent=phaseLabels[r.phase]||'RACE WEEKEND';
  const weekStatus=$('#overview-week-status');if(weekStatus)weekStatus.textContent=`CAREER WEEK ${String(state.careerWeek).padStart(2,'0')}`;
  const quali=$('#overview-qualifying-session'),race=$('#overview-race-session');
  if(quali){const complete=r.phase!=='qualifying';quali.className=`session-item ${complete?'done':'active'}`;quali.querySelector('i').textContent=complete?'✓':'●';quali.querySelector('b').textContent=complete?'COMPLETE':'UP NEXT'}
  if(race){const done=r.phase==='finished',active=r.phase==='ready'||r.phase==='running';race.className=`session-item ${done?'done':active?'active':''}`;race.querySelector('i').textContent=done?'✓':active?'●':'○';race.querySelector('b').textContent=done?'COMPLETE':r.phase==='running'?'IN PROGRESS':r.phase==='ready'?'GRID SET':'MANUAL'}
  const action=$('#race-action');if(action)action.innerHTML=`${r.phase==='qualifying'?'ENTER RACE CONTROL':r.phase==='ready'?'START GRAND PRIX':r.phase==='running'?'ADVANCE RACE':'VIEW RACE RESULT'} <span>→</span>`;
}
function syncCareerLabels(){
  const round=String(state.round).padStart(2,'0'),week=String(state.careerWeek).padStart(2,'0');
  const roundTag=$('#season-round');if(roundTag)roundTag.textContent=`ROUND ${round}`;
  const year=$('#career-year');if(year)year.textContent=state.season;
  const weekLabel=$('#career-week-label');if(weekLabel)weekLabel.textContent=`WEEK ${week}`;
  const e=eventDetails();
  const weather=$('.weather span:nth-child(2)');if(weather)weather.innerHTML=`${e.country.toUpperCase()} <b>DRY</b>`;
  const eyer=$('.page-heading .eyebrow');if(eyer&&page==='overview')eyer.innerHTML=`<span class="eyebrow-line"></span> THE ${state.season} ${escapeHTML(teamName().toUpperCase())} CHAMPIONSHIP`;
  const raceCardName=$('#overview-race-name');if(raceCardName)raceCardName.innerHTML=`${escapeHTML(e.name.toUpperCase())} <span>GRAND PRIX</span>`;
  const circuitLabel=$('#overview-circuit');if(circuitLabel)circuitLabel.textContent=e.circuit.toUpperCase();
  const corner=$('#overview-country');if(corner)corner.innerHTML=`${escapeHTML(e.country.toUpperCase())} <b>${escapeHTML(e.country)} ROUND</b>`;
  const footer=$('.race-track-info span:last-child');if(footer)footer.innerHTML=`<b>MANUAL</b> PROGRESSION <i>·</i> <b>${e.laps} LAPS</b> RACE DISTANCE`;
  const nextNum=$('#next-round-number');if(nextNum)nextNum.textContent=round;
  const nextLabel=$('#next-round-label');if(nextLabel)nextLabel.textContent=`ROUND ${round} · WEEK ${week}`;
  const nextName=$('#next-race-name');if(nextName)nextName.textContent=`${e.name.toUpperCase()} GRAND PRIX`;
  const nextDetails=$('#next-race-details');if(nextDetails)nextDetails.innerHTML=`${escapeHTML(e.circuit)} <i>·</i> ${e.laps} laps`;
  const progress=$('.race-progress b');if(progress)progress.innerHTML=`${state.round} <small>/ 24 RACES</small>`;
  const progressBar=$('.race-progress .progress-track i');if(progressBar)progressBar.style.width=`${Math.max(0,Math.min(100,state.round/24*100))}%`;
  syncOverviewLabels(e);
}

function renderPage(name){
  page=name;
  $$('.page').forEach(section=>section.classList.toggle('hidden',section.id!==`page-${name}`));
  $$('[data-page]').forEach(button=>button.classList.toggle('active',button.dataset.page===name));
  const breadcrumb=$('#breadcrumb-page');
  if(breadcrumb)breadcrumb.textContent=name==='car'?'CAR & R&D':name.toUpperCase().replace('PEOPLE','PERSONNEL');

  if(name==='race')$('#page-race').innerHTML=racePage();
  else if(name==='car')$('#page-car').innerHTML=carPage();
  else if(name==='people')$('#page-people').innerHTML=peoplePage();
  else if(name==='finance')$('#page-finance').innerHTML=financePage();
  else if(name==='sponsors')$('#page-sponsors').innerHTML=sponsorsPage();
  else if(name==='standings')$('#page-standings').innerHTML=standingsPage();

  updateMoney();
  syncCareerLabels();
  bindDynamic();
  if(name==='race')setupRaceCanvas();
  if(name==='overview')paint();
}

function nav(name){
  if(!['overview','race','car','people','finance','sponsors','standings'].includes(name))name='overview';
  renderPage(name);
  if(location.hash!==`#${name}`)history.replaceState(null,'',`#${name}`);
}

function init(){
  $$('[data-page]').forEach(button=>button.onclick=()=>nav(button.dataset.page));
  const raceAction=$('#race-action');
  if(raceAction)raceAction.onclick=()=>nav('race');
  $$('[data-jump]').forEach(button=>button.onclick=()=>nav(button.dataset.jump));
  const viewToggle=$('#view-toggle');
  if(viewToggle)viewToggle.onclick=()=>{
    const canvas=$('#track-canvas');
    if(!canvas)return;
    canvas.dataset.mode=canvas.dataset.mode==='cockpit'?'track':'cockpit';
    $('#view-label').textContent=canvas.dataset.mode==='cockpit'?'DRIVER VIEW':'TRACK VIEW';
    paint();
  };
  mountStartScreen();
}

window.addEventListener('resize',paint);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
