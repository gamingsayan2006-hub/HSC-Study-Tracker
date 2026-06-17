// --- ক্যাটাগরি ভিত্তিক মোটিভেশন ব্যাংক ---
const motivationBank = {
    "Not Set": ["“শুরুটা যেকোনো সময় করা যায়, কিন্তু শেষটা সুন্দর করার জন্য আজকেই লড়তে হবে!”", "“আজকের অলসতা আগামীকালের ব্যর্থতার জন্ম দেয়। পড়তে বসো!”"],
    "Engineering (BUET/CKRUET)": ["“টার্গেট যখন BUET, তখন এক্সকিউজ দেওয়ার সুযোগ নেই! লড়তে হবে শেষ রক্তবিন্দু দিয়ে।”", "“ইঞ্জিনিয়ারিং মানে শুধু সূত্র নয়, পৃথিবী পরিবর্তনের মানসিকতা।”"],
    "Medical (Govt. Medical)": ["“স্টেথোস্কোপ আর অ্যাপ্রন পেতে হলে রাতের পর রাত জেগে মেধার লড়াই দিতে হবে।”", "“নিজের নামের আগে 'ডাঃ' দেখতে চাইলে আজকেই সর্বোচ্চটা দাও!”"],
    "Public University (DU/KA/JU)": ["“যখন তোমার ঘুমাতে ইচ্ছা করবে, মনে রেখো অন্য কেউ তখন চান্স পাওয়ার জন্য পড়ছে!”", "“পাবলিকিয়ান হওয়ার গৌরব অন্যরকম।”"]
};

let activeSubject = null;
let editingIndex = undefined;
let editingDate = undefined;

// --- ১. মোটিভেশন ও সাবজেক্ট লজিক ---
function changeMotivation(f) {
    const target = f || localStorage.getItem("hsc_focus") || "Not Set";
    const quotes = motivationBank[target] || motivationBank["Not Set"];
    const quoteEl = document.getElementById("motivationQuote");
    if (quoteEl) quoteEl.innerText = quotes[Math.floor(Math.random() * quotes.length)];
}

function toggleMainSubject(subName) {
    const allSubjectNodes = document.querySelectorAll('.subject-node');
    const targetPaperDiv = document.getElementById(`${subName}-papers`);
    if (activeSubject === subName) {
        allSubjectNodes.forEach(node => node.classList.remove('hidden'));
        targetPaperDiv.classList.add('hidden');
        activeSubject = null;
    } else {
        allSubjectNodes.forEach(node => {
            if (node.id === `node-${subName}`) node.classList.remove('hidden');
            else node.classList.add('hidden');
        });
        targetPaperDiv.classList.remove('hidden');
        activeSubject = subName;
    }
}

function togglePaper(id) { const el = document.getElementById(id); if(el) el.classList.toggle('hidden'); }

// --- ২. নোট এডিট ও ডিলিট ---
function deleteNote(index) {
    let history = JSON.parse(localStorage.getItem("hsc_note_history")) || [];
    history.splice(index, 1);
    localStorage.setItem("hsc_note_history", JSON.stringify(history));
    renderHistory();
}

function editNote(index) {
    let history = JSON.parse(localStorage.getItem("hsc_note_history")) || [];
    const noteArea = document.getElementById("dailyNote");
    const fullText = history[index];
    const parts = fullText.split(": ");
    noteArea.value = parts.slice(1).join(": ");
    noteArea.focus();
    editingDate = parts[0]; 
    editingIndex = index;
}

function renderHistory() {
    let history = JSON.parse(localStorage.getItem("hsc_note_history")) || [];
    const reportText = document.getElementById("monthlyReportText");
    if(history.length === 0) reportText.innerHTML = "No history logged yet.";
    else {
        reportText.innerHTML = history.map((item, index) => `
            <div style="background: rgba(0,0,0,0.1); padding: 8px; margin-bottom: 5px; border-radius: 4px; font-size: 11px; border-left: 3px solid #38bdf8;">
                <div style="margin-bottom: 5px;">${item}</div>
                <button onclick="editNote(${index})" style="background:#38bdf8; color:white; border:none; padding: 2px 8px; border-radius: 4px; cursor:pointer;">Edit</button>
                <button onclick="deleteNote(${index})" style="background:#ef4444; color:white; border:none; padding: 2px 8px; border-radius: 4px; cursor:pointer;">Delete</button>
            </div>
        `).join("");
    }
}

