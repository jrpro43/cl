const API_KEY = "sk-ws-H.IRHEPY.hSui.MEYCIQDiK2-tuF51VD1_O2uN6WudTu_AQK85sXR7Hqo6TVHzJgIhAKJ-3OhGD1TxKyXKjaMhSXSAT5hc629TbFfJul1MHimf";
const API_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions";

let currentChatId = null;

let chats = JSON.parse(localStorage.getItem("clowai_chats")) || {};

/* INIT */
window.onload = () => {
renderChatList();
newChat();
autoGrow();
};

/* MENU */
function toggleMenu(){
document.getElementById("sideMenu").classList.toggle("active");
}

/* CREATE NEW CHAT */
function newChat(){

currentChatId = Date.now().toString();

chats[currentChatId] = {
title:"New Chat",
messages:[]
};

saveChats();
renderChat();
renderChatList();
}

/* SAVE ALL */
function saveChats(){
localStorage.setItem("clowai_chats",JSON.stringify(chats));
}

/* RENDER CHAT */
function renderChat(){

let chat = document.getElementById("chat");
chat.innerHTML = "";

let data = chats[currentChatId].messages;

data.forEach(m=>{
let div = document.createElement("div");
div.className = m.role;
div.innerHTML = m.text;
chat.appendChild(div);
});

chat.scrollTop = chat.scrollHeight;
}

/* RENDER CHAT LIST */
function renderChatList(){

let list = document.getElementById("chatList");
list.innerHTML = "";

Object.keys(chats).forEach(id=>{

let div = document.createElement("div");
div.innerText = chats[id].title;
div.onclick = () => {
currentChatId = id;
renderChat();
};

list.appendChild(div);

});

}

/* TITLE GENERATOR */
function setTitle(text){

if(chats[currentChatId].messages.length === 0){

let title = text.split(" ").slice(0,3).join(" ");

chats[currentChatId].title = title;

saveChats();
renderChatList();

}
}

/* TYPE FAST */
async function type(el,text){

el.innerHTML="";

for(let i=0;i<text.length;i++){
el.innerHTML += text[i];
await new Promise(r=>setTimeout(r,2));
}
}

/* SEND */
async function sendMessage(){

let input = document.getElementById("message");
let text = input.value.trim();
if(!text) return;

/* set title from first message */
setTitle(text);

/* user */
addMessage("user",text);

input.value="";
autoGrow();

/* AI box */
let ai = document.createElement("div");
ai.className="ai";
ai.innerHTML="Thinking...";
document.getElementById("chat").appendChild(ai);

try{

let res = await fetch(API_URL,{
method:"POST",
headers:{
"Content-Type":"application/json",
"Authorization":"Bearer "+API_KEY
},
body:JSON.stringify({
model:"qwen-plus",
messages:[
{role:"system",content:"You are ClowAi. Reply in clean English."},
{role:"user",content:text}
]
})
});

let data = await res.json();

let answer = data.choices[0].message.content;

await type(ai,marked.parse(answer));

saveMessage("ai",answer);

saveChats();

}catch(e){
ai.innerHTML="Error: "+e.message;
}

}

/* ADD MESSAGE */
function addMessage(role,text){

let chat = document.getElementById("chat");

let div = document.createElement("div");
div.className = role;
div.innerHTML = text;

chat.appendChild(div);

saveMessage(role,text);
}

/* SAVE MESSAGE */
function saveMessage(role,text){

chats[currentChatId].messages.push({
role,
text
});

saveChats();
}

/* CLEAR CHAT */
function clearChat(){

chats[currentChatId].messages = [];
saveChats();
renderChat();
renderChatList();

}

/* AUTO TEXTAREA */
function autoGrow(){
let t = document.getElementById("message");
t.style.height="auto";
t.style.height=(t.scrollHeight)+"px";
}

document.getElementById("message")
.addEventListener("input",autoGrow);

/* ENTER */
document.getElementById("message")
.addEventListener("keypress",e=>{
if(e.key==="Enter" && !e.shiftKey){
e.preventDefault();
sendMessage();
}
}); 
