// 이미지 파일명은 한글·특수문자가 포함되어도 안전하게 경로로 변환합니다.
const asset = (name) => {
 const interactionImage=/^img_(?:0[1-9]|[1-3]\d|4[0-2]|44)\.png$/.test(name);
 const path=interactionImage?`인터랙션 에셋/${name}`:name;
 return `assets/${path.split('/').map(encodeURIComponent).join('/')}`;
};
const cloudsRoot=document.querySelector('#clouds');
const starsRoot=document.querySelector('#stars');
const petalsRoot=document.querySelector('#petals');
const stage=document.querySelector('#stage');

// 구름은 시작 위치와 투명도를 데이터로 관리해 화면 크기에 맞춰 이동시킵니다.
const cloudData=[
 ['img_39.png','left',-3,58,0.56],['img_09.png','left',-4,54,0.64],['img_12.png','left',-2,38,0.72],['img_07.png','left',-2,23,0.82],
 ['img_14.png','right',-4,32,0.57],['img_11.png','right',-4,52,0.62],['img_13.png','right',-3,47,0.69],['img_25.png','right',-4,25,0.78],['img_30.png','right',-3,65,0.88]
];
const cloudEls=[];
cloudData.forEach(([file,side,offset,top,opacity])=>{
 const img=document.createElement('img');
 const persistent=file==='img_07.png'||file==='img_30.png';
 img.className=persistent?'cloud color-mist':'cloud';
 img.src=asset(file);img.alt='';img.dataset.side=side;img.dataset.baseOpacity=opacity;
 img.dataset.persistent=String(persistent);
 img.style.top=top+'%';
 img.style.width=({'img_39.png':'60.6vw','img_09.png':'60.6vw','img_12.png':'39.2vw','img_07.png':'23.3vw','img_14.png':'65.1vw','img_11.png':'65.1vw','img_13.png':'60.6vw','img_25.png':'69.6vw','img_30.png':'25.1vw'})[file];
 img.style[side]=offset+'vw';img.style.opacity=opacity;
 cloudsRoot.appendChild(img);cloudEls.push(img)
});

// 별의 좌표와 크기를 고정해 밤하늘에 자연스러운 깊이를 만듭니다.
const starData=[['img_24.png',8,22],['img_10.png',22,17],['img_20.png',35,31],['img_21.png',15,44],['img_24.png',29,76],['img_20.png',42,19],['img_02.png',76,18],['img_37.png',88,30],['img_01.png',70,42],['img_02.png',82,72],['img_37.png',94,57],['img_01.png',61,24],['img_10.png',37,61],['img_37.png',65,82]];
starData.forEach(([file,x,y],i)=>{const img=document.createElement('img');img.className='star';img.src=asset(file);img.alt='';img.style.left=x+'%';img.style.top=y+'%';img.style.width=(7+(i%3)*2)+'px';img.style.animationDelay=i*.29+'s';starsRoot.appendChild(img)});

// 꽃은 각 나무 요소 내부에 배치해 가지의 흔들림을 함께 따라가게 합니다.
const flowerData=[
 ['img_35.png','left',42,60,6.0],['img_28.png','left',68,35,9.5],['img_19.png','left',63,70,7.0],['img_31.png','left',95,57,9.0],
 ['img_15.png','left',77,81,4.5],['img_36.png','left',56,92,4.0],['img_05.png','left',93,97,4.2],['img_40.png','left',92,20,10.0],
 ['img_33.png','left',76,62,4.0],
 ['img_26.png','right',31,44,8.0],['img_29.png','right',49,35,7.0],['img_18.png','right',40,65,3.6],
 ['img_32.png','right',50,75,4.5],['img_06.png','right',62,98,7.0],['img_34.png','right',17,52,5.0],
 ['img_22.png','right',15,88,7.5],['img_33.png','right',42,94,4.0],['img_04.png','right',63,65,10.0],
 ['img_36.png','right',78,67,4.4],['img_05.png','right',82,37,4.0]
];
flowerData.forEach(([file,side,x,y,w],i)=>{
 const anchor=document.createElement('div');anchor.className='flower-anchor';
 anchor.style.left=x+'%';anchor.style.top=y+'%';anchor.style.setProperty('--branch-delay', side==='left'?'0s':'-2s');
 const img=document.createElement('img');img.className='flower';img.src=asset(file);img.alt='';
 img.style.width=w+'vw';img.dataset.side=side;
 img.style.setProperty('--sway-delay',`${i*.13}s`);
 anchor.appendChild(img);
 document.querySelector(`.tree-${side}`).appendChild(anchor);
});
const petalFiles=['img_23.png','img_08.png','img_44.png'];

const petalCount=13;
const petalCycle=8.4;
const petalZones=[5,14,23,31,40,48,57,66,74,83,92];
const petalEls=[];
const petalResetters=new WeakMap();
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));

// 꽃잎을 한곳에서 생성해 낙하·클릭·던지기 후에도 같은 수를 유지합니다.
function createPetal(i,delay=-(i*petalCycle/petalCount)){
 const img=document.createElement('img');
 img.className='petal';img.src=asset(petalFiles[i%petalFiles.length]);img.alt='';
 img.draggable=false;
 img.dataset.petalIndex=String(i);
 img.style.width='clamp(14px,1.6vw,26px)';
 const zoneIndex=(i*7)%petalZones.length;
 img.style.left=(petalZones[zoneIndex]+((i*11)%5)-2)+'%';
 const duration=6.4+(i%6)*1.15;
 img.style.setProperty('--duration',duration+'s');
 img.style.setProperty('--delay',`${delay}s`);
 const baseDrift=(i%2?1:-1)*(28+(i%5)*13);
 img.dataset.baseDrift=String(baseDrift);
 img.style.setProperty('--wind','0px');
 img.style.setProperty('--drift',baseDrift+'px');
 img.style.setProperty('--spin',(i%2?1:-1)*(180+(i%4)*90)+'deg');
 let replaced=false;
 const replacePetal=()=>{
  if(replaced||!img.isConnected) return;
  replaced=true;
  const replacement=createPetal(i,0);
  img.replaceWith(replacement);
  petalEls[i]=replacement;
 };
 petalResetters.set(img,replacePetal);
 img.addEventListener('animationend',event=>{
  if(event.animationName!=='petal-pop'&&event.animationName!=='petal-toss') return;
  replacePetal();
 });
 petalsRoot.appendChild(img);
 return img;
}
for(let i=0;i<petalCount;i++) petalEls.push(createPetal(i));

// 포인터가 실제로 닿은 꽃잎에만 낮은 감도의 바람을 적용합니다.
let previousPointerX=null;
stage.addEventListener('pointermove',event=>{
 const deltaX=previousPointerX===null?0:event.clientX-previousPointerX;
 previousPointerX=event.clientX;
 const touchedElement=document.elementFromPoint(event.clientX,event.clientY);
 const touchedPetal=touchedElement instanceof Element?touchedElement.closest('.petal'):null;
 for(const petal of petalEls){
  const wind=petal===touchedPetal&&!petal.classList.contains('dragging')?clamp(deltaX*.18,-12,12):0;
  petal.style.setProperty('--wind',`${wind}px`);
 }
});
stage.addEventListener('pointerleave',()=>{
 previousPointerX=null;
 for(const petal of petalEls) petal.style.setProperty('--wind','0px');
});

// 짧은 좌클릭은 기존 팡 효과로, 길게 누른 제스처는 꽃잎 던지기로 분리합니다.
const longPressDelay=240;
const dragStartTolerance=9;
let activePetalGesture=null;
petalsRoot.addEventListener('pointerdown',event=>{
 if(event.button!==0||!(event.target instanceof Element)) return;
 const petal=event.target.closest('.petal');
 if(!petal||petal.classList.contains('popping')||petal.classList.contains('tossing')) return;

 const gesture={
  petal,
  pointerId:event.pointerId,
  startX:event.clientX,
  startY:event.clientY,
  x:event.clientX,
  y:event.clientY,
  lastX:event.clientX,
  lastY:event.clientY,
  lastTime:performance.now(),
  velocityX:0,
  velocityY:0,
  dragging:false,
  timer:0
 };
 activePetalGesture=gesture;
 gesture.timer=window.setTimeout(()=>{
  if(activePetalGesture!==gesture||!petal.isConnected) return;
  gesture.dragging=true;
  petal.classList.add('dragging');
  petal.style.animationDelay='0s';
  petal.style.left=`${gesture.x-petalsRoot.getBoundingClientRect().left}px`;
  petal.style.top=`${gesture.y-petalsRoot.getBoundingClientRect().top}px`;
 },longPressDelay);
});

window.addEventListener('pointermove',event=>{
 const gesture=activePetalGesture;
 if(!gesture||event.pointerId!==gesture.pointerId) return;
 gesture.x=event.clientX;
 gesture.y=event.clientY;
 const moved=Math.hypot(gesture.x-gesture.startX,gesture.y-gesture.startY);
 if(!gesture.dragging&&moved>dragStartTolerance){
  window.clearTimeout(gesture.timer);
  activePetalGesture=null;
  return;
 }
 if(!gesture.dragging) return;

 const now=performance.now();
 const elapsed=Math.max(1,now-gesture.lastTime);
 gesture.velocityX=clamp((gesture.x-gesture.lastX)/elapsed,-1.8,1.8);
 gesture.velocityY=clamp((gesture.y-gesture.lastY)/elapsed,-1.8,1.8);
 gesture.lastX=gesture.x;
 gesture.lastY=gesture.y;
 gesture.lastTime=now;
 gesture.petal.style.left=`${gesture.x-petalsRoot.getBoundingClientRect().left}px`;
 gesture.petal.style.top=`${gesture.y-petalsRoot.getBoundingClientRect().top}px`;
});

window.addEventListener('pointerup',event=>{
 const gesture=activePetalGesture;
 if(!gesture||event.pointerId!==gesture.pointerId) return;
 window.clearTimeout(gesture.timer);
 activePetalGesture=null;
 if(!gesture.dragging) return;

 const petal=gesture.petal;
 petal.dataset.suppressClick='true';
 window.setTimeout(()=>delete petal.dataset.suppressClick,500);
 petal.classList.remove('dragging');
 petal.classList.add('tossing');
 petal.style.setProperty('--throw-x',`${clamp(gesture.velocityX*150,-220,220)}px`);
 petal.style.setProperty('--throw-y',`${clamp(gesture.velocityY*150-55,-220,180)}px`);
 window.setTimeout(()=>{
  const resetPetal=petalResetters.get(petal);
  if(resetPetal) resetPetal();
 },900);
});

window.addEventListener('pointercancel',event=>{
 const gesture=activePetalGesture;
 if(!gesture||event.pointerId!==gesture.pointerId) return;
 window.clearTimeout(gesture.timer);
 if(gesture.dragging){
  const resetPetal=petalResetters.get(gesture.petal);
  if(resetPetal) resetPetal();
 }
 activePetalGesture=null;
});

// 짧은 클릭은 꽃잎을 터뜨리고 입자와 원형 빛을 만든 뒤 다시 낙하에 합류시킵니다.
petalsRoot.addEventListener('click',event=>{
 const target=event.target;
 if(!(target instanceof Element)) return;
 const petal=target.closest('.petal');
 if(petal?.dataset.suppressClick){
  delete petal.dataset.suppressClick;
  event.preventDefault();
  return;
 }
 if(!petal||petal.classList.contains('popping')) return;
 event.preventDefault();
 const transform=getComputedStyle(petal).transform;
 petal.style.setProperty('--pop-from',transform==='none'?'translate3d(0,0,0)':transform);
 petal.classList.add('popping');
 window.setTimeout(()=>{
  const resetPetal=petalResetters.get(petal);
  if(resetPetal) resetPetal();
 },700);

 const stageBounds=stage.getBoundingClientRect();
 const burst=document.createElement('span');
 burst.className='petal-burst';
 burst.style.left=`${event.clientX-stageBounds.left}px`;
 burst.style.top=`${event.clientY-stageBounds.top}px`;
 for(let i=0;i<8;i++){
  const particle=document.createElement('span');
  const angle=(Math.PI*2*i)/8;
  particle.className='petal-burst-particle';
  particle.style.setProperty('--burst-x',`${Math.cos(angle)*34}px`);
  particle.style.setProperty('--burst-y',`${Math.sin(angle)*34}px`);
  burst.appendChild(particle);
 }
 petalsRoot.appendChild(burst);
 let burstRemoved=false;
 const removeBurst=()=>{
  if(burstRemoved) return;
  burstRemoved=true;
  burst.remove();
 };
 burst.addEventListener('animationend',removeBurst,{once:true});
 window.setTimeout(removeBurst,700);
});

// 애니메이션 프레임마다 구름 이동과 안개처럼 사라지는 효과를 갱신합니다.
let cloudProgress=0;
let cloudStartTime=null;
// 투명도가 높은 구름부터 짧은 간격으로 연속해서 이동하고 페이드아웃합니다.
const cloudDuration=4000;
const sortedClouds=[...cloudEls].sort((a,b)=>Number(a.dataset.baseOpacity)-Number(b.dataset.baseOpacity));
const cloudOrder=new Map(sortedClouds.map((el,i)=>[el,i]));
function paintClouds(){
 cloudEls.forEach((el,i)=>{
  const order=cloudOrder.get(el) ?? i;
  const delay=order*0.085;
  const local=clamp((cloudProgress-delay)/(0.96-delay));
  const side=el.dataset.side==='left'?-1:1;
  if(el.dataset.persistent==='true'){
   el.style.opacity=String(Number(el.dataset.baseOpacity));
   el.style.filter='blur(3px)';
   return;
  }
  const width=el.getBoundingClientRect().width||window.innerWidth*.4;
  const eased=local*local*(3-2*local);
  const distance=(window.innerWidth*1.12+width)*eased;
  const lift=Math.sin(local*Math.PI)*window.innerHeight*.018;
  el.style.transform=`translate3d(${side*distance}px,${(i%2?1:-1)*lift}px,0)`;
  const fade=clamp(local/0.72);
  const fadeEase=fade*fade*(3-2*fade);
  el.style.opacity=String(Number(el.dataset.baseOpacity)*(1-fadeEase));
  el.style.filter=`blur(${fadeEase*5}px)`;
 });
 stage.querySelector('.scene-camera').style.setProperty('--camera-zoom',String(1+cloudProgress*.116));
 stage.querySelector('.moon').style.setProperty('--reveal-scale',String(.86+cloudProgress*.1150));
 stage.querySelectorAll('.tree').forEach(tree=>{
  tree.style.setProperty('--reveal-scale',String(.91+cloudProgress*.138));
 });
 stage.classList.toggle('clouds-cleared',cloudProgress>=1);
}

let transitionInProgress=false;
function runDoorTransition(showHome){
 if(transitionInProgress) return;
 transitionInProgress=true;
 if(showHome) navigateHome('home');
 document.body.classList.add('transition-started');
 stage.classList.remove('doors-closing','doors-closed','doors-opening');
 stage.classList.add('doors-visible');

 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  stage.classList.add('doors-closing');
 }));
 window.setTimeout(()=>{
  stage.classList.add('doors-closed');
  stage.classList.toggle('main-screen-shown',showHome);
  document.body.classList.toggle('main-screen-shown',showHome);
 },1200);
 window.setTimeout(()=>{
  if(!showHome) restartCloudReveal();
  stage.classList.add('doors-opening');
 },1900);
 window.setTimeout(()=>{
  stage.classList.remove('doors-visible','doors-closing','doors-closed','doors-opening');
  document.body.classList.remove('transition-started');
  transitionInProgress=false;
 },3100);
}

document.querySelector('#moon').addEventListener('click',()=>runDoorTransition(true));
document.querySelector('#homeLogoButton').addEventListener('click',()=>runDoorTransition(false));
document.querySelector('#introHomeButton').addEventListener('click',()=>{
 if(stage.classList.contains('main-screen-shown')) runDoorTransition(false);
});

