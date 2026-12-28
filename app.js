import { auth, db } from "./firebase.js";

import {
    collection,
    doc,
    setDoc,
    deleteDoc,
    onSnapshot,
    getDocs,
    getDoc,
    writeBatch
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
    registerUser,
    loginUser,
    googleLogin,
    logoutUser,
    monitorAuth
} from "./auth.js";

(()=>{
const $=id=>document.getElementById(id);
const todayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fmtDate=s=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
let tasks=JSON.parse(localStorage.getItem('daymark_tasks')||'[]');
let currentUser = null;
let unsubscribeTasks = null;
let isCloudReady = false;
let isApplyingCloudData = false;
let settings=JSON.parse(localStorage.getItem('daymark_settings')||'{"summaryTime":"08:00","repeatInterval":1440}');
let monthCursor=new Date();monthCursor.setDate(1);let selectedDate=todayKey();let filter='all';let sortMode='date';let searchQuery='';let lastSummary='';let editingTaskId=null;let accountName = "";let deletedTask=null;let toastTimer;
const save = () => {
    localStorage.setItem('daymark_tasks', JSON.stringify(tasks));

    if (!currentUser || !isCloudReady || isApplyingCloudData) return;

    const tasksDoc = doc(
        db,
        "users",
        currentUser.uid,
        "data",
        "tasks"
    );

    setDoc(tasksDoc, {
        items: tasks,
        updatedAt: Date.now()
    }).catch(error => {
        console.error("Daymark cloud save failed:", error);
        toast("Cloud sync failed. Check your connection.");
    });
};
const saveSettings=()=>localStorage.setItem('daymark_settings',JSON.stringify(settings));
function toast(msg,undo=false){const el=$('toast');$('toastMessage').textContent=msg;$('undoDelete').hidden=!undo;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.classList.remove('show');$('undoDelete').hidden=true;deletedTask=null},undo?6000:2200)}
function addTask(title,date='',time='',priority='low'){if(!title.trim())return;tasks.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),title:title.trim(),date,time,priority,done:false,created:Date.now(),lastReminder:0});save();render();toast('Task added to Daymark')}
function taskHTML(t){const meta=[t.date?fmtDate(t.date):'No date',t.time||'',t.priority!=='low'?t.priority+' priority':''].filter(Boolean).join(' · ');return `<div class="task ${t.done?'done':''}"><button class="check" data-action="toggle" data-id="${t.id}" aria-label="${t.done?'Mark incomplete':'Complete task'}">${t.done?'✓':''}</button><div class="task-info"><div class="task-title">${escapeHTML(t.title)}</div><div class="task-meta"><span class="priority ${t.priority}"></span>${escapeHTML(meta)}</div></div><div class="task-actions"><button class="edit" data-action="edit" data-id="${t.id}" aria-label="Edit ${escapeHTML(t.title)}">Edit</button><button class="delete" data-action="delete" data-id="${t.id}" aria-label="Delete ${escapeHTML(t.title)}">×</button></div></div>`}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function list(el,arr,empty){$(el).innerHTML=arr.length?arr.map(taskHTML).join(''):`<div class="empty"><span>✦</span>${empty}</div>`}
function render(){
 const today=todayKey(),active=tasks.filter(t=>!t.done),done=tasks.filter(t=>t.done);
 $('pendingCount').textContent=active.length;$('todayCount').textContent=active.filter(t=>t.date===today).length;$('completedCount').textContent=done.length;
 let shown=active.filter(t=>(filter==='all'||(filter==='today'?t.date===today:!!t.date&&t.date>today))&&(!searchQuery||t.title.toLocaleLowerCase().includes(searchQuery))).sort((a,b)=>sortMode==='title'?a.title.localeCompare(b.title):sortMode==='priority'?({high:0,medium:1,low:2}[a.priority]??2)-({high:0,medium:1,low:2}[b.priority]??2)||(a.date||'9999').localeCompare(b.date||'9999'):(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'').localeCompare(b.time||''));
 list('dashboardTasks',shown,'Nothing here yet. Add your first task above.');
 list('inboxTasks',active.filter(t=>!t.date),'Your inbox is clear. Add a task above.');
 $('inboxCount').textContent=active.filter(t=>!t.date).length+' tasks';
 list('completedTasks',done,'Completed tasks will appear here.');
 renderMini();renderLarge();renderAgenda();
}
function renderMini(){const y=monthCursor.getFullYear(),m=monthCursor.getMonth();$('miniTitle').textContent=monthCursor.toLocaleDateString(undefined,{month:'long',year:'numeric'});$('miniMonth').textContent=monthCursor.toLocaleDateString(undefined,{month:'short'});const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay());let out='';for(let i=0;i<42;i++){let d=new Date(start);d.setDate(start.getDate()+i);let k=dateKey(d),cls=['day'];if(d.getMonth()!==m)cls.push('outside');if(k===selectedDate)cls.push('selected');if(tasks.some(t=>t.date===k&&!t.done))cls.push('has');out+=`<button class="${cls.join(' ')}" data-date="${k}">${d.getDate()}</button>`} $('miniDays').innerHTML=out}
function renderAgenda(){const arr=tasks.filter(t=>t.date===selectedDate&&!t.done).sort((a,b)=>(a.time||'').localeCompare(b.time||''));$('agendaTitle').textContent=new Date(selectedDate+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});$('agendaCount').textContent=arr.length+' tasks';$('agendaList').innerHTML=arr.length?arr.map(t=>`<div class="agenda-row"><span class="agenda-time">${t.time||'Any time'}</span><span class="agenda-name">${escapeHTML(t.title)}</span></div>`).join(''):'<div class="empty" style="padding:12px 0">No tasks scheduled.</div>'}
function renderLarge(){const y=monthCursor.getFullYear(),m=monthCursor.getMonth();$('calendarTitle').textContent=monthCursor.toLocaleDateString(undefined,{month:'long',year:'numeric'});const start=new Date(y,m,1);start.setDate(1-start.getDay());let out='';for(let i=0;i<42;i++){let d=new Date(start);d.setDate(start.getDate()+i);let k=dateKey(d),arr=tasks.filter(t=>t.date===k&&!t.done);out+=`<button type="button" class="calendar-cell ${d.getMonth()!==m?'outside':''} ${k===todayKey()?'today':''}" data-date="${k}" aria-label="${d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}, ${arr.length} tasks"><span class="date">${d.getDate()}</span>${arr.slice(0,2).map(t=>`<span class="calendar-event" title="${escapeHTML(t.title)}">${escapeHTML(t.time?t.time+' ':'')}${escapeHTML(t.title)}</span>`).join('')}${arr.length>2?`<span class="muted">+${arr.length-2} more</span>`:''}</button>`}$('largeCalendar').innerHTML=out}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===name));document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='settings'){$('summaryTime').value=settings.summaryTime;$('repeatInterval').value=settings.repeatInterval}if(name==='calendar'){renderLarge()}if(name==='dashboard'){renderMini();renderAgenda()}}
document.querySelectorAll('.nav button').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$('quickForm').addEventListener('submit',e=>{e.preventDefault();addTask($('taskInput').value,$('taskDate').value,$('taskTime').value,$('taskPriority').value);$('taskInput').value='';$('taskDate').value='';$('taskTime').value='';$('taskPriority').value='low';$('taskInput').focus()});
$('inboxForm').addEventListener('submit',e=>{e.preventDefault();addTask($('inboxInput').value);$('inboxInput').value=''});
document.addEventListener('click',e=>{const a=e.target.closest('[data-action]');if(a){const t=tasks.find(x=>x.id===a.dataset.id);if(!t)return;if(a.dataset.action==='toggle'){t.done=!t.done;t.completedAt=t.done?Date.now():null;if(t.done)toast('Nice work. Task completed!')}else if(a.dataset.action==='edit'){editingTaskId=t.id;$('editTaskTitle').value=t.title;$('editTaskDate').value=t.date||'';$('editTaskTime').value=t.time||'';$('editTaskPriority').value=t.priority||'low';$('taskDialog').showModal();$('editTaskTitle').focus();return}else{const index=tasks.findIndex(x=>x.id===t.id);deletedTask={task:t,index};tasks.splice(index,1);toast('Task deleted',true)}save();render();return}const d=e.target.closest('[data-date]');if(d){selectedDate=d.dataset.date;const dt=new Date(selectedDate+'T12:00:00');monthCursor=new Date(dt.getFullYear(),dt.getMonth(),1);renderMini();renderLarge();renderAgenda()}});
$('undoDelete').onclick=()=>{if(!deletedTask)return;tasks.splice(Math.min(deletedTask.index,tasks.length),0,deletedTask.task);deletedTask=null;save();render();toast('Task restored')};
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));render()}));
$('taskSearch').addEventListener('input',e=>{searchQuery=e.target.value.trim().toLocaleLowerCase();render()});$('taskSort').addEventListener('change',e=>{sortMode=e.target.value;render()});
$('prevMonth').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()-1);renderMini();renderLarge()};$('nextMonth').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()+1);renderMini();renderLarge()};
$('calPrev').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()-1);renderMini();renderLarge()};$('calNext').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()+1);renderMini();renderLarge()};$('calToday').onclick=()=>{monthCursor=new Date();monthCursor.setDate(1);selectedDate=todayKey();render();};
$('editTaskForm').addEventListener('submit',e=>{e.preventDefault();const t=tasks.find(x=>x.id===editingTaskId);if(!t)return;t.title=$('editTaskTitle').value.trim();t.date=$('editTaskDate').value;t.time=$('editTaskTime').value;t.priority=$('editTaskPriority').value;t.lastReminder=0;save();render();$('taskDialog').close();toast('Task updated')});
$('cancelEdit').onclick=()=>{$('taskDialog').close()};$('taskDialog').addEventListener('close',()=>{editingTaskId=null});
$('saveSettings').onclick=()=>{settings.summaryTime=$('summaryTime').value;settings.repeatInterval=Number($('repeatInterval').value);saveSettings();toast('Settings saved')};
$('exportBackup').onclick=()=>{const backup={format:'daymark-backup',version:1,exportedAt:new Date().toISOString(),tasks,settings};const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`daymark-backup-${todayKey()}.json`;document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);toast('Backup downloaded')};
$('importBackupButton').onclick=()=>$('importBackupFile').click();
$('importBackupFile').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const backup=JSON.parse(await file.text());if(backup.format!=='daymark-backup'||!Array.isArray(backup.tasks)||!backup.settings||typeof backup.settings!=='object')throw new Error('This file is not a Daymark backup.');const valid=backup.tasks.every(t=>t&&typeof t.title==='string'&&typeof t.done==='boolean');if(!valid)throw new Error('The backup contains an invalid task.');if(!confirm(`Restore ${backup.tasks.length} tasks and replace the data saved in this browser?`))return;tasks=backup.tasks.map(t=>({id:typeof t.id==='string'&&/^[\w-]{1,100}$/.test(t.id)?t.id:(crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())),title:t.title.trim().slice(0,200),date:/^\d{4}-\d{2}-\d{2}$/.test(t.date||'')?t.date:'',time:/^\d{2}:\d{2}$/.test(t.time||'')?t.time:'',priority:['low','medium','high'].includes(t.priority)?t.priority:'low',done:t.done,created:Number(t.created)||Date.now(),lastReminder:Number(t.lastReminder)||0,completedAt:Number(t.completedAt)||null})).filter(t=>t.title);settings={summaryTime:/^\d{2}:\d{2}$/.test(backup.settings.summaryTime||'')?backup.settings.summaryTime:'08:00',repeatInterval:[360,720,1440].includes(Number(backup.settings.repeatInterval))?Number(backup.settings.repeatInterval):1440};save();saveSettings();render();$('summaryTime').value=settings.summaryTime;$('repeatInterval').value=settings.repeatInterval;toast('Backup restored')}catch(error){toast(error.message||'Could not read this backup')}finally{e.target.value=''}});
$('enableNotifications').onclick=async()=>{if(!('Notification'in window)){toast('Notifications are not supported in this browser');return}const p=await Notification.requestPermission();$('notificationStatus').textContent=p==='granted'?'Notifications enabled for this browser. Keep Daymark open for reminders.':'Notification permission: '+p};
function notify(title,body){if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body})}
function checkReminders(){if(document.visibilityState!=='visible')return;const now=new Date(),today=todayKey(),clock=now.toTimeString().slice(0,5),stamp=Date.now();if(settings.summaryTime===clock&&lastSummary!==today){const n=tasks.filter(t=>!t.done).length;notify('Your Daymark daily summary',`You have ${n} pending task${n===1?'':'s'} to plan today.`);lastSummary=today}
 const interval=settings.repeatInterval*60000;tasks.forEach(t=>{if(t.done||!t.date||!t.time)return;const due=new Date(t.date+'T'+t.time);if(stamp>=due.getTime()&&(!t.lastReminder||stamp-t.lastReminder>=interval)){notify('Daymark reminder',t.title);t.lastReminder=stamp;save()}})}
