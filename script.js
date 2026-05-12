// ADD TASK FUNCTION
function addTask() {

    // GET INPUT
    let taskInput = document.getElementById("taskInput");

    // GET TEXT
    let taskText = taskInput.value;

    // CHECK EMPTY
    if (taskText === "") {
        alert("Please enter a task");
        return;
    }

    // CREATE TASK
    createTask(taskText);

    // SAVE TASK
    saveTask(taskText);

    // CLEAR INPUT
    taskInput.value = "";
}

// CREATE TASK ELEMENT
function createTask(taskText, completed = false) {

    // GET TASK LIST
    let taskList = document.getElementById("taskList");

    // CREATE LI
    let li = document.createElement("li");

    // CREATE SPAN
    let span = document.createElement("span");

    span.innerText = "✔ " + taskText;

    // RESTORE COMPLETED STATE
    if(completed){

    li.classList.add("completed");
    }
    
    // CREATE COMPLETE BUTTON
    let completeBtn = document.createElement("button");

    completeBtn.innerText = "Complete";

    // CREATE DELETE BUTTON
    let deleteBtn = document.createElement("button");

    deleteBtn.innerText = "Delete";

    // COMPLETE FUNCTION
    completeBtn.onclick = function(){

        // TOGGLE COMPLETED CLASS
        li.classList.toggle("completed");

        // UPDATE TASK STATUS IN STORAGE
        updateTaskStatus(taskText);

        updateProductivity();

        updateChart();
    };

    // DELETE FUNCTION
    deleteBtn.onclick = function () {

        li.remove();

        deleteTask(taskText);

        updateTaskCount();

        updateProductivity();
    };

    // STYLE LI
    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.style.alignItems = "center";

    // ADD ELEMENTS
    li.appendChild(span);

    li.appendChild(completeBtn);

    li.appendChild(deleteBtn);

    // ADD TO TASK LIST
    taskList.appendChild(li);

    updateTaskCount();
    updateProductivity();
}

