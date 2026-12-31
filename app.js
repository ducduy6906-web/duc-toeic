const allQuestions=window.TOEIC_QUESTIONS||[];
const quizArea=document.getElementById("quizArea"),progressPanel=document.getElementById("progressPanel");
const STORE="ducToeicLearningV2";
const initial={done:0,correct:0,wrongIds:[],history:[],lastStudy:null};
let savedData=null;
try{savedData=JSON.parse(localStorage.getItem(STORE)||"null");}catch(error){savedData=null;}
if(!savedData){let old=null;try{old=JSON.parse(localStorage.getItem("ducToeicStats")||"null");}catch(error){old=null;}savedData=old?{...initial,done:old.done||0,correct:old.correct||0}:initial;}
let saved={...initial,...savedData};
let currentSet=[],currentIndex=0,selected=false,correctInSet=0,mode="questions",activeTitle="",vocabSet=[];
const SESSION_KEY="ducToeicActiveSessionV1";
function saveActiveSession(){
 if(!currentSet.length)return;
 try{localStorage.setItem(SESSION_KEY,JSON.stringify({items:currentSet,index:currentIndex,correct:correctInSet,mode,title:activeTitle}));}catch(error){}
}
function loadActiveSession(){try{return JSON.parse(localStorage.getItem(SESSION_KEY)||"null");}catch(error){return null;}}
function clearActiveSession(){localStorage.removeItem(SESSION_KEY);updateResumeButton();}
function enterStudyScreen(){document.body.classList.add("quiz-mode");quizArea.hidden=false;progressPanel.hidden=true;window.scrollTo({top:0,behavior:"instant"});}
function exitStudyScreen(){
 if(currentSet.length){
  if(selected){
   if(currentIndex<currentSet.length-1){currentIndex++;selected=false;saveActiveSession();}
   else clearActiveSession();
  }else saveActiveSession();
 }
 document.body.classList.remove("quiz-mode");
 quizArea.hidden=true;
 updateResumeButton();
 window.scrollTo({top:0,behavior:"smooth"});
}
function updateResumeButton(){
 const row=document.querySelector(".welcome-row");if(!row)return;
 let btn=document.getElementById("resumeStudy");
 const session=loadActiveSession();
 if(session&&Array.isArray(session.items)&&session.items.length){
  if(!btn){btn=document.createElement("button");btn.id="resumeStudy";btn.className="secondary-btn";row.append(btn);}
  btn.textContent="▶ Tiếp tục: "+session.title+" (câu "+(session.index+1)+"/"+session.items.length+")";
  btn.hidden=false;
  btn.onclick=()=>{currentSet=session.items;currentIndex=Math.min(session.index||0,currentSet.length-1);correctInSet=session.correct||0;mode=session.mode||"questions";activeTitle=session.title||"Bài đang làm";selected=false;enterStudyScreen();renderQuestion();};
 }else if(btn){btn.hidden=true;}
}
const vocab=[
["accommodate","cung cấp chỗ ở; đáp ứng"],["annual","hằng năm"],["applicant","người nộp đơn; ứng viên"],["appointment","cuộc hẹn"],["authorize","ủy quyền; cho phép"],["complimentary","miễn phí; tặng kèm"],["deadline","hạn chót"],["delay","sự trì hoãn"],["eligible","đủ điều kiện"],["equipment","thiết bị"],["expand","mở rộng"],["inquire","hỏi; yêu cầu thông tin"],["maintenance","sự bảo trì"],["negotiate","đàm phán"],["notify","thông báo"],["obtain","đạt được; có được"],["outstanding","xuất sắc; còn tồn đọng"],["purchase","mua hàng"],["reimburse","hoàn tiền"],["reservation","sự đặt trước"],["revenue","doanh thu"],["shipment","lô hàng; sự vận chuyển"],["supervisor","người giám sát"],["vacancy","vị trí tuyển dụng"],["warehouse","nhà kho"],["efficient","hiệu quả"],["inconvenience","sự bất tiện"],["additional","bổ sung; thêm"],["commence","bắt đầu"],["extension","sự gia hạn; phần mở rộng"]
];
function persist(){localStorage.setItem(STORE,JSON.stringify(saved));}
function keyOf(q){return String(q.part)+"::"+q.q;}
function updateStats(){
 const acc=saved.done?Math.round(saved.correct/saved.done*100):0;
 document.getElementById("doneCount").textContent=saved.done;
 document.getElementById("accuracy").textContent=acc+"%";
 document.getElementById("streak").textContent=saved.correct*10;
 document.getElementById("wrongCount").textContent=saved.wrongIds.length;
 document.getElementById("wrongDescription").textContent=saved.wrongIds.length?saved.wrongIds.length+" câu đang chờ bạn ôn lại":"Chưa có câu sai được lưu";
 const progressDescription=document.getElementById("progressDescription");if(progressDescription)progressDescription.textContent="Độ chính xác hiện tại: "+acc+"%";
 const days=document.getElementById("streakDays");if(days)days.textContent=saved.lastStudy?1:0;
 persist();
}
function makeCard(title,desc,count,action,tag="BÀI LUYỆN"){
 const el=document.createElement("article");el.className="test-card";
 el.innerHTML='<div class="test-card-top"><span class="test-tag">'+tag+'</span><span class="test-count">'+count+' câu</span></div><h3></h3><p></p><button class="secondary-btn">Bắt đầu <span>→</span></button>';
 el.querySelector("h3").textContent=title;el.querySelector("p").textContent=desc;el.querySelector("button").onclick=action;return el;
}
function buildLibrary(){
 const lib=document.getElementById("testLibrary");lib.innerHTML="";
 const sets=[
  {title:"Part 5 – Ngữ pháp & từ loại",desc:"Luyện chọn đáp án hoàn thành câu.",part:5},
  {title:"Part 6 – Hoàn thành đoạn văn",desc:"Đọc ngữ cảnh và chọn từ phù hợp.",part:6},
  {title:"Part 7 – Đọc hiểu",desc:"Đọc thông báo, email và tìm thông tin.",part:7},
  {title:"Listening – Làm quen 4 phần",desc:"Luyện tập nghe Part 1 đến Part 4.",parts:[1,2,3,4]},
  {title:"Đề tổng hợp số 1",desc:"Bài luyện trộn Reading và Listening.",all:true},
  {title:"Reading mini test",desc:"Tập trung ba phần Reading.",parts:[5,6,7]},
  {title:"Đề 1 – MS Hoa TOEIC",desc:"Làm trọn bộ 100 câu Reading theo đề cô Hoa, có đoạn văn và đáp án.",filter:"msHoa"}
 ];
 sets.forEach(s=>{const qs=s.filter==="msHoa"?allQuestions.filter(q=>q.source==="MS HOA TOEIC - ĐỀ 1"):s.all?allQuestions:s.parts?allQuestions.filter(q=>s.parts.includes(q.part)):allQuestions.filter(q=>q.part===s.part);lib.append(makeCard(s.title,s.desc,qs.length,()=>startQuiz(qs,s.title),"BỘ ĐỀ"));});
}
function startQuiz(items,title,kind="questions"){
 currentSet=[...items];currentIndex=0;correctInSet=0;mode=kind;activeTitle=title;selected=false;
 if(!currentSet.length){alert("Hiện chưa có câu hỏi trong mục này.");return;}
 enterStudyScreen();saveActiveSession();renderQuestion();updateResumeButton();
}
function startPart(part){
 currentSet=[];selected=false;
 const items=allQuestions.filter(q=>q.part===Number(part));
 if(!items.length){alert("Part này hiện chưa có câu hỏi.");return;}
 enterStudyScreen();quizArea.innerHTML="";
 const panel=document.createElement("div");panel.className="part-mode-panel";
 panel.innerHTML='<div class="quiz-head"><div><p class="eyebrow">ĐỨC TOEIC • CHỌN CHẾ ĐỘ</p><h2>Part '+part+'</h2></div><button class="close-quiz" id="exitPartMode">← Thoát</button></div><p>Đức muốn luyện ngẫu nhiên hay làm lần lượt toàn bộ câu hỏi?</p>';
 panel.querySelector("#exitPartMode").onclick=exitStudyScreen;
 const count=document.createElement("p");count.className="part-question-count";count.textContent="Hiện có "+items.length+" câu hỏi trong Part "+part+".";panel.append(count);
 const actions=document.createElement("div");actions.className="part-mode-actions";
 const random=document.createElement("button");random.className="next-btn";random.textContent="🎲 Làm 10 câu ngẫu nhiên";random.onclick=()=>{const shuffled=[...items].sort(()=>Math.random()-.5);startQuiz(shuffled.slice(0,Math.min(10,shuffled.length)),"Part "+part+" – Ngẫu nhiên");};
 const all=document.createElement("button");all.className="skill-button";all.textContent="📚 Làm tất cả "+items.length+" câu theo danh sách";all.onclick=()=>startQuiz(items,"Part "+part+" – Toàn bộ câu hỏi");
 actions.append(random,all);panel.append(actions);quizArea.append(panel);
}
function renderQuestion(){
 selected=false;const q=currentSet[currentIndex];quizArea.innerHTML="";
 const head=document.createElement("div");head.className="quiz-head";
 const heading=document.createElement("div");heading.innerHTML='<p class="eyebrow">ĐỨC TOEIC • '+(mode==="vocab"?"VOCABULARY":"PRACTICE")+'</p><h2></h2>';heading.querySelector("h2").textContent=activeTitle;
 const close=document.createElement("button");close.className="close-quiz";close.textContent="← Thoát";close.onclick=exitStudyScreen;head.append(heading,close);quizArea.append(head);
 const progressWrap=document.createElement("div");progressWrap.className="practice-progress";
 const progressText=document.createElement("div");progressText.className="practice-progress-text";progressText.textContent="Đang ở câu "+(currentIndex+1)+" / "+currentSet.length+" · Đã qua "+currentIndex+" câu";
 const progressTrack=document.createElement("div");progressTrack.className="practice-progress-track";const progressFill=document.createElement("div");progressFill.className="practice-progress-fill";progressFill.style.width=(currentIndex/currentSet.length*100)+"%";progressTrack.append(progressFill);progressWrap.append(progressText,progressTrack);quizArea.append(progressWrap);
 const meta=document.createElement("div");meta.className="question-meta";meta.textContent="CÂU "+(currentIndex+1)+" / "+currentSet.length;quizArea.append(meta);
 if(q.passage){const passage=document.createElement("div");passage.className="passage-text";passage.textContent=q.passage;quizArea.append(passage);}
 const question=document.createElement("div");question.className="question-text";question.textContent=q.q;quizArea.append(question);
 if(q.audio){const listen=document.createElement("button");listen.className="install-btn";listen.textContent="🔊 Nghe câu tiếng Anh";listen.onclick=()=>speak(q.audio);quizArea.append(listen);}
 const answers=document.createElement("div");answers.className="answers";
 q.choices.forEach((choice,i)=>{const b=document.createElement("button");b.className="answer";b.textContent=choice;b.onclick=()=>choose(i,b,answers,q);answers.append(b);});quizArea.append(answers);
 const feedback=document.createElement("div");feedback.className="feedback";feedback.hidden=true;feedback.id="feedback";quizArea.append(feedback);
 const footer=document.createElement("div");footer.className="quiz-footer";
 const score=document.createElement("span");score.id="scoreText";score.textContent="Đúng "+correctInSet+" câu trong lượt này";
 const next=document.createElement("button");next.className="next-btn";next.disabled=true;next.textContent=currentIndex===currentSet.length-1?"Xem kết quả":"Câu tiếp theo →";next.onclick=nextQuestion;footer.append(score,next);quizArea.append(footer);
}
function choose(index,button,answers,q){
 if(selected)return;selected=true;
 const right=index===q.answer;
 if(mode!=="vocab"){
  saved.done++;if(right)saved.correct++;
  const key=keyOf(q);
  if(right)saved.wrongIds=saved.wrongIds.filter(x=>x!==key);
  else if(!saved.wrongIds.includes(key))saved.wrongIds.push(key);
  saved.history.unshift({title:activeTitle,date:new Date().toLocaleString("vi-VN"),correct:right});
  saved.history=saved.history.slice(0,100);saved.lastStudy=new Date().toISOString();persist();updateStats();
 }
 if(right){correctInSet++;button.classList.add("correct");}else{button.classList.add("wrong");answers.children[q.answer].classList.add("correct");}
 const f=document.getElementById("feedback");f.hidden=false;
 const explanation=q.explain||"Đáp án đúng: "+q.choices[q.answer];
 f.textContent="";
 const result=document.createElement("b");result.textContent=right?"✓ Chính xác!":"✗ Chưa đúng rồi.";
 const detail=document.createElement("div");detail.textContent=explanation+(q.vi?" Dịch: "+q.vi:"");
 f.append(result,document.createElement("br"),detail);
 saveActiveSession();
 document.querySelector(".next-btn").disabled=false;document.getElementById("scoreText").textContent="Đúng "+correctInSet+" câu trong lượt này";
}
function nextQuestion(){
 if(currentIndex<currentSet.length-1){currentIndex++;selected=false;saveActiveSession();renderQuestion();return;}
 const percent=Math.round(correctInSet/currentSet.length*100);
 quizArea.innerHTML='<div class="quiz-head"><div><p class="eyebrow">HOÀN THÀNH</p><h2>Bạn đã hoàn thành: '+activeTitle+'</h2></div></div><div class="result-summary"><strong>'+correctInSet+'/'+currentSet.length+'</strong><span>Đúng '+percent+'% số câu trong lượt này.</span></div><p class="result-note">Các câu trả lời sai đã được lưu vào mục “Ôn tập câu đã sai” để bạn luyện lại.</p><button class="next-btn" id="retry">Làm lại bộ này</button> <button class="close-quiz" id="closeResult">Đóng</button>';
 clearActiveSession();document.getElementById("retry").onclick=()=>startQuiz(currentSet,activeTitle,mode);document.getElementById("closeResult").onclick=exitStudyScreen;
}
function startWrong(){
 const wrong=new Set(saved.wrongIds);const qs=allQuestions.filter(q=>wrong.has(keyOf(q)));
 if(!qs.length){alert("Bạn chưa có câu sai nào. Hãy làm một vài bài luyện tập trước nhé!");return;}
 startQuiz(qs,"Ôn tập "+qs.length+" câu đã sai");
}
function startVocabulary(){
 const shuffled=[...vocab].sort(()=>Math.random()-.5);
 vocabSet=shuffled.map(([word,meaning],i)=>{
  const wrongMeanings=shuffled.filter(x=>x[0]!==word).slice(i%7,i%7+3).map(x=>x[1]);
  const options=[meaning,...wrongMeanings].sort(()=>Math.random()-.5);
  return {part:"vocab",q:"Từ tiếng Anh “"+word+"” có nghĩa là gì?",choices:options,answer:options.indexOf(meaning),explain:"“"+word+"” có nghĩa là: "+meaning+"."};
 });
 startQuiz(vocabSet,"Trắc nghiệm chọn nghĩa từ vựng","vocab");
}
function showProgress(){
 const total=allQuestions.length,accuracy=saved.done?Math.round(saved.correct/saved.done*100):0;
 progressPanel.hidden=false;progressPanel.innerHTML="";
 const title=document.createElement("h2");title.textContent="Thống kê học tập";progressPanel.append(title);
 const grid=document.createElement("div");grid.className="progress-grid";
 [["Lượt trả lời",saved.done],["Trả lời đúng",saved.correct],["Độ chính xác",accuracy+"%"],["Câu sai cần ôn",saved.wrongIds.length],["Câu hỏi hiện có",total],["Lần học gần nhất",saved.lastStudy?new Date(saved.lastStudy).toLocaleDateString("vi-VN"):"Chưa có"]].forEach(([k,v])=>{const d=document.createElement("div");d.className="progress-stat";const b=document.createElement("b");b.textContent=v;const s=document.createElement("span");s.textContent=k;d.append(b,s);grid.append(d);});progressPanel.append(grid);
 const h=document.createElement("h3");h.textContent="Lịch sử luyện tập gần đây";progressPanel.append(h);
 if(!saved.history.length){const p=document.createElement("p");p.textContent="Bạn chưa có lịch sử. Hãy bắt đầu làm một bài luyện tập!";progressPanel.append(p);}
 else{const list=document.createElement("div");list.className="history-list";saved.history.slice(0,12).forEach(x=>{const row=document.createElement("div");row.className="history-row";const a=document.createElement("span");a.textContent=x.title;const b=document.createElement("small");b.textContent=x.date+" · "+(x.correct?"Trả lời đúng":"Trả lời sai");row.append(a,b);list.append(row);});progressPanel.append(list);}
 const reset=document.createElement("button");reset.className="close-quiz";reset.textContent="Xóa tiến trình trên thiết bị này";reset.onclick=()=>{if(confirm("Bạn có chắc muốn xóa toàn bộ thống kê, câu sai và lịch sử trên thiết bị này?")){saved={...initial};persist();updateStats();showProgress();}};progressPanel.append(reset);
 progressPanel.scrollIntoView({behavior:"smooth",block:"start"});
}
function speak(text){if(!("speechSynthesis"in window)){alert("Trình duyệt chưa hỗ trợ phát âm thanh.");return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=.88;speechSynthesis.speak(u);}
document.querySelectorAll("[data-part]").forEach(b=>b.addEventListener("click",()=>startPart(b.dataset.part)));
document.getElementById("startReading").onclick=()=>document.querySelector(".mode-grid").scrollIntoView({behavior:"smooth"});
document.getElementById("goListening").onclick=()=>document.querySelectorAll(".mode-card")[1].scrollIntoView({behavior:"smooth"});
document.getElementById("reviewWrong").onclick=startWrong;
document.getElementById("startVocab").onclick=startVocabulary;
document.getElementById("showProgress").onclick=showProgress;
updateStats();
const bankCount=document.getElementById("questionBankCount");if(bankCount)bankCount.textContent="Kho câu hỏi hiện có: "+allQuestions.length+" câu Reading & Listening.";
buildLibrary();updateResumeButton();
let installPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;const btn=document.getElementById("installBtn");btn.hidden=false;btn.onclick=async()=>{if(installPrompt){installPrompt.prompt();installPrompt=null;}};});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));