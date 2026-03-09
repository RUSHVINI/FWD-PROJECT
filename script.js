let users = [], students = [];

// ---------------- LOGIN / REGISTER ----------------
function login() {
    const u = document.getElementById("loginUser").value;
    const p = document.getElementById("loginPass").value;
    const msg = document.getElementById("loginMsg");
    const found = users.find(x => x.username === u && x.password === p);
    if (found) {
        document.getElementById("authPage").style.display = "none";
        document.getElementById("app").style.display = "flex";
        msg.textContent = "";
    } else {
        msg.textContent = "Invalid username or password";
        msg.style.color = "red";
    }
}

function register() {
    const u = document.getElementById("loginUser").value;
    const p = document.getElementById("loginPass").value;
    const msg = document.getElementById("loginMsg");
    if (!u || !p) { msg.textContent = "Enter username & password"; msg.style.color = "red"; return; }
    if (users.some(x => x.username === u)) { msg.textContent = "Username already exists"; msg.style.color = "red"; return; }
    users.push({ username: u, password: p });
    msg.style.color = "lightgreen"; msg.textContent = "Registration successful!";
    document.getElementById("loginUser").value = ""; 
    document.getElementById("loginPass").value = "";
}

function logout() {
    document.getElementById("authPage").style.display = "flex";
    document.getElementById("app").style.display = "none";
    document.getElementById("loginUser").value = "";
    document.getElementById("loginPass").value = "";
}

