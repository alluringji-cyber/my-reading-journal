import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Firebase Console에서 만든 웹 앱의 설정값으로 아래 객체를 교체하세요.
const firebaseConfig = {
  apiKey: "AIzaSyBctEIQo1ti-6uVwXPGVM8vhhaU9lxfK6g",
  authDomain: "my-reading-journal-bedc4.firebaseapp.com",
  projectId: "my-reading-journal-bedc4",
  storageBucket: "my-reading-journal-bedc4.firebasestorage.app",
  messagingSenderId: "429247283056",
  appId: "1:429247283056:web:3dfdece23570ca2a5499b5"
};
const configured = !Object.values(firebaseConfig).some(v => v.startsWith("YOUR_"));
const $ = id => document.getElementById(id);
const editor=$("editor"), detail=$("detail");
let auth, db, currentUser=null, books=[], selected=null;
const localKey="reading-journal-local-v1";

function notice(msg){const n=$("notice");n.textContent=msg;n.classList.add("show");setTimeout(()=>n.classList.remove("show"),2300)}
function dateLabel(s){if(!s)return "";const [y,m,d]=s.split("-");return `${y}.${m}.${d}`}
function render(){
  const q=$("searchInput").value.trim().toLowerCase();
  const filtered=books.filter(b=>b.title.toLowerCase().includes(q)).sort((a,b)=>b.readDate.localeCompare(a.readDate));
  $("bookCount").textContent=books.length;
  $("bookList").innerHTML="";
  $("emptyState").hidden=filtered.length>0;
  if(!filtered.length){$("emptyState").innerHTML=q?"검색 결과가 없어요.":"아직 기록한 책이 없어요.<br>첫 번째 독서 기록을 남겨보세요."}
  filtered.forEach(b=>{
    const card=document.createElement("button");card.className="book-card";
    const top=document.createElement("div"),date=document.createElement("span"),title=document.createElement("h3"),snippet=document.createElement("p");
    date.className="date";date.textContent=dateLabel(b.readDate);title.textContent=b.title;snippet.className="snippet";snippet.textContent=b.summary||b.thoughts||"기록을 열어 내용을 확인하세요.";
    top.append(date,title);card.append(top,snippet);card.addEventListener("click",()=>openDetail(b));$("bookList").append(card);
  });
}
async function loadBooks(){
  if(currentUser){const snap=await getDocs(query(collection(db,"users",currentUser.uid,"books"),orderBy("readDate","desc")));books=snap.docs.map(d=>({id:d.id,...d.data()}));}
  else {try{books=JSON.parse(localStorage.getItem(localKey)||"[]")}catch{books=[]}}
  render();
}
async function persist(book){
  if(currentUser){
    const ref=collection(db,"users",currentUser.uid,"books");
    if(book.id) await updateDoc(doc(db,"users",currentUser.uid,"books",book.id),{title:book.title,readDate:book.readDate,summary:book.summary,thoughts:book.thoughts});
    else await addDoc(ref,{title:book.title,readDate:book.readDate,summary:book.summary,thoughts:book.thoughts,createdAt:Date.now()});
    await loadBooks();
  }else{
    if(book.id){books=books.map(b=>b.id===book.id?book:b)}else{book.id=crypto.randomUUID();books.push(book)}
    localStorage.setItem(localKey,JSON.stringify(books));render();
  }
}
function openEditor(b=null){
  $("bookForm").reset();$("bookId").value=b?.id||"";$("title").value=b?.title||"";$("readDate").value=b?.readDate||new Date().toISOString().slice(0,10);$("summary").value=b?.summary||"";$("thoughts").value=b?.thoughts||"";
  $("formHeading").textContent=b?"기록 수정":"새 독서 기록";editor.showModal();
}
function openDetail(b){
  selected=b;$("detailTitle").textContent=b.title;$("detailDate").textContent=dateLabel(b.readDate);
  $("detailSummary").textContent=b.summary||"기록이 없습니다.";$("detailThoughts").textContent=b.thoughts||"기록이 없습니다.";detail.showModal();
}
$("addBtn").onclick=()=>openEditor();$("closeBtn").onclick=()=>editor.close();$("detailClose").onclick=()=>detail.close();$("searchInput").oninput=render;
$("bookForm").onsubmit=async e=>{e.preventDefault();const b={id:$("bookId").value||null,title:$("title").value.trim(),readDate:$("readDate").value,summary:$("summary").value.trim(),thoughts:$("thoughts").value.trim()};if(!b.title||!b.readDate)return;try{await persist(b);editor.close();notice("독서 기록을 저장했어요.")}catch(err){console.error(err);notice("저장에 실패했어요. 연결 상태를 확인해 주세요.")}};
$("editBtn").onclick=()=>{detail.close();openEditor(selected)};
$("deleteBtn").onclick=async()=>{if(!selected||!confirm("이 독서 기록을 삭제할까요?"))return;try{if(currentUser)await deleteDoc(doc(db,"users",currentUser.uid,"books",selected.id));else{books=books.filter(b=>b.id!==selected.id);localStorage.setItem(localKey,JSON.stringify(books))}detail.close();await loadBooks();notice("기록을 삭제했어요.")}catch(e){notice("삭제에 실패했어요.")}};
$("loginBtn").onclick=async()=>{
  if(!configured){notice("먼저 Firebase 설정을 완료해 주세요.");return}
  try{if(currentUser)await signOut(auth);else await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){console.error(e);notice("로그인에 실패했어요. 팝업 허용 여부를 확인해 주세요.")}
};
if(configured){
  const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
  onAuthStateChanged(auth,async user=>{currentUser=user;$("loginBtn").textContent=user?"로그아웃":"Google 로그인";await loadBooks()});
}else{ $("loginBtn").textContent="클라우드 설정 필요";loadBooks(); }
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error));