// SAVE TASK TO LOCAL STORAGE
function saveTask(taskText) {

    // GET EXISTING TASKS
    let tasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    // CREATE TASK OBJECT
    let taskObject = {

        text: taskText,

        completed: false
    };

    // ADD TASK OBJECT
    tasks.push(taskObject);

    // SAVE BACK
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// LOAD TASKS
function loadTasks() {

    // GET TASKS
    let tasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    // DISPLAY ALL TASKS
    tasks.forEach(function(task){

        createTask(task.text, task.completed);
    });
}

// DELETE TASK
function deleteTask(taskText){

    // GET TASKS
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

    // REMOVE TASK
    tasks = tasks.filter(function(task){
        return task !== taskText;
    });

    // SAVE AGAIN
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// UPDATE TASK STATUS
function updateTaskStatus(taskText){

    let tasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    tasks.forEach(function(task){

        if(task.text === taskText){

            task.completed = !task.completed;
        }
    });

    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// TIMER VARIABLES

let timer;
let seconds = 0;

// START TIMER
function startStudyTimer(){

    // PREVENT MULTIPLE TIMERS
    if(timer){
        return;
    }

    timer = setInterval(function(){

        seconds++;

        updateTimerDisplay();

    },1000);
}

// STOP TIMER
function stopStudyTimer(){

    clearInterval(timer);

    timer = null;

    // SAVE STUDY TIME
    localStorage.setItem("studyTime", seconds);

    updateStudyCard();
}

// RESET TIMER
function resetStudyTimer(){

    // STOP ACTIVE TIMER
    clearInterval(timer);

    timer = null;

    // RESET SECONDS
    seconds = 0;

    // SAVE RESET VALUE
    localStorage.setItem("studyTime", 0);

    // UPDATE DISPLAY
    updateTimerDisplay();

    // UPDATE ANALYTICS
    updateStudyCard();

    updateProductivity();

    updateGoalProgress();

    updateChart();
}

// UPDATE TIMER DISPLAY
function updateTimerDisplay(){

    let hrs = Math.floor(seconds / 3600);

    let mins = Math.floor((seconds % 3600) / 60);

    let secs = seconds % 60;

    // FORMAT TIME
    hrs = String(hrs).padStart(2,'0');
    mins = String(mins).padStart(2,'0');
    secs = String(secs).padStart(2,'0');

    document.getElementById("timerDisplay").innerText =
        hrs + ":" + mins + ":" + secs;

    updateGoalProgress();
}

// LOAD SAVED STUDY TIME
function loadStudyTime(){

    let savedTime = localStorage.getItem("studyTime");

    if(savedTime){

        seconds = parseInt(savedTime);

        updateTimerDisplay();

        updateStudyCard();
    }
}

// UPDATE STUDY CARD
function updateStudyCard(){

    let minutes = Math.floor(seconds / 60);

    document.getElementById("studyTime").innerText =
        minutes + " Minutes";
}

// UPDATE TASK COUNT
function updateTaskCount(){

    let totalTasks =
        document.querySelectorAll("#taskList li").length;

    document.getElementById("taskCount").innerText =
        totalTasks + " Tasks";
}

// UPDATE PRODUCTIVITY
function updateProductivity(){

    
    // TOTAL TASKS
    let totalTasks =
        document.querySelectorAll("#taskList li").length;

    // COMPLETED TASKS
    let completedTasks =
        document.querySelectorAll(".completed").length;

    // STUDY HOURS
    let studyHours =
        seconds / 3600;

    let productivity = 0;

    // -------------------------
    // 1. TASK COMPLETION SCORE
    // MAX 50
    // -------------------------

    let completionScore = 0;

    if(totalTasks > 0){

        completionScore =
            (completedTasks / totalTasks) * 50;
    }

    // -------------------------
    // 2. STUDY DISCIPLINE SCORE
    // MAX 30
    // -------------------------

    let disciplineScore = 0;

    if(studyGoal.targetHours > 0){

        disciplineScore =
            (studyHours / studyGoal.targetHours) * 30;
    }

    // LIMIT
    if(disciplineScore > 30){

        disciplineScore = 30;
    }

    // -------------------------
    // 3. PLANNING QUALITY SCORE
    // MAX 20
    // -------------------------

    let planningScore = 0;

    // EASY
    if(studyGoal.mode === "Easy"){

        if(totalTasks >= 2 && totalTasks <= 4){

            planningScore = 20;

        }else if(totalTasks >= 1){

            planningScore = 10;
        }
    }

    // MODERATE
    else if(studyGoal.mode === "Moderate"){

        if(totalTasks >= 4 && totalTasks <= 7){

            planningScore = 20;

        }else if(totalTasks >= 2){

            planningScore = 10;
        }
    }

    // FOCUSED
    else if(studyGoal.mode === "Focused"){

        if(totalTasks >= 7 && totalTasks <= 10){

            planningScore = 20;

        }else if(totalTasks >= 3){

            planningScore = 10;
        }
    }

    // EXTREME
    else if(studyGoal.mode === "Extreme"){

        if(totalTasks >= 10){

            planningScore = 20;

        }else if(totalTasks >= 5){

            planningScore = 10;
        }
    }

    // -------------------------
    // FINAL PRODUCTIVITY
    // -------------------------

    productivity =

        completionScore +

        disciplineScore +

        planningScore;

    productivity = Math.floor(productivity);

    // LIMIT
    if(productivity > 100){

        productivity = 100;
    }

    document.getElementById("productivity").innerText =

        productivity + "%";

    updateChart(); 
}

// CHART VARIABLES

let studyChart;

// CREATE CHART
function createChart(){

    let ctx =
        document.getElementById("studyChart");

    studyChart = new Chart(ctx, {

        type: 'bar',

        data: {

            labels: [
                'Study Minutes',
                'Tasks',
                'Productivity'
            ],

            datasets: [{

                label: 'Analytics',

                data: [
                    Math.floor(seconds / 60),

                    document.querySelectorAll("#taskList li").length,

                    parseInt(
                        document.getElementById("productivity")
                        .innerText
                    )
                ],

                backgroundColor: [

                    '#3b82f6',

                    '#22c55e',

                    '#f59e0b'
                ],
                
                borderWidth: 1
            }]
        },

        options: {

            responsive: true,

            scales: {

                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// UPDATE CHART
function updateChart(){

    // CHECK IF CHART EXISTS
    if(!studyChart){
        return;
    }

    studyChart.data.datasets[0].data = [

        Math.floor(seconds / 60),

        document.querySelectorAll("#taskList li").length,

        parseInt(
            document.getElementById("productivity")
            .innerText
        )
    ];

    studyChart.update();
}

// START APPLICATION PROPERLY
window.onload = function(){

    // LOAD SAVED TASKS
    loadTasks();

    // LOAD SAVED TIMER
    loadStudyTime();
    
    //load saved goal
    loadStudyGoal();

    // UPDATE ANALYTICS
    updateTaskCount();

    updateProductivity();

    // CREATE CHART LAST
    createChart();

    // UPDATE CHART AFTER CREATION
    updateChart();

    //update goal prgress
    updateGoalProgress();

    //LOAD STUDY HISTORY
    loadStudyHistory();

};
// STUDY GOAL VARIABLES

let studyGoal = {

    mode: "",

    targetHours: 0
};

// SET STUDY GOAL
function setStudyGoal(mode, hours){

    studyGoal.mode = mode;

    studyGoal.targetHours = hours;

    // SAVE TO STORAGE
    localStorage.setItem(
        "studyGoal",
        JSON.stringify(studyGoal)
    );

    updateGoalDisplay();

    updateGoalProgress();
}

// UPDATE GOAL DISPLAY
function updateGoalDisplay(){

    if(studyGoal.mode === ""){

        document.getElementById("goalDisplay").innerText =
            "No Study Goal Selected";

        return;
    }

    document.getElementById("goalDisplay").innerText =

        "Today's Goal: " +

        studyGoal.mode +

        " Study (" +

        studyGoal.targetHours +

        " hrs)";
}

// LOAD GOAL
function loadStudyGoal(){

    let savedGoal =
        JSON.parse(localStorage.getItem("studyGoal"));

    if(savedGoal){

        studyGoal = savedGoal;

        updateGoalDisplay();
    }
}

// CLEAR STUDY GOAL
function clearStudyGoal(){

    // RESET GOAL
    studyGoal.mode = "";

    studyGoal.targetHours = 0;

    // REMOVE STORAGE
    localStorage.removeItem("studyGoal");

    // UPDATE DISPLAY
    updateGoalDisplay();

    // RESET PROGRESS BAR
    document.getElementById("progressBar").style.width =
        "0%";

    document.getElementById("progressText").innerText =
        "0 / 0 hrs completed";

    // UPDATE ANALYTICS
    updateProductivity();

    updateChart();
}

// UPDATE GOAL PROGRESS
function updateGoalProgress(){

    // NO GOAL SELECTED
    if(studyGoal.targetHours === 0){

        return;
    }

    // CURRENT HOURS
    let currentHours =
        (seconds / 3600);

    // TARGET HOURS
    let targetHours =
        studyGoal.targetHours;

    // PROGRESS %
    let progress =
        (currentHours / targetHours) * 100;

    // LIMIT
    if(progress > 100){

        progress = 100;
    }

    // UPDATE BAR
    document.getElementById("progressBar").style.width =

        progress + "%";

    // UPDATE TEXT
    document.getElementById("progressText").innerText =

        currentHours.toFixed(1) +

        " / " +

        targetHours +

        " hrs completed";
}

// START NEW DAY
function startNewDay(){

    // GET HISTORY
    let history =

        JSON.parse(localStorage.getItem("studyHistory"))

        || [];

    // CURRENT SESSION DATA
    let sessionData = {

        date: new Date().toLocaleDateString(),

        goal: studyGoal.mode,

        targetHours: studyGoal.targetHours,

        studiedHours:
            (seconds / 3600).toFixed(2),

        totalTasks:
            document.querySelectorAll("#taskList li").length,

        completedTasks:
            document.querySelectorAll(".completed").length,

        productivity:
            document.getElementById("productivity")
            .innerText
    };

    // SAVE SESSION
    history.push(sessionData);

    localStorage.setItem(
        "studyHistory",
        JSON.stringify(history)
    );

    // -------------------------
    // RESET ACTIVE WORKSPACE
    // -------------------------

    // CLEAR TASKS
    localStorage.removeItem("tasks");

    document.getElementById("taskList").innerHTML = "";

    // RESET TIMER
    clearInterval(timer);

    timer = null;

    seconds = 0;

    localStorage.setItem("studyTime", 0);

    updateTimerDisplay();

    // RESET GOAL
    studyGoal.mode = "";

    studyGoal.targetHours = 0;

    localStorage.removeItem("studyGoal");

    updateGoalDisplay();

    // RESET PROGRESS BAR
    document.getElementById("progressBar").style.width =
        "0%";

    document.getElementById("progressText").innerText =
        "0 / 0 hrs completed";

    // UPDATE ANALYTICS
    updateStudyCard();

    updateTaskCount();

    updateProductivity();

    updateChart();

    loadStudyHistory();

    // SUCCESS MESSAGE
    alert("New Day Started Successfully!");
}
// LOAD STUDY HISTORY
function loadStudyHistory(){

    // GET HISTORY
    let history =

        JSON.parse(localStorage.getItem("studyHistory"))

        || [];

    // HISTORY CONTAINER
    let historyContainer =

        document.getElementById("historyContainer");

    // EMPTY CHECK
    if(history.length === 0){

        historyContainer.innerHTML =

            "No Study History Yet";

        return;
    }

    // CLEAR OLD CONTENT
    historyContainer.innerHTML = "";

    // SHOW HISTORY
    history.forEach(function(session){

        let historyCard =

            document.createElement("div");

        historyCard.classList.add("history-card");

        historyCard.innerHTML =

            "<strong>Date:</strong> " +

            session.date +

            "<br>" +

            "<strong>Goal:</strong> " +

            session.goal +

            "<br>" +

            "<strong>Study Hours:</strong> " +

            session.studiedHours +

            "<br>" +

            "<strong>Tasks:</strong> " +

            session.completedTasks +

            "/" +

            session.totalTasks +

            "<br>" +

            "<strong>Productivity:</strong> " +

            session.productivity;

        historyContainer.appendChild(historyCard);
    });
}
// SCROLL TO SECTION
function scrollToSection(sectionId){

    let section =

        document.getElementById(sectionId);

    section.scrollIntoView({

        behavior: "smooth"
    });
}