const homeScreen=document.querySelector('#homeScreen');
const homeHeader=document.querySelector('.home-header');
const initialHistoryState=window.history.state;
window.history.replaceState({
 ...(initialHistoryState&&typeof initialHistoryState==='object'?initialHistoryState:{}),
 bokjakView:{view:homeScreen.dataset.view,characterId:'rabbit'}
},'');
const profileArtElement=document.querySelector('#profileArt');
const profileTiltArea=document.querySelector('.rabbit-view');
function resetImageTilt(image){
 if(!image) return;
 image.style.removeProperty('--profile-tilt-x');
 image.style.removeProperty('--profile-tilt-y');
}
function updateImageTilt(image,bounds,event,maxTilt){
 const x=clamp((event.clientX-bounds.left)/bounds.width);
 const y=clamp((event.clientY-bounds.top)/bounds.height);
 image.style.setProperty('--profile-tilt-x',`${(0.5-y)*maxTilt*2}deg`);
 image.style.setProperty('--profile-tilt-y',`${(x-0.5)*maxTilt*2}deg`);
}
document.addEventListener('pointermove',event=>{
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const profileImage=profileArtElement.querySelector('img');
 const profileBounds=profileArtElement.getBoundingClientRect();
 const tiltAreaBounds=profileTiltArea.getBoundingClientRect();
 const pointerInsideTiltArea=event.clientX>=tiltAreaBounds.left&&event.clientX<=tiltAreaBounds.right
  &&event.clientY>=tiltAreaBounds.top&&event.clientY<=tiltAreaBounds.bottom;
 if(profileImage&&profileBounds.width&&profileBounds.height&&tiltAreaBounds.width&&tiltAreaBounds.height&&pointerInsideTiltArea){
  const horizontalOffset=(event.clientX-(profileBounds.left+profileBounds.width/2))/(tiltAreaBounds.width/2);
  const verticalOffset=(event.clientY-(profileBounds.top+profileBounds.height/2))/(tiltAreaBounds.height/2);
  profileImage.style.setProperty('--profile-tilt-x',`${-clamp(verticalOffset,-1,1)*32}deg`);
  profileImage.style.setProperty('--profile-tilt-y',`${clamp(horizontalOffset,-1,1)*32}deg`);
 }else{
  resetImageTilt(profileImage);
 }
 const card=event.target instanceof Element?event.target.closest('.friend-card'):null;
 const cardImage=card?.querySelector('img');
 if(cardImage){
  const cardBounds=card.getBoundingClientRect();
  updateImageTilt(cardImage,cardBounds,event,10);
 }
});
document.addEventListener('pointerout',event=>{
 const card=event.target instanceof Element?event.target.closest('.friend-card'):null;
 if(card&&!card.contains(event.relatedTarget)) resetImageTilt(card.querySelector('img'));
});
function isCharacterImage(target){
 return target instanceof HTMLImageElement&&(
  target.closest('.friend-card, .profile-art')||
  target.src.startsWith(new URL(asset('동물/'),document.baseURI).href)
 );
}
document.addEventListener('contextmenu',event=>{
 const target=event.target;
 const moonBounds=document.querySelector('.characters-moon').getBoundingClientRect();
 const onCharacterMoon=target instanceof Element&&target.closest('.characters-view')
  &&event.clientX>=moonBounds.left&&event.clientX<=moonBounds.right
  &&event.clientY>=moonBounds.top&&event.clientY<=moonBounds.bottom;
 if(isCharacterImage(target)||(target instanceof Element&&target.closest('#moon'))||onCharacterMoon) event.preventDefault();
});
document.addEventListener('dragstart',event=>{
 if(isCharacterImage(event.target)||(event.target instanceof Element&&event.target.closest('#moon, .characters-moon, .best-falling-friend'))) event.preventDefault();
});
const characters=[
 {id:'rat',animal:'쥐',name:'쥐랄이',symbol:'鼠',year:2020,headline:'치즈 한 조각에도 세상 누구보다 진심인 쥐랄이.',description:'오늘도 소중한 치즈를 두 손으로 꼭 쥔 채 씩씩거리지만, 당신 몫의 작은 한 조각만큼은 몰래 남겨두고 있답니다.',art:asset('동물/쥐섀키 1.png'),cardImage:asset('동물/쥐섀키 1.png')},
 {id:'ox',animal:'소',name:'추한우',symbol:'牛',year:2021,headline:'천천히 가도 행운은 도착한다!',description:'느리지만 든든한 행운은 한우가 안전하게 배송해요. 물론 배달이 끝나면 간식부터 먹으러 간답니다.',art:asset('동물/추한우_이불 1.png')},
 {id:'tiger',animal:'호랑이',name:'호범식',symbol:'虎',year:2022,headline:'호루라기 소리와 반듯하게 줄 선 모습을 세상에서 가장 좋아하는 호범식.',description:'오늘도 호루라기를 목에 걸고 마을을 순찰하며, 당신의 하루에도 질서 있게 착착 행운이 찾아오기를 바라고 있습니다.',art:asset('동물/호랑이 1.png'),cardImage:asset('동물/호랑이 1.png')},
 {id:'rabbit',animal:'토끼',name:'당근철',symbol:'兔',year:2023,headline:'당근을 아주 많이, 어쩌면 자신의 보드랗고 쫑긋한 귀보다도 사랑하는 근철이.',description:'오늘도 근철이는 당근 하나를 발견해 그 속에 담긴 따스함을 당신과 나누고 싶어 합니다.',art:asset('동물/토끼_보따리 1.png')},
 {id:'dragon',animal:'용',name:'광철이',symbol:'龍',year:2024,headline:'활활 타오르는 불꽃처럼 화끈한 마음을 가진 동네 대장 광철이.',description:'오늘도 자기만큼이나 뜨거운 작은 불씨를 당신에게 건네며, 추운 날에도 마음만큼은 따뜻하기를 바라고 있습니다.',art:asset('동물/용 1.png'),cardImage:asset('동물/용 1.png')},
 {id:'snake',animal:'뱀',name:'낼름이',symbol:'蛇',year:2025,headline:'세상 모든 것이 궁금해서 눈보다 혀가 먼저 움직이는 호기심쟁이 낼름이.',description:'오늘도 달콤한 막대사탕을 낼름거리며, 당신에게도 달콤하고 신기한 일들이 가득 찾아오기를 바라고 있습니다.',art:asset('동물/뱀 1.png'),cardImage:asset('동물/뱀 1.png')},
 {id:'horse',animal:'말',name:'김말숙',symbol:'馬',year:2026,headline:'사과 한 알과 동네 소식이라면 하루 종일 씹고 또 씹을 수 있는 김말숙.',description:'오늘도 아삭한 사과를 한입 베어 물고 당신을 찾아와, 세상에서 가장 달콤하고 복작복작한 이야기를 한가득 들려줍니다.',art:asset('동물/말_꽃 1.png')},
 {id:'goat',animal:'양',name:'뭉게',symbol:'羊',year:2015,headline:'폭신폭신한 구름이라면 자기 몸보다도 꼭 끌어안고 싶은 뭉게.',description:'오늘도 몽실몽실 구름 한 조각을 베개 삼아 꾸벅꾸벅 졸면서, 당신의 하루에도 보송보송한 행복이 내려앉기를 꿈꿉니다.',art:asset('동물/양 1.png'),cardImage:asset('동물/양 1.png')},
 {id:'monkey',animal:'원숭이',name:'숭민이',symbol:'猴',year:2016,headline:'노란 바나나와 장난칠 궁리만 있다면 하루도 심심할 틈이 없는 숭민이.',description:'오늘도 바나나 껍질을 들고 수상한 미소를 지으며, 당신에게 웃음이 빵 터지는 작은 행운을 배달할 준비를 하고 있습니다.',art:asset('동물/숭이 1.png'),cardImage:asset('동물/숭이 1.png')},
 {id:'rooster',animal:'닭',name:'사우르스',symbol:'雞',year:2017,headline:'알을 소중히 품는 일이라면 누구보다 성실한 사우르스.',description:'오늘도 사우르스는 작은 알 하나를 꼬옥 품에 안고, 당신의 하루에도 포근한 행운이 깃들기를 바라고 있습니다.',art:asset('동물/닭 1.png'),cardImage:asset('동물/닭 1.png')},
 {id:'dog',animal:'개',name:'오멍석',symbol:'狗',year:2018,headline:'뼈다귀보다 이웃에게 참견하는 일을, 아니 관심을 나누는 일을 더 좋아하는 오멍석.',description:'오늘도 오멍석은 뼈다귀 하나를 들고 당신에게 성큼성큼 다가와, 처음 만난 사이도 오래된 친구처럼 따뜻하게 맞이합니다.',art:asset('동물/개 1.png'),cardImage:asset('동물/개 1.png')},
 {id:'pig',animal:'돼지',name:'마구머거스',symbol:'豬',year:2019,headline:'맛있는 음식이라면 배가 빵빵해져도 포기할 수 없는 먹보 마구머거스.',description:'오늘도 달콤한 도넛 하나를 품에 안고 오물오물 행복을 즐기며, 당신의 하루에도 맛있는 행복이 가득하기를 바라고 있습니다.',art:asset('동물/돼지 1.png'),cardImage:asset('동물/돼지 1.png')}
];
characters.forEach(character=>{
 if(!character.cardImage) return;
 const card=document.querySelector(`.friend-card[data-character="${character.id}"]`);
 const seal=card?.querySelector('.friend-seal');
 if(!seal) return;
 const image=document.createElement('img');
 image.src=character.cardImage;
 image.alt='';
 seal.replaceChildren(image);
});
const profileRainItems={
 ox:asset('소품 에셋/짚 1.png'),
 rooster:asset('소품 에셋/계란 1.png'),
 dog:asset('소품 에셋/개껌 1.png'),
 rat:asset('소품 에셋/치즈 1.png'),
 snake:asset('소품 에셋/사탕 1.png'),
 goat:asset('소품 에셋/솜 1.png'),
 dragon:asset('소품 에셋/여의주 1.png'),
 horse:asset('소품 에셋/사과 1.png'),
 rabbit:asset('소품 에셋/당근img_1.png'),
 pig:asset('소품 에셋/햄버거 1.png'),
 monkey:asset('소품 에셋/바나나 1.png'),
 tiger:asset('소품 에셋/젤리발바닥 1.png')
};
const profileGoldenItems={
 ox:asset('황금 소품/황금 소품/복작_금짚 1.png'),
 rooster:asset('황금 소품/황금 소품/복작_금알 1.png'),
 dog:asset('황금 소품/황금 소품/복작_뼉따구 1.png'),
 rat:asset('황금 소품/황금 소품/복작_금치즈 1.png'),
 snake:asset('황금 소품/황금 소품/복작_금딸기 1.png'),
 goat:asset('황금 소품/황금 소품/복작_금털 1.png'),
 dragon:asset('황금 소품/황금 소품/복작_금여의주 1.png'),
 horse:asset('황금 소품/황금 소품/복작_금사과 1.png'),
 rabbit:asset('황금 소품/황금 소품/복작_금당근 1.png'),
 pig:asset('황금 소품/황금 소품/복작_금버거 1.png'),
 monkey:asset('황금 소품/황금 소품/복작_금바나나 1.png'),
 tiger:asset('황금 소품/황금 소품/복작_금발 1.png')
};
const profileRain=document.querySelector('#profileItemRain');
const profilePropSequence=new Map();
const profileItemLayouts={
 ox:[[34,5,14,0,-12,34],[50,6,16,0,8,50],[66,5,14,0,-6,66]],
 rat:[[7,3,26,6,-8,6],[23,7,13,0,12,10],[74,5,21,4,7,70]],
 tiger:[[12,4,6,0,-18,6],[22,6,6,0,12,16],[32,4,6,0,-10,26]],
 dragon:[[9,4,23,5,-8,8],[22,8,12,0,14,11],[74,5,20,4,-12,70]],
 snake:[[5,3,26,6,12,4],[19,10,13,0,-10,10],[74,4,22,4,8,70]],
 horse:[[11,3,25,6,-14,9],[26,7,13,0,10,12],[74,5,20,4,-8,70]],
 goat:[[4,10,10,0,-12,4],[17,8,9,0,10,17],[74,12,10,0,14,70]],
 monkey:[[8,3,25,6,-10,6],[25,8,12,0,15,11],[74,4,21,4,-12,70]],
 rooster:[[12,4,26,0,0,8],[22,8,12,0,0,11],[74,4,21,0,0,70]],
 dog:[[6,5,25,6,12,5],[22,11,13,0,-14,11],[74,3,23,4,9,70]],
 pig:[[10,3,27,6,-12,8],[27,8,13,0,10,12],[74,4,21,4,-8,70]],
 rabbit:[[7,4,24,5,-10,6],[22,10,12,0,8,10],[72,4,21,4,-12,68]]
};
Object.entries(profileRainItems).forEach(([characterId,src])=>{
 for(let index=0;index<3;index++){
  const image=document.createElement('img');
  image.className=`profile-falling-item profile-falling-item-${index+1}`;
  image.dataset.character=characterId;
  image.src=src;
  image.alt='';
  image.draggable=false;
  const [left,bottom,width,blur,rotation,mobileLeft]=profileItemLayouts[characterId][index];
  const isBackgroundProp=Boolean(blur)&&characterId!=='rabbit';
  const displayWidth=isBackgroundProp?width*.58:width;
  image.style.setProperty('--item-left',`${left}%`);
  image.style.setProperty('--item-mobile-left',`${mobileLeft}%`);
  image.style.setProperty('--item-bottom',`${characterId==='tiger'?2:blur?4:bottom+3}%`);
  image.style.setProperty('--item-width',`clamp(72px, ${displayWidth}vw, ${Math.round(displayWidth*13.66)}px)`);
  image.style.setProperty('--item-blur',`${blur}px`);
  image.style.setProperty('--item-rotation',`${rotation}deg`);
  image.style.setProperty('--item-shadow-y',`${blur?2:9}px`);
  image.style.setProperty('--item-shadow-blur',`${blur?3:10}px`);
  image.style.setProperty('--item-delay',`${index*.24}s`);
  image.style.setProperty('--item-duration',`${1.9+(index%2)*.2}s`);
  image.hidden=true;
  profileRain.append(image);
 }
});
const pageViews={
 home:document.querySelector('.home-hero'),
 characters:document.querySelector('.characters-view'),
 rabbit:document.querySelector('.rabbit-view'),
 goods:document.querySelector('.goods-view'),
 christmas:document.querySelector('#christmasCollection'),
 detail:document.querySelector('.goods-detail-view'),
 wishlist:document.querySelector('#wishlist'),
 cart:document.querySelector('#cart'),
 best:document.querySelector('.coming-view'),
 new:document.querySelector('.coming-view'),
};
const characterBestSky=document.querySelector('.character-best-sky');
characterBestSky.querySelectorAll('.best-falling-friend').forEach(friend=>{
 let drag=null;
 let offsetX=0;
 let offsetY=0;
 let bounceAnimation;
 let throwFrame=0;
 const bounce=()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  bounceAnimation?.cancel();
  bounceAnimation=friend.animate([
   {scale:'1'},
   {scale:'1.2 .8',offset:.2},
   {scale:'.85 1.18',offset:.45},
   {scale:'1.08 .94',offset:.7},
   {scale:'1'}
  ],{duration:500,easing:'ease-out'});
 };
 const wrapX=(left,stage)=>{
  if(!stage.width) return left;
  return stage.left+((left-stage.left)%stage.width+stage.width)%stage.width;
 };
 const restartFallFromMoon=()=>{
  friend.style.animation='none';
  void friend.offsetWidth;
  offsetX=0;
  offsetY=0;
  friend.style.removeProperty('translate');
  friend.style.removeProperty('rotate');
  friend.classList.remove('is-thrown');
  friend.style.removeProperty('animation');
 };
 const startThrow=(gesture,event)=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage=characterBestSky.getBoundingClientRect();
  const bounds=friend.getBoundingClientRect();
  const originX=bounds.left-offsetX;
  const originY=bounds.top-offsetY;
  const duration=Math.max(100,performance.now()-gesture.startedAt);
  const averageX=(event.clientX-gesture.x)*1000/duration;
  const averageY=(event.clientY-gesture.y)*1000/duration;
  const distanceY=event.clientY-gesture.y;
  let velocityX=clamp(gesture.velocityX*.18+averageX*.08,-280,280);
  let velocityY=clamp(gesture.velocityY*.18+averageY*.08,-220,180);
  if(distanceY>20) velocityY=Math.max(velocityY,80);
  if(distanceY<-20) velocityY=Math.min(velocityY,-80);
  friend.classList.add('is-thrown');
  let previousTime=performance.now();
  let rotation=0;
  const animateThrow=now=>{
   const delta=Math.min((now-previousTime)/1000,.032);
   previousTime=now;
   offsetX+=velocityX*delta;
   offsetY+=velocityY*delta;
   velocityX*=Math.exp(-1.5*delta);
   velocityY*=Math.exp(-.65*delta);
   velocityY+=60*delta;
   rotation+=velocityX*delta*.05;
   offsetX=wrapX(originX+offsetX,stage)-originX;
   friend.style.translate=`${offsetX}px ${offsetY}px`;
   friend.style.rotate=`${rotation}deg`;
   if(friend.isConnected&&friend.getBoundingClientRect().top<characterBestSky.getBoundingClientRect().bottom){
    throwFrame=requestAnimationFrame(animateThrow);
    return;
   }
   throwFrame=0;
   restartFallFromMoon();
  };
  throwFrame=requestAnimationFrame(animateThrow);
 };
 friend.addEventListener('pointerdown',event=>{
  if(event.button!==0||drag) return;
  event.preventDefault();
  if(throwFrame){
   cancelAnimationFrame(throwFrame);
   throwFrame=0;
   friend.classList.remove('is-thrown');
   friend.style.removeProperty('rotate');
  }
  const bounds=friend.getBoundingClientRect();
  drag={
   pointerId:event.pointerId,
   x:event.clientX,
   y:event.clientY,
   lastX:event.clientX,
   lastY:event.clientY,
   lastTime:performance.now(),
   startedAt:performance.now(),
   scrollTop:homeScreen.scrollTop,
   offsetX,
   offsetY,
   originX:bounds.left-offsetX,
   velocityX:0,
   velocityY:0,
   moved:false
  };
  friend.classList.add('is-dragging');
  friend.setPointerCapture(event.pointerId);
 });
 friend.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.pointerId) return;
  if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>=5) drag.moved=true;
  const now=performance.now();
  const elapsed=Math.max(1,now-drag.lastTime);
  drag.velocityX=clamp((event.clientX-drag.lastX)*1000/elapsed,-2200,2200);
  drag.velocityY=clamp((event.clientY-drag.lastY)*1000/elapsed,-2200,2200);
  drag.lastX=event.clientX;
  drag.lastY=event.clientY;
  drag.lastTime=now;
  offsetX=drag.offsetX+event.clientX-drag.x;
  offsetY=drag.offsetY+event.clientY-drag.y+homeScreen.scrollTop-drag.scrollTop;
  const stage=characterBestSky.getBoundingClientRect();
  offsetX=wrapX(drag.originX+offsetX,stage)-drag.originX;
  friend.style.translate=`${offsetX}px ${offsetY}px`;
 });
 const finishDrag=event=>{
  if(!drag||event.pointerId!==drag.pointerId) return;
  const gesture=drag;
  const shouldBounce=event.type==='pointerup'&&!gesture.moved;
  drag=null;
  friend.classList.remove('is-dragging');
  if(shouldBounce){
   bounce();
  }else if(event.type==='pointerup'){
   startThrow(gesture,event);
  }else{
   offsetX=gesture.offsetX;
   offsetY=gesture.offsetY;
   friend.style.translate=`${offsetX}px ${offsetY}px`;
  }
 };
 friend.addEventListener('pointerup',finishDrag);
 friend.addEventListener('pointercancel',finishDrag);
 friend.addEventListener('lostpointercapture',finishDrag);
 // 새 낙하가 시작될 때는 항상 달에서 출발하도록 끌고 던진 위치를 되돌린다
 friend.addEventListener('animationiteration',()=>{
  if(drag||throwFrame) return;
  offsetX=0;
  offsetY=0;
  friend.style.removeProperty('translate');
  friend.style.removeProperty('rotate');
 });
 friend.addEventListener('keydown',event=>{
  if(event.repeat||!['Enter',' '].includes(event.key)) return;
  event.preventDefault();
  bounce();
 });
});
function sizeCharacterBestSky(){
 const characters=pageViews.characters.getBoundingClientRect();
 const best=pageViews.best.getBoundingClientRect();
 if(!characters.height||!best.height) return;
 const screenTop=homeScreen.getBoundingClientRect().top;
 characterBestSky.style.top=`${characters.top-screenTop+homeScreen.scrollTop}px`;
 characterBestSky.style.height=`${best.bottom-characters.top}px`;
 characterBestSky.style.setProperty('--characters-height',`${characters.height}px`);
 characterBestSky.style.setProperty('--best-height',`${best.height}px`);
}
const characterBestSkyObserver=new ResizeObserver(sizeCharacterBestSky);
characterBestSkyObserver.observe(pageViews.characters);
characterBestSkyObserver.observe(pageViews.best);
function replayCharacterItems(){
 if(homeScreen.dataset.view!=='rabbit') return;
 const characterId=homeScreen.dataset.character;
 const templates=profileRain.querySelectorAll(`.profile-falling-item[data-character="${characterId}"]:not(.is-active-prop)`);
 if(!templates.length) return;
 const sequence=profilePropSequence.get(characterId)||0;
 const template=templates[sequence%templates.length];
 profilePropSequence.set(characterId,sequence+1);
 const viewBounds=pageViews.rabbit.getBoundingClientRect();
 const artBounds=profileArtElement.getBoundingClientRect();
 const originX=artBounds.left-viewBounds.left+artBounds.width/2;
 const originY=artBounds.top-viewBounds.top+artBounds.height/2;
 const item=template.cloneNode(true);
 const isGoldenProp=Math.random()<.05;
 if(isGoldenProp){
  const goldenSrc=profileGoldenItems[characterId];
  if(!goldenSrc) throw new Error(`황금 소품 정보를 찾을 수 없습니다: ${characterId}`);
  item.src=goldenSrc;
  item.classList.add('is-golden-prop');
 }
 item.hidden=false;
 item.classList.remove('is-active-prop');
 item.style.removeProperty('bottom');
 const side=Math.random()<.5?-1:1;
 const distance=Math.min(viewBounds.width*.34,(window.innerWidth<680?105:240)+Math.random()*110);
 item.style.setProperty('--prop-origin-x',`${originX}px`);
 item.style.setProperty('--prop-origin-y',`${originY}px`);
 const landY=Math.max(0,viewBounds.height-originY-58+(Math.random()-.5)*32);
 const rotation=side*(90+Math.random()*360);
 const arcHeight=110+Math.random()*90;
 const keyframes=Array.from({length:97},(_,index)=>{
  const progress=index/96;
  const x=side*distance*progress;
  const y=landY*progress-4*arcHeight*progress*(1-progress);
  const scale=.2+.8*(1-Math.exp(-progress*14))+.07*Math.sin(Math.PI*progress);
  return {
   transform:`translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) rotate(${rotation*progress}deg) scale(${scale})`,
   opacity:Math.min(1,progress*8),
  };
 });
 const motion=item.animate(keyframes,{
  duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:1800,
  easing:'linear',
  fill:'forwards',
 });
 motion.onfinish=()=>{
  window.setTimeout(()=>{
   if(!item.isConnected) return;
   const fadeOut=item.animate([{opacity:1},{opacity:0}],{
    duration:180,
    easing:'ease-out',
    fill:'forwards',
   });
   fadeOut.onfinish=()=>item.remove();
  },2000);
 };
 profileRain.append(item);
 void item.offsetWidth;
 item.classList.add('is-active-prop');
}
profileArtElement.addEventListener('click',replayCharacterItems);
let characterBounceAnimation;
function bounceCharacter(){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const image=profileArtElement.querySelector('img');
 if(!image) return;
 characterBounceAnimation?.cancel();
 characterBounceAnimation=image.animate([
  {translate:'0 0',scale:'1',offset:0},
  {translate:'0 -24px',scale:'1.06',offset:.28},
  {translate:'0 3px',scale:'.94',offset:.52},
  {translate:'0 -7px',scale:'1.02',offset:.72},
  {translate:'0 0',scale:'1',offset:1}
 ],{duration:620,easing:'cubic-bezier(.2,.8,.25,1)'});
}
profileArtElement.addEventListener('click',bounceCharacter);
profileArtElement.addEventListener('keydown',event=>{
 if(!['Enter',' '].includes(event.key)) return;
 event.preventDefault();
 bounceCharacter();
 replayCharacterItems();
});
function formatPrice(price){
 return price===null?'가격 추후 안내':`${price.toLocaleString('ko-KR')}원`;
}
const favoriteProducts={
 'rabbit-fruitpot':{
  name:'당근 테마 과일 용기',
  character:'rabbit',
  image:'굿즈 목업/토끼/당근철 후르츠팟 3.png',
  price:'12,000원'
 },
 'rabbit-mood-lamp':{
  name:'당근철 달토끼 무드등',
  character:'rabbit',
  detailKey:'rabbit-mood-lamp',
  image:'굿즈 목업/토끼/당근철 무드등 2.png',
  price:'가격 추후 안내'
 },
 'snake-body-pillow':{
  name:'낼름이 바디필로우',
  character:'snake',
  image:'굿즈 목업/뱀/낼름 바디필로우 1.png',
  price:'12,000원'
 },
 'best-saurus':{
  name:'사우르스의 보송보송 공기정화 인형',
  character:'rooster',
  image:'굿즈 목업/닭/사우르스 인형 1.png',
  price:'8,500원'
 },
 'dragon-humidifier':{
  name:'광철이 미니 가습기',
  character:'dragon',
  image:'굿즈 목업/용/광철_가습기 1.png',
  price:'12,000원'
 },
 'pig-piggybank':{
  name:'마구머거스 저금통',
  character:'pig',
  detailKey:'pig-piggybank',
  image:'굿즈 목업/돼지/마구머거스 저금통 1.png',
  price:'가격 추후 안내'
 },
 'pig-keyring':{
  name:'마구머거스 인형 키링',
  character:'pig',
  detailKey:'pig-keyring',
  image:'굿즈 목업/돼지/마구머거스 키링 2.png',
  price:'가격 추후 안내'
 },
 'rat-timer':{
  name:'쥐랄이 키친 타이머',
  character:'rat',
  detailKey:'rat-timer',
  image:'굿즈 목업/쥐/쥐랄이 타이머 1.png',
  price:'가격 추후 안내'
 },
 'cow-clicker':{
  name:'추한우 소 쏙쏙 클리커',
  character:'ox',
  detailKey:'cow-clicker',
  image:'굿즈 목업/소/추한우 클리커 1.png',
  price:'가격 추후 안내'
 },
 'dog-cup-figure':{
  name:'멍석이 컵 피규어',
  character:'dog',
  detailKey:'dog-cup-figure',
  image:'굿즈 목업/개/멍석 컵 피규어 4.png',
  price:'가격 추후 안내'
 },
 'monkey-bag':{
  name:'숭민 철썩 가방',
  character:'monkey',
  detailKey:'monkey-bag',
  image:'굿즈 목업/원숭이/숭민 철썩 가방 1.png',
  price:'가격 추후 안내'
 },
 'goat-desk-cleaner':{
  name:'뭉게 데스크클리너',
  character:'goat',
  detailKey:'goat-desk-cleaner',
  image:'굿즈 목업/양/뭉게 데스크클린.png',
  price:'가격 추후 안내'
 },
 'horse-neck-pillow':{
  name:'말숙 목베개',
  character:'horse',
  detailKey:'horse-neck-pillow',
  image:'굿즈 목업/말/말숙 목베개 1.png',
  price:'가격 추후 안내'
 },
 'tiger-incense-holder':{
  name:'범식이 인센스 홀더',
  character:'tiger',
  detailKey:'tiger-incense-holder',
  image:'굿즈 목업/호랑이/범식이 인센스 홀더 1.png',
  price:'가격 추후 안내'
 },
 'best-wallet':{name:'추천호의 지갑',image:'recommended-wallet.svg',price:'16,000원'}
};
const favoriteIds=new Set();
const favoriteIcon=(liked)=>`<svg class="favorite-heart-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"${liked?' fill="currentColor"':' fill="none"'} stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function updateFavoriteButton(button,liked){
 button.setAttribute('aria-pressed',String(liked));
 button.innerHTML=favoriteIcon(liked);
}
function renderWishlist(){
 const grid=document.querySelector('#wishlistGrid');
 const favorites=Array.from(favoriteIds,productId=>({productId,...favoriteProducts[productId]}));
 document.querySelector('#wishlistCount').textContent=String(favorites.length);
 document.querySelector('#wishlistEmpty').hidden=favorites.length>0;
 grid.replaceChildren(...favorites.map(product=>{
  const card=document.createElement('article');
  card.className='wishlist-card';
  const imageContainer=document.createElement('div');
  imageContainer.className='wishlist-card-image';
  if(product.image){
   const image=document.createElement('img');
   image.src=asset(product.image);
   image.alt=product.name;
   imageContainer.append(image);
  }else{
   imageContainer.innerHTML=favoriteIcon(false);
   imageContainer.setAttribute('aria-hidden','true');
  }
  const info=document.createElement('div');
  info.className='wishlist-card-info';
  const name=document.createElement('h2');
  name.textContent=product.name;
  const price=document.createElement('p');
  price.textContent=product.price;
  info.append(name,price);
  const actions=document.createElement('div');
  actions.className='wishlist-card-actions';
  if(product.character){
   const viewButton=document.createElement('button');
   viewButton.type='button';
   viewButton.textContent='상품 보기';
   viewButton.addEventListener('click',()=>{
    navigateHome('rabbit',product.character);
    if(product.detailKey) configureProductDetail(product.detailKey);
    navigateHome('goods-detail');
   });
   actions.append(viewButton);
  }
  const removeButton=document.createElement('button');
  removeButton.type='button';
  removeButton.textContent='찜 취소';
  removeButton.addEventListener('click',()=>setFavorite(product.productId,false));
  actions.append(removeButton);
  card.append(imageContainer,info,actions);
  return card;
 }));
}
function setFavorite(productId,liked){
 if(!favoriteProducts[productId]) return;
 if(liked) favoriteIds.add(productId);
 else favoriteIds.delete(productId);
 document.querySelectorAll(`[data-product-id="${productId}"]`).forEach(button=>{
  updateFavoriteButton(button,liked);
  button.setAttribute('aria-label',`${favoriteProducts[productId].name} ${liked?'찜 취소':'찜하기'}`);
 });
 renderWishlist();
}
document.querySelectorAll('.goods-like, .detail-wish, .best-wish').forEach(button=>{
 updateFavoriteButton(button,favoriteIds.has(button.dataset.productId));
});
function updateGoodsVisibility(filter='전체'){
 const characterId=homeScreen.dataset.character;
 const comingAvailable=characterId!=='snake';
 let visibleCount=0;
 document.querySelectorAll('#goodsGrid .goods-card').forEach(card=>{
  const available=card.classList.contains('is-coming')
   ?comingAvailable
   :card.dataset.character===characterId;
  const matchesFilter=filter==='전체'||card.dataset.age.split(',').includes(filter)||card.dataset.age==='전체';
  card.hidden=!(available&&matchesFilter);
  if(!card.hidden) visibleCount++;
 });
 document.querySelector('#goodsCount').textContent=String(visibleCount);
}
const productDetails={
 'dog-cup-figure':{
  productId:'dog-cup-figure',
  characterId:'dog',
  age:'20대',
  price:null,
  title:'멍석이 컵 피규어',
  category:'오멍석 · 컵 피규어',
  thumbnail:{file:'굿즈 목업/개/멍석 컵 피규어 4.png',alt:'컵에 걸쳐 있는 멍석이 컵 피규어'},
  description:'컵 가장자리에 살포시 매달린 멍석이와 함께 티타임을 즐겨보세요. 소품을 안고 있는 강아지의 모습을 담은 컵 피규어예요.',
  storyEyebrow:'멍석이의 티타임 친구',
  storyTitle:'컵 위에 살포시, 멍석이 피규어',
  storyDescription:'컵에 걸쳐 놓으면 멍석이가 곁에서 함께 쉬어 가는 듯해요. 동글동글한 모습이 평범한 티타임에 작은 즐거움을 더해 줍니다.',
  storyCaption:'멍석이 컵 피규어',
  storyCaptionNote:'가격과 세부 상품 구성은 판매처 안내를 확인해 주세요.',
  factContents:'멍석이 컵 피규어 1개 (색상 및 구성은 상품 이미지와 판매처 안내 확인)',
  reviewDescription:'멍석이 컵 피규어와 함께한 티타임 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/개/멍석 컵 피규어 1.png',
  storyPoints:[
   ['하나, 컵 가장자리에','컵에 걸치는 피규어','컵 위에 걸쳐 사용하는 모습을 확인해 보세요.'],
   ['둘, 멍석이와 티타임','딸기와 함께하는 디자인','멍석이의 다양한 표정과 소품을 살펴보세요.'],
   ['셋, 패키지 구성 확인','피규어 패키지 이미지','색상과 상품 구성은 판매처 안내를 확인해 주세요.']
  ],
  images:[
   {file:'굿즈 목업/개/멍석 컵 피규어 1.png',alt:'딸기를 든 멍석이 컵 피규어가 컵에 걸쳐 있는 모습'},
   {file:'굿즈 목업/개/멍석 컵 피규어 2.png',alt:'컵 가장자리에 걸쳐 있는 멍석이 피규어'},
   {file:'굿즈 목업/개/멍석 컵 피규어 3.png',alt:'멍석이 컵 피규어의 앞면과 뒷면'},
   {file:'굿즈 목업/개/멍석 컵 피규어 4.png',alt:'컵에 차를 우리며 사용하는 멍석이 피규어'},
   {file:'굿즈 목업/개/멍석 컵 피규어 5.png',alt:'강아지 컵 피규어 패키지'},
   {file:'굿즈 목업/개/멍석 컵 피규어 6.png',alt:'딸기 강아지 컵 피규어 패키지'}
  ],
  storyImages:[
   {file:'굿즈 목업/개/멍석 컵 피규어 4.png',alt:'컵에 차를 우리며 사용하는 멍석이 피규어'},
   {file:'굿즈 목업/개/멍석 컵 피규어 5.png',alt:'강아지 컵 피규어 패키지'}
  ]
 },
 'rabbit-mood-lamp':{
  productId:'rabbit-mood-lamp',
  characterId:'rabbit',
  age:'20대,30대',
  price:null,
  title:'당근철 달토끼 무드등',
  category:'당근철 · 무드등',
  description:'달 위에 앉은 당근철을 담은 토끼 무드등이에요. 따뜻한 달빛 조명과 여러 컬러 모드, 터치 밝기 조절, USB-C 충전 방식과 패키지 구성을 이미지로 확인해 보세요.',
  storyEyebrow:'당근철의 달빛 아래',
  storyTitle:'포근한 빛을 밝혀 주는 달토끼 무드등',
  storyDescription:'당근을 든 당근철 피규어와 달 모양 조명이 어우러진 무드등이에요. 색상 모드, 터치 밝기 조절, USB-C 충전부와 구성품을 살펴보세요.',
  storyCaption:'당근철 달토끼 무드등',
  storyCaptionNote:'충전·사용 방법 및 구성품은 판매처 안내를 확인해 주세요.',
  factContents:'당근철 달토끼 무드등 1개 (받침대·충전 케이블 등 구성은 판매처 안내 확인)',
  reviewDescription:'당근철 달토끼 무드등으로 만든 포근한 밤을 들려주세요.',
  reviewImage:'굿즈 목업/토끼/당근철 무드등 1.png',
  storyPoints:[
   ['하나, 달빛을 켜요','달 위에 앉은 당근철','토끼 캐릭터와 달 모양 조명이 함께하는 디자인이에요.'],
   ['둘, 빛의 색과 밝기를 조절해요','여러 컬러 모드와 터치 조절','컬러 모드와 단계별 밝기 조절 모습을 확인해 보세요.'],
   ['셋, 충전과 구성 확인','USB-C 충전과 패키지','충전 방법과 구성품은 판매처 안내를 확인해 주세요.']
  ],
  images:[
   {file:'굿즈 목업/토끼/당근철 무드등 2.png',alt:'달 위에 앉은 당근철 달토끼 무드등'},
   {file:'굿즈 목업/토끼/당근철 무드등 1.png',alt:'당근을 든 토끼 무드등 근접 모습'},
   {file:'굿즈 목업/토끼/당근철 무드등 3.png',alt:'토끼 무드등의 USB-C 충전 포트와 버튼'},
   {file:'굿즈 목업/토끼/당근철 무드등 4.png',alt:'당근철 달토끼 무드등 제품 패키지'},
   {file:'굿즈 목업/토끼/당근철 무드등 5.png',alt:'여섯 가지 색상 모드의 토끼 무드등'},
   {file:'굿즈 목업/토끼/당근철 무드등 6.png',alt:'터치 밝기 조절과 USB-C 충전 무드등'},
   {file:'굿즈 목업/토끼/당근철 무드등 7.png',alt:'달 모양 조명과 받침대, 케이블 패키지 구성'}
  ],
  storyImages:[
   {file:'굿즈 목업/토끼/당근철 무드등 2.png',alt:'달 위에 앉은 당근철 달토끼 무드등'},
   {file:'굿즈 목업/토끼/당근철 무드등 5.png',alt:'여섯 가지 색상 모드의 토끼 무드등'}
  ]
 },
 'monkey-bag':{
  productId:'monkey-bag',
  characterId:'monkey',
  age:'10대',
  price:null,
  title:'숭민 철썩 가방',
  category:'숭민이 · 인형 가방',
  description:'가방 끈이나 고리에 걸어 함께 다닐 수 있는 작은 원숭이 인형 가방이에요. 지퍼 수납 공간과 앞·옆·뒷모습을 상품 이미지로 확인해 보세요.',
  storyEyebrow:'숭민이와 철썩, 어디든 함께',
  storyTitle:'가방에 철썩 붙는 작은 숭민이',
  storyDescription:'가방 끈에 걸어 메는 모습과 인형 가방의 여러 방향, 지퍼 안쪽 수납 공간을 이미지로 살펴보세요.',
  storyCaption:'숭민 철썩 가방',
  storyCaptionNote:'가격과 세부 상품 구성은 판매처 안내를 확인해 주세요.',
  factContents:'숭민 철썩 가방 1개 (색상 및 구성은 상품 이미지와 판매처 안내 확인)',
  reviewDescription:'숭민 철썩 가방과 함께한 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/원숭이/숭민 철썩 가방 1.png',
  storyPoints:[
   ['하나, 가방에 철썩','가방 끈에 거는 인형 가방','가방에 걸어 함께 다니는 모습을 확인해 보세요.'],
   ['둘, 작은 소지품 수납','지퍼가 달린 수납 공간','지퍼 안쪽의 수납 모습을 상품 이미지로 확인해요.'],
   ['셋, 여러 방향으로 확인','앞·옆·뒤와 착용 모습','디자인과 착용 방법을 이미지로 살펴보세요.']
  ],
  images:[
   {file:'굿즈 목업/원숭이/숭민 철썩 가방 1.png',alt:'숭민 인형 가방의 앞면과 옆면, 뒷면'},
   {file:'굿즈 목업/원숭이/숭민 철썩 가방 2.png',alt:'숭민 철썩 가방 패키지'},
   {file:'굿즈 목업/원숭이/숭민 철썩 가방 3.png',alt:'숭민 인형 가방의 지퍼와 수납 공간'},
   {file:'굿즈 목업/원숭이/숭민 철썩 가방 4.png',alt:'가방 끈에 걸어 멘 숭민 인형 가방'},
   {file:'굿즈 목업/원숭이/숭민 철썩 가방 5.png',alt:'고리에 걸어 둔 숭민 인형 가방 두 가지 색상'}
  ],
  storyImages:[
   {file:'굿즈 목업/원숭이/숭민 철썩 가방 4.png',alt:'가방 끈에 걸어 멘 숭민 인형 가방'},
   {file:'굿즈 목업/원숭이/숭민 철썩 가방 3.png',alt:'숭민 인형 가방의 지퍼와 수납 공간'}
  ]
 },
 'cow-clicker':{
  productId:'cow-clicker',
  characterId:'ox',
  price:null,
  title:'추한우 소 쏙쏙 클리커',
  category:'추한우 · 키링',
  thumbnail:{file:'굿즈 목업/소/추한우 클리커 1.png',alt:'키링 고리가 달린 추한우 클리커'},
  description:'화분 속에서 추한우 얼굴이 쏙 올라오는 소 모양 클리커예요. 머리를 눌러 딸깍 누르는 재미를 즐기고, 골드 컬러 키링으로 가방이나 열쇠에 달아 함께 다닐 수 있어요.',
  storyEyebrow:'추한우의 쏙쏙 클리커',
  storyTitle:'누르면 쏙! 손안의 작은 추한우',
  storyDescription:'클리커의 정면과 손에 든 크기, 얼굴 디테일, 눌렀을 때의 모습과 패키지를 상품 이미지로 확인해 보세요.',
  storyCaption:'추한우 소 쏙쏙 클리커',
  storyCaptionNote:'색상·구성 및 가격은 판매처 안내를 확인해 주세요.',
  factContents:'추한우 소 쏙쏙 클리커 1개 (색상 및 구성은 상품 이미지와 판매처 안내 확인)',
  reviewDescription:'추한우 클리커와 함께한 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/소/추한우 클리커 3.png',
  storyPoints:[
   ['하나, 눌러서 딸깍','쏙 올라오는 추한우','머리를 누르며 손안의 작은 재미를 즐겨요.'],
   ['둘, 가방에 달고 다녀요','골드 컬러 키링 고리','열쇠나 가방에 달아 추한우와 함께해요.'],
   ['셋, 언제나 곁에','작은 화분 속 친구','화분에서 고개를 내민 추한우가 일상에 웃음을 더해요.']
  ],
  images:[
   {file:'굿즈 목업/소/추한우 클리커 3.png',alt:'화분에서 쏙 올라온 추한우 클리커'},
   {file:'굿즈 목업/소/추한우 클리커 1.png',alt:'손바닥 위에 놓인 추한우 클리커 두 가지 색상'},
   {file:'굿즈 목업/소/추한우 클리커 4.png',alt:'추한우 클리커와 다른 색상 클리커 상품 모습'},
   {file:'굿즈 목업/소/추한우 클리커 5.png',alt:'클리커를 누르는 모습과 화분 안쪽'},
   {file:'굿즈 목업/소/추한우 클리커 2.png',alt:'소 쏙쏙 클리커 패키지와 상품 구성'}
  ],
  storyImages:[
   {file:'굿즈 목업/소/추한우 클리커 5.png',alt:'추한우 클리커를 눌러 사용하는 모습'},
   {file:'굿즈 목업/소/추한우 클리커 2.png',alt:'추한우 소 쏙쏙 클리커 패키지'}
  ]
 },
 rabbit:{
  productId:'rabbit-fruitpot',
   age:'20대',
   price:12000,
  title:'근철이의 아삭아삭 당근 후르츠팟',
  category:'근철이 · 리빙',
  thumbnail:{file:'굿즈 목업/토끼/당근철 후르츠팟 3.png',alt:'뚜껑을 닫은 당근철 후르츠팟'},
  description:'상큼한 과일과 작은 간식을 담아두는 토끼 당근 모양의 과일 용기예요. 뚜껑에 스푼을 쏙 끼워 보관할 수 있어요.',
  storyEyebrow:'근철이의 당근 수확 일기',
  storyTitle:'오늘의 귀여움, 아삭! 수확 완료.',
  storyDescription:'과일을 담고, 뚜껑에 스푼을 끼워 깔끔하게 보관해 보세요. 함께 제공되는 사용 이미지를 통해 구성과 스푼 보관 방법을 확인할 수 있습니다.',
  storyCaption:'당근 숲을 찾았지? 근철이의 후르츠팟!',
  storyCaptionNote:'이미지 속 색상·구성은 주문 전 확인해 주세요.',
  factContents:'용기 구성과 색상은 상품 이미지를 확인해 주세요.',
  reviewDescription:'근철이와 보낸 일상을 들려주세요.',
  reviewImage:'동물/토끼_보따리 1.png',
  storyPoints:[
   ['하나, 오늘도 아삭하게','동글동글 당근 실루엣','작은 과일과 간식을 담아두기 좋아요.'],
   ['둘, 뚜껑까지 꼼꼼히','스푼을 쏙, 깔끔한 보관','뚜껑에 스푼을 끼워 함께 보관해요.'],
   ['셋, 일상에 작은 귀여움','매일 만나는 작은 기쁨','책상 위에도, 식탁 위에도 잘 어울려요.']
  ],
  images:[
   {file:'굿즈 목업/토끼/당근철 후르츠팟 1.png',alt:'당근 모양 토끼 후르츠팟'},
   {file:'굿즈 목업/토끼/당근철 후르츠팟 2.png',alt:'당근철 후르츠팟 상품 이미지'},
   {file:'굿즈 목업/토끼/당근철 후르츠팟 3.png',alt:'당근철 후르츠팟 상품 이미지'}
  ],
  storyImages:[
   {file:'굿즈 목업/토끼/당근철 후르츠팟 2.png',alt:'당근철 후르츠팟 상품 이미지'},
   {file:'굿즈 목업/토끼/당근철 후르츠팟 3.png',alt:'당근철 후르츠팟 상품 이미지'}
  ]
 },
 snake:{
  productId:'snake-body-pillow',
  price:12000,
  title:'낼름이의 포근포근 바디필로우',
  category:'낼름이 · 패브릭',
  description:'폭신하고 길쭉한 낼름이 바디필로우 한 개를 원하는 색상으로 선택해 보세요. 초록·노랑·회색 중 마음에 드는 친구를 골라 포근한 휴식을 즐길 수 있어요.',
  storyEyebrow:'낼름이의 포근한 낮잠 시간',
  storyTitle:'낼름이의 포근한 하루',
  storyDescription:'폭신하고 길쭉한 낼름이 바디필로우예요. 초록·노랑·회색 세 가지 색상 중 원하는 색상 한 개를 선택할 수 있어요.',
  storyCaption:'좋아하는 색으로 만나는 낼름이 바디필로우',
  storyCaptionNote:'바디필로우는 색상 중 한 개를 선택하는 상품입니다.',
  factContents:'낼름이 바디필로우 1개 (초록·노랑·회색 중 색상 선택)',
  reviewDescription:'낼름이와 함께한 포근한 순간을 들려주세요.',
  reviewImage:'굿즈 목업/뱀/낼름 바디필로우 1.png',
  storyPoints:[
   ['하나, 폭 안기는 포근함','길쭉한 바디필로우','휴식 시간 곁에 두기 좋은 낼름이 친구예요.'],
   ['둘, 취향 따라 골라요','초록·노랑·회색 색상','원하는 색상의 바디필로우 한 개를 선택해요.'],
   ['셋, 매일의 작은 휴식','낮잠 친구로 함께해요','침대나 소파에서 포근한 시간을 보내보세요.']
  ],
  images:[
   {file:'굿즈 목업/뱀/낼름 바디필로우 1.png',alt:'낼름이 바디필로우 상품 이미지 1'},
   {file:'굿즈 목업/뱀/낼름 바디필로우 2.png',alt:'낼름이 바디필로우 상품 이미지 2'},
   {file:'굿즈 목업/뱀/낼름 바디필로우 3.png',alt:'낼름이 바디필로우 상품 이미지 3'},
   {file:'굿즈 목업/뱀/낼름 바디필로우 4.png',alt:'낼름이 바디필로우 상품 이미지 4'}
  ],
  storyImages:[
   {file:'굿즈 목업/뱀/낼름 바디필로우 1.png',alt:'낼름이 바디필로우 상품 이미지'},
   {file:'굿즈 목업/뱀/낼름 바디필로우 2.png',alt:'낼름이 바디필로우 상품 이미지'},
   {file:'굿즈 목업/뱀/낼름 바디필로우 3.png',alt:'낼름이 바디필로우 상품 이미지'}
  ]
 },
 'best-saurus':{
  productId:'best-saurus',
  price:8500,
  title:'사우르스의 보송보송 공기정화 인형',
  category:'사우르스 · 리빙',
  description:'보송보송한 사우르스를 담은 봉제 인형이에요. 포근한 표정과 부드러운 모습으로 휴식 공간에 작은 즐거움을 더해요.',
  storyEyebrow:'사우르스의 포근한 홈스파',
  storyTitle:'따뜻한 욕실에서 만나는 포근한 친구',
  storyDescription:'복슬복슬한 사우르스와 함께 잠시 쉬어 가세요. 욕실이나 방 한쪽에 두어 포근한 분위기를 연출할 수 있어요.',
  storyCaption:'따뜻한 욕실의 귀여운 사우르스 봉제 인형',
  storyCaptionNote:'이미지 연출과 실제 상품 구성은 구매처 안내를 확인해 주세요.',
  factContents:'사우르스 봉제 인형 (상품 구성과 아로마 오일 포함 여부는 구매처 안내 확인)',
  reviewDescription:'사우르스와 함께한 포근한 순간을 들려주세요.',
  reviewImage:'굿즈 목업/닭/사우르스 인형 1.png',
  storyPoints:[
   ['하나, 보송보송 포근하게','복슬한 사우르스 인형','포근한 표정의 인형으로 공간에 온기를 더해요.'],
   ['둘, 홈스파의 향기','따뜻한 아로마 오일','홈스파 분위기에 어울리는 아로마 오일 이미지를 함께 담았어요.'],
   ['셋, 포근한 공간 연출','욕실에 더하는 귀여움','따뜻한 욕실을 꾸미는 이미지 연출을 살펴보세요.']
  ],
  images:[
   {file:'굿즈 목업/닭/사우르스 인형 1.png',alt:'사우르스 봉제 인형 상품 이미지 1'},
   {file:'굿즈 목업/닭/사우르스 인형 2.png',alt:'사우르스 봉제 인형 상품 이미지 2'},
   {file:'굿즈 목업/닭/사우르스 인형 3.png',alt:'사우르스 봉제 인형 상품 이미지 3'},
   {file:'굿즈 목업/닭/사우르스 인형 4.png',alt:'사우르스 봉제 인형 상품 이미지 4'},
   {file:'굿즈 목업/닭/사우르스 인형 5.png',alt:'사우르스 봉제 인형 상품 이미지 5'}
  ],
  storyImages:[
   {file:'굿즈 목업/닭/사우르스 인형 1.png',alt:'사우르스 봉제 인형 상품 이미지'},
   {file:'굿즈 목업/닭/사우르스 인형 2.png',alt:'사우르스 봉제 인형 상품 이미지'}
  ]
 },
 'dragon-humidifier':{
  productId:'dragon-humidifier',
  price:12000,
  title:'광철이 미니 가습기',
  category:'광철이 · 리빙',
  description:'광철이 모양의 귀여운 미니 가습기예요. 생수병에 연결해 책상이나 침대 옆에서 사용할 수 있어요.',
  storyEyebrow:'광철이의 촉촉한 하루',
  storyTitle:'작은 공간에 더하는 촉촉함',
  storyDescription:'광철이 캐릭터를 담은 미니 가습기의 전체 모습과 캐릭터 디자인, 전원 연결부, 구성품, 패키지를 이미지로 확인해 보세요.',
  storyCaption:'광철이 미니 가습기',
  storyCaptionNote:'상품 구성과 사용 방법은 실제 판매처 안내를 확인해 주세요.',
  factContents:'광철이 미니 가습기 1개 (구성품은 상품 이미지와 판매처 안내 확인)',
  reviewDescription:'광철이 미니 가습기를 사용한 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/용/광철_가습기 1.png',
  storyPoints:[
   ['하나, 광철이와 함께','캐릭터 미니 가습기','광철이 모양의 귀여운 디자인을 만나보세요.'],
   ['둘, 간편하게 연결','생수병에 끼워 사용','호환 용기와 사용 방법은 판매처 안내를 확인해 주세요.'],
   ['셋, 구성품 확인','패키지와 부속품 이미지','구매 전 상세 이미지에서 구성품을 확인해 주세요.']
  ],
  images:[
   {file:'굿즈 목업/용/광철_가습기 1.png',alt:'광철이 미니 가습기 상품 이미지 1'},
   {file:'굿즈 목업/용/광철_가습기2.png',alt:'광철이 미니 가습기 상품 이미지 2'},
   {file:'굿즈 목업/용/광철_가습기3.png',alt:'광철이 미니 가습기 상품 이미지 3'},
   {file:'굿즈 목업/용/광철_가습기4.png',alt:'광철이 미니 가습기 상품 이미지 4'},
   {file:'굿즈 목업/용/광철_가습기5.png',alt:'광철이 미니 가습기 상품 이미지 5'}
  ],
  storyImages:[
   {file:'굿즈 목업/용/광철_가습기 1.png',alt:'광철이 미니 가습기 상품 이미지'},
   {file:'굿즈 목업/용/광철_가습기4.png',alt:'광철이 미니 가습기 상품 이미지'}
  ]
 },
 'pig-piggybank':{
  productId:'pig-piggybank',
  characterId:'pig',
  price:null,
  title:'마구머거스 저금통',
  category:'마구머거스 · 리빙',
  description:'햄버거 사이에 쏙 들어간 마구머거스 저금통이에요. 동전을 차곡차곡 모으며 책상 위에 귀여운 포인트를 더해보세요.',
  storyEyebrow:'마구머거스의 차곡차곡 저축 시간',
  storyTitle:'동전을 모으는 마구머거스 저금통',
  storyDescription:'먹보 마구머거스가 햄버거 모양 저금통으로 찾아왔어요. 머리 위의 동전 투입구에 조금씩 저축하는 재미를 느껴보세요.',
  storyCaption:'마구머거스 저금통',
  storyCaptionNote:'가격은 추후 안내 예정입니다.',
  factContents:'마구머거스 저금통 1개',
  reviewDescription:'마구머거스 저금통과 함께한 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/돼지/마구머거스 저금통 1.png',
  storyPoints:[
   ['하나, 차곡차곡 모아요','머리 위 동전 투입구','작은 동전을 하나씩 모으는 즐거움을 느껴보세요.'],
   ['둘, 먹보의 햄버거','마구머거스 캐릭터 디자인','햄버거 속 돼지 친구가 책상 위를 꾸며줘요.'],
   ['셋, 취향에 맞게','두 가지 색상의 디자인','분홍색과 검은색 마구머거스를 만나보세요.']
  ],
  images:Array.from({length:8},(_,index)=>({
   file:`굿즈 목업/돼지/마구머거스 저금통 ${index+1}.png`,
   alt:`마구머거스 돼지 저금통 상품 이미지 ${index+1}`
  })),
  storyImages:[
   {file:'굿즈 목업/돼지/마구머거스 저금통 1.png',alt:'마구머거스 돼지 저금통'},
   {file:'굿즈 목업/돼지/마구머거스 저금통 2.png',alt:'마구머거스 돼지 저금통 상세 이미지'}
  ]
 },
 'pig-keyring':{
  productId:'pig-keyring',
  characterId:'pig',
  price:null,
  title:'마구머거스 인형 키링',
  category:'마구머거스 · 키링',
  thumbnail:{file:'굿즈 목업/돼지/마구머거스 키링 2.png',alt:'고리와 인형이 함께 보이는 마구머거스 키링'},
  description:'햄버거 속에 쏙 들어간 마구머거스 인형 키링이에요. 가방이나 열쇠에 달아 먹보 친구와 함께 외출해보세요.',
  storyEyebrow:'마구머거스와 함께 외출해요',
  storyTitle:'가방에 달고 다니는 인형 키링',
  storyDescription:'폭신한 햄버거와 마구머거스가 작은 인형 키링으로 만났어요. 고리를 이용해 가방에 달면 언제 어디서나 함께할 수 있어요.',
  storyCaption:'마구머거스 인형 키링',
  storyCaptionNote:'가격은 추후 안내 예정입니다.',
  factContents:'마구머거스 인형 키링 1개',
  reviewDescription:'마구머거스 인형 키링과 함께한 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/돼지/마구머거스 키링 1.png',
  storyPoints:[
   ['하나, 폭신한 외출 친구','돼지 캐릭터 인형 키링','마구머거스의 귀여운 모습을 가까이서 만나보세요.'],
   ['둘, 가방에 쏙','고리로 간편하게','가방이나 열쇠에 달아 함께 다녀요.'],
   ['셋, 먹보의 간식','햄버거 속 마구머거스','햄버거 모양이 일상에 유쾌함을 더해요.']
  ],
  images:Array.from({length:3},(_,index)=>({
   file:`굿즈 목업/돼지/마구머거스 키링 ${index+1}.png`,
   alt:`마구머거스 인형 키링 상품 이미지 ${index+1}`
  })),
  storyImages:[
   {file:'굿즈 목업/돼지/마구머거스 키링 1.png',alt:'마구머거스 인형 키링'},
   {file:'굿즈 목업/돼지/마구머거스 키링 2.png',alt:'마구머거스 인형 키링 상세 이미지'}
  ]
 },
 'rat-timer':{
  productId:'rat-timer',
  characterId:'rat',
  price:null,
  title:'쥐랄이 키친 타이머',
  category:'쥐랄이 · 키친',
  description:'요리사 모자를 쓴 쥐랄이 키친 타이머예요. 요리나 간식을 준비할 때 시간을 확인하며 쥐랄이와 함께해보세요.',
  storyEyebrow:'쥐랄이의 요리 시간',
  storyTitle:'요리할 때 함께하는 쥐랄이 타이머',
  storyDescription:'치즈 위에 올라앉은 쥐랄이가 주방에서 함께해요. 눈금이 있는 타이머로 요리 시간을 챙기며 즐거운 한 끼를 준비해보세요.',
  storyCaption:'쥐랄이 키친 타이머',
  storyCaptionNote:'가격은 추후 안내 예정입니다.',
  factContents:'쥐랄이 키친 타이머 1개',
  reviewDescription:'쥐랄이 키친 타이머와 함께한 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/쥐/쥐랄이 타이머 1.png',
  storyPoints:[
   ['하나, 쥐랄이와 요리해요','키친 타이머 굿즈','요리 시간을 확인할 때 함께할 수 있어요.'],
   ['둘, 시간을 한눈에','숫자 눈금이 있는 타이머','요리할 때 필요한 시간을 살펴보세요.'],
   ['셋, 작은 주방 친구','치즈 위의 요리사 쥐랄이','재미있는 캐릭터 디자인이 주방을 밝혀줘요.']
  ],
  images:Array.from({length:4},(_,index)=>({
   file:`굿즈 목업/쥐/쥐랄이 타이머 ${index+1}.png`,
   alt:`쥐랄이 키친 타이머 상품 이미지 ${index+1}`
  })),
  storyImages:[
   {file:'굿즈 목업/쥐/쥐랄이 타이머 1.png',alt:'쥐랄이 키친 타이머'},
   {file:'굿즈 목업/쥐/쥐랄이 타이머 2.png',alt:'쥐랄이 키친 타이머 상세 이미지'}
  ]
 },
 'goat-desk-cleaner':{
  productId:'goat-desk-cleaner',
  characterId:'goat',
  price:null,
  title:'뭉게 데스크클리너',
  category:'뭉게 · 데스크용품',
  description:'뭉게 얼굴을 담은 폭신한 데스크 클리너예요. 브라운 컬러의 클리너 밑면으로 책상 위 먼지를 쓱 닦고, 사용하지 않을 때는 귀여운 인형처럼 세워둘 수 있어요.',
  storyEyebrow:'뭉게의 보송보송 책상 정리',
  storyTitle:'책상 위 먼지를 뽀송하게 쓱!',
  storyDescription:'뭉게 데스크클리너의 정면과 옆면, 클리너 밑면, 얼굴 디테일, 패키지 이미지를 한눈에 확인해 보세요.',
  storyCaption:'뭉게 데스크클리너',
  storyCaptionNote:'가격과 세부 상품 정보는 추후 안내될 예정입니다.',
  factContents:'뭉게 데스크클리너 1개',
  reviewDescription:'뭉게 데스크클리너와 함께한 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/양/뭉게 데스크클린.png',
  storyPoints:[
   ['하나, 뭉게와 책상 정리','폭신한 양 캐릭터 디자인','책상 위에 두고 필요할 때 꺼내 사용해요.'],
   ['둘, 밑면까지 꼼꼼하게','먼지를 닦는 브라운 클리너','제품 밑면과 사용 모습을 이미지로 확인해 보세요.'],
   ['셋, 패키지도 함께 확인','선물하기 좋은 포장 이미지','패키지 구성과 상품 정보는 추후 안내될 예정이에요.']
  ],
  images:[
   {file:'굿즈 목업/양/뭉게 데스크클린.png',alt:'뭉게 데스크클리너 정면 모습'},
   {file:'굿즈 목업/양/뭉게 데스크클린 1.png',alt:'뭉게 데스크클리너 옆면과 손잡이'},
   {file:'굿즈 목업/양/뭉게 데스크클린 2.png',alt:'뭉게 데스크클리너의 브라운 클리너 밑면'},
   {file:'굿즈 목업/양/뭉게 데스크클린 3.png',alt:'뭉게 데스크클리너 얼굴과 원단 디테일'},
   {file:'굿즈 목업/양/뭉게 데스크클린 4.png',alt:'뭉게 데스크클리너 패키지'}
  ],
  storyImages:[
   {file:'굿즈 목업/양/뭉게 데스크클린 2.png',alt:'먼지를 닦는 데스크클리너 밑면'},
   {file:'굿즈 목업/양/뭉게 데스크클린 4.png',alt:'뭉게 데스크클리너 제품 패키지'}
  ]
 },
 'horse-neck-pillow':{
  productId:'horse-neck-pillow',
  characterId:'horse',
  age:'40대',
  price:null,
  title:'말숙 목베개',
  category:'김말숙 · 목베개',
  description:'여행이나 휴식 시간에 목을 편안하게 받쳐 주는 말숙 모양 목베개예요. 제품의 앞면과 옆면, 원단 디테일, 패키지와 색상 구성을 확인해 보세요.',
  storyEyebrow:'말숙이와 포근한 여행길',
  storyTitle:'목에 폭 안기는 말숙 목베개',
  storyDescription:'말숙 목베개의 정면 모습과 옆면, 부드러운 원단, 패키지, 여러 색상 구성을 이미지로 만나보세요.',
  storyCaption:'말숙 목베개',
  storyCaptionNote:'제품 크기와 색상·구성은 판매처 안내를 확인해 주세요.',
  factContents:'말숙 목베개 1개 (색상 선택 및 구성은 판매처 안내 확인)',
  reviewDescription:'말숙 목베개와 함께한 포근한 휴식 이야기를 들려주세요.',
  reviewImage:'굿즈 목업/말/말숙 목베개 1.png',
  storyPoints:[
   ['하나, 포근하게 목을 받쳐요','여행과 휴식에 함께하는 목베개','목에 두르는 제품 모습을 상품 이미지로 살펴보세요.'],
   ['둘, 원단과 디자인 확인','말숙의 얼굴과 꼬리 디테일','원단 질감과 옆면 디자인을 이미지로 확인해 보세요.'],
   ['셋, 색상과 패키지 확인','다양한 색상과 포장 이미지','색상 선택과 상품 구성은 판매처 안내를 확인해 주세요.']
  ],
  images:[
   {file:'굿즈 목업/말/말숙 목베개 1.png',alt:'말숙 목베개 정면 모습'},
   {file:'굿즈 목업/말/말숙 목베개 2.png',alt:'꼬리까지 보이는 말숙 목베개 전체 모습'},
   {file:'굿즈 목업/말/말숙 목베개 3.png',alt:'말숙 목베개의 얼굴과 원단 디테일'},
   {file:'굿즈 목업/말/말숙 목베개 4.png',alt:'말숙 목베개 패키지'},
   {file:'굿즈 목업/말/말숙 목베개 5.png',alt:'네 가지 색상의 말숙 목베개'}
  ],
  storyImages:[
   {file:'굿즈 목업/말/말숙 목베개 2.png',alt:'꼬리까지 보이는 말숙 목베개 전체 모습'},
   {file:'굿즈 목업/말/말숙 목베개 4.png',alt:'말숙 목베개 패키지'}
  ]
 },
 'tiger-incense-holder':{
  productId:'tiger-incense-holder',
  characterId:'tiger',
  age:'30대',
  price:null,
  title:'범식이 인센스 홀더',
  category:'호범식 · 인센스 홀더',
  description:'호랑이 캐릭터 호범식을 귀여운 도자기 인센스 홀더로 만나요. 향을 꽂아 둔 모습과 뒤태, 패키지 이미지를 살펴보세요.',
  storyEyebrow:'호범식의 차분한 향 시간',
  storyTitle:'향과 함께 쉬어 가는 호범식',
  storyDescription:'향을 든 호범식 인센스 홀더와 사용 연출, 뒷모습, 패키지 이미지를 확인해 보세요.',
  storyCaption:'호범식 인센스 홀더',
  storyCaptionNote:'인센스 스틱 등 구성품과 사용 방법은 판매처 안내를 확인해 주세요.',
  factContents:'범식이 인센스 홀더 1개 (인센스 스틱 포함 여부는 판매처 안내 확인)',
  reviewDescription:'호범식 인센스 홀더와 함께한 휴식 시간을 들려주세요.',
  reviewImage:'굿즈 목업/호랑이/범식이 인센스 홀더 1.png',
  storyPoints:[
   ['하나, 호범식과 향을 피워요','캐릭터 도자기 홀더','호범식이 향을 든 모습을 상품 이미지로 만나보세요.'],
   ['둘, 앞뒤 모습 확인','홀더와 향 연출 이미지','사용 연출과 캐릭터 뒷모습을 살펴보세요.'],
   ['셋, 패키지 구성 확인','전용 패키지 이미지','구성품과 사용 시 주의사항은 판매처 안내를 확인해 주세요.']
  ],
  images:[
   {file:'굿즈 목업/호랑이/범식이 인센스 홀더 1.png',alt:'향을 든 호범식 인센스 홀더 정면 모습'},
   {file:'굿즈 목업/호랑이/범식이 인센스 홀더 2.png',alt:'향 연기가 피어오르는 호범식 인센스 홀더 사용 모습'},
   {file:'굿즈 목업/호랑이/범식이 인센스 홀더 3.png',alt:'호범식 인센스 홀더의 뒷모습'},
   {file:'굿즈 목업/호랑이/범식이 인센스 홀더 4.png',alt:'호랑이 인센스 홀더 패키지'}
  ],
  storyImages:[
   {file:'굿즈 목업/호랑이/범식이 인센스 홀더 2.png',alt:'향 연기가 피어오르는 호범식 인센스 홀더'},
   {file:'굿즈 목업/호랑이/범식이 인센스 홀더 4.png',alt:'호랑이 인센스 홀더 패키지'}
  ]
 },
 'best-wallet':{
  productId:'best-wallet',
  price:16000,
  title:'추천호의 지갑',
  category:'추천호 · 패션잡화',
  description:'복작복작 친구의 표정을 담은 추천호의 지갑이에요. 상품 이미지와 함께 상세 구성을 확인해 보세요.',
  storyEyebrow:'추천호의 작은 소지품',
  storyTitle:'매일 챙기고 싶은 나만의 지갑',
  storyDescription:'부드러운 브라운 톤과 귀여운 표정이 특징인 지갑 일러스트예요. 실제 소재와 크기 등 상세 정보는 구매 전 판매처 안내를 확인해 주세요.',
  storyCaption:'추천호의 지갑',
  storyCaptionNote:'이미지는 상품 일러스트이며 실제 구성은 판매처 안내를 확인해 주세요.',
  factContents:'추천호의 지갑 1개 (상세 구성은 판매처 안내 확인)',
  reviewDescription:'추천호의 지갑을 사용한 이야기를 들려주세요.',
  reviewImage:'recommended-wallet.svg',
  storyPoints:[
   ['하나, 매일 곁에','가볍게 챙기는 지갑','외출할 때 필요한 소지품을 정리해 보세요.'],
   ['둘, 복작복작 표정','친구의 얼굴을 담은 디자인','귀여운 일러스트가 작은 포인트가 돼요.'],
   ['셋, 선물하기 좋은 아이템','일상에 더하는 작은 기쁨','자세한 소재와 크기는 판매처 정보를 확인해 주세요.']
  ],
  images:[
   {file:'recommended-wallet.svg',alt:'추천호의 표정을 담은 브라운 지갑 일러스트'}
  ],
  storyImages:[
   {file:'recommended-wallet.svg',alt:'추천호의 표정을 담은 브라운 지갑 일러스트'}
  ]
 }
};
const cartProducts=new Map();
const selectedCartProductIds=new Set();
function getCartProduct(productId,productName){
  const detail=productDetails[productId];
  const favorite=favoriteProducts[productId];
  const matchingFavorite=favorite||Object.values(favoriteProducts).find(product=>product.name===productName);
  const matchingDetail=detail||Object.values(productDetails).find(product=>product.title===productName);
  const name=productName||matchingDetail?.title||matchingFavorite?.name;
  if(!name){
   console.error('장바구니에 담을 상품 정보를 찾을 수 없습니다.');
   return null;
  }
  const favoritePrice=matchingFavorite?.price;
  const parsedFavoritePrice=favoritePrice&&/\d/.test(favoritePrice)
   ?Number(favoritePrice.replace(/[^\d]/g,''))
   :null;
  return {
   id:productId||matchingDetail?.productId||Object.keys(favoriteProducts).find(key=>favoriteProducts[key]===matchingFavorite)||name,
   name,
   price:matchingDetail?.price??parsedFavoritePrice,
   image:matchingDetail?.images?.[0]?.file||matchingFavorite?.image||null
  };
}
function renderCart(){
  const grid=document.querySelector('#cartItems');
  const items=Array.from(cartProducts.values());
  const itemCount=items.reduce((count,item)=>count+item.quantity,0);
  const selectedItems=items.filter(item=>selectedCartProductIds.has(item.id));
  const selectedCount=selectedItems.reduce((count,item)=>count+item.quantity,0);
  const total=selectedItems.reduce((sum,item)=>sum+(item.price===null?0:item.price*item.quantity),0);
  document.querySelector('#cartPageCount').textContent=String(itemCount);
  document.querySelector('#cartPageCountLabel').textContent=String(itemCount);
  document.querySelector('#cartEmpty').hidden=items.length>0;
  document.querySelector('#cartSummaryNote').hidden=!selectedItems.some(item=>item.price===null);
  document.querySelector('#cartTotal').textContent=`${total.toLocaleString('ko-KR')}원`;
  document.querySelector('#cartSubtotal').textContent=`${total.toLocaleString('ko-KR')}원`;
  document.querySelector('#cartSelectedCount').textContent=String(selectedCount);
  document.querySelector('#cartSelectAll').checked=items.length>0&&selectedItems.length===items.length;
  document.querySelector('#cartSelectAll').indeterminate=selectedItems.length>0&&selectedItems.length<items.length;
  document.querySelector('#cartOrderButton').textContent=`선택 상품 주문하기 (${selectedCount}개)`;
  document.querySelector('#cartOrderButton').disabled=selectedCount===0;
  document.querySelector('#cartSelectedSummary').textContent=`선택한 상품 ${selectedCount}개`;
  grid.replaceChildren(...items.map(item=>{
   const row=document.createElement('article');
   row.className='cart-item';
   const checkLabel=document.createElement('label');
   checkLabel.className='cart-item-select';
   const checkbox=document.createElement('input');
   checkbox.type='checkbox';
   checkbox.checked=selectedCartProductIds.has(item.id);
   checkbox.setAttribute('aria-label',`${item.name} 선택`);
   checkbox.addEventListener('change',()=>{
    if(checkbox.checked) selectedCartProductIds.add(item.id);
    else selectedCartProductIds.delete(item.id);
    renderCart();
   });
   checkLabel.append(checkbox);
   const image=document.createElement('div');
   image.className='cart-item-image';
   if(item.image){
    const img=document.createElement('img');
    img.src=asset(item.image);
    img.alt='';
    image.append(img);
   }else{
    image.textContent='♡';
    image.setAttribute('aria-hidden','true');
   }
   const info=document.createElement('div');
   info.className='cart-item-info';
   const name=document.createElement('h2');
   name.textContent=item.name;
   const price=document.createElement('p');
   price.textContent=item.price===null?'가격 추후 안내':`${item.price.toLocaleString('ko-KR')}원`;
   info.append(name,price);
   const amount=document.createElement('p');
   amount.className='cart-item-amount';
   amount.textContent=item.price===null?'가격 미정':`${(item.price*item.quantity).toLocaleString('ko-KR')}원`;
   const actions=document.createElement('div');
   actions.className='cart-item-actions';
   const decrease=document.createElement('button');
   decrease.type='button';
   decrease.textContent='−';
   decrease.setAttribute('aria-label',`${item.name} 수량 줄이기`);
   decrease.disabled=item.quantity<=1;
   decrease.addEventListener('click',()=>updateCartItem(item.id,item.quantity-1));
   const quantity=document.createElement('span');
   quantity.textContent=String(item.quantity);
   quantity.setAttribute('aria-label',`수량 ${item.quantity}개`);
   const increase=document.createElement('button');
   increase.type='button';
   increase.textContent='+';
   increase.setAttribute('aria-label',`${item.name} 수량 늘리기`);
   increase.disabled=item.quantity>=99;
   increase.addEventListener('click',()=>updateCartItem(item.id,item.quantity+1));
   const remove=document.createElement('button');
   remove.type='button';
   remove.className='cart-item-remove';
   remove.textContent='삭제';
   remove.addEventListener('click',()=>removeCartItem(item.id));
   actions.append(decrease,quantity,increase);
   row.append(checkLabel,image,info,actions,amount,remove);
   return row;
  }));
  const badge=document.querySelector('#cartCount');
  const button=document.querySelector('#cartButton');
  badge.textContent=String(itemCount);
  badge.hidden=itemCount===0;
  button.setAttribute('aria-label',itemCount===0?'장바구니':`장바구니, 상품 ${itemCount}개`);
}
function updateCartItem(productId,quantity){
  const item=cartProducts.get(productId);
  if(!item||!Number.isSafeInteger(quantity)||quantity<1||quantity>99) return;
  item.quantity=quantity;
  renderCart();
}
function removeCartItem(productId){
  cartProducts.delete(productId);
  selectedCartProductIds.delete(productId);
  renderCart();
}
document.querySelector('#cartSelectAll').addEventListener('change',event=>{
  selectedCartProductIds.clear();
  if(event.currentTarget.checked){
   cartProducts.forEach(item=>selectedCartProductIds.add(item.id));
  }
  renderCart();
});
document.querySelector('#cartDeleteSelected').addEventListener('click',()=>{
  selectedCartProductIds.forEach(productId=>cartProducts.delete(productId));
  selectedCartProductIds.clear();
  renderCart();
});
document.querySelector('#cartOrderButton').addEventListener('click',()=>{
  document.querySelector('#cartOrderStatus').textContent='주문·결제 기능은 준비 중이에요. 선택한 상품과 금액을 확인해 주세요.';
});
document.querySelector('#cart').addEventListener('click',event=>{
  const link=event.target.closest('[data-view-link="characters"]');
  if(link) navigateHome('characters');
});
function renderAdditionalGoods(characterId,productKeys){
 const goodsGrid=document.querySelector('#goodsGrid');
 goodsGrid.querySelectorAll('.goods-product-card').forEach(card=>card.remove());
 const template=document.querySelector('#goodsProductCardTemplate');
 productKeys.slice(1).forEach(productKey=>{
  const detail=productDetails[productKey];
  const card=template.content.firstElementChild.cloneNode(true);
  card.classList.add('goods-product-card');
  card.dataset.character=characterId;
  card.dataset.productKey=productKey;
  card.dataset.price=detail.price===null?'':String(detail.price);
  card.dataset.date='20261016';
  card.dataset.age=Array.isArray(detail.age)?detail.age.join(','):(detail.age||'전체');
  const image=card.querySelector('.goods-image img');
  const thumbnail=detail.thumbnail||detail.images[0];
  image.src=asset(thumbnail.file);
  image.alt=thumbnail.alt;
  card.querySelector('.goods-info h2').textContent=detail.title;
  card.querySelector('.goods-price').textContent=formatPrice(detail.price);
  const likeButton=card.querySelector('.goods-like');
  likeButton.dataset.productId=detail.productId;
  likeButton.setAttribute('aria-label',`${detail.title} 찜하기`);
  updateFavoriteButton(likeButton,favoriteIds.has(detail.productId));
  const addButton=card.querySelector('.goods-add');
  addButton.dataset.product=detail.title;
  addButton.dataset.productId=detail.productId;
  addButton.dataset.addLabel='장바구니 담기';
  addButton.setAttribute('aria-label',`${detail.title} 장바구니 담기`);
  likeButton.addEventListener('click',event=>{
   event.stopPropagation();
   setFavorite(detail.productId,likeButton.getAttribute('aria-pressed')!=='true');
  });
  addButton.addEventListener('click',()=>{
   window.dispatchEvent(new CustomEvent('bokjak:add-to-cart',{detail:{quantity:1,product:addButton.dataset.product,productId:addButton.dataset.productId}}));
   addButton.textContent='장바구니에 담았습니다';
   addButton.setAttribute('aria-label',`${detail.title} 장바구니에 담았습니다`);
  });
  card.querySelector('.goods-detail-button').addEventListener('click',()=>{
   configureProductDetail(productKey);
   navigateHome('goods-detail');
  });
  card.tabIndex=0;
  card.setAttribute('role','group');
  card.setAttribute('aria-label',`${detail.title} 상세 보기`);
  card.addEventListener('click',event=>{
   if(event.target.closest('button, a, input, select, textarea')) return;
   configureProductDetail(productKey);
   navigateHome('goods-detail');
  });
  card.addEventListener('keydown',event=>{
   if(event.target!==card||!['Enter',' '].includes(event.key)) return;
   event.preventDefault();
   configureProductDetail(productKey);
   navigateHome('goods-detail');
  });
  goodsGrid.insertBefore(card,document.querySelector('#goodsComingCard'));
 });
}
let activeDetailProduct=productDetails.rabbit;
let detailReturnView='goods';
function activateDetailTab(tabName,focusTab=false){
 const selectedTab=document.querySelector(`[data-detail-tab="${tabName}"]`);
 if(!selectedTab) throw new Error(`상품 상세 탭을 찾을 수 없습니다: ${tabName}`);
 document.querySelectorAll('[data-detail-tab]').forEach(tab=>{
  const selected=tab===selectedTab;
  tab.classList.toggle('is-active',selected);
  tab.setAttribute('aria-selected',String(selected));
  tab.tabIndex=selected?0:-1;
 });
 document.querySelectorAll('[data-detail-panel]').forEach(panel=>{
  panel.hidden=panel.dataset.detailPanel!==tabName;
 });
 if(focusTab) selectedTab.focus();
}
function configureProductDetail(productKey){
 const detail=productDetails[productKey]||productDetails.rabbit;
 const isSnake=productKey==='snake';
 const detailView=pageViews.detail;
 detailView.classList.toggle('is-snake',isSnake);
 detailView.classList.toggle('is-dragon',productKey==='dragon-humidifier');
 detailView.setAttribute('aria-label',`${detail.title} 상품 상세`);
 activeDetailProduct=detail;
 document.querySelector('#detailCategory').textContent=detail.category;
 document.querySelector('#detailProductTitle').textContent=detail.title;
 document.querySelector('#detailProductDescription').textContent=detail.description;
 document.querySelector('#detailOrderProduct').textContent=detail.title;
 document.querySelector('#detailStoryEyebrow').textContent=detail.storyEyebrow;
 document.querySelector('#detailStoryTitle').textContent=detail.storyTitle;
 document.querySelector('#detailStoryDescription').textContent=detail.storyDescription;
 document.querySelector('#detailStoryCaption').textContent=detail.storyCaption;
 document.querySelector('#detailStoryCaptionNote').textContent=detail.storyCaptionNote;
 document.querySelector('#detailFactName').textContent=detail.title;
 document.querySelector('#detailFactContents').textContent=detail.factContents;
 document.querySelector('#detailFactPrice').textContent=formatPrice(detail.price);
 document.querySelector('#detailUnitPrice').textContent=formatPrice(detail.price);
 document.querySelector('#detailReviewDescription').textContent=detail.reviewDescription;
 document.querySelector('#detailReviewCharacter').src=asset(detail.reviewImage);
 document.querySelector('#detailReviewCharacter').alt=`${detail.category.split(' · ')[0]} 상품 이미지`;
 const variantSelector=document.querySelector('#detailVariants');
 variantSelector.hidden=productKey!=='snake';
 variantSelector.querySelectorAll('[data-variant-index]').forEach((button,index)=>{
  button.classList.toggle('is-selected',index===0);
  button.setAttribute('aria-pressed',String(index===0));
 });
 document.querySelector('#detailSelectedVariant').textContent='초록';
 detail.storyPoints.forEach(([kicker,title,copy],index)=>{
  document.querySelector(`[data-story-kicker="${index}"]`).textContent=kicker;
  document.querySelector(`[data-story-title="${index}"]`).textContent=title;
  document.querySelector(`[data-story-copy="${index}"]`).textContent=copy;
 });

 const mainProductImage=detail.thumbnail||detail.images[0];
 const galleryImages=detail.thumbnail
  ?[detail.thumbnail,...detail.images.filter(image=>image.file!==detail.thumbnail.file)]
  :detail.images;
 const thumbnails=Array.from(document.querySelectorAll('.detail-thumbnail'));
 thumbnails.forEach((button,index)=>{
  const image=galleryImages[index];
  button.hidden=!image;
  if(!image) return;
  button.dataset.image=image.file;
  button.dataset.alt=image.alt;
  button.setAttribute('aria-label',image.alt);
  button.classList.toggle('is-selected',index===0);
  button.setAttribute('aria-pressed',String(index===0));
  button.querySelector('img').src=asset(image.file);
 });
 const mainImage=document.querySelector('#detailMainImage');
 mainImage.src=asset(mainProductImage.file);
 mainImage.alt=mainProductImage.alt;
 const secondaryStoryImage=detail.storyImages.find(image=>image.file!==mainProductImage.file);
 document.querySelectorAll('[data-detail-story-image]').forEach(image=>{
  const storyImage=Number(image.dataset.detailStoryImage)===0?mainProductImage:secondaryStoryImage;
  image.hidden=!storyImage;
  const figure=image.closest('[data-detail-story-figure]');
  if(figure) figure.hidden=!storyImage;
  if(storyImage){
   image.src=asset(storyImage.file);
   image.alt=storyImage.alt;
  }
 });
 detailQuantity=1;
 updateDetailQuantity();
 const wishButton=document.querySelector('#detailWish');
 const productId=detail.productId;
 wishButton.dataset.productId=productId;
 const isFavorite=favoriteIds.has(productId);
 wishButton.setAttribute('aria-pressed',String(isFavorite));
 wishButton.setAttribute('aria-label',`${detail.title} ${isFavorite?'찜 취소':'찜하기'}`);
 updateFavoriteButton(wishButton,isFavorite);
 document.querySelector('#detailOrderProduct').textContent=isSnake?`${detail.title} · 초록`:detail.title;
 activateDetailTab('description');
 document.querySelector('#detailActionStatus').textContent='';
}
const searchDialog=document.querySelector('#searchDialog');
const searchInput=document.querySelector('#siteSearchInput');
const searchResults=document.querySelector('#searchResults');
const searchResultLabel=document.querySelector('#searchResultLabel');
function closeSearch(){
 searchDialog.hidden=true;
 searchDialog.setAttribute('aria-hidden','true');
 document.body.classList.remove('search-open');
 document.querySelector('#searchButton').focus();
}
function showSearchResults(){
 const query=searchInput.value.trim().toLocaleLowerCase('ko-KR');
 document.querySelector('#searchClear').hidden=query.length===0;
 searchResults.replaceChildren();
 if(!query){
  searchResultLabel.textContent='캐릭터 이름이나 상품명을 입력해 보세요.';
  return;
 }
 const productMatches=Object.entries(productDetails)
  .filter(([,product])=>`${product.title} ${product.category} ${product.description}`.toLocaleLowerCase('ko-KR').includes(query))
  .map(([key,product])=>({type:'상품',key,title:product.title,description:`${product.category} · ${formatPrice(product.price)}`}));
 const characterMatches=characters
  .filter(character=>`${character.name} ${character.animal}`.toLocaleLowerCase('ko-KR').includes(query))
  .map(character=>({type:'캐릭터',key:character.id,title:character.name,description:`${character.animal} 띠 캐릭터`}));
 const matches=[...productMatches,...characterMatches].slice(0,12);
 searchResultLabel.textContent=matches.length?`검색 결과 ${matches.length}개`:'검색 결과가 없습니다.';
 if(!matches.length){
  const empty=document.createElement('p');
  empty.className='search-empty';
  empty.textContent='다른 이름이나 상품명으로 다시 검색해 주세요.';
  searchResults.append(empty);
  return;
 }
 searchResults.append(...matches.map(result=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='search-result';
  const type=document.createElement('span');
  type.className='search-result-type';
  type.textContent=result.type;
  const text=document.createElement('span');
  text.className='search-result-copy';
  const title=document.createElement('strong');
  title.textContent=result.title;
  const description=document.createElement('small');
  description.textContent=result.description;
  text.append(title,description);
  const arrow=document.createElement('span');
  arrow.className='search-result-arrow';
  arrow.setAttribute('aria-hidden','true');
  arrow.textContent='→';
  button.append(type,text,arrow);
  button.addEventListener('click',()=>{
   closeSearch();
   if(result.type==='캐릭터'){
    navigateHome('rabbit',result.key);
    return;
   }
   if(result.key==='rabbit'||result.key==='snake'){
    showCharacter(result.key);
    configureProductDetail(result.key);
    detailReturnView='goods';
   }else if(productDetails[result.key].characterId){
    const characterId=productDetails[result.key].characterId;
    showCharacter(characterId);
    configureProductDetail(result.key);
    detailReturnView='goods';
   }else{
    detailReturnView='best';
    configureProductDetail(result.key);
   }
   navigateHome('goods-detail');
  });
  return button;
 }));
}
document.querySelector('#searchButton').addEventListener('click',()=>{
 searchDialog.hidden=false;
 searchDialog.setAttribute('aria-hidden','false');
 document.body.classList.add('search-open');
 searchInput.value='';
 showSearchResults();
 searchInput.focus();
});
document.querySelector('#searchClose').addEventListener('click',closeSearch);
document.querySelector('#searchClear').addEventListener('click',()=>{
 searchInput.value='';
 showSearchResults();
 searchInput.focus();
});
searchInput.addEventListener('input',showSearchResults);
searchInput.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  event.preventDefault();
  closeSearch();
  return;
 }
 if(event.key==='Enter'){
  event.preventDefault();
  searchResults.querySelector('.search-result')?.click();
 }
});
searchDialog.addEventListener('click',event=>{
 if(event.target===searchDialog) closeSearch();
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!searchDialog.hidden) closeSearch();
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
  event.preventDefault();
  document.querySelector('#searchButton').click();
 }
});
function showCharacter(characterId){
 const character=characters.find(item=>item.id===characterId);
 if(!character) throw new Error(`캐릭터 정보를 찾을 수 없습니다: ${characterId}`);
 resetImageTilt(profileArtElement.querySelector('img'));
 const previousCharacterIndex=characters.findIndex(item=>item.id===homeScreen.dataset.character);
 const characterIndex=characters.indexOf(character);
 const rabbitView=pageViews.rabbit;
 const hasCharacterChange=homeScreen.dataset.view==='rabbit'
  &&previousCharacterIndex>=0&&previousCharacterIndex!==characterIndex;
 const changeDirection=previousCharacterIndex<0||previousCharacterIndex===characterIndex
  ?'next'
  :(characterIndex-previousCharacterIndex+characters.length)%characters.length<=characters.length/2?'next':'previous';
 rabbitView.classList.remove('profile-transition-active');
 rabbitView.querySelectorAll('.profile-transition-out').forEach(element=>element.remove());
 profileRain.querySelectorAll('.profile-falling-item').forEach(image=>image.style.removeProperty('bottom'));
 if(hasCharacterChange){
  const viewRect=rabbitView.getBoundingClientRect();
  [['#profileArt','art'],['.rabbit-copy','copy']].forEach(([selector,type])=>{
   const current=document.querySelector(selector);
   const rect=current.getBoundingClientRect();
   const outgoing=current.cloneNode(true);
   if(type==='copy'){
    const titleStyle=getComputedStyle(current.querySelector('#profileTitle'));
    const outgoingTitle=outgoing.querySelector('#profileTitle');
    outgoingTitle.style.fontSize=titleStyle.fontSize;
    outgoingTitle.style.fontWeight=titleStyle.fontWeight;
    outgoingTitle.style.marginBottom=titleStyle.marginBottom;
   }
   outgoing.removeAttribute('id');
   outgoing.querySelectorAll('[id]').forEach(element=>element.removeAttribute('id'));
   outgoing.classList.add('profile-transition-out');
   outgoing.dataset.transitionType=type;
   outgoing.style.position='absolute';
   outgoing.style.left=`${rect.left-viewRect.left}px`;
   outgoing.style.top=`${rect.top-viewRect.top}px`;
   outgoing.style.width=`${rect.width}px`;
   outgoing.style.height=`${rect.height}px`;
   outgoing.style.margin='0';
   outgoing.style.transform='none';
   outgoing.style.animation='none';
   rabbitView.append(outgoing);
   void outgoing.offsetWidth;
   outgoing.style.removeProperty('animation');
   outgoing.classList.add(`profile-transition-out-${changeDirection}`);
   outgoing.addEventListener('animationend',()=>outgoing.remove(),{once:true});
  });
  rabbitView.classList.add('profile-transition-active');
 }
 document.querySelector('#profileTag').textContent=`${characters.indexOf(character)+1}번째 복작즈 ${character.name}`;
 document.querySelector('#profileTitle').textContent=character.headline
  ||(character.id==='rabbit'?character.description:`${character.name}, ${character.animal} 친구를 소개합니다.`);
 document.querySelector('#profileDescription').textContent=character.description;
 document.querySelector('#profileDescription').hidden=false;
 let secondaryDescription=document.querySelector('#profileSecondaryDescription');
 if(character.secondaryDescription){
  if(!secondaryDescription){
   secondaryDescription=document.createElement('p');
   secondaryDescription.id='profileSecondaryDescription';
   document.querySelector('#profileDescription').after(secondaryDescription);
  }
  secondaryDescription.textContent=character.secondaryDescription;
  secondaryDescription.hidden=false;
 }else if(secondaryDescription){
  secondaryDescription.hidden=true;
 }
 document.querySelector('#profileYearsHeading').textContent=`${character.animal}띠에 해당하는 태어난 해`;
 const years=document.querySelector('#profileYears');
 years.replaceChildren(...Array.from({length:character.id==='horse'?7:6},(_,index)=>{
  const year=document.createElement('span');
  year.textContent=`${character.year-index*12}년`;
  return year;
 }));
 const art=document.querySelector('#profileArt');
 art.replaceChildren();
 if(character.art){
  const image=document.createElement('img');
  image.src=character.art;
  image.alt=`${character.name} 캐릭터 그림`;
  art.append(image);
 }else{
  art.textContent=character.symbol;
  art.setAttribute('aria-label',`${character.animal} 띠 상징`);
 }
 art.setAttribute('aria-label',character.id==='ox'?`${character.name} 움직이기`:`${character.name} 소품 떨어뜨리기`);
 homeScreen.dataset.character=character.id;
 rabbitView.classList.remove('profile-change-next','profile-change-previous');
 if(hasCharacterChange){
  void rabbitView.offsetWidth;
  rabbitView.classList.add(`profile-change-${changeDirection}`);
 }
 const isSnake=character.id==='snake';
 const productKeys={
  rabbit:['rabbit','rabbit-mood-lamp'],
  ox:['cow-clicker'],
  snake:['snake'],
  rooster:['best-saurus'],
  dragon:['dragon-humidifier'],
  pig:['pig-piggybank','pig-keyring'],
  rat:['rat-timer'],
  goat:['goat-desk-cleaner'],
  horse:['horse-neck-pillow'],
  tiger:['tiger-incense-holder'],
  dog:['dog-cup-figure'],
  monkey:['monkey-bag']
 }[character.id]||[];
 const hasFeaturedGoods=productKeys.length>0;
 const goodsCharacterName=character.id==='rabbit'?'근철이':character.name;
 const isDragon=character.id==='dragon';
 const primaryProductKey=productKeys[0];
 const primaryProduct=primaryProductKey?productDetails[primaryProductKey]:null;
 const goodsName=primaryProduct?.title||`${character.name} 꼬마 굿즈`;
 document.querySelector('#goodsTitle').textContent=`${character.id==='rabbit'?'당근철':character.name} 굿즈 리스트`;
 document.querySelector('#rabbitGoods').setAttribute('aria-label',`${goodsCharacterName} 굿즈 목록`);
 document.querySelector('#goodsFeaturedCard').hidden=!hasFeaturedGoods;
 const comingGoodsCard=document.querySelector('#goodsComingCard');
 comingGoodsCard.hidden=isSnake;
 document.querySelector('#goodsComingName').textContent=`${character.name} 꼬마 굿즈`;
 document.querySelectorAll('.goods-filter').forEach((button,index)=>{
  const selected=index===0;
  button.classList.toggle('is-selected',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
 renderAdditionalGoods(character.id,productKeys);
 updateGoodsVisibility();
 document.querySelector('#goodsDetailOpen').hidden=!hasFeaturedGoods;
 const goodsImage=document.querySelector('#goodsFeaturedImage');
 const featuredCard=document.querySelector('#goodsFeaturedCard');
 featuredCard.classList.toggle('is-snake-product',isSnake);
 featuredCard.classList.toggle('is-dragon-product',isDragon);
 if(primaryProduct){
  const thumbnail=primaryProduct.thumbnail||primaryProduct.images[0];
  goodsImage.src=asset(thumbnail.file);
  goodsImage.alt=thumbnail.alt;
 }else{
  goodsImage.removeAttribute('src');
  goodsImage.alt='';
 }
 document.querySelector('#goodsFeaturedName').textContent=goodsName;
 featuredCard.setAttribute('aria-label',`${goodsName} 상세 보기`);
 featuredCard.dataset.character=character.id;
 featuredCard.dataset.productKey=primaryProductKey||'';
 featuredCard.dataset.age=primaryProduct?.age||'전체';
 featuredCard.dataset.price=primaryProduct?.price===null?'':String(primaryProduct?.price??'');
 featuredCard.querySelector('.goods-price').textContent=primaryProduct?formatPrice(primaryProduct.price):'';
 const goodsLike=document.querySelector('#goodsFeaturedCard .goods-like');
 const productId=primaryProduct?.productId||'';
 goodsLike.dataset.productId=productId;
 const isFavorite=productId&&favoriteIds.has(productId);
 goodsLike.setAttribute('aria-label',`${goodsName} ${isFavorite?'찜 취소':'찜하기'}`);
 goodsLike.setAttribute('aria-pressed',String(isFavorite));
 updateFavoriteButton(goodsLike,isFavorite);
 const goodsAdd=document.querySelector('#goodsFeaturedCard .goods-add');
 goodsAdd.dataset.product=goodsName;
 goodsAdd.dataset.productId=productId;
 goodsAdd.setAttribute('aria-label',`${goodsName} 장바구니 담기`);
 goodsAdd.disabled=false;
 goodsAdd.dataset.addLabel='장바구니 담기';
 goodsAdd.textContent='장바구니 담기';
 if(primaryProductKey) configureProductDetail(primaryProductKey);
 updateGoodsVisibility();
 document.querySelector('#rabbitShare').setAttribute('aria-label',`${character.name} 프로필 공유`);
 document.querySelector('#rabbitShare').title=`${character.name} 프로필 공유`;
 document.querySelector('#rabbitShareStatus').textContent='';
 if(previousCharacterIndex>=0&&character.id!==characters[previousCharacterIndex].id){
  profileRain.querySelectorAll('.profile-falling-item.is-active-prop').forEach(image=>image.remove());
 }
 rabbitView.classList.remove('items-falling','items-tiger','items-rooster','items-dragon','items-goat');
 const characterItemClasses={
  rooster:['items-falling','items-rooster'],
  dragon:['items-falling','items-dragon'],
 }[character.id]||[];
 profileRain.querySelectorAll('.profile-falling-item:not(.is-active-prop)').forEach(image=>{
  const isRollingCharacter=['rooster','dragon'].includes(character.id);
  const isExtraRollingProp=isRollingCharacter&&!image.classList.contains('profile-falling-item-1');
  image.hidden=!characterItemClasses.length||image.dataset.character!==character.id||isExtraRollingProp;
  image.style.removeProperty('bottom');
 });
 void rabbitView.offsetWidth;
 rabbitView.classList.add(...characterItemClasses);
}
const newStartButton=document.querySelector('#newStartButton');
const newGoodsButton=document.querySelector('#newGoodsButton');
const newGoodsConfirm=document.querySelector('#newGoodsConfirm');
const newGoodsCancel=document.querySelector('#newGoodsCancel');
const newGoodsContinue=document.querySelector('#newGoodsContinue');
const newPosterReveal=document.querySelector('#newPosterReveal');
const newCaseStage=document.querySelector('#newCaseStage');
const newPosterBoard=document.querySelector('#newPosterBoard');
const newVisitButton=document.querySelector('#newVisitButton');
const newInterrogationScene=document.querySelector('#newInterrogationScene');
const newInterrogationText=document.querySelector('#newInterrogationText');
const newInterrogationNext=document.querySelector('#newInterrogationNext');
const newInterrogationVisit=document.querySelector('#newInterrogationVisit');
const newInterrogationContent=document.querySelector('#newInterrogationContent');
const newInterrogationTiger=document.querySelector('#newInterrogationTiger');
const newInterrogationDialogue=document.querySelector('#newInterrogationDialogue');
const newInterrogationAnswer=document.querySelector('#newInterrogationAnswer');
const newInterrogationHintNext=document.querySelector('#newInterrogationHintNext');
const newInterrogationActions=document.querySelector('#newInterrogationActions');
const newReturnVisit=document.querySelector('#newReturnVisit');
const newShowEvidence=document.querySelector('#newShowEvidence');
const newInterrogationDonut=document.querySelector('#newInterrogationDonut');
const newInterrogationQuestStatus=document.querySelector('#newInterrogationQuestStatus');
let newInterrogationQuestStatusTimer=0;
const hideNewInterrogationQuestStatus=()=>{
 window.clearTimeout(newInterrogationQuestStatusTimer);
 newInterrogationQuestStatusTimer=0;
 newInterrogationQuestStatus.hidden=true;
};
const showNewInterrogationQuestStatus=message=>{
 hideNewInterrogationQuestStatus();
 newInterrogationQuestStatus.textContent=message;
 newInterrogationQuestStatus.hidden=false;
 newInterrogationQuestStatusTimer=window.setTimeout(hideNewInterrogationQuestStatus,2500);
};
const newInterrogationObjective=document.querySelector('#newInterrogationObjective');
const newEvidencePanel=document.querySelector('#newEvidencePanel');
const newEvidenceClose=document.querySelector('#newEvidenceClose');
const newEvidenceFur=document.querySelector('#newEvidenceFur');
const newEvidenceBag=document.querySelector('#newEvidenceBag');
const newEvidenceInventory=newEvidenceBag.closest('.new-inventory');
const newEvidencePhotosGroup=document.querySelector('#newEvidencePhotos');
const newEvidencePrevious=document.querySelector('#newEvidencePrevious');
const newEvidenceNext=document.querySelector('#newEvidenceNext');
const newEvidenceMagnifier=document.querySelector('#newEvidenceMagnifier');
const newEvidenceMagnifierGlass=document.querySelector('#newEvidenceMagnifierGlass');
const newEvidenceMagnifierLayer=document.querySelector('#newEvidenceMagnifierLayer');
const newEvidenceMagnifierPhoto=document.querySelector('#newEvidenceMagnifierPhoto');
const newEvidenceMagnifiedFur=document.querySelector('#newEvidenceMagnifiedFur');
const newEvidencePhotos=[...document.querySelectorAll('.new-evidence-photo')];
const newEvidencePhotoOrder=[...newEvidencePhotos];
newInterrogationScene.addEventListener('contextmenu',event=>event.preventDefault());
const newJailScene=document.querySelector('#newJailScene');
const newJailDialog=document.querySelector('#newJailDialog');
const newJailConfirm=document.querySelector('#newJailConfirm');
const newJailSpeech=document.querySelector('#newJailSpeech');
const newJailSpeechName=document.querySelector('#newJailSpeechName');
const newJailSpeechText=document.querySelector('#newJailSpeechText');
const newJailSpeechNext=document.querySelector('#newJailSpeechNext');
const newJailedDuck=document.querySelector('#newJailedDuck');
const newJailBack=document.querySelector('#newJailBack');
const newInterrogationButton=document.querySelector('#newInterrogationButton');
const newJailNote=document.querySelector('#newJailNote');
newJailNote.addEventListener('contextmenu',event=>event.preventDefault());
const newJailNoteToggle=document.querySelector('#newJailNoteToggle');
const newJailNoteClose=document.querySelector('#newJailNoteClose');
const newJailNoteWriting=document.querySelector('#newJailNoteWriting');
const newJailNoteFlip=document.querySelector('#newJailNoteFlip');
const newJailNoteCard=document.querySelector('#newJailNoteCard');
const newJailNoteCardImage=document.querySelector('#newJailNoteCardImage');
const newJailNoteCardDetails=document.querySelector('#newJailNoteCardDetails');
const newJailNoteDialogue=document.querySelector('#newJailNoteDialogue');
const newJailNoteDialoguePanel=document.querySelector('#newJailNoteDialoguePanel');
const newJailNoteSuspectsPanel=document.querySelector('#newJailNoteSuspectsPanel');
const newJailNoteTabs=[...document.querySelectorAll('.new-jail-note-tab')];
const newJailNotePages=document.querySelector('#newJailNotePages');
const newJailSuspectGrid=document.querySelector('#newJailSuspectGrid');
const newJailMarkTools=[...document.querySelectorAll('.new-jail-mark-tool')];
const newJailMarkGhost=document.querySelector('#newJailMarkGhost');
const newJailMarkStatus=document.querySelector('#newJailMarkStatus');
const newJailNotePrevious=document.querySelector('#newJailNotePrevious');
const newJailNoteNext=document.querySelector('#newJailNoteNext');
const newJailNotePage=document.querySelector('#newJailNotePage');
const newJailBundle=document.querySelector('#newJailBundle');
const newInventoryWrappers=[...document.querySelectorAll('.new-inventory')];
let newInventoryCloseTimer=0;
const newJailQuestStatus=document.querySelector('#newJailQuestStatus');
let newJailQuestStatusTimer=0;
const hideNewJailQuestStatus=()=>{
 window.clearTimeout(newJailQuestStatusTimer);
 newJailQuestStatusTimer=0;
 newJailQuestStatus.hidden=true;
};
const showNewJailQuestStatus=message=>{
 hideNewJailQuestStatus();
 newJailQuestStatus.textContent=message;
 newJailQuestStatus.hidden=false;
 newJailQuestStatusTimer=window.setTimeout(hideNewJailQuestStatus,2500);
};
const newJailObjective=document.querySelector('#newJailObjective');
const newNoteTutorial=document.querySelector('#newNoteTutorial');
const newNoteTutorialHighlight=document.querySelector('#newNoteTutorialHighlight');
const newNoteTutorialText=document.querySelector('#newNoteTutorialText');
const newNoteTutorialNext=document.querySelector('#newNoteTutorialNext');
const newSuspectPrompt=document.querySelector('#newSuspectPrompt');
const newSuspectPromptConfirm=document.querySelector('#newSuspectPromptConfirm');
const newAccuseDialog=document.querySelector('#newAccuseDialog');
const newAccuseText=document.querySelector('#newAccuseText');
const newAccuseActions=document.querySelector('#newAccuseActions');
const newAccuseCancel=document.querySelector('#newAccuseCancel');
const newAccuseConfirm=document.querySelector('#newAccuseConfirm');
const newAccuseRetry=document.querySelector('#newAccuseRetry');
const newAccuseCelebration=document.querySelector('#newAccuseCelebration');
const newAccuseGoods=document.querySelector('#newAccuseGoods');
const newPosterImpactTimers=new Set();
newPosterReveal.addEventListener('animationstart',event=>{
 if(event.animationName!=='new-wanted-poster-stamp'||!event.target.matches('.new-wanted-poster')) return;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const timer=window.setTimeout(()=>{
  newPosterImpactTimers.delete(timer);
  if(newPosterReveal.hidden||newPosterReveal.classList.contains('is-falling-away')) return;
  homeScreen.classList.remove('is-poster-impact');
  void homeScreen.offsetWidth;
  homeScreen.classList.add('is-poster-impact');
 },190);
 newPosterImpactTimers.add(timer);
});
const newPrisoners=[
 {name:'사우르스',animal:'닭',caseIndex:0,src:'assets/NEW컨셉/죄수복_닥%201.png',dialogue:['귀엽다!'],afterEvidence:['너무 억울해!']},
 {name:'오멍석',animal:'개',caseIndex:2,src:'assets/NEW컨셉/죄수복_개%201.png',dialogue:['우리중에 가장 나이가 많다!'],afterEvidence:['배고파.']},
 {name:'말숙',animal:'말',caseIndex:3,src:'assets/NEW컨셉/죄수복_말%201.png',dialogue:['수감번호 맨 뒷자리가 짝수다!'],afterEvidence:['어떻게 된게 감옥에 샤워부스가 없어!']},
 {name:'낼름이',animal:'뱀',caseIndex:4,src:'assets/NEW컨셉/죄수복_뱀%201.png',dialogue:['... (낼름)','무언가를 가져와야할것 같다.']},
 {name:'숭민',animal:'숭이',caseIndex:5,src:'assets/NEW컨셉/죄수복_숭이%201.png',dialogue:['우리중에 가장 못생겼다!']},
 {name:'쥐랄이',animal:'쥐',caseIndex:1,src:'assets/NEW컨셉/죄수복_쥐%201.png',dialogue:['이름에 받침이 2개가 있다!'],afterEvidence:['감옥에~서 누가 돌아 왔~게']},
];
const newCaseCards=[...newPosterBoard.querySelectorAll('.new-case-card')];
const newPrisonerNotes=newPrisoners.map(()=>new Set());
const newPrisonerDialogueHistory=[];
const newSuspectMarks=newPrisoners.map(()=>null);
const newMarkImages={x:'assets/NEW컨셉/엑스표.png',triangle:'assets/NEW컨셉/세모표.png'};
const newJailSuspects=newPrisoners.map((prisoner,index)=>{
 const button=document.createElement('button');
 button.type='button';
 button.className='new-jail-suspect';
 button.dataset.prisonerIndex=index;
 const art=document.createElement('span');
 art.className='new-jail-suspect-art';
 const portrait=document.createElement('img');
 portrait.className='new-jail-suspect-portrait';
 portrait.src=prisoner.src;
 portrait.alt='';
 const mark=document.createElement('img');
 mark.className='new-jail-suspect-mark';
 mark.alt='';
 mark.hidden=true;
 const name=document.createElement('span');
 name.textContent=prisoner.name;
 art.append(portrait,mark);
 button.append(art,name);
 newJailSuspectGrid.append(button);
 return button;
});
const newInterrogationLines=[
 '자네가 이번에 새로 들어온 신입이구만! 어서오게나!',
 '산타의 선물 보따리가 도둑맞았어. 친구들은 훔친 선물을 아이들에게 나눠 주었다고 해.',
 '하지만 그중 한 녀석은 선물을 나눠 주지 않고 혼자 숨겼다는 사실을 알아냈지.',
 '녀석들도 진짜 범인이 누구인지 몰라. 하는 말이 사실일 수도 있고, 틀릴 수도 있으니 잘 살펴봐.',
 '먼저 감옥에 면회하러 가서 친구들과 대화해 보자. 대화 내용은 노트에 기록될 거야.'
];
let newInterrogationIndex=0;
let newInterrogationMode='intro';
let newInterrogationIntroDone=false;
let newEvidenceUnlocked=false;
let newEvidenceFound=false;
let newQuestStage='not-started';
const newSnakeClue='범인은 수감번호 뒷자리가 2000 이상이다.';
let newEvidenceFlipping=0;
let newEvidenceMagnifierDrag=null;
let newInventoryDrag=null;
let newAcquisition=null;
const renderNewEvidencePhotos=()=>{
 newEvidencePhotoOrder.forEach((photo,index)=>{
  const active=index===0;
  photo.classList.toggle('is-active',active);
  photo.setAttribute('aria-hidden',String(!active));
  photo.style.zIndex=String(newEvidencePhotoOrder.length-index);
  photo.style.setProperty('--photo-x',`${index*4}px`);
  photo.style.setProperty('--photo-y',`${index*-4}px`);
  photo.style.setProperty('--photo-rotation',`${index%2?index:-index}deg`);
  photo.style.setProperty('--photo-scale',String(1-index*.025));
 });
 newEvidenceFur.hidden=newEvidenceFound||!newEvidencePhotoOrder[0].contains(newEvidenceFur);
};
const getNewEvidenceMagnifierGeometry=()=>{
 const photo=newEvidencePhotoOrder[0];
 const rect=photo.getBoundingClientRect();
 const glass=newEvidenceMagnifierGlass.getBoundingClientRect();
 const matrix=new DOMMatrix(getComputedStyle(newEvidencePhotosGroup).transform)
  .multiply(new DOMMatrix(getComputedStyle(photo).transform));
 const rotation=new DOMMatrix([matrix.a,matrix.b,matrix.c,matrix.d,0,0]);
 const inverse=rotation.inverse();
 const centerX=glass.left+glass.width/2;
 const centerY=glass.top+glass.height/2;
 const point=new DOMPoint(centerX-(rect.left+rect.width/2),centerY-(rect.top+rect.height/2)).matrixTransform(inverse);
 return {photo,glass,rotation,inverse,x:point.x+photo.offsetWidth/2,y:point.y+photo.offsetHeight/2};
};
const updateNewEvidenceMagnifier=()=>{
 if(newEvidencePanel.hidden) return;
 const {photo,glass,rotation,x,y}=getNewEvidenceMagnifierGeometry();
 newEvidenceMagnifierPhoto.src=photo.querySelector('img').src;
 newEvidenceMagnifiedFur.hidden=newEvidenceFur.hidden;
 newEvidenceMagnifierLayer.style.width=`${photo.offsetWidth}px`;
 newEvidenceMagnifierLayer.style.height=`${photo.offsetHeight}px`;
 newEvidenceMagnifierLayer.style.transform=`translate(${glass.width/2}px, ${glass.height/2}px) scale(3) matrix(${rotation.a}, ${rotation.b}, ${rotation.c}, ${rotation.d}, 0, 0) translate(${-x}px, ${-y}px)`;
};
const finishNewEvidenceFlip=()=>{
 if(!newEvidenceFlipping) return;
 newEvidencePhotoOrder[0].classList.remove('is-turning');
 if(newEvidenceFlipping>0) newEvidencePhotoOrder.push(newEvidencePhotoOrder.shift());
 else newEvidencePhotoOrder.unshift(newEvidencePhotoOrder.pop());
 newEvidenceFlipping=0;
 renderNewEvidencePhotos();
 updateNewEvidenceMagnifier();
};
const renderNewQuestObjectives=()=>{
 const objectives={
  'find-donut':'퀘스트: 도넛을 찾아 숭민이에게 가져다주자.',
  'has-donut':'퀘스트: 가방에서 도넛을 꺼내 숭민이에게 끌어다 주자.',
  'donut-delivered':'퀘스트: 숭민이에게 사탕을 받자.',
  'has-candy':'퀘스트: 가방에서 사탕을 꺼내 낼름이에게 끌어다 주자.'
 };
 const objective=objectives[newQuestStage];
 newJailObjective.hidden=!objective;
 newInterrogationObjective.hidden=newInterrogationMode==='evidence'||newQuestStage!=='find-donut';
 newJailObjective.textContent=objective||'';
 newInterrogationObjective.textContent=objective||'';
 renderNewInventories();
};
const renderNewInterrogation=()=>{
 const isIntro=newInterrogationMode==='intro';
 const isLast=isIntro&&newInterrogationIndex===newInterrogationLines.length-1;
 const isEvidence=newInterrogationMode==='evidence';
 newInterrogationContent.hidden=isEvidence;
 newEvidencePanel.hidden=!isEvidence;
 newInterrogationDialogue.hidden=newInterrogationMode==='idle'||isEvidence;
 newInterrogationTiger.disabled=!newInterrogationIntroDone;
 newInterrogationActions.hidden=isIntro||isEvidence;
 newInterrogationDonut.hidden=isEvidence;
 newEvidenceInventory.hidden=isIntro;
 newShowEvidence.hidden=!newEvidenceUnlocked&&!newEvidenceFound;
 newInterrogationNext.hidden=!isIntro||isLast;
 newInterrogationVisit.hidden=!isLast;
 newInterrogationAnswer.hidden=newInterrogationMode!=='question'||newEvidenceFound;
 newInterrogationHintNext.hidden=newInterrogationMode!=='hint';
 if(isIntro) newInterrogationText.textContent=newInterrogationLines[newInterrogationIndex];
 if(newInterrogationMode==='question'){
  newInterrogationText.textContent=newQuestStage!=='not-started'
   ?'하루빨리 범인을 찾아내야 할 텐데..'
   :newEvidenceFound?'오, 이건 용의자의 털일 수도 있겠군!':'뭐라도 찾았어?';
 }
 if(newInterrogationMode==='hint') newInterrogationText.textContent='이건 아이들에게 가지 못하거나 돌려받지 못한 선물 리스트야. 한번 확인 해 봐.';
 renderNewEvidencePhotos();
 renderNewQuestObjectives();
};
let newCaseIndex=0;
const showNewCaseCard=index=>{
 newCaseIndex=(index+newCaseCards.length)%newCaseCards.length;
 const isExpanded=newPosterBoard.classList.contains('is-expanded');
 newCaseCards.forEach((card,cardIndex)=>{
  const isActive=cardIndex===newCaseIndex;
  card.classList.toggle('is-active',isActive);
  card.tabIndex=isActive?0:-1;
  card.setAttribute('aria-expanded',String(isActive&&isExpanded));
  card.querySelector('.new-case-card-details').setAttribute('aria-hidden',String(!isActive||!isExpanded));
 });
};
let caseFlipInProgress=false;
let caseFlipReady=false;
let flippingCaseCard=null;
const moveFlippedCaseCardToBack=viewedCard=>{
 const viewedIndex=newCaseCards.indexOf(viewedCard);
 if(viewedIndex<0) return;
 const nextCard=newCaseCards[(viewedIndex+1)%newCaseCards.length];
 const nextStyle=getComputedStyle(nextCard);
 const viewedStyle=getComputedStyle(viewedCard);
 nextCard.style.setProperty('--flip-start-scale',parseFloat(nextStyle.width)/parseFloat(viewedStyle.width));
 ['x','y','rotation'].forEach(property=>{
  nextCard.style.setProperty(`--flip-start-${property}`,nextStyle.getPropertyValue(`--card-${property}`).trim());
 });
 newCaseCards.splice(viewedIndex,1);
 newCaseCards.push(viewedCard);
 newPosterBoard.append(viewedCard);
 flippingCaseCard=null;
 newPosterBoard.classList.add('is-expanded');
 showNewCaseCard(newCaseCards.indexOf(nextCard));
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  ['scale','x','y','rotation'].forEach(property=>nextCard.style.removeProperty(`--flip-start-${property}`));
  caseFlipInProgress=false;
  caseFlipReady=true;
  return;
 }
 nextCard.classList.add('is-flipping-forward');
};
const cancelCaseFlip=()=>{
 flippingCaseCard=null;
 caseFlipInProgress=false;
 caseFlipReady=false;
 newCaseCards.forEach(card=>{
  card.classList.remove('is-flipping-back','is-flipping-forward');
  ['scale','x','y','rotation'].forEach(property=>card.style.removeProperty(`--flip-start-${property}`));
 });
};
let newPrisonerIndex=0;
let newPrisonerDialogueIndex=0;
let newCurrentDialogue=[];
let newCurrentDialogueKind='original';
let newJailNoteInfoIndex=0;
let newJailNoteTab='info';
let newJailNotePageAnimation=null;
let newSelectedMark=null;
let newJailMarkDrag=null;
let newNoteTutorialSeen=false;
let newNoteTutorialStep=0;
let newNoteTutorialTimer=0;
let newSuspectSelectionPromptSeen=false;
let newAccusedIndex=null;
const renderNewSuspectMarks=()=>{
 newJailSuspects.forEach((button,index)=>{
  const mark=newSuspectMarks[index];
  const image=button.querySelector('.new-jail-suspect-mark');
  image.hidden=!mark;
  if(mark) image.src=newMarkImages[mark];
  button.classList.toggle('is-excluded',mark==='x');
  button.setAttribute('aria-label',`${newPrisoners[index].name}: ${mark==='x'?'엑스 표시':mark==='triangle'?'세모 표시':'표시 없음'}${newQuestStage==='clue'?', 진짜 도둑 선택':''}`);
 });
 newJailMarkTools.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mark===newSelectedMark)));
};
const applyNewSuspectMark=(index,mark)=>{
 newSuspectMarks[index]=mark==='erase'||newSuspectMarks[index]===mark?null:mark;
 const result=newSuspectMarks[index];
 newJailMarkStatus.textContent=`${newPrisoners[index].name}: ${result==='x'?'엑스 표시':result==='triangle'?'세모 표시':'표시 제거'}`;
 newSelectedMark=null;
 renderNewSuspectMarks();
};
const selectNewJailMark=mark=>{
 newSelectedMark=newSelectedMark===mark?null:mark;
 newJailMarkStatus.textContent=newSelectedMark==='erase'?'사진을 선택해 표시를 지우세요.':newSelectedMark?'사진을 선택해 표시하세요.':'표시 선택을 해제했어요.';
 renderNewSuspectMarks();
};
const renderNewPrisonerNote=()=>{
 const prisoner=newPrisoners[newJailNoteInfoIndex];
 const card=newCaseCards.find(item=>Number(item.dataset.caseIndex)===prisoner.caseIndex);
 newJailNoteCardImage.src=card.querySelector('img').src;
 newJailNoteCardDetails.replaceChildren(...[...card.querySelector('.new-case-card-details').children].map(item=>item.cloneNode(true)));
 const entries=newPrisonerDialogueHistory;
 newJailNoteDialogue.textContent=entries.length
  ?entries.map(({prisonerIndex,text})=>`${newPrisoners[prisonerIndex].name}: ${text}`).join('\n')
  :'대화하면 여기에 기록돼요.';
 newJailNoteDialogue.classList.toggle('is-placeholder',entries.length===0);
 newJailNoteDialogue.scrollTop=0;
 newJailNoteCard.hidden=newJailNoteTab!=='info';
 newJailNote.classList.toggle('is-info-page',newJailNoteTab==='info');
 newJailNoteCardDetails.hidden=newJailNoteTab!=='info';
 newJailNoteDialoguePanel.hidden=newJailNoteTab!=='dialogue';
 newJailNoteSuspectsPanel.hidden=newJailNoteTab!=='suspects';
 newJailNotePages.hidden=newJailNoteTab!=='info';
 newJailNoteTabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.noteTab===newJailNoteTab)));
 newJailNotePage.textContent=`${newJailNoteInfoIndex+1} / ${newPrisoners.length}`;
 newJailNotePrevious.disabled=newJailNoteInfoIndex===0||!!newJailNotePageAnimation;
 newJailNoteNext.disabled=newJailNoteInfoIndex===newPrisoners.length-1||!!newJailNotePageAnimation;
};
const recordNewPrisonerDialogue=(text,originalIndex)=>{
 if(originalIndex!==null) newPrisonerNotes[newPrisonerIndex].add(originalIndex);
 if(!newPrisonerDialogueHistory.some(entry=>entry.prisonerIndex===newPrisonerIndex&&entry.text===text)){
  newPrisonerDialogueHistory.push({prisonerIndex:newPrisonerIndex,text});
 }
 renderNewPrisonerNote();
 newInterrogationButton.hidden=!newPrisonerNotes.every((note,prisonerIndex)=>note.size===newPrisoners[prisonerIndex].dialogue.length);
};
const showNewPrisonerDialogueLine=()=>{
 newJailSpeechName.textContent=newPrisoners[newPrisonerIndex].name;
 const text=newCurrentDialogue[newPrisonerDialogueIndex];
 newJailSpeechText.textContent=text;
 newJailSpeechText.classList.toggle('is-clue',text===newSnakeClue);
 const originalIndex=newCurrentDialogueKind==='original'?newPrisonerDialogueIndex:null;
 recordNewPrisonerDialogue(text,originalIndex);
 if(newCurrentDialogueKind==='monkey-request'&&newPrisonerDialogueIndex===1&&newQuestStage==='not-started'){
  newQuestStage='find-donut';
 }
 if(newCurrentDialogueKind==='monkey-reward'&&newPrisonerDialogueIndex===1&&newQuestStage==='donut-delivered'){
  newQuestStage='has-candy';
  showNewItemAcquisition(newJailScene,newJailedDuck,newJailBundle,'NEW컨셉/딸기사탕.png','딸기사탕을 얻었다!');
 }
 if(text===newSnakeClue){
  newQuestStage='clue';
  renderNewSuspectMarks();
 }
 renderNewQuestObjectives();
 newJailSpeech.hidden=false;
 newJailSpeechNext.hidden=newPrisonerDialogueIndex>=newCurrentDialogue.length-1;
};
const startNewPrisonerDialogue=()=>{
 const prisoner=newPrisoners[newPrisonerIndex];
 newPrisonerDialogueIndex=0;
 newCurrentDialogueKind='original';
 newCurrentDialogue=prisoner.dialogue;
 if(newEvidenceFound&&prisoner.animal==='숭이'){
  if(newQuestStage==='donut-delivered'){
   newCurrentDialogueKind='monkey-reward';
   newCurrentDialogue=['고마워! 이 사탕을 줄게.','(모자에 숨겨놨던 사탕을 준다.)'];
  }else if(newQuestStage==='has-candy'||newQuestStage==='candy-delivered'||newQuestStage==='clue'){
   newCurrentDialogueKind='monkey-complete';
   newCurrentDialogue=['고마워! 이 사탕을 줄게.'];
  }else if(newQuestStage==='not-started'){
   newCurrentDialogueKind='monkey-request';
   newCurrentDialogue=['뭔가 하고싶은 말이 있는 것 같다.','너 뭔가 먹을거 없냐?\n내가 사탕을 가지고있긴 한데 지금 사탕이 땡기지 않아.\n뭔가 가져다 주면 이 사탕 너한테 줄게.'];
  }else if(newQuestStage==='find-donut'||newQuestStage==='has-donut'){
   newCurrentDialogueKind='monkey-waiting';
   newCurrentDialogue=['맛있는 건 찾았어?'];
  }
 }else if(newEvidenceFound&&prisoner.animal==='뱀'&&(newQuestStage==='candy-delivered'||newQuestStage==='clue')){
  newCurrentDialogueKind='snake-clue';
  newCurrentDialogue=['(낼름이가 뭔가를 끄적인다.)',newSnakeClue];
 }else if(newEvidenceFound&&prisoner.afterEvidence){
  newCurrentDialogueKind='after-evidence';
  newCurrentDialogue=prisoner.afterEvidence;
 }
 showNewPrisonerDialogueLine();
};
const showNewPrisoner=index=>{
 cancelNewInventoryDrag();
 cancelNewAcquisition();
 newPrisonerIndex=(index+newPrisoners.length)%newPrisoners.length;
 newJailNoteInfoIndex=newPrisonerIndex;
 const prisoner=newPrisoners[newPrisonerIndex];
 newJailedDuck.src=prisoner.src;
 newJailedDuck.alt=`감옥에 갇힌 ${prisoner.name}`;
 newJailedDuck.setAttribute('aria-label',`${prisoner.name} 대화하기`);
 newJailedDuck.classList.toggle('is-snake',prisoner.animal==='뱀');
 newJailedDuck.classList.toggle('is-rat',prisoner.animal==='쥐');
 newJailedDuck.classList.toggle('is-dog',prisoner.animal==='개');
 newJailedDuck.classList.remove('is-popping');
 newJailSpeech.hidden=true;
 newJailSpeechNext.hidden=true;
 hideNewJailQuestStatus();
 newPrisonerDialogueIndex=0;
 renderNewPrisonerNote();
 if(newEvidenceFound&&prisoner.animal==='숭이'&&newQuestStage!=='find-donut'&&newQuestStage!=='has-donut'&&newJailScene.classList.contains('has-prisoner-controls')){
  startNewPrisonerDialogue();
 }
};
const speakToNewPrisoner=()=>{
 if(!newJailScene.classList.contains('has-prisoner-controls')) return;
 if(newJailSpeech.hidden) startNewPrisonerDialogue();
 newJailedDuck.classList.remove('is-popping');
 void newJailedDuck.offsetWidth;
 newJailedDuck.classList.add('is-popping');
};
const flipNewCaseCard=()=>{
 if(caseFlipInProgress||!caseFlipReady||!newPosterBoard.classList.contains('is-settled')||!newPosterBoard.classList.contains('is-expanded')) return;
 flippingCaseCard=newCaseCards[newCaseIndex];
 if(!flippingCaseCard) return;
 caseFlipInProgress=true;
 caseFlipReady=false;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  moveFlippedCaseCardToBack(flippingCaseCard);
 }else{
  flippingCaseCard.classList.add('is-flipping-back');
 }
};
newJailSpeechNext.addEventListener('click',()=>{
 if(newJailSpeech.hidden||newJailSpeechNext.hidden) return;
 newPrisonerDialogueIndex++;
 showNewPrisonerDialogueLine();
 if(newJailSpeechNext.hidden) newJailedDuck.focus({preventScroll:true});
});
newPosterBoard.addEventListener('click',event=>{
 if(!event.target.closest('.new-case-card')) return;
 flipNewCaseCard();
});
newPosterBoard.addEventListener('animationend',event=>{
 if(event.animationName==='new-case-board-exit'&&event.target===newPosterBoard&&newCaseStage.classList.contains('is-exiting')){
  enterNewInterrogation();
 }else if(event.animationName==='new-case-card-fall'&&event.target===newCaseCards[newCaseCards.length-1]&&!newPosterBoard.hidden){
  finishNewCaseArrival();
 }else if(event.animationName==='new-case-card-flip-back'&&event.target===flippingCaseCard){
  const viewedCard=flippingCaseCard;
  viewedCard.classList.remove('is-flipping-back');
  moveFlippedCaseCardToBack(viewedCard);
 }else if(event.animationName==='new-case-card-flip-front'){
  event.target.classList.remove('is-flipping-forward');
  ['scale','x','y','rotation'].forEach(property=>event.target.style.removeProperty(`--flip-start-${property}`));
  caseFlipInProgress=false;
  caseFlipReady=true;
 }
});
newJailedDuck.addEventListener('click',speakToNewPrisoner);
newJailedDuck.addEventListener('keydown',event=>{
 if(event.key!=='Enter'&&event.key!==' ') return;
 event.preventDefault();
 speakToNewPrisoner();
});
newJailedDuck.addEventListener('animationend',event=>{
 if(event.animationName==='jail-prisoner-pop') newJailedDuck.classList.remove('is-popping');
});
const newStoryTitle=document.querySelector('#coming > h1');
const newStoryCopy=document.querySelector('.new-story-copy');
let newSequenceTimer=0;
const finishNewCaseArrival=()=>{
 newPosterBoard.classList.add('is-settled','is-expanded');
 showNewCaseCard(newCaseIndex);
 caseFlipReady=true;
 newSequenceTimer=0;
};
const resetNewExperience=()=>{
 window.clearTimeout(newSequenceTimer);
 newSequenceTimer=0;
 newPosterImpactTimers.forEach(timer=>window.clearTimeout(timer));
 newPosterImpactTimers.clear();
 cancelCaseFlip();
 newStartButton.hidden=false;
 newGoodsButton.hidden=false;
 if(newGoodsConfirm.open) newGoodsConfirm.close();
 newStoryTitle.hidden=false;
 newStoryCopy.hidden=false;
 newPosterReveal.classList.remove('is-falling-away');
 newPosterReveal.hidden=true;
 homeScreen.classList.remove('is-poster-impact');
 newCaseStage.hidden=true;
 newCaseStage.classList.remove('is-exiting');
 newPosterBoard.hidden=true;
 newPosterBoard.classList.remove('is-expanded','is-settled');
 newCaseCards.sort((first,second)=>Number(first.dataset.caseIndex)-Number(second.dataset.caseIndex));
 newPosterBoard.append(...newCaseCards);
 showNewCaseCard(0);
 newVisitButton.hidden=true;
 newVisitButton.disabled=false;
 newInterrogationScene.hidden=true;
 newInterrogationIndex=0;
 newInterrogationMode='intro';
 newInterrogationIntroDone=false;
 newEvidenceUnlocked=false;
 newEvidenceFound=false;
 newQuestStage='not-started';
 cancelNewInventoryDrag();
 cancelNewAcquisition();
 hideNewInterrogationQuestStatus();
 hideNewJailQuestStatus();
 newEvidenceFlipping=0;
 newEvidencePhotos.forEach(photo=>photo.classList.remove('is-turning'));
 newEvidencePhotoOrder.splice(0,newEvidencePhotoOrder.length,...newEvidencePhotos);
 newEvidenceMagnifierDrag=null;
 newEvidenceMagnifier.classList.remove('is-over-photo');
 newEvidenceMagnifier.style.removeProperty('left');
 newEvidenceMagnifier.style.removeProperty('top');
 newEvidenceMagnifier.style.removeProperty('right');
 closeNewInventories();
 renderNewInterrogation();
 newJailScene.hidden=true;
 newJailScene.classList.remove('is-entering','has-prisoner-controls','is-note-open');
 if(newJailNotePageAnimation) newJailNotePageAnimation.cancel();
 newJailNoteFlip.getAnimations().forEach(animation=>animation.cancel());
 newJailNoteCard.getAnimations().forEach(animation=>animation.cancel());
 newJailNoteFlip.hidden=true;
 newJailNotePageAnimation=null;
 newJailNoteInfoIndex=0;
 newJailNoteTab='info';
 newSelectedMark=null;
 newJailMarkDrag=null;
 newJailMarkTools.forEach(tool=>tool.classList.remove('is-dragging'));
 window.clearTimeout(newNoteTutorialTimer);
 newNoteTutorialTimer=0;
 newNoteTutorial.hidden=true;
 newNoteTutorialSeen=false;
 newNoteTutorialStep=0;
 newSuspectSelectionPromptSeen=false;
 if(newSuspectPrompt.open) newSuspectPrompt.close();
 if(newAccuseDialog.open) newAccuseDialog.close();
 newAccusedIndex=null;
 newJailSuspects.forEach(button=>button.classList.remove('is-accused'));
 newJailMarkGhost.hidden=true;
 newJailMarkStatus.textContent='';
 newSuspectMarks.fill(null);
 renderNewSuspectMarks();
 newJailNoteToggle.setAttribute('aria-expanded','false');
 newJailNoteToggle.setAttribute('aria-label','노트 펼치기');
 homeScreen.classList.remove('is-jail-scene');
 newJailDialog.hidden=true;
 newPrisonerNotes.forEach(note=>note.clear());
 newPrisonerDialogueHistory.length=0;
 newInterrogationButton.hidden=true;
 showNewPrisoner(0);
};
const startNewExperience=()=>{
 resetNewExperience();
 newStartButton.hidden=true;
 newGoodsButton.hidden=true;
 newStoryTitle.hidden=true;
 newStoryCopy.hidden=true;
 newPosterReveal.classList.remove('is-falling-away');
 newPosterReveal.hidden=false;
 newSequenceTimer=window.setTimeout(()=>{
  newPosterReveal.classList.add('is-falling-away');
  newSequenceTimer=window.setTimeout(()=>{
   newPosterReveal.classList.remove('is-falling-away');
   newPosterReveal.hidden=true;
   newCaseStage.hidden=false;
   newPosterBoard.hidden=false;
   newVisitButton.hidden=false;
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) finishNewCaseArrival();
  },900);
 },3350);
};
newStartButton.addEventListener('click',startNewExperience);
newGoodsButton.addEventListener('click',()=>{
 newGoodsConfirm.showModal();
 newGoodsCancel.focus();
});
newGoodsConfirm.addEventListener('keydown',event=>{
 if(event.key!=='Escape') return;
 event.preventDefault();
 newGoodsConfirm.close();
});
newGoodsCancel.addEventListener('click',()=>newGoodsConfirm.close());
newGoodsContinue.addEventListener('click',()=>{
 newGoodsConfirm.close();
 navigateHome('christmas',homeScreen.dataset.character||'rabbit');
});
document.querySelector('#newPreviousPrisoner').addEventListener('click',()=>showNewPrisoner(newPrisonerIndex-1));
document.querySelector('#newNextPrisoner').addEventListener('click',()=>showNewPrisoner(newPrisonerIndex+1));
newJailConfirm.addEventListener('click',()=>{
 if(newJailDialog.hidden) return;
 newJailDialog.hidden=true;
 newJailScene.classList.add('has-prisoner-controls');
 document.querySelector('#newNextPrisoner').focus();
});
newJailBack.addEventListener('click',()=>{
 navigateHome('home');
 document.querySelector('.home-menu a[data-view-link="home"]').focus({preventScroll:true});
});
document.querySelector('#newInterrogationHome').addEventListener('click',()=>{
 navigateHome('home');
 document.querySelector('.home-menu a[data-view-link="home"]').focus({preventScroll:true});
});
newInterrogationNext.addEventListener('click',()=>{
 if(newInterrogationNext.hidden) return;
 newInterrogationIndex++;
 renderNewInterrogation();
 if(newInterrogationNext.hidden) newInterrogationVisit.focus();
});
newInterrogationTiger.addEventListener('click',()=>{
 if(!newInterrogationIntroDone) return;
 newInterrogationMode='question';
 renderNewInterrogation();
 if(!newInterrogationAnswer.hidden) newInterrogationAnswer.focus();
});
newInterrogationAnswer.addEventListener('click',()=>{
 newInterrogationMode='hint';
 renderNewInterrogation();
 newInterrogationHintNext.focus();
});
const showNewEvidence=()=>{
 cancelNewAcquisition();
 newInterrogationMode='evidence';
 renderNewInterrogation();
 const panel=newEvidencePanel.getBoundingClientRect();
 const lens=newEvidenceMagnifier.getBoundingClientRect();
 positionNewEvidenceMagnifier(lens.left-panel.left,lens.top-panel.top);
 newEvidenceClose.focus();
};
newInterrogationHintNext.addEventListener('click',()=>{
 if(newInterrogationMode!=='hint') return;
 newEvidenceUnlocked=true;
 showNewEvidence();
});
newShowEvidence.addEventListener('click',()=>{
 if(!newEvidenceUnlocked&&!newEvidenceFound) return;
 showNewEvidence();
});
newInterrogationDonut.addEventListener('click',()=>{
 if(newQuestStage!=='find-donut'){
  showNewInterrogationQuestStatus(newQuestStage==='not-started'
   ?'쓰레기통에 특별한 것은 없어 보인다.'
   :'쓰레기통은 이제 비어 있다.');
  return;
 }
 newQuestStage='has-donut';
 renderNewInterrogation();
 hideNewInterrogationQuestStatus();
 showNewItemAcquisition(newInterrogationScene,newInterrogationDonut,newEvidenceBag,'NEW컨셉/도넛.png','도넛을 얻었다!',false,true);
});
newEvidenceClose.addEventListener('click',()=>{
 cancelNewAcquisition();
 finishNewEvidenceFlip();
 newInterrogationMode='idle';
 renderNewInterrogation();
 newShowEvidence.focus();
});
const flipNewEvidencePhoto=direction=>{
 if(newEvidenceFlipping) return;
 newEvidenceFlipping=direction;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  finishNewEvidenceFlip();
 }else{
  newEvidencePhotoOrder[0].classList.add('is-turning');
 }
};
newEvidencePrevious.addEventListener('click',()=>flipNewEvidencePhoto(-1));
newEvidenceNext.addEventListener('click',()=>flipNewEvidencePhoto(1));
newEvidencePhotosGroup.addEventListener('animationend',event=>{
 if(event.animationName==='new-evidence-photo-turn'&&event.target===newEvidencePhotoOrder[0]) finishNewEvidenceFlip();
});
newEvidencePhotosGroup.addEventListener('transitionend',event=>{
 if(event.target===newEvidencePhotoOrder[0]&&event.propertyName==='transform') updateNewEvidenceMagnifier();
});
const positionNewEvidenceMagnifier=(left,top)=>{
 const panel=newEvidencePanel.getBoundingClientRect();
 const lens=newEvidenceMagnifier.getBoundingClientRect();
 const glass=newEvidenceMagnifierGlass.getBoundingClientRect();
 const centerX=glass.left-lens.left+glass.width/2;
 const centerY=glass.top-lens.top+glass.height/2;
 newEvidenceMagnifier.style.left=`${Math.max(-centerX,Math.min(panel.width-centerX,left))}px`;
 newEvidenceMagnifier.style.top=`${Math.max(-centerY,Math.min(panel.height-centerY,top))}px`;
 newEvidenceMagnifier.style.right='auto';
 const {photo,x,y}=getNewEvidenceMagnifierGeometry();
 const overPhoto=x>=photo.offsetWidth*.12&&x<=photo.offsetWidth*.88
  &&y>=photo.offsetHeight*.08&&y<=photo.offsetHeight*.92;
 if(overPhoto!==newEvidenceMagnifier.classList.contains('is-over-photo')){
  const before=newEvidenceMagnifierGlass.getBoundingClientRect();
  newEvidenceMagnifier.classList.toggle('is-over-photo',overPhoto);
  const after=newEvidenceMagnifierGlass.getBoundingClientRect();
  newEvidenceMagnifier.style.left=`${parseFloat(newEvidenceMagnifier.style.left)+before.left+before.width/2-after.left-after.width/2}px`;
  newEvidenceMagnifier.style.top=`${parseFloat(newEvidenceMagnifier.style.top)+before.top+before.height/2-after.top-after.height/2}px`;
 }
 updateNewEvidenceMagnifier();
};
const selectNewEvidenceThroughMagnifier=(clientX,clientY)=>{
 if(newEvidenceFur.hidden||newEvidenceFlipping) return;
 const {glass,inverse,x,y}=getNewEvidenceMagnifierGeometry();
 const dx=clientX-(glass.left+glass.width/2);
 const dy=clientY-(glass.top+glass.height/2);
 if(Math.hypot(dx,dy)>glass.width/2) return;
 const offset=new DOMPoint(dx/3,dy/3).matrixTransform(inverse);
 const furX=newEvidenceFur.offsetLeft;
 const furY=newEvidenceFur.offsetTop;
 if(Math.abs(x+offset.x-furX)<=newEvidenceFur.offsetWidth/2&&Math.abs(y+offset.y-furY)<=newEvidenceFur.offsetHeight/2) newEvidenceFur.click();
};
newEvidenceMagnifier.addEventListener('pointerdown',event=>{
 if(event.button!==0) return;
 const lens=newEvidenceMagnifier.getBoundingClientRect();
 newEvidenceMagnifierDrag={id:event.pointerId,offsetX:event.clientX-lens.left,offsetY:event.clientY-lens.top,startX:event.clientX,startY:event.clientY,moved:false};
 newEvidenceMagnifier.setPointerCapture(event.pointerId);
 event.preventDefault();
});
newEvidenceMagnifier.addEventListener('pointermove',event=>{
 if(!newEvidenceMagnifierDrag||newEvidenceMagnifierDrag.id!==event.pointerId) return;
 const drag=newEvidenceMagnifierDrag;
 if(Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>4) drag.moved=true;
 if(!drag.moved) return;
 const panel=newEvidencePanel.getBoundingClientRect();
 positionNewEvidenceMagnifier(event.clientX-panel.left-drag.offsetX,event.clientY-panel.top-drag.offsetY);
 const lens=newEvidenceMagnifier.getBoundingClientRect();
 drag.offsetX=event.clientX-lens.left;
 drag.offsetY=event.clientY-lens.top;
});
newEvidenceMagnifier.addEventListener('pointerup',event=>{
 if(!newEvidenceMagnifierDrag||newEvidenceMagnifierDrag.id!==event.pointerId) return;
 const moved=newEvidenceMagnifierDrag.moved;
 newEvidenceMagnifierDrag=null;
 if(!moved) selectNewEvidenceThroughMagnifier(event.clientX,event.clientY);
});
newEvidenceMagnifier.addEventListener('pointercancel',()=>{
 newEvidenceMagnifierDrag=null;
});
newEvidenceMagnifier.addEventListener('click',event=>{
 if(event.detail!==0) return;
 const glass=newEvidenceMagnifierGlass.getBoundingClientRect();
 selectNewEvidenceThroughMagnifier(glass.left+glass.width/2,glass.top+glass.height/2);
});
newEvidenceMagnifier.addEventListener('keydown',event=>{
 const directions={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
 if(!(event.key in directions)) return;
 event.preventDefault();
 const panel=newEvidencePanel.getBoundingClientRect();
 const lens=newEvidenceMagnifier.getBoundingClientRect();
 const [dx,dy]=directions[event.key];
 positionNewEvidenceMagnifier(lens.left-panel.left+dx,lens.top-panel.top+dy);
});
window.addEventListener('resize',()=>{
 if(newEvidencePanel.hidden) return;
 const panel=newEvidencePanel.getBoundingClientRect();
 const lens=newEvidenceMagnifier.getBoundingClientRect();
 positionNewEvidenceMagnifier(lens.left-panel.left,lens.top-panel.top);
});
const getNewQuestInventory=()=>{
 const items=[];
 if(newEvidenceFound) items.push({id:'fur',name:'수상한 털',image:'NEW컨셉/멍석이털.png',description:'용의자가 사진을 불태우려다 남긴 흔적같다.'});
 if(newQuestStage==='has-donut') items.push({id:'donut',name:'도넛',image:'NEW컨셉/도넛.png'});
 if(newQuestStage==='has-candy') items.push({id:'candy',name:'딸기사탕',image:'NEW컨셉/딸기사탕.png'});
 return items;
};
function renderNewInventories(){
 const items=getNewQuestInventory();
 newInventoryWrappers.forEach(wrapper=>{
  const list=wrapper.querySelector('.new-inventory-items');
  list.replaceChildren(...items.map(item=>{
   const entry=document.createElement('li');
   const image=document.createElement('img');
   image.src=asset(item.image);
   image.alt='';
   const name=document.createElement('span');
   name.textContent=item.name;
   if(item.description){
    entry.classList.add('new-inventory-with-description');
    const description=document.createElement('small');
    description.className='new-inventory-item-description';
    description.textContent=item.description;
    name.append(description);
   }
   if(wrapper.classList.contains('new-jail-inventory')&&item.id!=='fur'){
    const itemButton=document.createElement('button');
    itemButton.type='button';
    itemButton.className='new-inventory-item';
    itemButton.dataset.item=item.id;
    itemButton.setAttribute('aria-label',`${item.name}을 ${item.id==='donut'?'숭민이':'낼름이'}에게 끌거나 클릭해서 주기`);
    itemButton.append(image,name);
    entry.append(itemButton);
   }else{
    entry.append(image,name);
   }
   return entry;
  }));
  wrapper.querySelector('.new-inventory-empty').hidden=items.length>0;
 });
}
function setNewInventoryOpen(wrapper,isOpen){
 window.clearTimeout(newInventoryCloseTimer);
 newInventoryCloseTimer=0;
 if(!isOpen&&newInventoryDrag?.wrapper===wrapper) cancelNewInventoryDrag();
 const button=wrapper.querySelector('.new-inventory-toggle');
 const panel=wrapper.querySelector('.new-inventory-panel');
 wrapper.classList.toggle('is-open',isOpen);
 button.setAttribute('aria-expanded',String(isOpen));
 button.setAttribute('aria-label',isOpen?'가방 닫기':'가방 열기');
 panel.setAttribute('aria-hidden',String(!isOpen));
 if(isOpen){
  renderNewInventories();
  newInventoryCloseTimer=window.setTimeout(()=>setNewInventoryOpen(wrapper,false),4000);
 }
}
function closeNewInventories(){
 newInventoryWrappers.forEach(wrapper=>setNewInventoryOpen(wrapper,false));
}
newInventoryWrappers.forEach(wrapper=>{
 const button=wrapper.querySelector('.new-inventory-toggle');
 button.addEventListener('click',()=>{
  const shouldOpen=!wrapper.classList.contains('is-open');
  if(shouldOpen) newInventoryWrappers.forEach(other=>{
   if(other!==wrapper) setNewInventoryOpen(other,false);
  });
  setNewInventoryOpen(wrapper,shouldOpen);
 });
 wrapper.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!wrapper.classList.contains('is-open')) return;
  event.preventDefault();
  event.stopPropagation();
  setNewInventoryOpen(wrapper,false);
  button.focus({preventScroll:true});
 });
});
document.addEventListener('pointerdown',event=>{
 newInventoryWrappers.forEach(wrapper=>{
  if(wrapper.classList.contains('is-open')&&!wrapper.contains(event.target)) setNewInventoryOpen(wrapper,false);
 });
});
function giveNewJailItem(item){
 const expected=item==='donut'?'숭이':'뱀';
 const stage=item==='donut'?'has-donut':'has-candy';
 if(newQuestStage!==stage) return;
 if(newPrisoners[newPrisonerIndex].animal!==expected){
  showNewJailQuestStatus(item==='donut'?'도넛을 숭민이에게 가져다주세요.':'딸기사탕을 낼름이에게 가져다주세요.');
  return;
 }
 newQuestStage=item==='donut'?'donut-delivered':'candy-delivered';
 closeNewInventories();
 hideNewJailQuestStatus();
 startNewPrisonerDialogue();
 newJailedDuck.focus({preventScroll:true});
}
function cancelNewInventoryDrag(){
 if(!newInventoryDrag) return;
 const {wrapper,id,ghost,button}=newInventoryDrag;
 newInventoryDrag=null;
 if(wrapper.hasPointerCapture(id)) wrapper.releasePointerCapture(id);
 button.classList.remove('is-dragging');
 ghost.remove();
}
const newJailInventory=newJailBundle.closest('.new-inventory');
newJailInventory.addEventListener('pointerdown',event=>{
 const button=event.target.closest('.new-inventory-item');
 if(!button||event.button!==0||newInventoryDrag) return;
 const ghost=document.createElement('img');
 ghost.className='new-inventory-drag-ghost';
 ghost.src=button.querySelector('img').src;
 ghost.alt='';
 ghost.hidden=true;
 newJailScene.append(ghost);
 newInventoryDrag={id:event.pointerId,wrapper:newJailInventory,button,ghost,item:button.dataset.item,startX:event.clientX,startY:event.clientY,moved:false};
 newJailInventory.setPointerCapture(event.pointerId);
 button.focus({preventScroll:true});
 event.preventDefault();
});
newJailInventory.addEventListener('pointermove',event=>{
 if(!newInventoryDrag||newInventoryDrag.id!==event.pointerId) return;
 const drag=newInventoryDrag;
 if(Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>5) drag.moved=true;
 if(!drag.moved) return;
 drag.button.classList.add('is-dragging');
 const scene=newJailScene.getBoundingClientRect();
 drag.ghost.hidden=false;
 drag.ghost.style.left=`${event.clientX-scene.left}px`;
 drag.ghost.style.top=`${event.clientY-scene.top}px`;
});
newJailInventory.addEventListener('pointerup',event=>{
 if(!newInventoryDrag||newInventoryDrag.id!==event.pointerId) return;
 const {item,moved}=newInventoryDrag;
 const target=newJailedDuck.getBoundingClientRect();
 const onPrisoner=event.clientX>=target.left&&event.clientX<=target.right&&event.clientY>=target.top&&event.clientY<=target.bottom;
 cancelNewInventoryDrag();
 if(!moved||onPrisoner) giveNewJailItem(item);
});
newJailInventory.addEventListener('pointercancel',cancelNewInventoryDrag);
newJailInventory.addEventListener('click',event=>{
 const button=event.target.closest('.new-inventory-item');
 if(button&&event.detail===0) giveNewJailItem(button.dataset.item);
});
function cancelNewAcquisition(){
 if(!newAcquisition) return;
 const {element,animation,timer}=newAcquisition;
 newAcquisition=null;
 if(animation) animation.cancel();
 window.clearTimeout(timer);
 element.remove();
}
function showNewItemAcquisition(scene,source,bag,imagePath,message,isClue=false,aboveSource=false){
 cancelNewAcquisition();
 const sceneRect=scene.getBoundingClientRect();
 const sourceRect=source.getBoundingClientRect();
 const bagRect=bag.getBoundingClientRect();
 const size=Math.min(sceneRect.width*.7,sceneRect.height*.58,isClue?480:300);
 const startX=sourceRect.left+sourceRect.width/2-sceneRect.left;
 const startY=sourceRect.top+sourceRect.height/2-sceneRect.top;
 const endX=bagRect.left+bagRect.width/2-sceneRect.left;
 const endY=bagRect.top+bagRect.height/2-sceneRect.top;
 const middleX=aboveSource?Math.min(sceneRect.width-size/2,Math.max(size/2,startX)):sceneRect.width/2;
 const middleY=aboveSource?Math.max(size/2,sourceRect.top-sceneRect.top-size*.4):sceneRect.height*.43;
 const overlay=document.createElement('div');
 overlay.className='new-item-acquisition';
 overlay.setAttribute('role','status');
 overlay.setAttribute('aria-live','polite');
 const image=document.createElement('img');
 image.src=asset(imagePath);
 image.alt='';
 image.style.width=`${size}px`;
 const sparkles=document.createElement('span');
 sparkles.className='new-item-acquisition-sparkles';
 sparkles.setAttribute('aria-hidden','true');
 sparkles.style.left=`${middleX}px`;
 sparkles.style.top=`${middleY}px`;
 sparkles.textContent='✦　✧　✦';
 const label=document.createElement('div');
 label.className='new-item-acquisition-label';
 if(isClue){
  const badge=document.createElement('strong');
  badge.textContent='단서';
  label.append(badge);
 }
 const text=document.createElement('span');
 text.textContent=message;
 label.append(text);
 overlay.append(image,sparkles,label);
 scene.append(overlay);
 const transform=(x,y,scale)=>`translate(${x-size/2}px, ${y-size/2}px) scale(${scale})`;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let animation=null;
 let timer=0;
 if(reduced){
  image.style.transform=transform(middleX,middleY,1);
  timer=window.setTimeout(cancelNewAcquisition,1800);
 }else{
  animation=image.animate([
   {transform:transform(startX,startY,.15),opacity:0,offset:0},
   {transform:transform(middleX,middleY,1),opacity:1,offset:.24},
   {transform:transform(middleX,middleY,1),opacity:1,offset:.68},
   {transform:transform(endX,endY,.12),opacity:0,offset:1}
  ],{duration:2400,easing:'ease-in-out',fill:'forwards'});
  animation.onfinish=cancelNewAcquisition;
 }
 newAcquisition={element:overlay,animation,timer};
}
newEvidenceFur.addEventListener('click',()=>{
 if(newEvidenceFound) return;
 const furRect=newEvidenceFur.getBoundingClientRect();
 newEvidenceFound=true;
 newEvidenceFur.hidden=true;
 newEvidenceMagnifiedFur.hidden=true;
 renderNewInventories();
 showNewItemAcquisition(newInterrogationScene,{getBoundingClientRect:()=>furRect},newEvidenceBag,'NEW컨셉/멍석이털.png','수상한 털을 얻었다!',true);
 newEvidenceBag.focus({preventScroll:true});
});
const newNoteTutorialSteps=[
 {tab:'info',text:'죄수 정보를 누르면 죄수들의 정보를 알 수 있습니다.'},
 {tab:'dialogue',text:'대화 내용을 누르면 대화했던 내용을 볼 수 있습니다.'},
 {tab:'suspects',text:'범죄자 추리기를 누르면 단서들을 모아 진짜 범죄자를 찾아보세요.'}
];
const renderNewNoteTutorial=()=>{
 const step=newNoteTutorialSteps[newNoteTutorialStep];
 const target=newJailNoteTabs.find(tab=>tab.dataset.noteTab===step.tab).getBoundingClientRect();
 const scene=newJailScene.getBoundingClientRect();
 newNoteTutorialHighlight.style.left=`${target.left-scene.left-4}px`;
 newNoteTutorialHighlight.style.top=`${target.top-scene.top-4}px`;
 newNoteTutorialHighlight.style.width=`${target.width+8}px`;
 newNoteTutorialHighlight.style.height=`${target.height+8}px`;
 newNoteTutorialText.textContent=step.text;
 newNoteTutorialNext.textContent=newNoteTutorialStep===newNoteTutorialSteps.length-1?'시작하기':'다음';
};
const finishNewNoteTutorial=()=>{
 newNoteTutorial.hidden=true;
 newJailNoteToggle.focus({preventScroll:true});
 maybeShowNewSuspectPrompt();
};
newNoteTutorialNext.addEventListener('click',()=>{
 if(newNoteTutorialStep===newNoteTutorialSteps.length-1){
  finishNewNoteTutorial();
  return;
 }
 newNoteTutorialStep++;
 renderNewNoteTutorial();
});
newNoteTutorial.addEventListener('keydown',event=>{
 if(event.key==='Tab'){
  event.preventDefault();
  newNoteTutorialNext.focus();
 }else if(event.key==='Escape'){
  event.preventDefault();
  event.stopPropagation();
  finishNewNoteTutorial();
 }
});
window.addEventListener('resize',()=>{
 if(!newNoteTutorial.hidden) renderNewNoteTutorial();
});
const setNewJailNoteOpen=isOpen=>{
 if(isOpen) closeNewInventories();
 newJailScene.classList.toggle('is-note-open',isOpen);
 newJailNoteToggle.setAttribute('aria-expanded',String(isOpen));
 newJailNoteToggle.setAttribute('aria-label',isOpen?'노트 접기':'노트 펼치기');
 if(!isOpen){
  if(newSuspectPrompt.open) newSuspectPrompt.close();
  newJailMarkDrag=null;
  newJailMarkGhost.hidden=true;
  newJailMarkTools.forEach(tool=>tool.classList.remove('is-dragging'));
  window.clearTimeout(newNoteTutorialTimer);
  newNoteTutorialTimer=0;
  newNoteTutorial.hidden=true;
 }else if(!newNoteTutorialSeen&&!newNoteTutorialTimer){
  const delay=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:500;
  newNoteTutorialTimer=window.setTimeout(()=>{
   newNoteTutorialTimer=0;
   newNoteTutorialSeen=true;
   newNoteTutorialStep=0;
   newNoteTutorial.hidden=false;
   renderNewNoteTutorial();
   newNoteTutorialNext.focus({preventScroll:true});
  },delay);
 }
 if(!isOpen&&newJailNotePageAnimation){
  newJailNotePageAnimation.cancel();
  newJailNoteFlip.getAnimations().forEach(animation=>animation.cancel());
  newJailNoteCard.getAnimations().forEach(animation=>animation.cancel());
  newJailNoteFlip.hidden=true;
  newJailNotePageAnimation=null;
 }
 renderNewPrisonerNote();
 if(isOpen) maybeShowNewSuspectPrompt();
};
const maybeShowNewSuspectPrompt=()=>{
 if(newQuestStage!=='clue'||newSuspectSelectionPromptSeen||newJailNoteTab!=='suspects'
  ||newJailScene.hidden||!newJailScene.classList.contains('is-note-open')
  ||!newNoteTutorial.hidden||newNoteTutorialTimer||newJailNotePageAnimation) return;
 newSuspectSelectionPromptSeen=true;
 newSelectedMark=null;
 renderNewSuspectMarks();
 newSuspectPrompt.showModal();
 newSuspectPromptConfirm.focus();
};
newSuspectPromptConfirm.addEventListener('click',()=>newSuspectPrompt.close());
newJailNoteToggle.addEventListener('click',()=>{
 setNewJailNoteOpen(!newJailScene.classList.contains('is-note-open'));
});
newJailNoteClose.addEventListener('click',()=>{
 setNewJailNoteOpen(false);
 newJailNoteToggle.focus({preventScroll:true});
});
const animateNewJailNoteChange=(change,direction,focusTarget)=>{
 if(newJailNotePageAnimation) return;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  change();
  renderNewPrisonerNote();
  focusTarget.focus({preventScroll:true});
  maybeShowNewSuspectPrompt();
  return;
 }
 const startFrames=[
  {transform:'perspective(900px) rotateY(0deg)',opacity:1},
  {transform:`perspective(900px) rotateY(${direction*-80}deg)`,opacity:.25}
 ];
 newJailNoteFlip.hidden=false;
 const sheetStart=newJailNoteFlip.animate(startFrames,{duration:220,easing:'ease-in',fill:'forwards'});
 const start=newJailNoteWriting.animate(startFrames,{duration:220,easing:'ease-in',fill:'forwards'});
 const cardStart=newJailNoteCard.animate([
  {transform:'translateX(0) rotate(-2deg)',opacity:1},
  {transform:`translateX(${direction*-18}px) rotate(${direction*-7}deg)`,opacity:.15}
 ],{duration:220,easing:'ease-in',fill:'forwards'});
 newJailNotePageAnimation=start;
 newJailNotePrevious.disabled=true;
 newJailNoteNext.disabled=true;
 start.onfinish=()=>{
  change();
  renderNewPrisonerNote();
  const endFrames=[
   {transform:`perspective(900px) rotateY(${direction*80}deg)`,opacity:.25},
   {transform:'perspective(900px) rotateY(0deg)',opacity:1}
  ];
  const sheetEnd=newJailNoteFlip.animate(endFrames,{duration:220,easing:'ease-out'});
  const end=newJailNoteWriting.animate(endFrames,{duration:220,easing:'ease-out'});
  const cardEnd=newJailNoteCard.animate([
   {transform:`translateX(${direction*18}px) rotate(${direction*7}deg)`,opacity:.15},
   {transform:'translateX(0) rotate(-2deg)',opacity:1}
  ],{duration:220,easing:'ease-out'});
  newJailNotePageAnimation=end;
  start.cancel();
  sheetStart.cancel();
  cardStart.cancel();
  end.onfinish=()=>{
   newJailNotePageAnimation=null;
   newJailNoteFlip.hidden=true;
   sheetEnd.cancel();
   cardEnd.cancel();
   renderNewPrisonerNote();
   focusTarget.focus({preventScroll:true});
   maybeShowNewSuspectPrompt();
  };
 };
};
const turnNewJailNotePage=direction=>{
 if(newJailNoteTab!=='info') return;
 const target=newJailNoteInfoIndex+direction;
 if(target<0||target>=newPrisoners.length) return;
 animateNewJailNoteChange(()=>{
  newJailNoteInfoIndex=target;
 },direction,direction>0?newJailNotePrevious:newJailNoteNext);
};
newJailNotePrevious.addEventListener('click',()=>turnNewJailNotePage(-1));
newJailNoteNext.addEventListener('click',()=>turnNewJailNotePage(1));
newJailNoteTabs.forEach((tab,index)=>tab.addEventListener('click',()=>{
 if(tab.dataset.noteTab===newJailNoteTab) return;
 const currentIndex=newJailNoteTabs.findIndex(item=>item.dataset.noteTab===newJailNoteTab);
 animateNewJailNoteChange(()=>{newJailNoteTab=tab.dataset.noteTab;},index>currentIndex?1:-1,tab);
}));
newJailMarkTools.forEach(tool=>{
 tool.addEventListener('pointerdown',event=>{
  if(event.button!==0||newJailNotePageAnimation) return;
  newJailMarkDrag={id:event.pointerId,mark:tool.dataset.mark,startX:event.clientX,startY:event.clientY,moved:false};
  newJailMarkGhost.replaceChildren(tool.firstElementChild.cloneNode(true));
  newJailMarkGhost.classList.toggle('is-touch',event.pointerType==='touch');
  tool.setPointerCapture(event.pointerId);
  event.preventDefault();
 });
 tool.addEventListener('pointermove',event=>{
  if(!newJailMarkDrag||newJailMarkDrag.id!==event.pointerId) return;
  if(Math.hypot(event.clientX-newJailMarkDrag.startX,event.clientY-newJailMarkDrag.startY)>4) newJailMarkDrag.moved=true;
  if(!newJailMarkDrag.moved) return;
  tool.classList.add('is-dragging');
  const note=newJailNote.getBoundingClientRect();
  newJailMarkGhost.style.left=`${event.clientX-note.left}px`;
  newJailMarkGhost.style.top=`${event.clientY-note.top}px`;
  newJailMarkGhost.hidden=false;
 });
 tool.addEventListener('pointerup',event=>{
  if(!newJailMarkDrag||newJailMarkDrag.id!==event.pointerId) return;
  const drag=newJailMarkDrag;
  newJailMarkDrag=null;
  newJailMarkGhost.hidden=true;
  tool.classList.remove('is-dragging');
  if(drag.moved){
   const target=newJailSuspects.find(button=>{
    const rect=button.getBoundingClientRect();
    return event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;
   });
   if(target) applyNewSuspectMark(Number(target.dataset.prisonerIndex),drag.mark);
  }else{
   selectNewJailMark(drag.mark);
  }
 });
 tool.addEventListener('pointercancel',()=>{
  newJailMarkDrag=null;
  newJailMarkGhost.hidden=true;
  tool.classList.remove('is-dragging');
 });
 tool.addEventListener('click',event=>{
  if(event.detail!==0) return;
  selectNewJailMark(tool.dataset.mark);
 });
});
newJailSuspects.forEach(button=>button.addEventListener('click',()=>{
 const index=Number(button.dataset.prisonerIndex);
 if(newSelectedMark){
  applyNewSuspectMark(index,newSelectedMark);
  return;
 }
 if(newQuestStage!=='clue'){
  newJailMarkStatus.textContent='아직 단서가 부족해요. 낼름이의 단서를 먼저 확인하세요.';
  return;
 }
 newAccusedIndex=index;
 button.classList.add('is-accused');
 newAccuseText.textContent='이 친구를 진짜 도둑으로 선택하시겠습니까?';
 newAccuseActions.hidden=false;
 newAccuseRetry.hidden=true;
 newAccuseCelebration.hidden=true;
 newAccuseGoods.hidden=true;
 newAccuseDialog.classList.remove('is-success');
 newAccuseDialog.showModal();
 newAccuseCancel.focus();
}));
newAccuseCancel.addEventListener('click',()=>newAccuseDialog.close());
newAccuseRetry.addEventListener('click',()=>newAccuseDialog.close());
newAccuseConfirm.addEventListener('click',()=>{
 if(newAccusedIndex===null) return;
 newAccuseActions.hidden=true;
 if(newPrisoners[newAccusedIndex].animal==='개'){
  newAccuseText.textContent='진짜 도둑을 찾았습니다! 잃어버렸던 물건들을 찾았어요!';
  newAccuseDialog.classList.add('is-success');
  newAccuseCelebration.hidden=false;
  newAccuseGoods.hidden=false;
  newAccuseGoods.focus();
 }else{
  newAccuseText.textContent='이 친구가 아닌 것 같다..';
  newAccuseRetry.hidden=false;
  newAccuseRetry.focus();
 }
});
newAccuseGoods.addEventListener('click',()=>{
 newAccuseDialog.close();
 navigateHome('christmas',homeScreen.dataset.character||'rabbit');
});
newAccuseDialog.addEventListener('keydown',event=>{
 if(event.key!=='Escape') return;
 event.preventDefault();
 event.stopPropagation();
 newAccuseDialog.close();
});
newAccuseDialog.addEventListener('close',()=>{
 newJailSuspects.forEach(button=>button.classList.remove('is-accused'));
 newAccusedIndex=null;
});
renderNewSuspectMarks();
newJailNote.addEventListener('keydown',event=>{
 if(event.target!==newJailNoteToggle||newJailNoteTab!=='dialogue'||!newJailScene.classList.contains('is-note-open')||newJailNoteDialogue.scrollHeight<=newJailNoteDialogue.clientHeight) return;
 const scrollAmounts={ArrowDown:40,ArrowUp:-40,PageDown:newJailNoteDialogue.clientHeight,PageUp:-newJailNoteDialogue.clientHeight};
 if(event.key in scrollAmounts){
  event.preventDefault();
  newJailNoteDialogue.scrollTop+=scrollAmounts[event.key];
 }
});
newJailScene.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&newJailScene.classList.contains('is-note-open')){
  setNewJailNoteOpen(false);
  newJailNoteToggle.focus({preventScroll:true});
 }
});
const enterNewInterrogation=()=>{
 cancelNewAcquisition();
 closeNewInventories();
 window.clearTimeout(newSequenceTimer);
 newSequenceTimer=0;
 newCaseStage.hidden=true;
 newJailScene.hidden=true;
 newInterrogationScene.hidden=false;
 hideNewInterrogationQuestStatus();
 homeScreen.classList.add('is-jail-scene');
 if(newInterrogationIntroDone){
  newInterrogationMode='idle';
  newEvidenceUnlocked=false;
 }
 renderNewInterrogation();
 (newInterrogationIntroDone?newInterrogationTiger:newInterrogationNext).focus();
};
newInterrogationButton.addEventListener('click',()=>{
 if(!newInterrogationButton.hidden) enterNewInterrogation();
});
const enterNewJail=()=>{
 cancelNewAcquisition();
 closeNewInventories();
 const isReturning=newJailScene.classList.contains('has-prisoner-controls');
 newInterrogationScene.hidden=true;
 hideNewInterrogationQuestStatus();
 newCaseStage.hidden=true;
 newJailScene.hidden=false;
 homeScreen.classList.add('is-jail-scene');
 if(isReturning){
  showNewPrisoner(newPrisonerIndex);
  newJailedDuck.focus({preventScroll:true});
  return;
 }
 newJailScene.classList.remove('is-entering','has-prisoner-controls');
 newJailDialog.hidden=true;
 void newJailScene.offsetWidth;
 newJailScene.classList.add('is-entering');
 newSequenceTimer=window.setTimeout(()=>{
  newJailScene.classList.remove('is-entering');
  newJailDialog.hidden=false;
  newJailConfirm.focus();
  newSequenceTimer=0;
 },2450);
};
newInterrogationVisit.addEventListener('click',()=>{
 newInterrogationIntroDone=true;
 enterNewJail();
});
newReturnVisit.addEventListener('click',enterNewJail);
newVisitButton.addEventListener('click',()=>{
 if(newVisitButton.hidden||newVisitButton.disabled) return;
 cancelCaseFlip();
 newVisitButton.disabled=true;
 newCaseStage.classList.add('is-exiting');
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) enterNewInterrogation();
});
const christmasCollection=pageViews.christmas;
const christmasProductName=document.querySelector('#christmasProductName');
const christmasSlots=Array.from(christmasCollection.querySelectorAll('.christmas-product-slot'));
const christmasCanvas=christmasCollection.querySelector('.christmas-lights');
const christmasContext=christmasCanvas.getContext('2d');
const christmasReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const christmasDust=Array.from({length:110},()=>({
 x:Math.random(),
 y:Math.random(),
 radius:.45+Math.random()*.9,
 opacity:.16+Math.random()*.2,
 phase:Math.random()*Math.PI*2,
 speed:3+Math.random()*5,
 drift:5+Math.random()*12
}));
let activeChristmasSlot=null;
let christmasTarget=null;
let christmasLights=null;
let christmasLightFrame=null;
let christmasLastFrame=null;
let christmasFloorLight=0;
function requestChristmasLights(){
 if(christmasLightFrame===null&&!christmasCollection.hidden&&document.visibilityState==='visible'){
  christmasLightFrame=requestAnimationFrame(drawChristmasLights);
 }
}
function drawChristmasLights(timestamp){
 christmasLightFrame=null;
 if(christmasCollection.hidden||document.visibilityState!=='visible'){
  christmasLastFrame=null;
  return;
 }
 const width=christmasCollection.clientWidth;
 const height=christmasCollection.clientHeight;
 const pixelRatio=Math.min(window.devicePixelRatio||1,1.5);
 const canvasWidth=Math.round(width*pixelRatio);
 const canvasHeight=Math.round(height*pixelRatio);
 if(christmasCanvas.width!==canvasWidth||christmasCanvas.height!==canvasHeight){
  christmasCanvas.width=canvasWidth;
  christmasCanvas.height=canvasHeight;
 }
 christmasContext.setTransform(pixelRatio,0,0,pixelRatio,0,0);
 christmasContext.clearRect(0,0,width,height);
 christmasContext.globalCompositeOperation='source-over';
 const elapsed=christmasLastFrame===null?0:Math.min((timestamp-christmasLastFrame)/1000,.1);
 const floorAmount=christmasReducedMotion.matches?1:1-Math.exp(-elapsed/.55);
 christmasFloorLight+=((christmasTarget?1:0)-christmasFloorLight)*floorAmount;
 const darkness=christmasContext.createLinearGradient(0,height*.55,0,height);
 darkness.addColorStop(0,'rgba(4, 4, 7, .76)');
 darkness.addColorStop(1,`rgba(${4+43*christmasFloorLight}, ${4+26*christmasFloorLight}, ${7+19*christmasFloorLight}, ${.76-.28*christmasFloorLight})`);
 christmasContext.fillStyle=darkness;
 christmasContext.fillRect(0,0,width,height);
 const time=christmasReducedMotion.matches?0:timestamp/1000;
 const radius=Math.max(85,Math.min(width*.13,175));
 const offsets=[[-30,-20],[30,20],[0,-35]];
 const targets=offsets.map(([offsetX,offsetY],index)=>{
  if(christmasTarget) return {x:christmasTarget.x+offsetX,y:christmasTarget.y+offsetY,r:christmasTarget.radius};
  const phase=index*2.15;
  return {
   x:width*(.5+.4*Math.sin(time*(2*Math.PI/(38+index*7))+phase)),
   y:height*(.5+.38*Math.cos(time*(2*Math.PI/(45+index*5))+phase)),
   r:radius
  };
 });
 if(!christmasLights) christmasLights=targets.map(target=>({...target}));
 const amount=christmasReducedMotion.matches?1:1-Math.exp(-elapsed/(christmasTarget ? .075 : .6));
 christmasLastFrame=timestamp;
 christmasLights.forEach((light,index)=>{
  const target=targets[index];
  light.x+=(target.x-light.x)*amount;
  light.y+=(target.y-light.y)*amount;
  light.r+=(target.r-light.r)*amount;
  const mask=christmasContext.createRadialGradient(light.x,light.y,0,light.x,light.y,light.r);
  mask.addColorStop(0,'rgba(0,0,0,.98)');
  mask.addColorStop(.68,'rgba(0,0,0,.94)');
  mask.addColorStop(1,'rgba(0,0,0,0)');
  christmasContext.globalCompositeOperation='destination-out';
  christmasContext.fillStyle=mask;
  christmasContext.fillRect(light.x-light.r,light.y-light.r,light.r*2,light.r*2);
 });
 christmasContext.globalCompositeOperation='source-over';
 christmasDust.forEach(dust=>{
  const x=dust.x*width+Math.sin(dust.phase+time*.22)*dust.drift;
  const y=((dust.y*height-time*dust.speed)%height+height)%height;
  const illumination=Math.max(...christmasLights.map(light=>{
   const distance=Math.hypot(x-light.x,y-light.y)/light.r;
   return Math.max(0,Math.min(1,(1-distance)/.35));
  }));
  if(illumination===0) return;
  christmasContext.fillStyle=`rgba(240, 228, 208, ${dust.opacity*illumination})`;
  christmasContext.beginPath();
  christmasContext.arc(x,y,dust.radius,0,Math.PI*2);
  christmasContext.fill();
 });
 if(!christmasReducedMotion.matches) requestChristmasLights();
}
function clearChristmasSpotlight(){
 christmasCollection.classList.remove('is-spotlit');
 christmasSlots.forEach(slot=>{
  slot.classList.remove('is-active');
  slot.querySelector('button').setAttribute('aria-pressed','false');
 });
 activeChristmasSlot=null;
 christmasTarget=null;
 requestChristmasLights();
}
function spotlightChristmasProduct(slot){
 const stageRect=christmasCollection.getBoundingClientRect();
 const slotRect=slot.getBoundingClientRect();
 const mobile=window.matchMedia('(max-width: 700px)').matches;
 const centerX=slotRect.left-stageRect.left+slotRect.width/2;
 const centerY=slotRect.top-stageRect.top+slotRect.height/2;
 const targetX=centerX;
 const targetY=centerY;
 const edgeScale=Math.min(
  centerX*2/slotRect.width,
  (stageRect.width-centerX)*2/slotRect.width,
  centerY*2/slotRect.height,
  (stageRect.height-centerY)*2/slotRect.height
 );
 const scale=mobile?1.06:Math.max(1,Math.min(1.95,stageRect.width*.36/slotRect.width,stageRect.height*.48/slotRect.height,edgeScale));
 christmasSlots.forEach(item=>{
  const active=item===slot;
  item.classList.toggle('is-active',active);
  item.querySelector('button').setAttribute('aria-pressed',String(active));
 });
 slot.style.setProperty('--shift-x',`${targetX-centerX}px`);
 slot.style.setProperty('--shift-y',`${targetY-centerY}px`);
 slot.style.setProperty('--product-scale',scale);
 christmasCollection.style.setProperty('--spot-x',`${targetX}px`);
 christmasCollection.style.setProperty('--spot-y',`${targetY}px`);
 christmasCollection.style.setProperty('--name-y',`${targetY+slotRect.height*scale/2+16}px`);
 christmasTarget={x:targetX,y:targetY,radius:Math.max(85,slotRect.width*scale*.72)};
 christmasProductName.textContent=slot.querySelector('button').dataset.name;
 activeChristmasSlot=slot;
 christmasCollection.classList.add('is-spotlit');
 requestChristmasLights();
}
christmasSlots.forEach(slot=>{
 const button=slot.querySelector('button');
 button.addEventListener('focus',()=>{
  if(button.matches(':focus-visible')||window.matchMedia('(hover: none)').matches) spotlightChristmasProduct(slot);
 });
 button.addEventListener('blur',()=>{
  if(activeChristmasSlot===slot&&!slot.matches(':hover')) clearChristmasSpotlight();
 });
 button.addEventListener('click',()=>spotlightChristmasProduct(slot));
});
christmasCollection.addEventListener('pointermove',event=>{
 if(event.pointerType==='touch') return;
 const containsPoint=rect=>event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;
 if(activeChristmasSlot&&containsPoint(activeChristmasSlot.querySelector('button').getBoundingClientRect())) return;
 const hovered=christmasSlots.find(slot=>containsPoint(slot.getBoundingClientRect()));
 if(hovered){
  if(activeChristmasSlot!==hovered) spotlightChristmasProduct(hovered);
 }else if(activeChristmasSlot&&!containsPoint(activeChristmasSlot.querySelector('button').getBoundingClientRect())){
  const focused=christmasSlots.find(slot=>slot.querySelector('button:focus-visible'));
  if(focused) spotlightChristmasProduct(focused);
  else clearChristmasSpotlight();
 }
});
christmasCollection.addEventListener('pointerleave',event=>{
 if(event.pointerType==='touch') return;
 const focused=christmasSlots.find(slot=>slot.querySelector('button:focus-visible'));
 if(focused) spotlightChristmasProduct(focused);
 else clearChristmasSpotlight();
});
christmasCollection.addEventListener('pointerdown',event=>{
 if(!event.target.closest('.christmas-product-slot')) clearChristmasSpotlight();
});
christmasCollection.addEventListener('keydown',event=>{
 if(event.key!=='Escape') return;
 clearChristmasSpotlight();
 if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
});
window.addEventListener('resize',()=>{
 if(activeChristmasSlot) spotlightChristmasProduct(activeChristmasSlot);
 requestChristmasLights();
});
document.addEventListener('visibilitychange',requestChristmasLights);
christmasReducedMotion.addEventListener('change',requestChristmasLights);
function navigateHome(view,characterId='rabbit',updateHistory=true){
 if(updateHistory){
  const currentRoute=window.history.state?.bokjakView;
  if(currentRoute?.view!==view||currentRoute?.characterId!==characterId){
   const currentState=window.history.state;
   window.history.pushState({
    ...(currentState&&typeof currentState==='object'?currentState:{}),
    bokjakView:{view,characterId}
   },'');
  }
 }
 resetNewExperience();
 clearChristmasSpotlight();
 if(view==='rabbit'||view==='goods') showCharacter(characterId);
 const isBestDestination=view==='best';
 const activeView=view;
 if(view==='goods-detail'){
  const bestIsActive=document.querySelector('.home-menu a[data-view-link="best"]')?.classList.contains('active');
  detailReturnView=bestIsActive?'best':'goods';
 }
 const theme=activeView==='characters'?'dark':'light';
 homeScreen.dataset.view=activeView;
 homeScreen.dataset.theme=theme;
 const showsCharacterPage=['home','characters'].includes(activeView)||isBestDestination;
 pageViews.home.hidden=!showsCharacterPage;
 pageViews.characters.hidden=!showsCharacterPage;
 pageViews.rabbit.hidden=!['rabbit','goods'].includes(activeView);
 pageViews.goods.hidden=!['rabbit','goods'].includes(activeView);
 pageViews.christmas.hidden=activeView!=='christmas';
 requestChristmasLights();
 pageViews.detail.hidden=activeView!=='goods-detail';
 pageViews.wishlist.hidden=activeView!=='wishlist';
 pageViews.cart.hidden=activeView!=='cart';
 pageViews.best.hidden=!['home','characters','best','new'].includes(activeView);
 if(showsCharacterPage) sizeCharacterBestSky();
 if(activeView==='rabbit'&&!['goat','tiger'].includes(characterId)) replayCharacterItems();
 const comingTitle=document.querySelector('.coming-view h1');
 comingTitle.textContent={home:'BEST 제일 잘 나가요',characters:'BEST 제일 잘 나가요',best:'BEST 제일 잘 나가요',new:'이걸 어쩌죠?'}[activeView]||'';
 document.querySelectorAll('.home-menu a[data-view-link]').forEach(link=>{
  const active=link.dataset.viewLink===(isBestDestination?'best':activeView==='christmas'?'new':activeView);
  link.classList.toggle('active',active);
  if(active) link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 });
 if(isBestDestination){
  const screenTop=homeScreen.getBoundingClientRect().top;
  const bestTop=pageViews.best.getBoundingClientRect().top;
  const top=Math.max(0,homeScreen.scrollTop+bestTop-screenTop-homeHeader.offsetHeight);
  homeScreen.scrollTo({top,behavior:'smooth'});
 }else if(showsCharacterPage){
  const target=activeView==='characters'?pageViews.characters:homeScreen;
  const top=activeView==='characters'?target.offsetTop-homeHeader.offsetHeight:0;
  homeScreen.scrollTo({top,behavior:'smooth'});
  if(activeView==='characters'){
   requestAnimationFrame(()=>centerFriendCard(friendGrid.querySelector('.friend-card[data-character="rat"]:not(.is-loop-copy)')));
  }
 }else if(activeView==='goods'||activeView==='goods-detail'){
  const destination=activeView==='goods-detail'?pageViews.detail:pageViews.goods;
  const target=Math.min(
   Math.max(0,destination.offsetTop-homeHeader.offsetHeight),
   homeScreen.scrollHeight-homeScreen.clientHeight
  );
  homeScreen.scrollTo({
   top:target,
   behavior:document.visibilityState==='visible'?'smooth':'auto'
  });
 }else{
  homeScreen.scrollTo({top:0,behavior:'auto'});
 }
}
window.addEventListener('popstate',event=>{
 const route=event.state?.bokjakView;
 if(route&&typeof route.view==='string'){
  navigateHome(route.view,route.characterId||'rabbit',false);
 }else{
  navigateHome('home','rabbit',false);
 }
});
homeScreen.addEventListener('scroll',()=>{
 if(!['home','characters','best'].includes(homeScreen.dataset.view)) return;
 const charactersTop=pageViews.characters.getBoundingClientRect().top;
 const bestTop=pageViews.best.getBoundingClientRect().top;
 const bestInFlow=getComputedStyle(pageViews.best).display!=='none';
 const atBest=bestInFlow&&bestTop<=homeHeader.offsetHeight+1;
 const view=charactersTop<=homeHeader.offsetHeight+homeScreen.clientHeight*.15?'characters':'home';
 const activeView=atBest?'best':view;
 document.querySelectorAll('.home-menu a[data-view-link]').forEach(link=>{
  const active=link.dataset.viewLink===activeView;
  link.classList.toggle('active',active);
  if(active) link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 });
 if(homeScreen.dataset.view===activeView) return;
 const theme=activeView==='characters'?'dark':'light';
 homeScreen.dataset.view=activeView;
 homeScreen.dataset.theme=theme;
});
document.querySelector('#goodsDetailOpen').addEventListener('click',()=>{
 if(featuredGoodsCard.dataset.productKey) configureProductDetail(featuredGoodsCard.dataset.productKey);
 navigateHome('goods-detail');
});
document.querySelector('#goodsDetailBack').addEventListener('click',()=>navigateHome(detailReturnView));
const featuredGoodsCard=document.querySelector('#goodsFeaturedCard');
featuredGoodsCard.tabIndex=0;
featuredGoodsCard.setAttribute('role','group');
featuredGoodsCard.addEventListener('click',event=>{
 if(event.target.closest('button, a, input, select, textarea')) return;
 if(featuredGoodsCard.dataset.productKey) configureProductDetail(featuredGoodsCard.dataset.productKey);
 navigateHome('goods-detail');
});
featuredGoodsCard.addEventListener('keydown',event=>{
 if(event.target!==featuredGoodsCard||!['Enter',' '].includes(event.key)) return;
 event.preventDefault();
 if(featuredGoodsCard.dataset.productKey) configureProductDetail(featuredGoodsCard.dataset.productKey);
 navigateHome('goods-detail');
});
const bestProducts=document.querySelector('.best-products');
let bestDragMoved=false;
bestProducts.addEventListener('pointerdown',event=>{
 if(event.pointerType!=='mouse'||event.button!==0) return;
 if(event.target.closest('button, a, input, select, textarea')) return;
 if(bestProducts.scrollHeight<=bestProducts.clientHeight) return;
 const startY=event.clientY;
 const startScroll=bestProducts.scrollTop;
 let dragging=false;
 const onMove=moveEvent=>{
  const distance=moveEvent.clientY-startY;
  if(!dragging&&Math.abs(distance)<5) return;
  dragging=true;
  bestDragMoved=true;
  bestProducts.classList.add('is-dragging');
  bestProducts.scrollTop=startScroll-distance;
 };
 const onEnd=()=>{
  window.removeEventListener('pointermove',onMove);
  window.removeEventListener('pointerup',onEnd);
  window.removeEventListener('pointercancel',onEnd);
  bestProducts.classList.remove('is-dragging');
  window.setTimeout(()=>{bestDragMoved=false;},0);
 };
 window.addEventListener('pointermove',onMove);
 window.addEventListener('pointerup',onEnd);
 window.addEventListener('pointercancel',onEnd);
});
bestProducts.addEventListener('mousedown',event=>{
 if(event.button!==0||event.target.closest('button, a, input, select, textarea')) return;
 event.preventDefault();
});
bestProducts.addEventListener('click',event=>{
 if(!bestDragMoved) return;
 event.stopPropagation();
 event.preventDefault();
},true);
document.querySelectorAll('.best-product-card[data-best-detail]').forEach(card=>{
 card.addEventListener('click',event=>{
  if(event.target.closest('button, a, input, select, textarea')) return;
  detailReturnView='best';
  configureProductDetail(card.dataset.bestDetail);
  navigateHome('goods-detail');
 });
 card.addEventListener('keydown',event=>{
  if(event.target!==card||!['Enter',' '].includes(event.key)) return;
  event.preventDefault();
  detailReturnView='best';
  configureProductDetail(card.dataset.bestDetail);
  navigateHome('goods-detail');
 });
});
document.querySelectorAll('.detail-thumbnail').forEach(button=>{
 button.addEventListener('click',()=>{
  document.querySelectorAll('.detail-thumbnail').forEach(thumbnail=>{
   const selected=thumbnail===button;
   thumbnail.classList.toggle('is-selected',selected);
   thumbnail.setAttribute('aria-pressed',String(selected));
  });
  const image=document.querySelector('#detailMainImage');
  image.src=asset(button.dataset.image);
  image.alt=button.dataset.alt;
  if(homeScreen.dataset.character==='snake'){
   const selectedVariant=button.dataset.image.includes('yellow')?1:button.dataset.image.includes('gray')?2:0;
   document.querySelectorAll('#detailVariants [data-variant-index]').forEach((variant,index)=>{
    const selected=index===selectedVariant;
    variant.classList.toggle('is-selected',selected);
    variant.setAttribute('aria-pressed',String(selected));
   });
   document.querySelector('#detailSelectedVariant').textContent=['초록','노랑','회색'][selectedVariant];
   document.querySelector('#detailOrderProduct').textContent=`${activeDetailProduct.title} · ${['초록','노랑','회색'][selectedVariant]}`;
  }
 });
});
document.querySelectorAll('#detailVariants [data-variant-index]').forEach(button=>{
 button.addEventListener('click',()=>{
  const thumbnail=document.querySelectorAll('.detail-thumbnail')[Number(button.dataset.variantIndex)];
  if(thumbnail&&!thumbnail.hidden) thumbnail.click();
 });
});
document.querySelectorAll('[data-detail-tab]').forEach(button=>{
 button.addEventListener('click',()=>{
  activateDetailTab(button.dataset.detailTab);
 });
 button.addEventListener('keydown',event=>{
  const tabs=Array.from(document.querySelectorAll('[data-detail-tab]'));
  const currentIndex=tabs.indexOf(button);
  let nextIndex=currentIndex;
  if(event.key==='ArrowRight') nextIndex=(currentIndex+1)%tabs.length;
  else if(event.key==='ArrowLeft') nextIndex=(currentIndex-1+tabs.length)%tabs.length;
  else if(event.key==='Home') nextIndex=0;
  else if(event.key==='End') nextIndex=tabs.length-1;
  else return;
  event.preventDefault();
  activateDetailTab(tabs[nextIndex].dataset.detailTab,true);
 });
});
document.querySelector('#detailReviewWrite').addEventListener('click',()=>{
 document.querySelector('#detailReviewStatus').textContent='리뷰 작성은 상품 구매 후 이용할 수 있어요.';
});
let detailQuantity=1;
function updateDetailQuantity(){
 const lineTotal=activeDetailProduct.price===null
  ?'가격 추후 안내'
  :`${(detailQuantity*activeDetailProduct.price).toLocaleString('ko-KR')}원`;
 document.querySelector('#detailQuantity').textContent=String(detailQuantity);
 document.querySelector('#detailLineTotal').textContent=lineTotal;
 document.querySelector('#detailTotalQuantity').textContent=String(detailQuantity);
 document.querySelector('#detailGrandTotal').textContent=lineTotal;
}
document.querySelector('#detailQuantityDecrease').addEventListener('click',()=>{
 detailQuantity=Math.max(1,detailQuantity-1);
 updateDetailQuantity();
});
document.querySelector('#detailQuantityIncrease').addEventListener('click',()=>{
 detailQuantity=Math.min(99,detailQuantity+1);
 updateDetailQuantity();
});
document.querySelector('#detailWish').addEventListener('click',event=>{
 event.stopPropagation();
 const button=event.currentTarget;
 const liked=button.getAttribute('aria-pressed')!=='true';
 setFavorite(button.dataset.productId,liked);
});
document.querySelector('#detailCart').addEventListener('click',()=>{
 window.dispatchEvent(new CustomEvent('bokjak:add-to-cart',{
  detail:{quantity:detailQuantity,product:document.querySelector('#detailOrderProduct').textContent,productId:activeDetailProduct.productId}
 }));
 document.querySelector('#detailActionStatus').textContent=`${detailQuantity}개를 장바구니에 담았습니다.`;
});
document.querySelector('#detailBuy').addEventListener('click',()=>{
 document.querySelector('#detailActionStatus').textContent='바로 구매 기능은 준비 중이에요. 장바구니를 이용해 주세요.';
});
document.querySelectorAll('.profile-edge[data-character-step]').forEach(button=>{
 button.addEventListener('click',()=>{
  const currentIndex=characters.findIndex(character=>character.id===homeScreen.dataset.character);
  const step=Number(button.dataset.characterStep);
  const nextIndex=(currentIndex+step+characters.length)%characters.length;
  navigateHome('rabbit',characters[nextIndex].id);
 });
});
window.addEventListener('keydown',event=>{
 if(homeScreen.dataset.view!=='rabbit'||event.altKey||event.ctrlKey||event.metaKey) return;
 if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight') return;
 const currentIndex=characters.findIndex(character=>character.id===homeScreen.dataset.character);
 const step=event.key==='ArrowRight'?1:-1;
 const nextIndex=(currentIndex+step+characters.length)%characters.length;
 navigateHome('rabbit',characters[nextIndex].id);
});
const friendGrid=document.querySelector('.friend-grid');
const friendTrack=friendGrid.querySelector('.friend-track');
const friendFocusLabel=document.querySelector('#friendFocusLabel');
const friendCarouselControls=[...document.querySelectorAll('.friend-carousel-control')];
const friendOriginalCards=[...friendTrack.querySelectorAll('.friend-card[data-character]')];
const makeFriendLoopCopy=card=>{
 const copy=card.cloneNode(true);
 copy.classList.add('is-loop-copy');
 copy.setAttribute('aria-hidden','true');
 copy.tabIndex=-1;
 return copy;
};
const friendLoopBeforeCards=friendOriginalCards.map(makeFriendLoopCopy);
const friendLoopAfterCards=friendOriginalCards.map(makeFriendLoopCopy);
friendTrack.prepend(...friendLoopBeforeCards);
friendTrack.append(...friendLoopAfterCards);
const friendAllCards=[...friendTrack.children];
const friendCount=friendOriginalCards.length;
// 가운데에서 멀어질수록 작아지고 흐려진다 (불투명도 90% / 60% / 30% / 10%)
const friendCardLevels=[
 {width:220,height:306,opacity:.9},
 {width:176,height:234,opacity:.6},
 {width:128,height:171,opacity:.3},
 {width:100,height:110,opacity:.1}
];
const friendCardGap=50;
// [위쪽(밝은색), 아래쪽(어두운색)]
const friendCardColors={
 rooster:['#F2F2F2','#D8C8C8'],
 dog:['#8D9CFF','#3A57C9'],
 rat:['#FFAEAF','#F57779'],
 ox:['#F9D561','#FF8B16'],
 snake:['#C2FF61','#F6F153'],
 goat:['#CAF1FF','#A7E1FA'],
 dragon:['#97C064','#318631'],
 horse:['#F65353','#C50F0F'],
 rabbit:['#FFFFFF','#FFE5CC'],
 pig:['#FFBCBC','#E67070'],
 monkey:['#E4BCFF','#BF77F5'],
 tiger:['#FFA600','#FD6900']
};
friendAllCards.forEach(card=>{
 const [top,bottom]=friendCardColors[card.dataset.character]||['#ffffff','#dddddd'];
 card.style.setProperty('--card-top',top);
 card.style.setProperty('--card-bottom',bottom);
});
let friendFocusIndex=friendCount;
let friendNormalizeTimer=0;
const layoutFriendCards=(animate=true)=>{
 const gridWidth=friendGrid.clientWidth;
 if(!gridWidth) return;
 const visibleLevels=gridWidth<700?1:3;
 let fullWidth=friendCardLevels[0].width;
 for(let level=1;level<=visibleLevels;level++) fullWidth+=(friendCardLevels[level].width+friendCardGap)*2;
 const scale=Math.min(1,gridWidth/fullWidth);
 const gap=friendCardGap*scale;
 if(!animate) friendGrid.classList.add('is-instant');
 let cursor=0;
 let focusCenter=0;
 friendAllCards.forEach((card,index)=>{
  const distance=Math.abs(index-friendFocusIndex);
  const level=friendCardLevels[Math.min(distance,3)];
  const width=level.width*scale;
  if(index===friendFocusIndex) focusCenter=cursor+width/2;
  card.style.flex=`0 0 ${width.toFixed(2)}px`;
  card.style.width=`${width.toFixed(2)}px`;
  card.style.height=`${(level.height*scale).toFixed(2)}px`;
  card.style.opacity=distance>visibleLevels?'0':String(level.opacity);
  card.style.pointerEvents=distance>visibleLevels?'none':'';
  card.style.zIndex=String(10-Math.min(distance,9));
  card.classList.toggle('is-focused',index===friendFocusIndex);
  cursor+=width+gap;
 });
 friendTrack.style.gap=`${gap.toFixed(2)}px`;
 friendTrack.style.transform=`translate3d(${(gridWidth/2-focusCenter).toFixed(2)}px,0,0)`;
 friendGrid.style.height=`${(friendCardLevels[0].height*scale+8).toFixed(2)}px`;
 const focused=friendAllCards[friendFocusIndex];
 friendFocusLabel.textContent=focused.querySelector('.friend-years').textContent;
 if(!animate){
  void friendTrack.offsetWidth;
  friendGrid.classList.remove('is-instant');
 }
};
const normalizeFriendFocus=()=>{
 friendNormalizeTimer=0;
 if(friendFocusIndex>=friendCount&&friendFocusIndex<friendCount*2) return;
 friendFocusIndex=friendCount+((friendFocusIndex%friendCount)+friendCount)%friendCount;
 layoutFriendCards(false);
};
const focusFriendIndex=(index,animate=true)=>{
 friendFocusIndex=clamp(index,0,friendAllCards.length-1);
 layoutFriendCards(animate);
 window.clearTimeout(friendNormalizeTimer);
 friendNormalizeTimer=window.setTimeout(normalizeFriendFocus,animate?480:0);
};
const centerFriendCard=(card,animate=true)=>{
 const index=friendAllCards.indexOf(card);
 if(index>=0) focusFriendIndex(index,animate);
};
friendTrack.addEventListener('click',event=>{
 const card=event.target instanceof Element?event.target.closest('.friend-card'):null;
 if(!card) return;
 const index=friendAllCards.indexOf(card);
 if(index===friendFocusIndex) navigateHome('rabbit',card.dataset.character);
 else focusFriendIndex(index);
});
friendTrack.addEventListener('contextmenu',event=>event.preventDefault());
new ResizeObserver(()=>layoutFriendCards(false)).observe(friendGrid);
window.addEventListener('resize',()=>layoutFriendCards(false),{passive:true});
friendCarouselControls.forEach(control=>{
 control.addEventListener('click',()=>focusFriendIndex(friendFocusIndex+Number(control.dataset.friendStep)));
});
const goodsGrid=document.querySelector('#goodsGrid');
const goodsCountLabel=document.querySelector('#goodsCount');
document.querySelector('#goodsLayoutToggle').addEventListener('click',event=>{
 const button=event.currentTarget;
 const isList=goodsGrid.dataset.layout!=='list';
 goodsGrid.dataset.layout=isList?'list':'grid';
 button.setAttribute('aria-pressed',String(isList));
 button.setAttribute('aria-label',isList?'카드형으로 보기':'리스트형으로 보기');
});
document.querySelectorAll('.goods-filter').forEach(button=>{
 button.addEventListener('click',()=>{
  const filter=button.textContent.trim();
  document.querySelectorAll('.goods-filter').forEach(option=>{
   const selected=option===button;
   option.classList.toggle('is-selected',selected);
   option.setAttribute('aria-pressed',String(selected));
  });
  updateGoodsVisibility(filter);
 });
});
document.querySelector('#goodsSort').addEventListener('change',event=>{
 const sort=event.currentTarget.value;
 const cards=Array.from(goodsGrid.querySelectorAll('.goods-card'));
 cards.sort((left,right)=>{
  if(left.classList.contains('is-coming')) return 1;
  if(right.classList.contains('is-coming')) return -1;
  if(sort==='price-ascending'||sort==='price-descending'){
   if(!left.dataset.price) return right.dataset.price?1:0;
   if(!right.dataset.price) return -1;
   const difference=Number(left.dataset.price)-Number(right.dataset.price);
   return sort==='price-ascending'?difference:-difference;
  }
  return Number(right.dataset.date||0)-Number(left.dataset.date||0);
 }).forEach(card=>goodsGrid.append(card));
});
document.querySelectorAll('.goods-like').forEach(button=>{
 button.addEventListener('click',event=>{
  event.stopPropagation();
  const liked=button.getAttribute('aria-pressed')!=='true';
  setFavorite(button.dataset.productId,liked);
 });
});
document.querySelectorAll('.best-wish').forEach(button=>{
 button.addEventListener('click',event=>{
  event.stopPropagation();
  setFavorite(button.dataset.productId,button.getAttribute('aria-pressed')!=='true');
 });
});
document.querySelectorAll('.goods-add, .best-cart-add').forEach(button=>{
 button.addEventListener('click',()=>{
  window.dispatchEvent(new CustomEvent('bokjak:add-to-cart',{detail:{quantity:1,product:button.dataset.product,productId:button.dataset.productId}}));
  const originalLabel=button.dataset.addLabel||button.textContent;
  button.dataset.addLabel=originalLabel;
  if(button.classList.contains('best-cart-add')){
   button.setAttribute('aria-label',`${button.dataset.product} 장바구니에 담았습니다`);
  }else{
   button.textContent='장바구니에 담았습니다';
   button.setAttribute('aria-label',`${button.dataset.product} 장바구니에 담았습니다`);
  }
  window.setTimeout(()=>{
   if(button.classList.contains('best-cart-add')){
    button.setAttribute('aria-label',`${button.dataset.product} 장바구니 담기`);
   }else{
    button.textContent=originalLabel;
    button.setAttribute('aria-label',`${button.dataset.product} 장바구니 담기`);
   }
  },1600);
 });
});
const cartButton=document.querySelector('#cartButton');
cartButton.addEventListener('click',()=>navigateHome('cart'));
window.addEventListener('bokjak:add-to-cart',event=>{
  const quantity=event.detail?.quantity??1;
  if(!Number.isSafeInteger(quantity)||quantity<1){
   console.error('장바구니에 추가할 수량은 1 이상의 정수여야 합니다.');
   return;
  }
  const product=getCartProduct(event.detail?.productId,event.detail?.product);
  if(!product) return;
  const item=cartProducts.get(product.id);
  const nextQuantity=(item?.quantity||0)+quantity;
  if(!Number.isSafeInteger(nextQuantity)){
   console.error('장바구니 수량이 안전한 범위를 초과했습니다.');
   return;
  }
  cartProducts.set(product.id,{...product,quantity:nextQuantity});
  selectedCartProductIds.add(product.id);
  renderCart();
});
renderCart();
document.querySelectorAll('.home-menu a[data-view-link], .scroll-cue[data-view-link], .friend-card[data-view-link], .profile-back[data-view-link], .company-footer [data-view-link], .best-character-link[data-view-link]').forEach(link=>{
 link.addEventListener('click',event=>{
  event.preventDefault();
  navigateHome(link.dataset.viewLink);
 });
});
document.querySelector('#rabbitShare').addEventListener('click',async()=>{
 const shareUrl=new URL(window.location.href);
 const characterId=homeScreen.dataset.character||'rabbit';
 shareUrl.hash=`profile-${characterId}`;
 const status=document.querySelector('#rabbitShareStatus');
 try{
  if(navigator.clipboard?.writeText){
   await navigator.clipboard.writeText(shareUrl.href);
  }else{
   const input=document.createElement('textarea');
   input.value=shareUrl.href;
   input.setAttribute('readonly','');
   input.style.position='fixed';
   input.style.opacity='0';
   document.body.append(input);
   input.select();
   const copied=document.execCommand('copy');
   input.remove();
   if(!copied) throw new Error('링크 복사를 사용할 수 없습니다.');
  }
  const character=characters.find(item=>item.id===characterId);
  status.textContent=`${character.name} 프로필 링크를 복사했습니다.`;
 }catch(error){
  status.textContent='프로필을 공유하지 못했습니다. 다시 시도해 주세요.';
 }
});

const sharedProfileId=window.location.hash==='#rabbit'?'rabbit':window.location.hash.replace(/^#profile-/,'');
if(characters.some(character=>character.id===sharedProfileId)){
 stage.classList.add('main-screen-shown');
 document.body.classList.add('main-screen-shown');
 navigateHome('rabbit',sharedProfileId);
}

 let cloudAnimationFrame=null;
 function animateClouds(timestamp){
  if(cloudStartTime===null) cloudStartTime=timestamp;
  cloudProgress=clamp((timestamp-cloudStartTime)/cloudDuration);
  paintClouds();
  if(cloudProgress<1) cloudAnimationFrame=requestAnimationFrame(animateClouds);
  else cloudAnimationFrame=null;
 }
 function restartCloudReveal(){
  if(cloudAnimationFrame!==null) cancelAnimationFrame(cloudAnimationFrame);
  cloudProgress=0;
  cloudStartTime=null;
  paintClouds();
  cloudAnimationFrame=requestAnimationFrame(animateClouds);
 }
 window.addEventListener('resize',paintClouds);
 paintClouds();
 cloudAnimationFrame=requestAnimationFrame(animateClouds);
