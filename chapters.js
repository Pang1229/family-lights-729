const $=s=>document.querySelector(s),main=$('main')
const titles=['序章','时光里的电网','我的工作，您的传承','点亮万家灯火','爷爷，认识一下 AI','看见未来','尾声']
const scenes=['城市里，屋顶变成了花园。下楼走几步，就能到水边散步。','山里的村庄把阳光存起来，留到晚上照亮回家的路。','海风吹动风车，阳光落在海面上。远处的家，也用上了这里的电。']
const intro=['您曾以纪律与责任，守护电网事业的发展。','我如今以代码与技术，参与电网未来的建设。','我们身处不同的时代，却走在同一条道路上。']
const ending='时代在变，技术在变。\n不变的是四代电网人的责任与初心。'
let page=0,slide=0,auto=false,timer,station=0,fault=false,lights=new Set(),mode=0,historyAI=[],request,mic,music
const pic=(i,inner='')=>'<div class="pic" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%">'+inner+'</div>'
const btn=(t,f,on=false)=>'<button class="'+(on?'on':'')+'" onclick="'+f+'">'+t+'</button>'
const row=(arr,f,n)=>'<nav>'+arr.map((t,i)=>btn(t,f+'('+i+')',i===n)).join('')+'</nav>'
function speak(text){
 stopVoice()
 if(!window.speechSynthesis){alert('此浏览器暂时不能朗读，请看屏幕上的文字。');return}
 let u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=.9;narration=u;mix(true)
 u.onend=u.onerror=()=>{if(narration===u){narration=null;mix(false)}}
 speechSynthesis.speak(u)
}
const song=new Audio('river.mp3')
song.loop=true
song.preload='none'
let narration,muted=false,ctx,gain
function mix(quiet){
 const level=quiet?.18:.8
 if(gain)gain.gain.setTargetAtTime(level,ctx.currentTime,.08)
 else song.volume=level
}
function stopVoice(){
 narration=null
 window.speechSynthesis?.cancel()
 mix(false)
}
function refreshMusic(){
 const control=$('#music')
 if(control)control.textContent=music?'关闭音乐':'打开音乐'
}
function sound(){
 if(music){muted=true;music=false;song.pause();refreshMusic();return}
 muted=false
 try{
 if(!ctx&&window.AudioContext){
 ctx=new AudioContext()
 gain=ctx.createGain()
 ctx.createMediaElementSource(song).connect(gain).connect(ctx.destination)
 }
 ctx?.resume()
 }catch{gain=null}
 mix(!!narration)
 music=true;refreshMusic()
 song.play().catch(()=>{if(song.paused){music=false;refreshMusic()}})
}
function start(){if(!music&&!muted)sound();go(1)}
function go(n){page=n;slide=0;draw()}
function manual(){auto=false;clearTimeout(timer);stopVoice();if($('#play'))$('#play').textContent='自动欣赏'}
function play(){if(auto)return manual();auto=true;go(0)}
function draw(){
 clearTimeout(timer);request?.abort();mic?.abort();stopVoice()
 main.className=page===0||page===6?'cover':''
 let art=pic([0,1,2,8,0,[3,4,7][slide],8][page]),body='',voice=''
 if(page===0||page===6){
 voice=page?ending:intro.join('')
 body='<small>'+(page?'THE LEGACY OF LIGHT':'献给爷爷  ·  四代电网人，一个智能时代')+'</small><h1>万家灯火 · 薪火相传</h1>'+(page?ending.split('\n'):intro).map(t=>'<p>'+t+'</p>').join('')+btn(page?'再看一次':'开启时光之旅',page?'manual();go(0)':'manual();start()',true)
 }else if(page===1){
 art=pic(1,pic(2));voice='爷爷，您做纪检工作时，纸上的一笔一画都要认真核对。今天，许多记录搬进了电脑，认真这件事一直没变。'
 body='<nav>从前 · 纸笔记录<span>今天 · 屏幕监看</span></nav><input aria-label="拖动比较今昔" type="range" oninput="manual();compare(this.value)"><small>左右拖动，看看变化 · 时代场景示意</small><p>'+voice+'</p>'
 }else if(page===2){
 art='<div id="map"></div>';voice='调度系统让人看到整个电网的情况。集控系统让人在一处看管多个变电站。您看到的画面、点到的按钮，就是我参与制作的部分。'
 body='<div id="station"></div><p>'+voice+'</p><small>虚拟体验 · 不连接真实电网</small>'
 }else if(page===3){
 voice='爷爷，点一点图片，给这座城亮灯吧。窗前有人在读书，也有人在等家人回来。'
 art='<div class="town">'+['居民区','医院','学校','商业区'].map((name,i)=>'<button class="district" onclick="manual();light('+i+')" style="--pos:'+i%2*100+'% '+Math.floor(i/2)*100+'%"><span>'+name+'</span></button>').join('')+'</div>'
 body='<p>'+voice+'</p><div id="lights"></div>'
 }else if(page===4){
 voice='爷爷，试试这个小助手吧。问问月亮为什么会变弯，或写一首故乡的诗。'
 body='<p>'+voice+'</p>'+row(['聊聊天','赋首诗','画幅画'],'choose',mode)+'<textarea maxlength="800" rows="2" aria-label="您的问题"></textarea><nav>'+btn('按一下说话','listen()')+btn('开始体验','send()',true)+'</nav><small id="hint"></small><output aria-live="polite"></output>'
 }else{
 voice=scenes[slide];body='<small>AI 生成的未来构想 · '+(slide+1)+' / 3</small><p>'+voice+'</p>'+row(['城市','乡村','能源'],'gallery',slide)
 }
 main.innerHTML=(page>0&&page<6?'<header><select aria-label="选择章节" onchange="manual();go(+this.value)">'+titles.map((t,i)=>'<option value="'+i+'" '+(i===page?'selected':'')+'>'+t+'</option>').join('')+'</select>'+btn('听我讲解','readPage()')+'</header>':'')+'<section class="'+(page===0?'intro':'')+'">'+art+'<article>'+(page&&page<6?'<h1>'+titles[page]+'</h1>':'')+body+'</article></section>'+(page>0&&page<6?'<footer>'+btn('上一章','manual();go(page-1)')+'<button id="play" onclick="play()">'+(auto?'暂停欣赏':'自动欣赏')+'</button>'+btn(page===5?'尾声':'下一章','manual();go(page+1)',true)+'</footer>':'')+(page||music?'<button id="music" onclick="sound()">'+(music?'关闭音乐':'打开音乐')+'</button>':'')
 main.dataset.voice=voice
 if(page===1)compare(50)
 if(page===2)monitor()
 if(page===3)light()
 if(page===4){$('textarea').placeholder=['月亮为什么有圆有缺？','写一首关于故乡的七言诗','青山绿水间的一座小村庄'][mode];$('#hint').textContent=['手机端小模型 · 试试月亮、彩虹、电网、人工智能、四季或风力发电。','本地词库作诗 · 输入故乡、春天、冬雪或灯火。','本地风景绘画 · 试试雪山、月夜、落日、村庄或湖水。'][mode]}
 scrollTo(0,0)
 if(auto){
 if(!page)main.insertAdjacentHTML('beforeend',btn('暂停欣赏','manual();go(1)'))
 if(window.speechSynthesis)speak(voice)
 if(page===6){auto=false;return}
 let elapsed=0
 const step=()=>{elapsed++
 if(page===1)compare(Math.min(100,elapsed*8))
 if(page===2&&[3,6,9,12].includes(elapsed)){station=(elapsed/3)%4;monitor()}
 if(page===3&&elapsed%2===0&&elapsed<=8)light(elapsed/2-1)
 if(elapsed>=(page===5?8:14)&&(!window.speechSynthesis?.speaking||elapsed>35)){if(page===5&&slide<scenes.length-1){slide++;draw()}else go(page+1)}else timer=setTimeout(step,1000)}
 timer=setTimeout(step,1000)
 }
}
function readPage(){manual();speak(main.dataset.voice)}
function compare(x){$('.pic .pic').style.clipPath='inset(0 0 0 '+(100-x)+'%)';$('input').value=x}
function gallery(i){manual();slide=i;draw()}
const names=['全网','山间站','城区站','海滨站'], warnings=new Set()
function toggleAlarm(){manual();if(!station)station=1;if(warnings.has(station))warnings.delete(station);else warnings.add(station);monitor()}
function monitor(){
 const i=station,alarm=warnings.has(i),desc=['点地图上的站名，看看那里的设备。','山里的变压器，正在给村镇送电。','这一排蓝色的柜子，守着街坊家里的灯。','海风吹过，瓷瓶把导线和支架隔开。'][i]
 const status=['','变压器温度偏高','二号柜门未关','监测信号中断'][i]
 const nodes=[[25,20],[75,40],[26,62]]
 $('#map').innerHTML='<div class="scene" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100+'%">'+(i?'<span class="pin '+(alarm?'alert':'')+'" style="top:'+[0,64,72,42][i]+'%;left:'+[0,49,39,50][i]+'%">'+(alarm?'!':'✓')+'</span>':nodes.map(([x,y],k)=>'<button class="marker '+(warnings.has(k+1)?'alert':'')+'" style="left:'+x+'%;top:'+y+'%" onclick="selectStation('+(k+1)+')">'+names[k+1]+(warnings.has(k+1)?' !':'')+'</button>').join(''))+'</div>'
 $('#station').innerHTML=row(names,'selectStation',i)+'<div class="panel" aria-live="polite"><small>'+(i?'集控画面 · '+names[i]:'电网调度 · 三站总览')+'</small><p>'+desc+'</p><strong class="'+((i?alarm:warnings.size)?'warn':'good')+'">'+(i?(alarm?status:'设备正常'):(warnings.size?[...warnings].map(k=>names[k]).join('、')+' 有提醒':'三个站都正常'))+'</strong><br>'+btn(!i&&warnings.size?'查看提醒':alarm?'模拟恢复正常':'模拟设备异常',!i&&warnings.size?'selectStation([...warnings][0])':'toggleAlarm()',true)+'</div>'
}
function selectStation(i){manual();station=i;monitor()}
function light(n){
 if(n===4)lights=new Set([0,1,2,3]);else if(n===5)lights.clear();else if(n!=null)lights.add(n)
 document.querySelectorAll('.district').forEach((el,i)=>{el.style.setProperty('--delay',n===4?i*.35+'s':'0s');el.setAttribute('aria-pressed',lights.has(i))})
 $('#lights').innerHTML='<nav>'+btn('一键点亮万家灯火','manual();light(4)',true)+btn('重来','manual();light(5)')+'</nav>'+'<p aria-live="polite">'+(lights.size===4?'爷爷，您看，整座城都亮了！':'已点亮 '+lights.size+' / 4')+'</p>'
}
function choose(i){manual();mode=i;draw()}
function listen(){
 manual();const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R||/MicroMessenger/i.test(navigator.userAgent)){$('#hint').textContent='请轻点输入框，再按手机键盘上的麦克风说话。';return}
 mic=new R();mic.lang='zh-CN';const box=$('textarea'),hint=$('#hint')
 mic.onresult=e=>{box.value=e.results[0][0].transcript;hint.textContent='确认文字后，点开始体验。'}
 mic.onerror=()=>hint.textContent='没听清，请用键盘输入或再试一次。'
 hint.textContent='正在听，请说话…';mic.start()
}
function send(){
 manual()
 const q=$('textarea').value.trim()||$('textarea').placeholder,o=$('output')
 if(mode===2)o.replaceChildren(paint(q))
 else{
 const t=mode?poem(q):answer(q)
 o.textContent=t
 const b=document.createElement('button');b.textContent='听一听';b.onclick=()=>speak(t);o.append(document.createElement('br'),b)
 }
 o.scrollIntoView({block:'nearest'})
}
go(location.hash==='#lights'?3:location.hash==='#ai'?4:0)