const now=new Date();$('topDate').textContent=now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});const h=now.getHours();const greetingText = h < 12
    ? "Good morning"
    : h < 18
    ? "Good afternoon"
    : "Good evening";

$('greeting').textContent = accountName
    ? `${greetingText}, ${accountName}.`
    : `${greetingText}.`;


async function startCloudSync(user) {
    currentUser = user;
    isCloudReady = false;

    if (unsubscribeTasks) {
        unsubscribeTasks();
        unsubscribeTasks = null;
    }

    const tasksDoc = doc(
        db,
        "users",
        user.uid,
        "data",
        "tasks"
    );

    const snapshot = await getDoc(tasksDoc);

if (!snapshot.exists()) {
        // Existing cloud data will be loaded by the listener.
    } else {
        // First login: migrate existing local tasks.
        await setDoc(tasksDoc, {
            items: tasks,
            updatedAt: Date.now()
        });
    }

    unsubscribeTasks = onSnapshot(tasksDoc, (docSnapshot) => {
        isApplyingCloudData = true;

        tasks = docSnapshot.exists()
            ? docSnapshot.data().items || []
            : [];

        localStorage.setItem("daymark_tasks", JSON.stringify(tasks));

        render();

        isApplyingCloudData = false;
        isCloudReady = true;

    }, (error) => {
        console.error("Daymark sync error:", error);
        toast("Cloud sync connection failed.");
    });
}
// Firebase authentication state
monitorAuth((user) => {

    const authScreen = $("authScreen");
    const appScreen = document.querySelector(".app");

    if (user) {

        startCloudSync(user).catch(error => {
    console.error("Failed to start Daymark cloud sync:", error);
    toast("Could not connect to cloud storage.");
});

        accountName = user.displayName || user.email.split("@")[0];

        // Show dashboard
        authScreen.classList.add("hidden");
        appScreen.classList.add("visible");
        
        // Personalised greeting
const hour = new Date().getHours();

const greeting =
    hour < 12 ? "Good morning" :
    hour < 18 ? "Good afternoon" :
    "Good evening";

const name = user.displayName || "there";

$("greeting").textContent = `${greeting}, ${name}.`;

       // Google account information
accountName = user.displayName || user.email?.split("@")[0] || "Daymark User";

$("menuUserName").textContent = accountName;
$("menuUserEmail").textContent = user.email || "";

// Google profile picture
const userPhoto = $("userPhoto");
const userInitial = $("userInitial");

if (user.photoURL) {
    userPhoto.src = user.photoURL;
    userPhoto.hidden = false;
    userInitial.hidden = true;

    userPhoto.onerror = () => {
        userPhoto.hidden = true;
        userInitial.hidden = false;
        userInitial.textContent = accountName.charAt(0).toUpperCase();
    };
} else {
    userPhoto.hidden = true;
    userInitial.hidden = false;
    userInitial.textContent = accountName.charAt(0).toUpperCase();
}

    } else {

        if (unsubscribeTasks) {
    unsubscribeTasks();
    unsubscribeTasks = null;
}

    currentUser = null;
    isCloudReady = false;
    isApplyingCloudData = false;

        // Show login screen
        authScreen.classList.remove("hidden");
        appScreen.classList.remove("visible");

        // Close account menu
        $("accountMenu").hidden = true;
        $("accountMenuButton").setAttribute(
            "aria-expanded",
            "false"
        );
    }

});

