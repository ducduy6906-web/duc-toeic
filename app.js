const allQuestions = window.TOEIC_QUESTIONS || [];
const quizArea = document.getElementById("quizArea");
let currentSet = [], currentIndex = 0, selected = false, correctInSet = 0;
let stats = JSON.parse(localStorage.getItem("ducToeicStats") || '{"done":0,"correct":0}');
function updateStats(){document.getElementById("doneCount").textContent=stats.done;document.getElementById("accuracy").textContent=(stats.done?Math.round(stats.correct/stats.done*100):0)+"%";document.getElementById("streak").textContent=stats.correct;localStorage.setItem("ducToeicStats",JSON.stringify(stats));}
function shuffle(items){return [...items].sort(()=>Math.random()-.5)}
function startQuiz(part){currentSet=shuffle(part==="all"?allQuestions:allQuestions.filter(q=>q.part===Number(part)));currentIndex=0;correctInSet=0;if(!currentSet.length){alert("Phần này chưa có câu hỏi.");return;}quizArea.hidden=false;renderQuestion();quizArea.scrollIntoView({behavior:"smooth",block:"start"});}
function renderQuestion(){selected=false;const q=currentSet[currentIndex];quizArea.innerHTML="";
const head=document.createElement("div");head.className="quiz-head";head.innerHTML='<div><p class="eyebrow">LUYỆN TẬP TOEIC</p><h2>'+q.type+'</h2></div><button class="close-quiz">Đóng ✕</button>';head.querySelector("button").onclick=()=>{quizArea.hidden=true;};quizArea.append(head);
const meta=document.createElement("div");meta.className="question-meta";meta.textContent="CÂU "+(currentIndex+1)+" / "+currentSet.length;quizArea.append(meta);
const question=document.createElement("div");question.className="question-text";question.textContent=q.q;quizArea.append(question);
if(q.audio){const listen=document.createElement("button");listen.className="install-btn";listen.textContent="🔊 Nghe câu tiếng Anh";listen.onclick=()=>speak(q.audio);quizArea.append(listen);}
const answers=document.createElement("div");answers.className="answers";q.choices.forEach((choice,i)=>{const b=document.createElement("button");b.className="answer";b.textContent=choice;b.onclick=()=>choose(i,b,answers,q);answers.append(b);});quizArea.append(answers);
const feedback=document.createElement("div");feedback.className="feedback";feedback.hidden=true;feedback.id="feedback";quizArea.append(feedback);
const footer=document.createElement("div");footer.className="quiz-footer";footer.innerHTML='<span id="scoreText">Đã đúng '+correctInSet+' câu trong lượt này</span><button class="next-btn" disabled>'+(currentIndex===currentSet.length-1?"Xem kết quả":"Câu tiếp theo →")+'</button>';footer.querySelector("button").onclick=nextQuestion;quizArea.append(footer);
}
function choose(index,button,answers,q){if(selected)return;selected=true;stats.done++;const right=index===q.answer;if(right){stats.correct++;correctInSet++;button.classList.add("correct");}else{button.classList.add("wrong");answers.children[q.answer].classList.add("correct");}updateStats();const f=document.getElementById("feedback");f.hidden=false;f.innerHTML='<b>'+(right?"✓ Chính xác!":"✗ Chưa đúng rồi.")+'</b><br>'+q.explain+(q.vi?'<br><i>Dịch: '+q.vi+'</i>':"");document.querySelector(".next-btn").disabled=false;document.getElementById("scoreText").textContent="Đã đúng "+correctInSet+" câu trong lượt này";}
function nextQuestion(){if(currentIndex<currentSet.length-1){currentIndex++;renderQuestion();}else{quizArea.innerHTML='<div class="quiz-head"><div><p class="eyebrow">HOÀN THÀNH</p><h2>Bạn đã hoàn thành lượt luyện tập!</h2></div></div><p>Bạn trả lời đúng <b>'+correctInSet+'/'+currentSet.length+'</b> câu.</p><button class="next-btn" id="retry">Làm lại phần này</button> <button class="close-quiz" id="closeResult">Đóng</button>';document.getElementById("retry").onclick=()=>startQuiz(currentSet[0].part);document.getElementById("closeResult").onclick=()=>quizArea.hidden=true;}}
function speak(text){if(!("speechSynthesis" in window)){alert("Trình duyệt chưa hỗ trợ phát âm thanh.");return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=.88;speechSynthesis.speak(u);}
document.querySelectorAll("[data-part]").forEach(b=>b.addEventListener("click",()=>startQuiz(b.dataset.part)));
document.getElementById("startReading").onclick=()=>{document.getElementById("practice").scrollIntoView({behavior:"smooth"});};
document.getElementById("mockTest").onclick=()=>startQuiz("all");
updateStats();
let installPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;const btn=document.getElementById("installBtn");btn.hidden=false;btn.onclick=async()=>{if(installPrompt){installPrompt.prompt();installPrompt=null;}};});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));