// --- ৩. প্রোগ্রেস ক্যালকুলেশন ---
function updateMetrics() {
    const checkboxes = document.querySelectorAll(".ch-check");
    const total = checkboxes.length;
    const totalChecked = document.querySelectorAll(".ch-check:checked").length;
    const globalPct = total > 0 ? Math.round((totalChecked / total) * 100) : 0;
    
    const gBar = document.getElementById("globalProgressBar");
    const gText = document.getElementById("globalPercent");
    if(gBar) gBar.style.width = `${globalPct}%`;
    if(gText) gText.innerText = `${globalPct}%`;

    const subjects = ['physics', 'chemistry', 'math', 'ict', 'biology']; 
    subjects.forEach(sub => {
        ['1st', '2nd'].forEach(paper => {
            const pBox = document.querySelectorAll(`.ch-check[data-sub="${sub}"][data-paper="${paper}"]`);
            const pChecked = document.querySelectorAll(`.ch-check[data-sub="${sub}"][data-paper="${paper}"]:checked`);
            const badge = document.getElementById(`badge-${sub}-${paper}`);
            if(badge && pBox.length > 0) badge.innerText = `${Math.round((pChecked.length / pBox.length) * 100)}%`;
        });
    });
}

// --- ৪. মেইন অ্যাপ লজিক ---
document.addEventListener("DOMContentLoaded", () => {
    const checkboxes = document.querySelectorAll(".ch-check");
    const focusSelect = document.getElementById("admissionFocus");
    const focusText = document.getElementById("focusText");
    const noteArea = document.getElementById("dailyNote");

    // রিসেট বাটন
    document.getElementById("resetBtn").onclick = () => {
        if(confirm("সব ডাটা মুছে ফেলতে চান?")) { localStorage.clear(); location.reload(); }
    };

    // থিম টগল
    const themeBtn = document.getElementById("themeToggleBtn");
    themeBtn.onclick = () => {
        document.body.classList.toggle("light-theme");
        document.body.classList.toggle("dark-theme");
        localStorage.setItem("hsc_theme", document.body.classList.contains("light-theme") ? "light" : "dark");
    };
    if(localStorage.getItem("hsc_theme") === "light") document.body.classList.replace("dark-theme", "light-theme");

    // সেভ লজিক
    document.getElementById("saveNoteBtn").onclick = () => {
        if(!noteArea.value.trim()) return;
        let history = JSON.parse(localStorage.getItem("hsc_note_history")) || [];
        const dateStr = editingDate || `📅 ${new Date().toLocaleDateString()}`;
        const newNote = `${dateStr}: ${noteArea.value}`;
        if (editingIndex !== undefined) {
            history[editingIndex] = newNote;
            editingIndex = undefined; editingDate = undefined;
        } else {
            history.unshift(newNote);
        }
        localStorage.setItem("hsc_note_history", JSON.stringify(history.slice(0, 10)));
        noteArea.value = "";
        renderHistory();
    };

    // অন্যান্য ইভেন্ট
    focusSelect.onchange = () => {
        focusText.innerText = focusSelect.value;
        localStorage.setItem("hsc_focus", focusSelect.value);
        changeMotivation(focusSelect.value);
    };

    checkboxes.forEach(cb => cb.onchange = () => {
        updateMetrics();
        localStorage.setItem("hsc_matrix_data", JSON.stringify(Array.from(checkboxes).map(c => c.checked)));
    });

    // ইনিশিয়ালাইজেশন
    const savedData = JSON.parse(localStorage.getItem("hsc_matrix_data"));
    if(savedData) checkboxes.forEach((c, i) => c.checked = savedData[i]);
    
    updateMetrics();
    renderHistory();
    changeMotivation();
});