// Email login
$("loginForm").addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = $("loginEmail").value;
    const password = $("loginPassword").value;
    const message = $("authMessage");

    try {
        message.textContent = "Signing in...";

        await loginUser(email, password);

        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
    }

});

// Google login
$("googleLogin").addEventListener("click", async () => {

    try {
        await googleLogin();

    } catch (error) {
        $("authMessage").textContent = error.message;
    }

});

// Account dropdown
const accountButton = $("accountMenuButton");
const accountMenu = $("accountMenu");

// Toggle menu
accountButton.addEventListener("click", (event) => {

    event.stopPropagation();

    const isOpening = accountMenu.hidden;

    accountMenu.hidden = !isOpening;

    accountButton.setAttribute(
        "aria-expanded",
        String(isOpening)
    );

});

// Close menu when clicking outside
document.addEventListener("click", (event) => {

    if (
        !accountButton.contains(event.target) &&
        !accountMenu.contains(event.target)
    ) {

        accountMenu.hidden = true;

        accountButton.setAttribute(
            "aria-expanded",
            "false"
        );

    }

});

// Logout
$("logoutButton").addEventListener("click", async () => {

    try {

        await logoutUser();

        accountMenu.hidden = true;

    } catch (error) {

        alert("Logout failed: " + error.message);

    }

});

})();


