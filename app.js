const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const defaultState = {xp:0,done:0,words:0,streak:0,completed:[],missedWords:[],lastVisit:new Date().toDateString()};
let state;
try { state = {...defaultState,...JSON.parse(localStorage.getItem('mantovani-progress')||'{}')}; } catch { state={...defaultState}; }
function save(){localStorage.setItem('mantovani-progress',JSON.stringify(state));renderStats();renderMissedWords();}
function renderStats(){
  ['xpTop','xpStat','xpBig'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=id==='xpStat'?state.xp+' XP':state.xp;});
  ['doneStat','doneBig'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=state.done;});
  ['wordsStat','wordsBig'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=state.words;});
  ['streakCount','streakBig'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=id==='streakBig'?state.streak+' dias':state.streak;});
  $('#lessonBar').style.width=state.completed.includes('greetings')?'100%':'0%';
  [['ach-first',state.done>=1],['ach-five',state.words>=5],['ach-xp',state.xp>=50]].forEach(([id,ok])=>$('#'+id).classList.toggle('unlocked',ok));
}
function award(xp,words=0,activity=true){state.xp+=xp;state.words+=words;if(activity)state.done+=1;const today=new Date().toDateString();if(state.lastVisit!==today){state.streak+=1;state.lastVisit=today;}save();}
function showPage(name){$$('.page').forEach(p=>p.classList.remove('active'));const target=$('#page-'+name);if(target)target.classList.add('active');$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===name));$('#crumb').textContent=({home:'Início',learn:'Aprender',games:'Minigames',conversation:'Conversação',progress:'Meu progresso'}[name]||'Atividade');window.scrollTo({top:0,behavior:'smooth'});}
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
$('#mobileMenu').addEventListener('click',()=>$('.sidebar').classList.toggle('open'));
$$('[data-game]').forEach(b=>b.addEventListener('click',()=>startGame(b.dataset.game)));
$('#backGames').addEventListener('click',()=>showPage('games'));
const vocabulary=[
 {it:'Ciao',pt:'Olá / Tchau',options:['Olá / Tchau','Obrigado','Por favor','Boa noite']},
 {it:'Grazie',pt:'Obrigado(a)',options:['Desculpe','Obrigado(a)','Bom dia','Até logo']},
 {it:'Per favore',pt:'Por favor',options:['Com licença','Boa noite','Por favor','De nada']},
 {it:'Buongiorno',pt:'Bom dia',options:['Boa tarde','Bom dia','Até amanhã','Obrigado']},
 {it:'Arrivederci',pt:'Até logo',options:['Olá','Por favor','Até logo','Desculpe']},
 {it:'Acqua',pt:'Água',options:['Café','Leite','Água','Pão']}
];
let game={type:'',index:0,score:0,selected:[],matched:[]};
const memoryTips={Ciao:'Imagine alguém acenando e dizendo “tchau”. Ciao serve para olá e tchau.',Grazie:'Pense em “gracias”: as duas palavras significam obrigado(a).','Per favore':'Associe “favore” a favor: pedir por favor é pedir com educação.',Buongiorno:'“Buon” lembra bom e “giorno” lembra dia: bom dia!',Arrivederci:'Lembre de “a rivederci”: até nos vermos de novo, ou até logo.',Acqua:'Lembra “aquático”: tudo que tem a ver com água.',Pane:'Pense no pão italiano: “pane” começa parecido com pão.',Vorrei:'“Vorrei” é “eu gostaria”. Use quando quiser pedir algo educadamente.'};
function memoryTip(word){return memoryTips[word]||'Leia a palavra em voz alta, associe o som a uma imagem e crie uma frase curta com ela.';}
function rememberMistake(word,translation){
 if(!Array.isArray(state.missedWords))state.missedWords=[];
 const old=state.missedWords.find(x=>x.word===word);
 if(old){old.misses=(old.misses||1)+1;}else{state.missedWords.push({word,translation,tip:memoryTip(word),misses:1});}
 save();renderMissedWords();
}
function renderMissedWords(){
 const host=$('#missedWordsList');if(!host)return;
 const list=state.missedWords||[];
 host.innerHTML=list.length?list.map((x,i)=>'<article class="missed-word"><div><b>'+x.word+'</b><span>'+x.translation+'</span><small>Erros: '+x.misses+'</small><p>💡 '+x.tip+'</p></div><button class="small-outline" data-forgot="'+i+'">Já memorizei</button></article>').join(''):'<p class="lead">Nenhuma palavra difícil por enquanto. Continue praticando! 🌟</p>';
 $('[data-forgot]',host).forEach(b=>b.addEventListener('click',()=>{state.missedWords.splice(Number(b.dataset.forgot),1);save();renderMissedWords();}));
}
function startGame(type){game={type,index:0,score:0,selected:[],matched:[]};showPage('game-screen');$('#crumb').textContent='Minigame';if(type==='match')renderMatch();if(type==='quiz')renderQuiz();if(type==='order')renderOrder();}
function gameHeader(title,sub){return '<div class="game-panel"><div class="eyebrow">MINIGAME · ITALIANO</div><h2>'+title+'</h2><p>'+sub+'</p><div class="question-count" id="gameCount"></div><div id="gameContent"></div></div>';}
function renderQuiz(){
 const item=vocabulary[game.index%vocabulary.length];$('#gameMount').innerHTML=gameHeader('Quiz relâmpago ⚡','Escolha o significado correto da palavra em italiano.');
 $('#gameCount').textContent='PERGUNTA '+(game.index+1)+' DE 5';$('#gameContent').innerHTML='<div class="question-word">'+item.it+'</div><div class="question-hint">O que significa esta palavra?</div><div class="answer-grid">'+item.options.map(o=>'<button class="answer-btn">'+o+'</button>').join('')+'</div><div class="game-feedback" aria-live="polite"></div><button class="next-btn" hidden>Continuar →</button>';
 $$('.answer-btn').forEach(btn=>btn.addEventListener('click',()=>{if($$('.answer-btn').some(b=>b.disabled))return;const ok=btn.textContent===item.pt;if(!ok)rememberMistake(item.it,item.pt);btn.classList.add(ok?'correct':'wrong');$$('.answer-btn').forEach(b=>{b.disabled=true;if(b.textContent===item.pt)b.classList.add('correct');});$('.game-feedback').innerHTML=ok?'Muito bem! '+item.it+' = '+item.pt+' 🎉':'Quase! <b>'+item.it+' = '+item.pt+'</b><br>💡 '+memoryTip(item.it)+'<br><small>Salva em “Minhas palavras difíceis” para revisar depois.</small>';$('.game-feedback').style.color=ok?'#269b62':'#d16a6a';game.score+=ok?1:0;$('.next-btn').hidden=false;}));
 $('.next-btn').addEventListener('click',()=>{game.index++;if(game.index>=5)finishGame('Quiz concluído!',game.score+'/5 respostas corretas',game.score*10,5);else renderQuiz();});
}
function renderMatch(){
 const pairs=[['Ciao','Olá'],['Grazie','Obrigado'],['Acqua','Água'],['Pane','Pão']];
 $('#gameMount').innerHTML=gameHeader('Combinações 🧩','Toque em uma palavra e depois no significado correspondente.');
 const shuffled=[...pairs.map(p=>({v:p[0],id:p[0],side:0})),...pairs.map(p=>({v:p[1],id:p[0],side:1}))].sort(()=>Math.random()-.5);
 $('#gameContent').innerHTML='<div class="match-grid">'+shuffled.map((x,i)=>'<button class="match-card" data-id="'+x.id+'" data-side="'+x.side+'" data-i="'+i+'">'+x.v+'</button>').join('')+'</div><div class="game-feedback" aria-live="polite"></div>';
 $$('.match-card').forEach(btn=>btn.addEventListener('click',()=>{if(btn.classList.contains('matched')||btn.classList.contains('selected'))return;btn.classList.add('selected');game.selected.push(btn);if(game.selected.length===2){const [a,b]=game.selected;if(a.dataset.id===b.dataset.id&&a.dataset.side!==b.dataset.side){a.classList.remove('selected');b.classList.remove('selected');a.classList.add('matched');b.classList.add('matched');game.score++;$('.game-feedback').textContent='Par encontrado! ✨';}else{const italian=a.dataset.side==='0'?a.dataset.id:b.dataset.id;const pair=pairs.find(p=>p[0]===italian);if(pair)rememberMistake(pair[0],pair[1]);setTimeout(()=>{a.classList.remove('selected');b.classList.remove('selected');},650);$('.game-feedback').innerHTML='Não combinou. <b>'+italian+' = '+(pair?pair[1]:'')+'</b><br>💡 '+memoryTip(italian);}game.selected=[];if(game.score===4)setTimeout(()=>finishGame('Todos os pares encontrados!','Você combinou as 4 palavras.',40,4),500);}}));
 $('#gameCount').textContent='4 PARES PARA ENCONTRAR';
}
function renderOrder(){
 const answer=['Vorrei','un','cappuccino','per','favore'];const words=['favore','Vorrei','cappuccino','per','un'].sort(()=>Math.random()-.5);let chosen=[];
 $('#gameMount').innerHTML=gameHeader('Frase embaralhada 🔤','Toque nas palavras na ordem certa para montar a frase.');
 $('#gameCount').textContent='DESAFIO DE FRASE';$('#gameContent').innerHTML='<div class="question-hint">Monte: “Eu gostaria de um cappuccino, por favor.”</div><div class="word-answer" id="wordAnswer"></div><div class="word-bank">'+words.map((w,i)=>'<button class="word-chip" data-i="'+i+'">'+w+'</button>').join('')+'</div><div class="game-feedback" aria-live="polite"></div><div style="display:flex;justify-content:center;gap:9px"><button class="next-btn" id="clearWords">Limpar</button><button class="next-btn" id="checkWords">Conferir</button></div>';
 function update(){ $('#wordAnswer').innerHTML=chosen.map((w,i)=>'<button class="word-chip" data-chosen="'+i+'">'+w+'</button>').join('');$$('[data-chosen]').forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.chosen);chosen.splice(i,1);update();}));}
 $$('.word-chip[data-i]').forEach(b=>b.addEventListener('click',()=>{if(chosen.length>=answer.length)return;chosen.push(b.textContent);b.disabled=true;update();}));
 $('#clearWords').addEventListener('click',()=>{chosen=[];$$('.word-chip[data-i]').forEach(b=>b.disabled=false);update();$('.game-feedback').textContent='';});
 $('#checkWords').addEventListener('click',()=>{const ok=chosen.join('|')===answer.join('|');if(!ok)rememberMistake('Vorrei','Eu gostaria');$('.game-feedback').innerHTML=ok?'Perfetto! Frase correta! 🎉':'Ainda não! <b>Vorrei = Eu gostaria</b><br>💡 '+memoryTip('Vorrei');$('.game-feedback').style.color=ok?'#269b62':'#d16a6a';if(ok){award(25,5);$('#gameContent').innerHTML='<div class="question-word">Perfetto! 🎉</div><div class="question-hint">Vorrei un cappuccino, per favore.<br>Eu gostaria de um cappuccino, por favor.</div><button class="next-btn" id="doneOrder">Voltar aos jogos</button>';$('#doneOrder').addEventListener('click',()=>showPage('games'));}});
}
function finishGame(title,description,xp,words){award(xp,words);$('#gameMount').innerHTML='<div class="game-panel" style="text-align:center;padding:38px 24px"><div style="font-size:54px">🎉</div><div class="eyebrow" style="margin-top:12px">DESAFIO CONCLUÍDO</div><h2>'+title+'</h2><p>'+description+'</p><div class="question-word" style="color:var(--purple)">+'+xp+' XP</div><button class="next-btn" id="finishBack">Continuar aprendendo →</button></div>';$('#finishBack').addEventListener('click',()=>showPage('games'));}
$$('[data-chat]').forEach(b=>b.addEventListener('click',()=>{const correct=b.dataset.chat.startsWith('Vorrei');$('#chatFeedback').textContent=correct?'Perfetto! Você pediu um cappuccino educadamente. +10 XP ☕':'Boa tentativa! Para pedir algo, use “Vorrei…” (Eu gostaria de…).';$('#chatFeedback').style.color=correct?'#269b62':'#d16a6a';if(correct&&!state.completed.includes('chat')){state.completed.push('chat');award(10,1);$$('[data-chat]').forEach(x=>x.disabled=true);}}));
$$('[data-lesson="greetings"]').forEach(b=>b.addEventListener('click',()=>startGame('quiz')));
$$('[data-locked]').forEach(b=>b.addEventListener('click',()=>{b.textContent='Chegando em breve!';setTimeout(()=>b.textContent='Em breve',1400);}));
renderStats();renderMissedWords();