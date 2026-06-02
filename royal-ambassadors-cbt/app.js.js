/**
 * Royal Ambassadors CBT Ranking Examination Portal
 * Christlife Baptist Association
 * Core Controller / Javascript Engine (Acting as both Interactivity and State Manager)
 */

class RoyalAmbassadorsCBT {
    constructor() {
        this.adminPassword = "RAADMIN2026";
        
        // Active test state variables
        this.candidate = { name: "", church: "", rank: "" };
        this.examQuestions = []; // Selected 50 questions for current exam
        this.selectedAnswers = {}; // Map of activeQIndex -> chosenOptionIndex
        this.flaggedQuestions = new Set(); // Set of flagged activeQIndices
        this.activeQIndex = 0; // 0 to 49
        
        // Timer variables
        this.timerSeconds = 35 * 60; // 35 minutes = 2100 seconds
        this.timerInterval = null;
        
        // Database key indicators
        this.dbKeys = {
            scores: "ran_cbt_scores_v1",
            qbank: "ran_cbt_qbank_v1"
        };

        // In-memory fallback database for local file environments where localStorage is blocked
        this.inMemoryDb = {};
        
        // Initialize default question banks safely
        this.initQuestionBanks();
        
        // Load candidates scores safely
        this.candidateLogs = this.safeGetItem(this.dbKeys.scores) || [];
    }

    /**
     * Safely reads from localStorage with try-catch wrapper to prevent crashes in local file (file://) mode
     */
    safeGetItem(key) {
        try {
            const val = localStorage.getItem(key);
            return val ? JSON.parse(val) : null;
        } catch (e) {
            console.warn("Storage warning: Local storage is disabled or blocked in this browser setting. Falling back to temporary session memory.", e);
            return this.inMemoryDb[key] || null;
        }
    }

