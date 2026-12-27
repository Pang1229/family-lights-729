// Character n-gram nearest-neighbour intent classifier. All inference stays on device.
const lessons=[
['月亮 月牙 月相 月亮为什么变弯 阴晴圆缺','月亮一直是圆球。太阳照亮它的一半，它绕着地球走，我们能看到的亮面就有时多、有时少。拿手电照着一个球，换个位置看，就能试出来。'],
['彩虹 雨后七色光 彩虹颜色','雨后的水滴就像许多小棱镜。阳光穿过水滴，又在里面反射，各种颜色分开了。背对太阳，朝有雨的方向看，就可能遇见彩虹。'],
['电网 调度 变电站 电从哪里来 输电 万家灯火','发电厂发出的电，沿着线路经过变电站，送到家门口。调度员像交通指挥员，随时看着哪里需要更多电。'],
['风电 风车 风力发电 风机 风怎么发电','风推动叶片旋转，叶片带动发电机，把转动的能量变成电能。风小时发的电少，调度员就要安排别的电源来补。'],
['四季 春夏秋冬 夏天热 冬天冷 季节','地球斜着身子绕太阳转。北半球朝向太阳时，白天更长，阳光照得更直，我们就迎来夏天。半年后，情况正好相反。'],
['人工智能 AI ai 机器人 机器学习 你是谁','我是个装在网页里的小助手。我把您的问题拆成字和词，和学过的例子比一比，再找最接近的答案。遇到没学过的内容，我也会答不上来。'],
['你好 您好 早上好 晚上好','爷爷好！咱们先看天上的月亮，还是聊聊山上的大风车？'],
['太阳能 光伏 阳光发电 太阳能板','阳光照到太阳能板上，里面的材料能把光能变成电能。白天多发的电，还可以存进电池，留到晚间使用。'],
['天空蓝 蓝天 天空为什么是蓝色','太阳光里有好几种颜色。蓝光经过空气时更容易散向四面八方，所以晴天抬头看，天空就显得蓝了。']]
function features(s){
 let m=new Set()
 for(let w of s.toLowerCase().split(/[^a-z一-龥]+/))for(let i=0;i<w.length;i++)for(let n=1;n<=3&&n+i<=w.length;n++)m.add(w.slice(i,i+n))
 return m
}
const examples=lessons.flatMap(([terms,t])=>terms.split(' ').map(w=>[features(w),t]))
function answer(q){
 const v=features(q);let best=0,result='这个问题我还没学会。您可以试试问“风车怎么发电？”或“雨后为什么有彩虹？”'
 for(const [f,t] of examples){
 let score=0
 for(const w of f)if(v.has(w))score+=w.length*w.length
 score/=Math.sqrt(f.size)
 if(score>best&&score>=2.4){result=t;best=score}
 }
 return result
}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function poem(q){
 const theme=/雪|冬|寒/.test(q)?['冬雪','飞雪','寒梅','银装','炉边']: /春|花|柳/.test(q)?['春日','新柳','桃花','春风','溪边']:/灯|电|夜/.test(q)?['灯火','灯火','星光','长街','窗前']:['故乡','暮色','炊烟','乡音','桥边']
 const [title,a,b,c,d]=theme
 return '《'+title+'》\n'+a+pick(['轻轻','悄然','悠悠'])+'入小窗，\n'+b+pick(['点点','隐隐','依旧'])+'映清江。\n'+d+pick(['又听','忽闻','笑说'])+'儿时事，\n'+pick(['一盏清茶','半壶老酒','三分笑意'])+'话故乡。'
}
function paint(q){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=640;canvas.setAttribute('aria-label',q)
 const c=canvas.getContext('2d'),night=/夜|月|星/.test(q),snow=/雪|冬/.test(q),sunset=/落日|夕阳|黄昏/.test(q)
 let g=c.createLinearGradient(0,0,0,640)
 ;(night?['#091937','#486993','#132944']:sunset?['#705580','#ffb46c','#984944']:['#78bacb','#ffedd2','#357979']).forEach((v,i)=>g.addColorStop(i/2,v))
 c.fillStyle=g;c.fillRect(0,0,900,640)
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 if(night)for(let i=0;i<100;i++)dot(Math.random()*900,Math.random()*260,Math.random()*2,'#fff4cf')
 dot(580+Math.random()*180,135,55,sunset?'#ff693b':'#ffefc2')
 for(let n=0;n<4;n++){
 c.fillStyle=['#9aaeb6','#618895','#376975','#163f4c'][n];c.beginPath();c.moveTo(0,385+n*20)
 for(let x=0;x<=940;x+=20)c.lineTo(x,234+n*54+60*Math.sin(x/84+n*3)+Math.random()*22)
 c.lineTo(940,385+n*20);c.fill()
 }
 for(let i=0;i<180;i++){c.fillStyle='#ffedbf55';c.fillRect(Math.random()*900,450+Math.random()*190,Math.random()*75,2)}
 if(/村|家|房|屋|镇/.test(q))for(let i=0;i<6;i++){
 const x=30+i*82,y=395+Math.random()*36;c.fillStyle='#e3c6a2';c.fillRect(x,y,73,46)
 c.fillStyle='#1c2936';c.beginPath();c.moveTo(x-10,y);c.lineTo(x+36,y-32);c.lineTo(x+83,y);c.fill()
 c.fillStyle='#ffbd42';c.fillRect(x+18,y+12,18,21)
 }
 if(snow)for(let i=0;i<600;i++)dot(Math.random()*900,Math.random()*640,Math.random()*4,'#ffffffcc')
 return canvas
}