// ---------------- SLIDE NAVIGATION ----------------
function showSlide(id) {
    document.querySelectorAll('.slide').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

// ---------------- STUDENT FUNCTIONS ----------------
function addStudent() {
    const name = document.getElementById("stuName").value;
    const roll = document.getElementById("stuRoll").value;
    const year = document.getElementById("stuYear").value;
    const branch = document.getElementById("stuBranch").value;
    if (!name || !roll || !year || !branch) { alert("Enter all fields"); return; }
    if (students.some(s => s.roll === roll && s.year === year)) { alert("Roll exists in this year"); return; }
    students.push({ name, roll, year, branch });
    updateStudentTable(); populateStudentDropdown(); updateGraphYears(); updateReportYears();
    document.getElementById("stuName").value = "";
    document.getElementById("stuRoll").value = "";
    document.getElementById("stuYear").value = "";
    document.getElementById("stuBranch").value = "";
}

function updateStudentTable() {
    const tbody = document.querySelector("#studentTable tbody");
    tbody.innerHTML = students.map((s, i) =>
        `<tr>
            <td>${s.name}</td>
            <td>${s.roll}</td>
            <td>${s.year}</td>
            <td>${s.branch}</td>
            <td><button onclick="editStudent(${i})">Edit</button>
                <button onclick="deleteStudent(${i})">Delete</button></td>
        </tr>`).join("");
}

function editStudent(i) {
    const s = students[i];
    const name = prompt("Edit Name", s.name);
    const roll = prompt("Edit Roll", s.roll);
    const year = prompt("Edit Year", s.year);
    const branch = prompt("Edit Branch", s.branch);
    if (name && roll && year && branch) {
        s.name = name; s.roll = roll; s.year = year; s.branch = branch;
        updateStudentTable(); populateStudentDropdown(); updateGraphYears(); updateReportYears();
    }
}

function deleteStudent(i) {
    if (confirm("Delete this student?")) {
        students.splice(i, 1);
        updateStudentTable(); populateStudentDropdown(); updateGraphYears(); updateReportYears();
    }
}

function searchStudent() {
    const roll = document.getElementById("searchRoll").value;
    const year = document.getElementById("searchYear").value;
    let filtered = students;
    if (year) filtered = filtered.filter(s => s.year === year);
    if (roll) filtered = filtered.filter(s => s.roll === roll);
    const tbody = document.querySelector("#studentTable tbody");
    if (filtered.length === 0) { alert("Student not found"); return; }
    tbody.innerHTML = filtered.map(s => `<tr><td>${s.name}</td><td>${s.roll}</td><td>${s.year}</td><td>${s.branch}</td><td></td></tr>`).join("");
}

// ---------------- MARKS FUNCTIONS ----------------
function populateStudentDropdown() {
    const year = document.getElementById("marksYear").value;
    const dropdown = document.getElementById("marksStudent");
    dropdown.innerHTML = '<option value="">Select Student</option>';
    students
        .map((s, i) => ({...s, index: i})) // attach real index
        .filter(s => s.year === year)
        .forEach(s => {
            dropdown.innerHTML += `<option value="${s.index}">${s.name} (${s.roll})</option>`;
        });
}

function showStudentMarks() {
    const index = parseInt(document.getElementById("marksStudent").value);
    if (isNaN(index)) return;

    const s = students[index];
    const internals = document.querySelectorAll(".internalMark");
    const externals = document.querySelectorAll(".externalMark");

    if (s.marks) {
        s.marks.scores.forEach((sub, i) => {
            internals[i].value = sub.internal;
            externals[i].value = sub.external;
        });
    } else {
        internals.forEach(i => i.value = "");
        externals.forEach(i => i.value = "");
    }
}

function saveMarks() {
    const index = parseInt(document.getElementById("marksStudent").value);
    if (isNaN(index)) { alert("Select a student"); return; }

    const internals = Array.from(document.querySelectorAll(".internalMark")).map(i => Number(i.value));
    const externals = Array.from(document.querySelectorAll(".externalMark")).map(i => Number(i.value));
    if (internals.some(isNaN) || externals.some(isNaN)) { alert("Enter all marks"); return; }

    const scores = internals.map((m, i) => ({ internal: m, external: externals[i] }));

    // Determine pass/fail per subject
    const result = scores.some(s => s.internal + s.external < 50) ? "Fail" : "Pass";

    students[index].marks = { scores, result };
    alert("Marks saved for " + students[index].name);
}

// ---------------- ATTENDANCE / GRADE ----------------
function updategradeTable() {
    const year = document.getElementById("attYear").value;
    const grade = document.getElementById("attGrade").value;
    const tbody = document.querySelector("#attTable tbody");
    if (!tbody) return;

    let filtered = students;
    if (year) filtered = filtered.filter(s => s.year === year);
    if (grade && grade !== "all") {
    filtered = filtered.filter(s => {
        if (!s.marks) return false;

        // Calculate actual percentage
        const totalObtained = s.marks.scores.reduce((a,b)=>a+b.internal+b.external,0);
        const maxTotal = s.marks.scores.length * 120; // 20 + 100 per subject
        const percent = Math.round((totalObtained / maxTotal) * 100);

        // Determine grade
        let studentGrade;
        if(s.marks.result === "Fail") studentGrade = "F";
        else if(percent >= 90) studentGrade = "A";
        else if(percent >= 75) studentGrade = "B";
        else if(percent >= 60) studentGrade = "C";
        else if(percent >= 50) studentGrade = "D";
        else studentGrade = "F";

        return studentGrade === grade; // exact match
    });
}
  
// inside grade()
tbody.innerHTML = filtered.map(s => {
    let percent = "-";
    if (s.marks) {
        const totalObtained = s.marks.scores.reduce((a,b)=>a+b.internal+b.external,0);
        const maxTotal = s.marks.scores.length * 120; // 20 + 100 per subject
        percent = Math.round((totalObtained / maxTotal) * 100); // percentage
    }

    const studentGrade = s.marks ? (s.marks.result === "Fail" ? "F" :
        percent>=90?"A":percent>=75?"B":percent>=60?"C":percent>=50?"D":"F") : "-";

    return `<tr class="${studentGrade==='F'?'marksFail':''}">
        <td>${s.name}</td>
        <td>${s.roll}</td>
        <td>${percent}</td>  <!-- now this is actual percentage -->
        <td>${studentGrade}</td>
        <td>${s.marks?.result || '-'}</td>
    </tr>`;
}).join("");
    document.getElementById("totalAtt").textContent = students.filter(s=>!year || s.year===year).length;
    document.getElementById("gradeAtt").textContent = filtered.length;
}

// ---------------- GRAPH ----------------
function updateGraphYears() {
    const dropdown = document.getElementById("graphYear");
    dropdown.innerHTML = '<option value="">Select Year</option>';
    const years = [...new Set(students.map(s => s.year))];
    years.forEach(y => dropdown.innerHTML += `<option>${y}</option>`);
}

function showGraph() {
    const year = document.getElementById("graphYear").value;
    if (!year) { alert("Select year"); return; }
    const filtered = students.filter(s => s.year === year);
    const pass = filtered.filter(s => s.marks?.result === "Pass").length;
    const fail = filtered.length - pass;

    document.getElementById("totalYearStudents").textContent = filtered.length;
    document.getElementById("passYearStudents").textContent = pass;
    document.getElementById("failYearStudents").textContent = fail;

    const ctx = document.getElementById("performanceChart").getContext('2d');
    if(window.myChart) window.myChart.destroy();
    window.myChart = new Chart(ctx, {
        type:'bar',
        data:{
            labels:["Pass","Fail"],
            datasets:[{label:"Students",data:[pass,fail],backgroundColor:['green','red']}]
        },
        options:{responsive:true,plugins:{legend:{display:false}}}
    });
}

// ---------------- YEAR REPORT ----------------
function updateReportYears() {
    const dropdown = document.getElementById("reportYear");
    dropdown.innerHTML = '<option value="">Select Year</option>';
    const years = [...new Set(students.map(s => s.year))];
    years.forEach(y => dropdown.innerHTML += `<option>${y}</option>`);
}

function showYearReport() {
    const year = document.getElementById("reportYear").value;
    if (!year) { alert("Select year"); return; }

    const filtered = students.filter(s => s.year === year);
    const tbody = document.querySelector("#yearReportTable tbody");

    let total = filtered.length;
    let passCount = 0;
    let failCount = 0;

    tbody.innerHTML = filtered.map(s => {
        let result = s.marks ? s.marks.result : "No Marks";
        if(result === "Pass") passCount++; else if(result === "Fail") failCount++;

        let suggestions = "-";
        if(result==="Fail" && s.marks){
            const tips = s.marks.scores.map((sub,i)=> (sub.internal+sub.external<50 ? `Improve Subject ${i+1}` : null)).filter(Boolean);
            suggestions = tips.length? tips.join(", "):"Focus on weak areas";
        } else if(result==="No Marks") suggestions="Enter marks to evaluate";

        return `<tr class="${result==='Fail'?'marksFail':''}"><td>${s.name}</td><td>${s.roll}</td><td>${result}</td><td>${suggestions}</td></tr>`;
    }).join("");

    document.getElementById("totalReportStudents").textContent = total;
    document.getElementById("passReportStudents").textContent = passCount;
    document.getElementById("failReportStudents").textContent = failCount;
}