    /**
     * Safely writes to localStorage with try-catch wrapper
     */
    safeSetItem(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn("Storage warning: Could not write to local storage. Storing in session memory.", e);
            this.inMemoryDb[key] = value;
        }
    }

    /**
     * Safely deletes from localStorage
     */
    safeRemoveItem(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn("Storage warning: Could not delete from local storage.", e);
            delete this.inMemoryDb[key];
        }
    }

    /**
     * Set up default questions for all 9 ranks
     */
    initQuestionBanks() {
        const storedBanks = this.safeGetItem(this.dbKeys.qbank);
        if (storedBanks) {
            this.qBanks = storedBanks;
            return;
        }

        // Core question library to generate rich, context-accurate questions
        this.qBanks = {
            "Assistant Intern": this.generateDefaultSet("Assistant Intern", "Junior"),
            "Intern": this.generateDefaultSet("Intern", "Junior"),
            "Senior Intern": this.generateDefaultSet("Senior Intern", "Junior"),
            "Envoy": this.generateDefaultSet("Envoy", "Intermediate"),
            "Special Envoy": this.generateDefaultSet("Special Envoy", "Intermediate"),
            "Senior Envoy": this.generateDefaultSet("Senior Envoy", "Intermediate"),
            "Dean": this.generateDefaultSet("Dean", "Senior"),
            "Ambassador": this.generateDefaultSet("Ambassador", "Senior"),
            "Ambassador Extraordinary": this.generateDefaultSet("Ambassador Extraordinary", "Senior")
        };

        this.saveQBanksToStorage();
    }

    saveQBanksToStorage() {
        this.safeSetItem(this.dbKeys.qbank, this.qBanks);
    }

    /**
     * Synthesizes 50 unique, highly educational questions for a rank if custom ones aren't uploaded yet.
     * Combines general Bible, Baptist Doctrine, RAN history, character, and level-specific goals.
     */
    generateDefaultSet(rank, level) {
        const list = [];
        
        // Let's build a pool of 55 high-quality questions for each division
        const biblePool = [
            { q: "How many books are in the entire Holy Bible?", a: ["66", "39", "27", "70"], c: 0 },
            { q: "Who is the mother of our Lord Jesus Christ?", a: ["Elizabeth", "Mary", "Sarah", "Hannah"], c: 1 },
            { q: "Which book is the first book of the Bible?", a: ["Exodus", "Matthew", "Revelation", "Genesis"], c: 3 },
            { q: "In what city was Jesus Christ born?", a: ["Jerusalem", "Nazareth", "Bethlehem", "Galilee"], c: 2 },
            { q: "Who was the first king of Israel?", a: ["David", "Saul", "Solomon", "Samuel"], c: 1 },
            { q: "How many disciples did Jesus Christ choose?", a: ["10", "12", "7", "70"], c: 1 },
            { q: "Who was swallowed by a great fish when running from God?", a: ["Moses", "Jonah", "Elijah", "Noah"], c: 1 },
            { q: "What was the occupation of Peter before Jesus called him?", a: ["Tax collector", "Carpenter", "Fisherman", "Tentmaker"], c: 2 },
            { q: "Which disciple betrayed Jesus Christ?", a: ["John", "Judas Iscariot", "Peter", "Thomas"], c: 1 },
            { q: "Who was the oldest man in the Bible?", a: ["Adam", "Methuselah", "Noah", "Enoch"], c: 1 },
            { q: "Which prophet was taken to heaven in a chariot of fire?", a: ["Elisha", "Isaiah", "Elijah", "Jeremiah"], c: 2 },
            { q: "What is the longest chapter in the Bible?", a: ["Psalm 23", "Psalm 119", "Psalm 1", "Psalm 100"], c: 1 },
            { q: "Who led the Israelites into the Promised Land after Moses died?", a: ["Caleb", "Aaron", "Joshua", "Gideon"], c: 2 },
            { q: "What is the first command with a promise?", a: ["Honor your father and mother", "Do not steal", "Love God with all your heart", "Do not lie"], c: 0 },
            { q: "Which book tells the story of the early church after Jesus ascended?", a: ["Luke", "Romans", "Revelation", "Acts"], c: 3 }
        ];

        const baptistPool = [
            { q: "What is the primary method of Baptism practiced by Baptists?", a: ["Sprinkling", "Pouring", "Immersion", "Infant dedication"], c: 2 },
            { q: "What do the elements of the Lord's Supper symbolize?", a: ["The physical flesh and blood of Christ", "The spiritual presence only", "The broken body and shed blood of Christ", "Nothing, just food"], c: 2 },
            { q: "Who is the primary head of the local Baptist Church?", a: ["The Pastor", "Jesus Christ", "The Deacon Board", "The NBC President"], c: 1 },
            { q: "What are the two scriptural ordinances observed by Baptists?", a: ["Confirmation and Holy Matrimony", "Baptism and the Lord's Supper", "Tithes and Offerings", "Dedication and Foot washing"], c: 1 },
            { q: "In what year did pioneer missionary T.J. Bowen arrive in Nigeria?", a: ["1914", "1850", "1960", "1885"], c: 1 },
            { q: "What is the sponsoring body of the Royal Ambassadors of Nigeria?", a: ["Baptist Youth Fellowship", "Women's Missionary Union", "Men's Missionary Union (MMU)", "Deacons fellowship"], c: 2 },
            { q: "Which Baptist leader is famous for the 'I Have a Dream' speech?", a: ["Adoniram Judson", "John Smyth", "Martin Luther King Jr.", "C.H. Spurgeon"], c: 2 },
            { q: "Where is the national headquarters of the Nigerian Baptist Convention?", a: ["Abuja", "Lagos", "Ibadan", "Port Harcourt"], c: 2 },
            { q: "What is the supreme authority for Baptist faith and practice?", a: ["Church tradition", "The Baptist Manual", "The Holy Scriptures (Bible)", "The Pastor's sermons"], c: 2 },
            { q: "Who was the first native President of the Nigerian Baptist Convention?", a: ["Rev. Dr. Mojola Agbebi", "Rev. Dr. J.T. Ayorinde", "Rev. Dr. Supo Ayokunle", "Rev. Dr. S.A. Adegbite"], c: 1 }
        ];

        const raPool = [
            { q: "What is the watchword (motto) of the Royal Ambassadors?", a: ["Be Prepared", "We are ambassadors for Christ", "To God be the glory", "Loyalty to the King"], c: 1 },
            { q: "From which Bible verse is the Royal Ambassador watchword taken?", a: ["Romans 12:1", "1 Timothy 4:12", "2 Corinthians 5:20", "Matthew 28:19"], c: 2 },
            { q: "What does the color BLUE represent in Royal Ambassadors?", a: ["Purity", "Loyalty", "Worth", "Service"], c: 1 },
            { q: "What does the color GOLD represent in Royal Ambassadors?", a: ["Worth", "Purity", "Loyalty", "Victory"], c: 0 },
            { q: "What does the color WHITE represent in Royal Ambassadors?", a: ["Peace", "Purity", "Worth", "Denominational pride"], c: 1 },
            { q: "In what year was the Royal Ambassadors founded in the USA?", a: ["1908", "1920", "1954", "1850"], c: 0 },
            { q: "Who inspired the founding of Royal Ambassadors?", a: ["Harold Wicks", "Elizabeth Briggs and Fannie Heck", "T.J. Bowen", "Adoniram Judson"], c: 1 },
            { q: "What is the official hymn of the Royal Ambassadors?", a: ["Stand Up for Jesus", "The King's Business", "Onward Christian Soldiers", "Ambassadors for Christ"], c: 1 },
            { q: "What is the primary slogan/motto of Royal Ambassadors regarding youth development?", a: ["It is easy to mould boys than to mend men", "A boy today, a leader tomorrow", "Mould the boys, save the church", "Prepared for service"], c: 0 },
            { q: "How many Cardinal Objectives guide the Royal Ambassadors of Nigeria?", a: ["5", "7", "10", "3"], c: 1 },
            { q: "Which symbol represents the Junior Royal Ambassadors?", a: ["The Crown", "The Torch", "The Wheel", "The Anchor"], c: 1 },
            { q: "Which symbol represents the Intermediate Royal Ambassadors?", a: ["The Torch", "The Wheel", "The Shield", "The Crown"], c: 1 },
            { q: "Which symbol represents the Senior Royal Ambassadors?", a: ["The Wheel", "The Anchor", "The Crown", "The Torch"], c: 2 },
            { q: "What is the motive of our service according to 2 Corinthians 5:14?", a: ["The love of Christ compels us", "Our leaders reward us", "For ranking advancement", "To represent our church"], c: 0 },
            { q: "What does an ambassador represent?", a: ["Himself", "A king at the court of another king", "His own interest", "A political party"], c: 1 }
        ];

        // Level-specific questions to customize the ranks
        let levelPool = [];
        if (level === "Junior") {
            levelPool = [
                { q: "What is the first part of the RA Pledge?", a: ["To become a well-informed, responsible follower of Christ", "To have a Christ-like concern for all people", "To keep myself clean and healthy", "To carry the message of Christ"], c: 0 },
                { q: "As a Junior RA, the Torch reminds you to:", a: ["Build fires in camp", "Carry the light of Christ in your daily life", "Light up the church building", "Be loud in meetings"], c: 1 },
                { q: "Who is the primary character in the Junior RA study manuals?", a: ["Paul", "Timothy", "David", "Moses"], c: 1 },
                { q: "What age range corresponds to the Junior Royal Ambassadors?", a: ["10 - 12 years", "13 - 16 years", "17 - 24 years", "6 - 9 years"], c: 0 },
                { q: "Which of the following is a rank in the Junior RA category?", a: ["Envoy", "Assistant Intern", "Dean", "Ambassador"], c: 1 },
                { q: "What is the second rank in the Junior RA progression?", a: ["Candidate", "Intern", "Senior Intern", "Assistant Intern"], c: 1 },
                { q: "What does the shield of the RA emblem represent?", a: ["Protection", "Faith in God", "The local association", "Loyalty"], c: 1 },
                { q: "Who is your immediate supervisor in a local RA Chapter?", a: ["The Pastor", "The Chapter Counselor", "The Church Secretary", "The Association Director"], c: 1 },
                { q: "How many books are in the Old Testament?", a: ["39", "27", "66", "46"], c: 0 },
                { q: "How many books are in the New Testament?", a: ["39", "27", "66", "21"], c: 1 },
                { q: "What does it mean to keep myself clean in body?", a: ["Washing only my face", "Good hygiene and refraining from social vices", "Wearing white shirts only", "Bathing once a week"], c: 1 },
                { q: "What is the fifth part of the RA Pledge?", a: ["To work with others in sharing Christ", "To keep myself clean and healthy in mind and body", "To carry the message of Christ", "To attend Sunday School"], c: 1 },
                { q: "Who was the husband of Hannah and father of Samuel?", a: ["Elkanah", "Eli", "Jesse", "Boaz"], c: 0 },
                { q: "What did God use to feed Elijah in the wilderness?", a: ["Angels", "Manna", "Ravens", "Locusts"], c: 2 },
                { q: "Where was Jesus crucified?", a: ["Gethsemane", "Golgotha", "Bethany", "Siloam"], c: 1 }
            ];
        } else if (level === "Intermediate") {
            levelPool = [
                { q: "What does the Wheel represent in the Intermediate RA?", a: ["Speed in sports", "Movement, progress, and learning", "Carrying heavy weights", "A circular path"], c: 1 },
                { q: "Which Bible chapter explains Nicodemus and being born again?", a: ["John 1", "John 3", "Matthew 5", "Romans 6"], c: 1 },
                { q: "In what year did the Men's Missionary Union take over RA from WMU in Nigeria?", a: ["1954", "1961", "1920", "1975"], c: 0 },
                { q: "Which of the following is a rank in the Intermediate RA category?", a: ["Intern", "Special Envoy", "Ambassador", "Dean"], c: 1 },
                { q: "What is the third rank in the Intermediate RA progression?", a: ["Envoy", "Special Envoy", "Senior Envoy", "Apprentice"], c: 2 },
                { q: "Which book of the Bible is specifically studied for intermediate ranking advancements?", a: ["Genesis", "Romans", "Hebrews", "Daniel"], c: 1 },
                { q: "Who was Elisha's mentor in the Old Testament?", a: ["Samuel", "Elijah", "Moses", "Aaron"], c: 1 },
                { q: "How many journeys did Apostle Paul undertake as a missionary?", a: ["1", "3", "5", "7"], c: 1 },
                { q: "What is the meaning of the word 'Evoy' (Envoy)?", a: ["A servant", "A messenger or representative sent on a mission", "A church warden", "A military officer"], c: 1 },
                { q: "Which character in the Book of Genesis was sold into slavery by his brothers?", a: ["Joseph", "Benjamin", "Isaac", "Jacob"], c: 0 },
                { q: "What is the fourth part of the RA Pledge?", a: ["To work with others in sharing Christ", "To carry the message around the world", "To have a Christ-like concern for all", "To obey leaders"], c: 0 },
                { q: "What was Apostle Paul's Hebrew name before his conversion?", a: ["Saul", "Silas", "Stephen", "Simeon"], c: 0 },
                { q: "In the Intermediate RA Commission, who says: 'An ambassador is one who represents a king'?", a: ["The Counselor", "The Boys (Respondents)", "The President", "The Pastor"], c: 1 },
                { q: "What is the second Cardinal Objective of the Royal Ambassadors?", a: ["Personal spiritual development", "Equipping members for mission action", "Educational development", "Personality development"], c: 1 },
                { q: "Which Old Testament figure was called 'a man after God's own heart'?", a: ["Moses", "David", "Abraham", "Samuel"], c: 1 }
            ];
        } else { // Senior
            levelPool = [
                { q: "What does the Crown represent in the Senior RA category?", a: ["Pride and wealth", "Leadership, responsibility, and the crown of righteousness", "Kingly power in politics", "A high church office"], c: 1 },
                { q: "Who was the pioneer Baptist missionary to Burma?", a: ["Thomas Bowen", "Adoniram Judson", "William Carey", "Lott Carey"], c: 1 },
                { q: "Which of the following is the 4th Cardinal Objective of RAN?", a: ["Personal spiritual development", "Promoting social awareness, responsibility, and responsiveness", "Career development", "Denominational interest"], c: 1 },
                { q: "What is the age range for the Senior Royal Ambassadors?", a: ["10 - 12 years", "13 - 16 years", "17 - 24 years", "25 - 35 years"], c: 2 },
                { q: "What is the highest rank in the Royal Ambassadors of Nigeria?", a: ["Ambassador Extraordinary", "Ambassador Plenipotentiary", "Senior Envoy", "Dean"], c: 1 },
                { q: "What does 'Ambassador Plenipotentiary' mean?", a: ["A local messenger", "An ambassador with full power to act on behalf of the King", "A temporary leader", "A military commander"], c: 1 },
                { q: "Which discipleship study course is recommended for Senior RAs?", a: ["Serve the Master", "Basic Christian Steps", "Sword Drills manual", "RAN Constitution"], c: 0 },
                { q: "What is the 6th Cardinal Objective of RAN?", a: ["Promoting social awareness", "Promoting personal commitment in stewardship, churchmanship and denominational interest", "Equipping members for mission action", "Personality development"], c: 1 },
                { q: "In what year was the Men and Boys' Department of NBC formally established?", a: ["1920", "1961", "1954", "1990"], c: 1 },
                { q: "Who is the current President of the Nigerian Baptist Convention?", a: ["Rev. Dr. Mojola Agbebi", "Rev. Dr. Israel Akanji", "Rev. Dr. Supo Ayokunle", "Rev. Dr. Samson Ayokunle"], c: 1 },
                { q: "Which Bible verse commands us to: 'Flee also youthful lusts; but pursue righteousness...'?", a: ["Romans 12:1", "2 Timothy 2:22", "1 Corinthians 6:18", "Ephesians 6:10"], c: 1 },
                { q: "Which book of the Bible describes the qualifications of deacons and bishops?", a: ["Romans", "1 Timothy", "Hebrews", "Ephesians"], c: 1 },
                { q: "What is the main mission organization department of the NBC which oversees RAN?", a: ["Youth Department", "Missionary Organizations Department (under MMU)", "WMU Department", "Evangelism Board"], c: 1 },
                { q: "Which of the following is considered a social vice strictly prohibited by the RA manual?", a: ["Eating together", "Alcohol, tobacco, and drug abuse", "Campouts and games", "Sword drills"], c: 1 },
                { q: "Complete the RAN Vision: 'Touching the lives of boys, impacting...'", a: ["...the churches of tomorrow", "...the eternity of men!", "...the nations of the world!", "...our local chapters."], c: 1 }
            ];
        }

        // Combine pools
        const fullPool = [...raPool, ...baptistPool, ...biblePool, ...levelPool];
        
        fullPool.forEach((item, index) => {
            list.push({
                id: index + 1,
                question: item.q,
                options: item.a,
                answer: item.c
            });
        });

        return list;
    }

    /**
     * Start the examination session
     */
    handleLogin(e) {
        e.preventDefault();
        
        const nameInput = document.getElementById("login-name").value.trim();
        const churchInput = document.getElementById("login-church").value.trim();
        const passwordInput = document.getElementById("login-password").value;
        const rankSelect = document.getElementById("login-rank").value;

        if (!nameInput || !churchInput || !passwordInput || !rankSelect) {
            alert("Please complete all three login fields and select your exam rank.");
            return;
        }

        // Accept the custom supervisor password at student login, route to admin portal directly
        if (passwordInput === this.adminPassword) {
            this.loginAdmin();
            return;
        }

        // Save candidate details
        this.candidate = {
            name: nameInput,
            church: churchInput,
            rank: rankSelect
        };

        // Transition to guidelines page
        document.getElementById("instruction-rank-subtitle").innerText = `Rank advancement: ${rankSelect} Examination`;
        this.navigateTo("instructions");
    }

    startExam() {
        const bank = this.qBanks[this.candidate.rank] || [];
        
        if (bank.length < 50) {
            const genericPool = this.generateDefaultSet(this.candidate.rank, "Intermediate");
            const combined = [...bank, ...genericPool];
            this.examQuestions = this.compileExamPaper(combined, 50);
        } else {
            this.examQuestions = this.compileExamPaper(bank, 50);
        }

        // Reset variables
        this.selectedAnswers = {};
        this.flaggedQuestions = new Set();
        this.activeQIndex = 0;
        this.timerSeconds = 35 * 60; // 35 minutes

        // Render UI panels
        document.getElementById("exam-candidate-name").innerText = this.candidate.name;
        document.getElementById("exam-candidate-meta").innerText = `${this.candidate.church} | ${this.candidate.rank}`;
        document.getElementById("exam-avatar").innerText = this.candidate.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

        this.renderQuestionNavGrid();
        this.loadQuestion(0);
        
        this.startTimer();
        this.navigateTo("exam");
        
        document.getElementById("header-admin-btn").style.display = "none";
    }

    /**
     * Shuffles the questions, extracts N, and shuffles the options of each extracted question!
     */
    compileExamPaper(sourcePool, size) {
        const shuffledPool = this.shuffle([...sourcePool]);
        const selected = shuffledPool.slice(0, size);

        return selected.map((q, idx) => {
            const originalOptions = [...q.options];
            const correctAnswerText = originalOptions[q.answer];
            
            const shuffledOptions = this.shuffle([...originalOptions]);
            const newAnswerIdx = shuffledOptions.indexOf(correctAnswerText);

            return {
                id: idx + 1,
                originalId: q.id,
                question: q.question,
                options: shuffledOptions,
                answer: newAnswerIdx
            };
        });
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    renderQuestionNavGrid() {
        const gridContainer = document.getElementById("question-nav-grid");
        gridContainer.innerHTML = "";

        for (let i = 0; i < 50; i++) {
            const btn = document.createElement("button");
            btn.className = "q-nav-btn";
            btn.id = `q-nav-btn-${i}`;
            btn.innerText = i + 1;
            btn.onclick = () => this.loadQuestion(i);
            gridContainer.appendChild(btn);
        }
        
        this.updateNavGridStyles();
    }

    updateNavGridStyles() {
        for (let i = 0; i < 50; i++) {
            const btn = document.getElementById(`q-nav-btn-${i}`);
            if (!btn) continue;

            btn.classList.remove("active", "answered", "flagged");

            if (i === this.activeQIndex) {
                btn.classList.add("active");
            }
            if (this.selectedAnswers[i] !== undefined) {
                btn.classList.add("answered");
            }
            if (this.flaggedQuestions.has(i)) {
                btn.classList.add("flagged");
            }
        }
    }

    loadQuestion(index) {
        if (index < 0 || index >= this.examQuestions.length) return;
        
        this.activeQIndex = index;
        const q = this.examQuestions[index];

        document.getElementById("active-q-index-tag").innerText = `Question ${index + 1} of 50`;
        document.getElementById("active-q-text").innerText = q.question;

        const optionsContainer = document.getElementById("active-q-options");
        optionsContainer.innerHTML = "";

        const optionLabels = ["A", "B", "C", "D"];
        q.options.forEach((optText, optIdx) => {
            const isSelected = this.selectedAnswers[index] === optIdx;
            
            const wrapper = document.createElement("div");
            wrapper.className = `option-wrapper ${isSelected ? 'selected' : ''}`;
            wrapper.onclick = () => this.selectOption(optIdx);

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = `exam-q-${index}-choice`;
            radio.value = optIdx;
            radio.checked = isSelected;

            const marker = document.createElement("div");
            marker.className = "option-marker";
            marker.innerText = optionLabels[optIdx];

            const textSpan = document.createElement("span");
            textSpan.className = "option-text";
            textSpan.innerText = optText;

            wrapper.appendChild(radio);
            wrapper.appendChild(marker);
            wrapper.appendChild(textSpan);
            optionsContainer.appendChild(wrapper);
        });

        document.getElementById("prev-btn").disabled = (index === 0);
        
        const nextBtn = document.getElementById("next-btn");
        if (index === this.examQuestions.length - 1) {
            nextBtn.innerHTML = "Finish &rarr;";
            nextBtn.onclick = () => this.confirmSubmission();
        } else {
            nextBtn.innerHTML = "Next &rarr;";
            nextBtn.onclick = () => this.nextQuestion();
        }

        const flagBtn = document.getElementById("flag-btn");
        const flagText = document.getElementById("flag-btn-text");
        if (this.flaggedQuestions.has(index)) {
            flagBtn.classList.add("flagged-active");
            flagText.innerText = "Unflag Question";
        } else {
            flagBtn.classList.remove("flagged-active");
            flagText.innerText = "Flag for Review";
        }

        this.updateNavGridStyles();
    }

    selectOption(optIdx) {
        this.selectedAnswers[this.activeQIndex] = optIdx;
        this.loadQuestion(this.activeQIndex);
    }

    toggleFlagActiveQuestion() {
        if (this.flaggedQuestions.has(this.activeQIndex)) {
            this.flaggedQuestions.delete(this.activeQIndex);
        } else {
            this.flaggedQuestions.add(this.activeQIndex);
        }
        this.loadQuestion(this.activeQIndex);
    }

    prevQuestion() {
        if (this.activeQIndex > 0) {
            this.loadQuestion(this.activeQIndex - 1);
        }
    }

    nextQuestion() {
        if (this.activeQIndex < this.examQuestions.length - 1) {
            this.loadQuestion(this.activeQIndex + 1);
        }
    }

    startTimer() {
        clearInterval(this.timerInterval);
        
        const clockDisplay = document.getElementById("exam-timer-clock");
        const timerContainer = document.getElementById("exam-timer-container");
        timerContainer.classList.remove("urgent");

        this.timerInterval = setInterval(() => {
            this.timerSeconds--;

            const mins = Math.floor(this.timerSeconds / 60);
            const secs = this.timerSeconds % 60;
            
            clockDisplay.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

            if (this.timerSeconds <= 5 * 60) {
                timerContainer.classList.add("urgent");
            }

            if (this.timerSeconds <= 0) {
                clearInterval(this.timerInterval);
                this.submitExam(true);
            }
        }, 1000);
    }

    confirmSubmission() {
        const unansweredCount = this.examQuestions.length - Object.keys(this.selectedAnswers).length;
        let confirmMsg = "Are you sure you want to submit your examination paper for grading?";
        if (unansweredCount > 0) {
            confirmMsg = `You have ${unansweredCount} unanswered questions remaining. Are you sure you want to submit and end the test?`;
        }

        if (confirm(confirmMsg)) {
            this.submitExam(false);
        }
    }

    submitExam(isAutoSubmit = false) {
        clearInterval(this.timerInterval);
        
        if (isAutoSubmit) {
            alert("TIME IS UP! Your exam paper has been automatically submitted for grading.");
        }

        let correctCount = 0;
        this.examQuestions.forEach((q, idx) => {
            if (this.selectedAnswers[idx] === q.answer) {
                correctCount++;
            }
        });

        const percent = Math.round((correctCount / this.examQuestions.length) * 100);
        const verdict = percent >= 50 ? "PASSED" : "FAILED";

        const scoreLog = {
            id: Date.now().toString(),
            name: this.candidate.name,
            church: this.candidate.church,
            rank: this.candidate.rank,
            scoreRaw: `${correctCount} / ${this.examQuestions.length}`,
            percent: percent,
            verdict: verdict,
            date: new Date().toLocaleString(),
            timeSpent: this.formatTimeSpent(35 * 60 - this.timerSeconds)
        };

        this.candidateLogs.unshift(scoreLog);
        this.safeSetItem(this.dbKeys.scores, this.candidateLogs);

        document.getElementById("results-score-percent").innerText = `${percent}%`;
        document.getElementById("results-score-raw").innerText = scoreLog.scoreRaw;
        
        const radialBar = document.getElementById("radial-score-bar");
        const radius = 70;
        const circumference = 2 * Math.PI * radius;
        const strokeDashOffset = circumference - (percent / 100) * circumference;
        radialBar.style.strokeDashoffset = strokeDashOffset;

        const verdictBadge = document.getElementById("results-verdict-badge");
        if (percent >= 50) {
            verdictBadge.innerText = "Advancement Successful";
            verdictBadge.className = "result-badge-verdict pass";
        } else {
            verdictBadge.innerText = "Needs Review";
            verdictBadge.className = "result-badge-verdict fail";
        }

        document.getElementById("cert-candidate-name").innerText = this.candidate.name.toUpperCase();
        document.getElementById("cert-church").innerText = this.candidate.church;
        document.getElementById("cert-rank").innerText = this.candidate.rank.toUpperCase();
        document.getElementById("cert-date").innerText = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
        document.getElementById("cert-score").innerText = scoreLog.scoreRaw;

        this.renderAnswerReview();
        this.navigateTo("results");

        document.getElementById("header-admin-btn").style.display = "block";
    }

    formatTimeSpent(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    }

    renderAnswerReview() {
        const reviewContainer = document.getElementById("review-questions-list");
        reviewContainer.innerHTML = "";

        const alphabet = ["A", "B", "C", "D"];

        this.examQuestions.forEach((q, idx) => {
            const selectedIdx = this.selectedAnswers[idx];
            const isCorrect = (selectedIdx === q.answer);

            const card = document.createElement("div");
            card.className = `review-q-card ${isCorrect ? 'correct' : 'incorrect'}`;

            const header = document.createElement("div");
            header.className = "review-q-header";
            
            const qTitle = document.createElement("h4");
            qTitle.style.maxWidth = "80%";
            qTitle.innerHTML = `<span style="color: var(--accent);">Q${idx+1}:</span> ${q.question}`;

            const verdict = document.createElement("span");
            verdict.className = `review-q-verdict ${isCorrect ? 'correct' : 'incorrect'}`;
            verdict.innerText = isCorrect ? "Correct" : "Incorrect";

            header.appendChild(qTitle);
            header.appendChild(verdict);
            card.appendChild(header);

            const optionsGrid = document.createElement("div");
            optionsGrid.className = "review-options";

            q.options.forEach((optText, optIdx) => {
                const optCell = document.createElement("div");
                optCell.className = "review-option";
                optCell.innerText = `${alphabet[optIdx]}. ${optText}`;

                if (optIdx === q.answer) {
                    optCell.classList.add("correct-choice");
                } else if (optIdx === selectedIdx && !isCorrect) {
                    optCell.classList.add("user-wrong-choice");
                }

                optionsGrid.appendChild(optCell);
            });

            card.appendChild(optionsGrid);
            reviewContainer.appendChild(card);
        });
    }

    showAdminLogin() {
        document.getElementById("admin-password").value = "";
        this.navigateTo("admin-login");
    }

    handleAdminLogin(e) {
        e.preventDefault();
        const psw = document.getElementById("admin-password").value;

        if (psw === this.adminPassword) {
            this.loginAdmin();
        } else {
            alert("Verification Failed. Invalid supervisor security key.");
        }
    }

    loginAdmin() {
        this.navigateTo("admin");
        
        document.getElementById("header-admin-btn").style.display = "none";
        document.getElementById("header-logout-btn").style.display = "block";

        this.refreshAdminDashboard();
        this.switchAdminTab("dashboard");
    }

    logout() {
        this.candidate = { name: "", church: "", rank: "" };
        this.examQuestions = [];
        this.selectedAnswers = {};
        this.flaggedQuestions = new Set();
        clearInterval(this.timerInterval);

        document.getElementById("header-admin-btn").style.display = "block";
        document.getElementById("header-logout-btn").style.display = "none";

        document.getElementById("login-name").value = "";
        document.getElementById("login-church").value = "";
        document.getElementById("login-password").value = "";
        document.getElementById("login-rank").value = "";

        this.navigateTo("login");
    }

    navigateTo(viewId) {
        const sections = document.querySelectorAll(".view-section");
        sections.forEach(s => s.classList.remove("active"));
        
        const target = document.getElementById(`${viewId}-view`);
        if (target) {
            target.classList.add("active");
            window.scrollTo(0,0);
        }
    }

    switchAdminTab(tabName) {
        const panes = document.querySelectorAll(".admin-pane");
        panes.forEach(p => p.classList.remove("active"));
        
        const activePane = document.getElementById(`admin-tab-${tabName}`);
        if (activePane) activePane.classList.add("active");

        const navBtns = document.querySelectorAll(".admin-nav-btn");
        navBtns.forEach(b => b.classList.remove("active"));

        const activeBtn = document.getElementById(`admin-btn-${tabName}`);
        if (activeBtn) activeBtn.classList.add("active");
    }

    refreshAdminDashboard() {
        const tableBody = document.getElementById("candidate-log-rows");
        tableBody.innerHTML = "";

        if (this.candidateLogs.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">No candidates have completed the examinations yet.</td></tr>`;
            
            document.getElementById("admin-stat-total").innerText = "0";
            document.getElementById("admin-stat-passed").innerText = "0";
            document.getElementById("admin-stat-avg").innerText = "0%";
            return;
        }

        let total = this.candidateLogs.length;
        let passed = 0;
        let sumPerc = 0;

        this.candidateLogs.forEach(log => {
            if (log.percent >= 50) passed++;
            sumPerc += log.percent;

            const tr = document.createElement("tr");
            
            const isPass = log.percent >= 50;
            const badgeClass = isPass ? "correct" : "incorrect";
            const badgeText = isPass ? "Advanced" : "Fail";

            tr.innerHTML = `
                <td style="font-weight: 600;">${log.name}</td>
                <td>${log.church}</td>
                <td style="color: var(--accent); font-family: var(--font-headers); font-size: 0.85rem;">${log.rank}</td>
                <td style="font-weight: 500;">${log.scoreRaw}</td>
                <td style="font-family: monospace; font-weight: 700;">${log.percent}%</td>
                <td><span class="review-q-verdict ${badgeClass}">${badgeText}</span></td>
                <td style="font-size: 0.8rem; color: var(--text-muted);">${log.date}</td>
            `;

            tableBody.appendChild(tr);
        });

        document.getElementById("admin-stat-total").innerText = total;
        document.getElementById("admin-stat-passed").innerText = passed;
        document.getElementById("admin-stat-avg").innerText = `${Math.round(sumPerc / total)}%`;
    }

    handleQuestionUpload(e) {
        e.preventDefault();
        
        const rankTarget = document.getElementById("upload-target-rank").value;
        const writeMode = document.getElementById("upload-mode").value;
        const textInput = document.getElementById("uploader-input").value.trim();
        const feedbackEl = document.getElementById("uploader-feedback");

        if (!rankTarget || !textInput) {
            alert("Please select the target rank syllabus and paste your Aiken questions.");
            return;
        }

        feedbackEl.style.color = "var(--text-main)";
        feedbackEl.innerText = "Processing questions, please wait...";

        try {
            const parsedQuestions = this.parseAikenText(textInput);
            
            if (writeMode === "overwrite") {
                this.qBanks[rankTarget] = parsedQuestions;
            } else {
                this.qBanks[rankTarget] = [...(this.qBanks[rankTarget] || []), ...parsedQuestions];
            }

            this.saveQBanksToStorage();

            feedbackEl.style.color = "var(--success)";
            feedbackEl.innerText = `Success! Parsed and loaded ${parsedQuestions.length} questions for ${rankTarget}.`;
            
            setTimeout(() => {
                document.getElementById("uploader-input").value = "";
                feedbackEl.innerText = "";
            }, 3000);

        } catch (err) {
            feedbackEl.style.color = "var(--danger)";
            feedbackEl.innerText = `Parsing Error: ${err.message}`;
        }
    }

    parseAikenText(text) {
        const cleanText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        const blocks = cleanText.split(/\n\s*\n/);
        
        const questionsList = [];
        const alphabet = ["A", "B", "C", "D"];

        blocks.forEach((block, blockIdx) => {
            const lines = block.trim().split("\n").map(l => l.trim()).filter(l => l.length > 0);
            if (lines.length === 0) return;

            if (lines.length < 3) {
                throw new Error(`Block ${blockIdx + 1} has insufficient lines. Needs question, choices, and ANSWER label.`);
            }

            const answerLineIdx = lines.findIndex(l => l.toUpperCase().startsWith("ANSWER:"));
            if (answerLineIdx === -1) {
                throw new Error(`Block ${blockIdx + 1} (starts with "${lines[0].substring(0, 30)}...") has no ANSWER key line.`);
            }

            const questionText = lines.slice(0, answerLineIdx).filter(l => !l.match(/^[A-D]\.\s/i))[0];
            if (!questionText) {
                throw new Error(`Block ${blockIdx + 1} lacks a distinct question statement line.`);
            }

            const optionLines = lines.slice(0, answerLineIdx).filter(l => l.match(/^[A-D][\.\)]\s/i));
            if (optionLines.length < 2) {
                throw new Error(`Block ${blockIdx + 1} has too few choices. Provide at least A, B, C, D.`);
            }

            const options = [];
            const correctLetter = lines[answerLineIdx].split(":")[1].trim().toUpperCase();

            optionLines.forEach((optLine) => {
                const cleanOpt = optLine.replace(/^[A-D][\.\)]\s*/i, "");
                options.push(cleanOpt);
            });

            const answerIdx = alphabet.indexOf(correctLetter);
            if (answerIdx === -1 || answerIdx >= options.length) {
                throw new Error(`Block ${blockIdx + 1} has an invalid answer key "${correctLetter}". Must be A, B, C, or D.`);
            }

            questionsList.push({
                id: questionsList.length + 1,
                question: questionText,
                options: options,
                answer: answerIdx
            });
        });

        if (questionsList.length === 0) {
            throw new Error("No valid questions could be extracted from your text.");
        }

        return questionsList;
    }

    downloadCurrentQuestionBank() {
        const rankTarget = document.getElementById("upload-target-rank").value;
        if (!rankTarget) {
            alert("Please select a target rank syllabus to download its active question bank.");
            return;
        }

        const bank = this.qBanks[rankTarget] || [];
        if (bank.length === 0) {
            alert(`The question bank for ${rankTarget} is currently empty.`);
            return;
        }

        const alphabet = ["A", "B", "C", "D"];
        let aikenText = "";

        bank.forEach(q => {
            aikenText += `${q.question}\n`;
            q.options.forEach((opt, idx) => {
                aikenText += `${alphabet[idx]}. ${opt}\n`;
            });
            aikenText += `ANSWER: ${alphabet[q.answer]}\n\n`;
        });

        const blob = new Blob([aikenText.trim()], { type: "text/plain;charset=utf-8" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `Royal_Ambassadors_${rankTarget.replace(/\s+/g, "_")}_Questions.txt`;
        link.click();
    }

    downloadScoresCSV() {
        if (this.candidateLogs.length === 0) {
            alert("No candidate scores are logged in the system to export.");
            return;
        }

        let csvContent = "Candidate Name,Local Church,Target Rank,Raw Score,Percentage,Verdict,Time Spent,Date Completed\n";

        this.candidateLogs.forEach(log => {
            const name = `"${log.name.replace(/"/g, '""')}"`;
            const church = `"${log.church.replace(/"/g, '""')}"`;
            const rank = `"${log.rank}"`;
            
            csvContent += `${name},${church},${rank},${log.scoreRaw},${log.percent}%,${log.verdict},${log.timeSpent},"${log.date}"\n`;
        });

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "Royal_Ambassadors_Advancement_Scores_Report.csv";
        link.click();
    }

    clearCandidateLogs() {
        if (confirm("WARNING: Are you sure you want to permanently delete all stored candidate logs and certificate records? This cannot be undone.")) {
            this.candidateLogs = [];
            this.safeRemoveItem(this.dbKeys.scores);
            this.refreshAdminDashboard();
            alert("All stored candidate advancement records have been cleared.");
        }
    }

    resetAllDatabases() {
        if (confirm("WARNING: This will permanently delete all custom uploaded questions, candidate scores, and reset the system back to the official default pre-loaded RAN syllabus. Continue?")) {
            this.safeRemoveItem(this.dbKeys.qbank);
            this.safeRemoveItem(this.dbKeys.scores);
            this.candidateLogs = [];
            this.initQuestionBanks();
            this.refreshAdminDashboard();
            alert("The CBT database has been successfully restored to defaults.");
        }
    }
}

// Instantiate the application once DOM content is fully loaded
document.addEventListener("DOMContentLoaded", () => {
    window.app = new RoyalAmbassadorsCBT();
    
    // Live ticking header clock
    setInterval(() => {
        const now = new Date();
        const liveTimeEl = document.getElementById("live-time");
        if (liveTimeEl) {
            liveTimeEl.innerText = now.toLocaleTimeString();
        }
    }, 1000);
});
