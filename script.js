// ============================================================
// 1. SUPABASE CONFIGURATION
// ============================================================

const SUPABASE_URL =
  "https://noghltajeozyxhppcpsv.supabase.co";


const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_EuWNTaG-9J2w7ay6cKN0Ng_BZJFzi_D";


const supabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_") &&
  !SUPABASE_PUBLISHABLE_KEY.includes("PASTE_");


const db =
  supabaseConfigured
    ? window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
      )
    : null;



// ============================================================
// 2. APP STATE
// ============================================================

let currentUser = null;

let completedTopicIds = [];

let lastTopicId = null;

let savedStage = 0;

let selectedTopic = null;

let currentStage = 0;



// ============================================================
// 3. SPEAKING SETTINGS
// ============================================================

const MIN_SPEAKING_SECONDS = 20;


/*
A pause shorter than 0.3 seconds is ignored.

This prevents tiny natural gaps between sounds,
syllables and words from being treated as hesitation.
*/

const MIN_PAUSE_MS = 300;


/*
A pause of 1.5 seconds or more
is classified as a Long Pause.
*/

const LONG_PAUSE_MS = 1500;


// Check the microphone level every 100 ms.

const AUDIO_SAMPLE_MS = 100;


/*
Sound must remain above the speech threshold
briefly before it is accepted as real speech.
*/

const SPEECH_CONFIRMATION_MS = 200;


/*
Audio-level threshold.

Increase slightly if background noise
is constantly detected as speech.

Decrease slightly if normal speech
is not being detected.
*/

const VOICE_THRESHOLD = 0.025;



// ============================================================
// 4. RECORDING STATE
// ============================================================

let mediaRecorder = null;

let currentMediaStream = null;

let recordedChunks = [];

let recordingInterval = null;

let recordingSeconds = 0;

let activeAudioUrl = null;

let discardRecordingResult = false;



// ============================================================
// 5. AUDIO ANALYSIS STATE
// ============================================================

let audioContext = null;

let analyserNode = null;

let audioSourceNode = null;

let audioAnalysisInterval = null;

let waveformData = null;


// Recording / speech timing

let analysisStartedAt = null;

let firstSpeechAt = null;

let lastSpeechAt = null;

let speechCandidateStartedAt = null;

let silenceStartedAt = null;


// Total time spent in noticeable pauses
// of at least MIN_PAUSE_MS.

let totalNoticeablePauseMs = 0;


// Stores all pauses of at least LONG_PAUSE_MS.

let detectedLongPauses = [];



// ============================================================
// 6. RETRY / COMPARISON STATE
// ============================================================

let currentAttemptNumber = 1;

let latestAnalysis = null;

let firstAttemptAnalysis = null;



// ============================================================
// 7. DOM REFERENCES
// ============================================================

// Main views

const authView =
  document.querySelector("#auth-view");

const homeView =
  document.querySelector("#home-view");

const practiceView =
  document.querySelector("#practice-view");

const completeView =
  document.querySelector("#complete-view");



// Authentication

const emailInput =
  document.querySelector("#email-input");

const passwordInput =
  document.querySelector("#password-input");

const signInBtn =
  document.querySelector("#sign-in-btn");

const signUpBtn =
  document.querySelector("#sign-up-btn");

const signOutBtn =
  document.querySelector("#sign-out-btn");

const authStatus =
  document.querySelector("#auth-status");

const userEmail =
  document.querySelector("#user-email");



// Home

const topicGrid =
  document.querySelector("#topic-grid");

const completedCount =
  document.querySelector("#completed-count");



// Resume

const resumeCard =
  document.querySelector("#resume-card");

const resumeTopicTitle =
  document.querySelector("#resume-topic-title");

const resumeStageText =
  document.querySelector("#resume-stage-text");

const resumeBtn =
  document.querySelector("#resume-btn");



// Practice

const backHomeBtn =
  document.querySelector("#back-home-btn");

const topicTitle =
  document.querySelector("#topic-title");

const stageName =
  document.querySelector("#stage-name");

const promptText =
  document.querySelector("#prompt-text");

const starterPanel =
  document.querySelector("#starter-panel");

const starterList =
  document.querySelector("#starter-list");

const vocabPanel =
  document.querySelector("#vocab-panel");

const vocabList =
  document.querySelector("#vocab-list");


const stageDots = [
  ...document.querySelectorAll(".stage-dot")
];



// Countdown

const countdownPanel =
  document.querySelector("#countdown-panel");

const countdown =
  document.querySelector("#countdown");

const startCountdownBtn =
  document.querySelector("#start-countdown-btn");



// Recording

const recordingPanel =
  document.querySelector("#recording-panel");

const recordingTime =
  document.querySelector("#recording-time");

const recordBtn =
  document.querySelector("#record-btn");

const stopBtn =
  document.querySelector("#stop-btn");

const playback =
  document.querySelector("#playback");

const practiceStatus =
  document.querySelector("#practice-status");



// Attempt

const attemptLabel =
  document.querySelector("#attempt-label");



// Fluency Analysis

const analysisPanel =
  document.querySelector("#analysis-panel");

const responseDelayValue =
  document.querySelector("#response-delay-value");

const longPausesValue =
  document.querySelector("#long-pauses-value");

const longestPauseValue =
  document.querySelector("#longest-pause-value");

const pauseRatioValue =
  document.querySelector("#pause-ratio-value");



// Retry comparison

const comparisonPanel =
  document.querySelector("#comparison-panel");

const comparisonTable =
  document.querySelector("#comparison-table");

const retryBtn =
  document.querySelector("#retry-btn");

const nextStageBtn =
  document.querySelector("#next-stage-btn");



// Completion

const completeTitle =
  document.querySelector("#complete-title");

const anotherTopicBtn =
  document.querySelector("#another-topic-btn");

const saveStatus =
  document.querySelector("#save-status");



// ============================================================
// 8. GENERAL UI HELPERS
// ============================================================

function showView(view) {

  [
    authView,
    homeView,
    practiceView,
    completeView
  ].forEach((section) => {

    section.hidden =
      section !== view;

  });
}



function setStatus(
  element,
  message,
  type = ""
) {

  element.textContent =
    message;


  element.classList.remove(
    "error",
    "success"
  );


  if (type) {

    element.classList.add(
      type
    );
  }
}



function formatTime(totalSeconds) {

  const minutes =
    Math.floor(
      totalSeconds / 60
    )
      .toString()
      .padStart(2, "0");


  const seconds =
    (
      totalSeconds % 60
    )
      .toString()
      .padStart(2, "0");


  return `${minutes}:${seconds}`;
}



function formatSeconds(milliseconds) {

  if (
    milliseconds === null ||
    milliseconds === undefined
  ) {

    return "—";
  }


  return `${(
    milliseconds / 1000
  ).toFixed(1)} s`;
}



// ============================================================
// 9. AUTHENTICATION
// ============================================================

async function signUp() {

  if (!db) {

    setStatus(
      authStatus,
      "Supabase is not connected.",
      "error"
    );

    return;
  }


  const email =
    emailInput.value.trim();


  const password =
    passwordInput.value;


  if (!email || !password) {

    setStatus(
      authStatus,
      "Enter both an email and password.",
      "error"
    );

    return;
  }


  if (password.length < 6) {

    setStatus(
      authStatus,
      "Password must be at least 6 characters.",
      "error"
    );

    return;
  }


  setStatus(
    authStatus,
    "Creating account..."
  );


  const { data, error } =
    await db.auth.signUp({
      email,
      password
    });


  if (error) {

    setStatus(
      authStatus,
      error.message,
      "error"
    );

    return;
  }


  if (data.session) {

    setStatus(
      authStatus,
      "Account created and signed in.",
      "success"
    );

  } else {

    setStatus(
      authStatus,
      "Account created. Check your email if confirmation is enabled.",
      "success"
    );
  }
}



async function signIn() {

  if (!db) {

    setStatus(
      authStatus,
      "Supabase is not connected.",
      "error"
    );

    return;
  }


  const email =
    emailInput.value.trim();


  const password =
    passwordInput.value;


  if (!email || !password) {

    setStatus(
      authStatus,
      "Enter both an email and password.",
      "error"
    );

    return;
  }


  setStatus(
    authStatus,
    "Signing in..."
  );


  const { error } =
    await db.auth.signInWithPassword({
      email,
      password
    });


  if (error) {

    setStatus(
      authStatus,
      error.message,
      "error"
    );
  }
}



async function signOut() {

  if (!db) return;


  await db.auth.signOut();
}



async function handleSession(user) {

  currentUser =
    user ?? null;


  if (!currentUser) {

    completedTopicIds = [];

    lastTopicId = null;

    savedStage = 0;


    userEmail.textContent =
      "Not signed in";


    signOutBtn.hidden =
      true;


    showView(
      authView
    );


    return;
  }


  userEmail.textContent =
    currentUser.email ??
    "Signed in";


  signOutBtn.hidden =
    false;


  await loadProgress();


  renderTopics();


  showView(
    homeView
  );
}



async function initialiseAuth() {

  if (!db) {

    setStatus(
      authStatus,
      "Supabase is not connected yet.",
      "error"
    );


    showView(
      authView
    );


    return;
  }


  const { data } =
    await db.auth.getSession();


  await handleSession(
    data.session?.user ?? null
  );


  db.auth.onAuthStateChange(
    async (
      _event,
      session
    ) => {

      await handleSession(
        session?.user ?? null
      );

    }
  );
}



// ============================================================
// 10. LOAD CLOUD PROGRESS
// ============================================================

async function loadProgress() {

  if (
    !db ||
    !currentUser
  ) {

    return;
  }


  const { data, error } =
    await db
      .from("user_progress")
      .select(
        "completed_topics, last_topic, current_stage"
      )
      .eq(
        "user_id",
        currentUser.id
      )
      .maybeSingle();


  if (error) {

    console.error(
      "Could not load progress:",
      error
    );


    completedTopicIds = [];

    lastTopicId = null;

    savedStage = 0;


    return;
  }


  completedTopicIds =
    Array.isArray(
      data?.completed_topics
    )
      ? data.completed_topics
      : [];


  lastTopicId =
    data?.last_topic ?? null;


  if (
    typeof data?.current_stage ===
    "number"
  ) {

    savedStage =
      Math.min(
        Math.max(
          data.current_stage - 1,
          0
        ),
        2
      );

  } else {

    savedStage =
      0;
  }
}



// ============================================================
// 11. SAVE CURRENT PROGRESS
// ============================================================

async function saveCurrentProgress() {

  if (
    !db ||
    !currentUser ||
    !selectedTopic
  ) {

    return;
  }


  const { error } =
    await db
      .from("user_progress")
      .upsert(
        {

          user_id:
            currentUser.id,

          completed_topics:
            completedTopicIds,

          last_topic:
            selectedTopic.id,

          current_stage:
            currentStage + 1,

          updated_at:
            new Date().toISOString()

        },

        {
          onConflict:
            "user_id"
        }
      );


  if (error) {

    console.error(
      "Could not save current progress:",
      error
    );


    return;
  }


  lastTopicId =
    selectedTopic.id;


  savedStage =
    currentStage;
}



// ============================================================
// 12. SAVE COMPLETED TOPIC
// ============================================================

async function saveCompletedTopic(topicId) {

  if (
    !db ||
    !currentUser
  ) {

    setStatus(
      saveStatus,
      "Progress could not be saved.",
      "error"
    );


    return;
  }


  const nextCompleted = [

    ...new Set([
      ...completedTopicIds,
      topicId
    ])

  ];


  const { error } =
    await db
      .from("user_progress")
      .upsert(
        {

          user_id:
            currentUser.id,

          completed_topics:
            nextCompleted,

          last_topic:
            topicId,

          current_stage:
            3,

          updated_at:
            new Date().toISOString()

        },

        {
          onConflict:
            "user_id"
        }
      );


  if (error) {

    setStatus(
      saveStatus,
      `Cloud save failed: ${error.message}`,
      "error"
    );


    return;
  }


  completedTopicIds =
    nextCompleted;


  lastTopicId =
    topicId;


  savedStage =
    2;


  setStatus(
    saveStatus,
    "Progress saved to Supabase.",
    "success"
  );
}



// ============================================================
// 13. MICROPHONE CHECK
// ============================================================

async function checkMicrophoneAccess() {

  if (
    !navigator.mediaDevices
      ?.getUserMedia
  ) {

    alert(
      "Microphone recording is not supported in this browser."
    );


    return false;
  }


  try {

    const stream =
      await navigator.mediaDevices
        .getUserMedia({
          audio: true
        });


    stream
      .getTracks()
      .forEach(
        (track) =>
          track.stop()
      );


    return true;

  } catch (error) {

    console.error(error);


    alert(
      "QuickSpeak needs microphone permission before starting."
    );


    return false;
  }
}



// ============================================================
// 14. RESUME CARD
// ============================================================

function renderResumeCard() {

  if (!lastTopicId) {

    resumeCard.hidden =
      true;


    return;
  }


  const topic =
    TOPICS.find(
      (item) =>
        item.id === lastTopicId
    );


  if (
    !topic ||
    completedTopicIds.includes(
      topic.id
    )
  ) {

    resumeCard.hidden =
      true;


    return;
  }


  const stageNames = [

    "Full Support",

    "Reduced Support",

    "Independent"

  ];


  resumeTopicTitle.textContent =
    topic.title;


  resumeStageText.textContent =
    `Continue from ${stageNames[savedStage]}.`;


  resumeCard.hidden =
    false;
}



async function resumeLastSession() {

  const topic =
    TOPICS.find(
      (item) =>
        item.id === lastTopicId
    );


  if (!topic) return;


  const microphoneAvailable =
    await checkMicrophoneAccess();


  if (!microphoneAvailable) {

    return;
  }


  selectedTopic =
    topic;


  currentStage =
    Math.min(
      Math.max(
        savedStage,
        0
      ),
      2
    );


  renderStage();


  showView(
    practiceView
  );
}



// ============================================================
// 15. RENDER TOPICS
// ============================================================

function renderTopics() {

  renderResumeCard();


  topicGrid.innerHTML =
    "";


  TOPICS.forEach(
    (topic) => {

      const isCompleted =
        completedTopicIds.includes(
          topic.id
        );


      const card =
        document.createElement(
          "article"
        );


      card.className =
        `topic-card${
          isCompleted
            ? " completed"
            : ""
        }`;


      card.innerHTML = `

        ${
          isCompleted
            ? '<span class="completed-badge">✓ Completed</span>'
            : ""
        }

        <div>

          <p class="section-kicker">
            ${topic.difficulty}
          </p>

          <h3>
            ${topic.title}
          </h3>

          <p>
            ${topic.description}
          </p>

        </div>


        <button
          class="primary-button"
          data-topic-id="${topic.id}"
        >

          ${
            isCompleted
              ? "Practise again"
              : "Start"
          }

        </button>

      `;


      topicGrid.appendChild(
        card
      );
    }
  );


  completedCount.textContent =
    completedTopicIds.length;
}



// ============================================================
// 16. START TOPIC
// ============================================================

async function startTopic(topicId) {

  const topic =
    TOPICS.find(
      (item) =>
        item.id === topicId
    );


  if (!topic) return;


  const microphoneAvailable =
    await checkMicrophoneAccess();


  if (!microphoneAvailable) {

    return;
  }


  selectedTopic =
    topic;


  currentStage =
    0;


  renderStage();


  showView(
    practiceView
  );


  await saveCurrentProgress();
}



// ============================================================
// 17. RENDER CURRENT STAGE
// ============================================================

function renderStage() {

  resetRecordingUI();


  const stage =
    selectedTopic.stages[
      currentStage
    ];


  topicTitle.textContent =
    selectedTopic.title;


  stageName.textContent =
    stage.name;


  promptText.textContent =
    stage.question;



  // Stage progress

  stageDots.forEach(
    (dot, index) => {

      dot.classList.toggle(
        "active",
        index === currentStage
      );


      dot.classList.toggle(
        "done",
        index < currentStage
      );

    }
  );



  // Sentence starters

  starterPanel.hidden =
    !stage.starters ||
    stage.starters.length === 0;


  starterList.innerHTML =
    "";


  if (stage.starters) {

    stage.starters.forEach(
      (starter) => {

        const item =
          document.createElement(
            "li"
          );


        item.textContent =
          starter;


        starterList.appendChild(
          item
        );

      }
    );
  }



  // Vocabulary

  vocabPanel.hidden =
    !stage.vocabulary ||
    stage.vocabulary.length === 0;


  vocabList.innerHTML =
    "";


  if (stage.vocabulary) {

    stage.vocabulary.forEach(
      (word) => {

        const chip =
          document.createElement(
            "span"
          );


        chip.className =
          "chip";


        chip.textContent =
          word;


        vocabList.appendChild(
          chip
        );

      }
    );
  }



  countdown.textContent =
    "5";


  countdownPanel.hidden =
    false;


  recordingPanel.hidden =
    true;


  setStatus(
    practiceStatus,
    ""
  );
}



// ============================================================
// 18. PREPARATION COUNTDOWN
// ============================================================

function startPreparationCountdown() {

  let remaining =
    5;


  startCountdownBtn.disabled =
    true;


  countdown.textContent =
    remaining;


  const timer =
    setInterval(
      () => {

        remaining -=
          1;


        countdown.textContent =
          remaining;


        if (
          remaining <= 0
        ) {

          clearInterval(
            timer
          );


          countdownPanel.hidden =
            true;


          recordingPanel.hidden =
            false;


          startCountdownBtn.disabled =
            false;


          setStatus(
            practiceStatus,
            "Preparation finished. Start recording when ready."
          );
        }

      },

      1000
    );
}



// ============================================================
// 19. RESET AUDIO ANALYSIS DATA
// ============================================================

function resetAudioAnalysisState() {

  analysisStartedAt =
    null;


  firstSpeechAt =
    null;


  lastSpeechAt =
    null;


  speechCandidateStartedAt =
    null;


  silenceStartedAt =
    null;


  totalNoticeablePauseMs =
    0;


  detectedLongPauses =
    [];
}



// ============================================================
// 20. START AUDIO ANALYSIS
// ============================================================

function startAudioAnalysis(stream) {

  resetAudioAnalysisState();


  const AudioContextConstructor =
    window.AudioContext ||
    window.webkitAudioContext;


  if (!AudioContextConstructor) {

    console.warn(
      "Web Audio API is not available."
    );


    return;
  }


  audioContext =
    new AudioContextConstructor();


  analyserNode =
    audioContext.createAnalyser();


  analyserNode.fftSize =
    1024;


  waveformData =
    new Uint8Array(
      analyserNode.fftSize
    );


  audioSourceNode =
    audioContext
      .createMediaStreamSource(
        stream
      );


  audioSourceNode.connect(
    analyserNode
  );


  analysisStartedAt =
    performance.now();


  audioAnalysisInterval =
    setInterval(
      sampleAudioLevel,
      AUDIO_SAMPLE_MS
    );
}



// ============================================================
// 21. SAMPLE AUDIO LEVEL
// ============================================================

function sampleAudioLevel() {

  if (!analyserNode) {

    return;
  }


  analyserNode
    .getByteTimeDomainData(
      waveformData
    );


  let sumSquares =
    0;


  for (
    let i = 0;
    i < waveformData.length;
    i++
  ) {

    const normalized =
      (
        waveformData[i] -
        128
      ) / 128;


    sumSquares +=
      normalized *
      normalized;
  }


  const rms =
    Math.sqrt(
      sumSquares /
      waveformData.length
    );


  const now =
    performance.now();


  const speechDetected =
    rms >=
    VOICE_THRESHOLD;



  // ----------------------------------------------------------
  // BEFORE FIRST SPEECH
  // ----------------------------------------------------------

  if (
    firstSpeechAt ===
    null
  ) {

    if (speechDetected) {

      if (
        speechCandidateStartedAt ===
        null
      ) {

        speechCandidateStartedAt =
          now;
      }


      if (
        now -
          speechCandidateStartedAt >=
        SPEECH_CONFIRMATION_MS
      ) {

        firstSpeechAt =
          speechCandidateStartedAt;


        lastSpeechAt =
          now;


        silenceStartedAt =
          null;
      }

    } else {

      speechCandidateStartedAt =
        null;
    }


    return;
  }



  // ----------------------------------------------------------
  // AFTER FIRST SPEECH
  // ----------------------------------------------------------

  if (speechDetected) {

    lastSpeechAt =
      now;


    if (
      silenceStartedAt !==
      null
    ) {

      const pauseDuration =
        now -
        silenceStartedAt;


      /*
      Ignore micro-gaps shorter than 0.3 s.

      Only noticeable pauses contribute
      to Pause Ratio.
      */

      if (
        pauseDuration >=
        MIN_PAUSE_MS
      ) {

        totalNoticeablePauseMs +=
          pauseDuration;
      }


      /*
      Pauses of 1.5 s or more
      also become Long Pauses.
      */

      if (
        pauseDuration >=
        LONG_PAUSE_MS
      ) {

        detectedLongPauses.push(
          pauseDuration
        );
      }


      silenceStartedAt =
        null;
    }

  } else {

    if (
      silenceStartedAt ===
      null
    ) {

      silenceStartedAt =
        now;
    }
  }
}



// ============================================================
// 22. STOP AUDIO ANALYSIS
// ============================================================

function stopAudioAnalysis() {

  if (
    audioAnalysisInterval
  ) {

    clearInterval(
      audioAnalysisInterval
    );


    audioAnalysisInterval =
      null;
  }


  if (
    audioSourceNode
  ) {

    try {

      audioSourceNode.disconnect();

    } catch (error) {

      console.warn(error);
    }
  }


  if (
    audioContext
  ) {

    audioContext
      .close()
      .catch(
        () => {}
      );
  }


  audioContext =
    null;


  analyserNode =
    null;


  audioSourceNode =
    null;


  waveformData =
    null;
}



// ============================================================
// 23. BUILD FLUENCY ANALYSIS
// ============================================================

function buildFluencyAnalysis() {

  let responseDelayMs =
    null;


  if (
    firstSpeechAt !== null &&
    analysisStartedAt !== null
  ) {

    responseDelayMs =
      Math.max(
        0,
        firstSpeechAt -
        analysisStartedAt
      );
  }



  const longestPauseMs =
    detectedLongPauses.length > 0

      ? Math.max(
          ...detectedLongPauses
        )

      : 0;



  let pauseRatio =
    null;


  /*
  Speaking window:

  first detected speech
          ↓
  last detected speech

  Therefore the calculation excludes:

  - response start delay
  - trailing silence while reaching for Stop

  Pause Ratio only includes pauses >= 0.3 s.
  */

  if (
    firstSpeechAt !== null &&
    lastSpeechAt !== null &&
    lastSpeechAt >
      firstSpeechAt
  ) {

    const speakingWindow =
      lastSpeechAt -
      firstSpeechAt;


    pauseRatio =
      Math.min(
        100,

        (
          totalNoticeablePauseMs /
          speakingWindow
        ) * 100
      );
  }


  return {

    responseDelayMs,

    longPauseCount:
      detectedLongPauses.length,

    longestPauseMs,

    pauseRatio

  };
}



// ============================================================
// 24. START RECORDING
// ============================================================

async function startRecording() {

  if (
    !navigator.mediaDevices
      ?.getUserMedia
  ) {

    setStatus(
      practiceStatus,
      "This browser does not support microphone recording.",
      "error"
    );


    return;
  }


  try {

    currentMediaStream =
      await navigator.mediaDevices
        .getUserMedia({
          audio: true
        });


    discardRecordingResult =
      false;


    recordedChunks =
      [];


    playback.hidden =
      true;


    analysisPanel.hidden =
      true;


    comparisonPanel.hidden =
      true;


    nextStageBtn.hidden =
      true;


    retryBtn.hidden =
      true;



    if (
      activeAudioUrl
    ) {

      URL.revokeObjectURL(
        activeAudioUrl
      );


      activeAudioUrl =
        null;
    }



    mediaRecorder =
      new MediaRecorder(
        currentMediaStream
      );



    // Save audio chunks.

    mediaRecorder.addEventListener(
      "dataavailable",
      (event) => {

        if (
          event.data.size > 0
        ) {

          recordedChunks.push(
            event.data
          );
        }

      }
    );



    // Recording finished.

    mediaRecorder.addEventListener(
      "stop",
      () => {

        const streamToStop =
          currentMediaStream;


        if (
          discardRecordingResult
        ) {

          if (
            streamToStop
          ) {

            streamToStop
              .getTracks()
              .forEach(
                (track) =>
                  track.stop()
              );
          }


          currentMediaStream =
            null;


          discardRecordingResult =
            false;


          return;
        }



        const audioBlob =
          new Blob(
            recordedChunks,
            {
              type:
                mediaRecorder.mimeType
            }
          );


        activeAudioUrl =
          URL.createObjectURL(
            audioBlob
          );


        playback.src =
          activeAudioUrl;


        playback.hidden =
          false;



        if (
          streamToStop
        ) {

          streamToStop
            .getTracks()
            .forEach(
              (track) =>
                track.stop()
            );
        }


        currentMediaStream =
          null;


        finishAnalysis();
      }
    );



    startAudioAnalysis(
      currentMediaStream
    );


    mediaRecorder.start();



    recordBtn.disabled =
      true;


    stopBtn.disabled =
      false;


    recordingSeconds =
      0;


    recordingTime.textContent =
      "00:00";



    recordingInterval =
      setInterval(
        () => {

          recordingSeconds +=
            1;


          recordingTime.textContent =
            formatTime(
              recordingSeconds
            );


          if (
            recordingSeconds ===
            MIN_SPEAKING_SECONDS
          ) {

            setStatus(
              practiceStatus,
              "Minimum speaking time reached. You may continue speaking.",
              "success"
            );
          }

        },

        1000
      );



    setStatus(
      practiceStatus,
      `Recording... Speak for at least ${MIN_SPEAKING_SECONDS} seconds.`
    );


  } catch (error) {

    console.error(error);


    setStatus(
      practiceStatus,
      "Microphone access was not available.",
      "error"
    );
  }
}



// ============================================================
// 25. STOP RECORDING
// ============================================================

function stopRecording() {

  if (
    !mediaRecorder ||
    mediaRecorder.state !==
      "recording"
  ) {

    return;
  }


  clearInterval(
    recordingInterval
  );


  recordingInterval =
    null;


  stopAudioAnalysis();


  mediaRecorder.stop();


  recordBtn.disabled =
    false;


  stopBtn.disabled =
    true;
}



// ============================================================
// 26. FINISH ANALYSIS
// ============================================================

function finishAnalysis() {

  const fluency =
    buildFluencyAnalysis();


  latestAnalysis = {

    valid:
      recordingSeconds >=
      MIN_SPEAKING_SECONDS,

    durationSeconds:
      recordingSeconds,

    responseDelayMs:
      fluency.responseDelayMs,

    longPauseCount:
      fluency.longPauseCount,

    longestPauseMs:
      fluency.longestPauseMs,

    pauseRatio:
      fluency.pauseRatio

  };


  renderAnalysis(
    latestAnalysis
  );



  // Valid response

  if (
    latestAnalysis.valid
  ) {

    nextStageBtn.hidden =
      false;



    if (
      currentAttemptNumber ===
      1
    ) {

      retryBtn.hidden =
        false;

    } else {

      retryBtn.hidden =
        true;


      if (
        firstAttemptAnalysis
      ) {

        renderComparison(
          firstAttemptAnalysis,
          latestAnalysis
        );
      }
    }



    setStatus(
      practiceStatus,

      currentStage === 2

        ? "Analysis complete. You can finish the topic or retry this question."

        : "Analysis complete. You can continue or retry this question.",

      "success"
    );


  } else {

    // Response too short

    nextStageBtn.hidden =
      true;


    retryBtn.hidden =
      false;


    setStatus(
      practiceStatus,

      `Your response was ${recordingSeconds} seconds. Please speak for at least ${MIN_SPEAKING_SECONDS} seconds and try again.`,

      "error"
    );
  }
}



// ============================================================
// 27. DISPLAY ANALYSIS
// ============================================================

function renderAnalysis(analysis) {

  analysisPanel.hidden =
    false;



  // Response start

  responseDelayValue.textContent =
    formatSeconds(
      analysis.responseDelayMs
    );



  // Long pauses

  longPausesValue.textContent =
    analysis.longPauseCount;



  // Longest pause

  longestPauseValue.textContent =
    analysis.longPauseCount > 0

      ? formatSeconds(
          analysis.longestPauseMs
        )

      : "0.0 s";



  // Pause ratio

  pauseRatioValue.textContent =
    analysis.pauseRatio ===
      null

      ? "—"

      : `${analysis.pauseRatio.toFixed(0)}%`;
}



// ============================================================
// 28. RETRY CURRENT QUESTION
// ============================================================

function retryCurrentQuestion() {

  /*
  Only a valid first attempt becomes
  the comparison baseline.
  */

  if (
    latestAnalysis?.valid &&
    currentAttemptNumber ===
      1
  ) {

    firstAttemptAnalysis = {

      ...latestAnalysis

    };


    currentAttemptNumber =
      2;
  }


  resetAttemptUI();


  attemptLabel.textContent =
    `Attempt ${currentAttemptNumber}`;


  setStatus(
    practiceStatus,
    "Ready for another attempt."
  );
}



// ============================================================
// 29. RESET ATTEMPT
// ============================================================

function resetAttemptUI() {

  if (
    activeAudioUrl
  ) {

    URL.revokeObjectURL(
      activeAudioUrl
    );


    activeAudioUrl =
      null;
  }


  playback.hidden =
    true;


  playback.removeAttribute(
    "src"
  );


  analysisPanel.hidden =
    true;


  comparisonPanel.hidden =
    true;


  retryBtn.hidden =
    true;


  nextStageBtn.hidden =
    true;


  recordingSeconds =
    0;


  recordingTime.textContent =
    "00:00";


  recordBtn.disabled =
    false;


  stopBtn.disabled =
    true;


  latestAnalysis =
    null;


  resetAudioAnalysisState();
}



// ============================================================
// 30. RETRY COMPARISON
// ============================================================

function renderComparison(
  first,
  second
) {

  comparisonPanel.hidden =
    false;


  const rows = [

    {
      name:
        "Start delay",

      first:
        formatSeconds(
          first.responseDelayMs
        ),

      second:
        formatSeconds(
          second.responseDelayMs
        )
    },


    {
      name:
        "Long pauses",

      first:
        first.longPauseCount,

      second:
        second.longPauseCount
    },


    {
      name:
        "Longest pause",

      first:
        first.longPauseCount > 0
          ? formatSeconds(
              first.longestPauseMs
            )
          : "0.0 s",

      second:
        second.longPauseCount > 0
          ? formatSeconds(
              second.longestPauseMs
            )
          : "0.0 s"
    },


    {
      name:
        "Pause ratio",

      first:
        first.pauseRatio ===
          null
          ? "—"
          : `${first.pauseRatio.toFixed(0)}%`,

      second:
        second.pauseRatio ===
          null
          ? "—"
          : `${second.pauseRatio.toFixed(0)}%`
    }

  ];


  comparisonTable.innerHTML =
    "";


  rows.forEach(
    (row) => {

      const element =
        document.createElement(
          "div"
        );


      element.className =
        "comparison-row";


      element.innerHTML = `

        <span class="comparison-name">
          ${row.name}
        </span>

        <span class="comparison-value">
          ${row.first}
        </span>

        <span class="comparison-arrow">
          →
        </span>

        <span class="comparison-value">
          ${row.second}
        </span>

      `;


      comparisonTable.appendChild(
        element
      );

    }
  );
}



// ============================================================
// 31. NEXT STAGE
// ============================================================

async function goToNextStage() {

  if (
    currentStage < 2
  ) {

    currentStage +=
      1;


    renderStage();


    await saveCurrentProgress();


    return;
  }


  finishTopic();
}



// ============================================================
// 32. RESET RECORDING UI
// ============================================================

function resetRecordingUI() {

  if (
    recordingInterval
  ) {

    clearInterval(
      recordingInterval
    );


    recordingInterval =
      null;
  }


  stopAudioAnalysis();



  if (
    mediaRecorder?.state ===
      "recording"
  ) {

    discardRecordingResult =
      true;


    mediaRecorder.stop();
  }



  if (
    currentMediaStream
  ) {

    currentMediaStream
      .getTracks()
      .forEach(
        (track) =>
          track.stop()
      );


    currentMediaStream =
      null;
  }



  if (
    activeAudioUrl
  ) {

    URL.revokeObjectURL(
      activeAudioUrl
    );


    activeAudioUrl =
      null;
  }



  recordedChunks =
    [];


  recordingSeconds =
    0;


  recordingTime.textContent =
    "00:00";


  playback.hidden =
    true;


  playback.removeAttribute(
    "src"
  );


  analysisPanel.hidden =
    true;


  comparisonPanel.hidden =
    true;


  retryBtn.hidden =
    true;


  nextStageBtn.hidden =
    true;



  nextStageBtn.innerHTML =
    currentStage === 2

      ? "Complete topic <span>✓</span>"

      : "Continue to next stage <span>→</span>";



  recordBtn.disabled =
    false;


  stopBtn.disabled =
    true;



  currentAttemptNumber =
    1;


  attemptLabel.textContent =
    "Attempt 1";


  latestAnalysis =
    null;


  firstAttemptAnalysis =
    null;


  resetAudioAnalysisState();
}



// ============================================================
// 33. COMPLETE TOPIC
// ============================================================

async function finishTopic() {

  completeTitle.textContent =
    `${selectedTopic.title} completed`;


  setStatus(
    saveStatus,
    "Saving progress..."
  );


  showView(
    completeView
  );


  await saveCompletedTopic(
    selectedTopic.id
  );
}



// ============================================================
// 34. RETURN HOME
// ============================================================

function returnHome() {

  resetRecordingUI();


  renderTopics();


  showView(
    homeView
  );
}



// ============================================================
// 35. EVENT LISTENERS
// ============================================================

// Authentication

signUpBtn.addEventListener(
  "click",
  signUp
);


signInBtn.addEventListener(
  "click",
  signIn
);


signOutBtn.addEventListener(
  "click",
  signOut
);



// Topic selection

topicGrid.addEventListener(
  "click",
  (event) => {

    const button =
      event.target.closest(
        "[data-topic-id]"
      );


    if (!button) {

      return;
    }


    startTopic(
      button.dataset.topicId
    );

  }
);



// Resume

resumeBtn.addEventListener(
  "click",
  resumeLastSession
);



// Navigation

backHomeBtn.addEventListener(
  "click",
  returnHome
);


anotherTopicBtn.addEventListener(
  "click",
  returnHome
);



// Practice

startCountdownBtn.addEventListener(
  "click",
  startPreparationCountdown
);


recordBtn.addEventListener(
  "click",
  startRecording
);


stopBtn.addEventListener(
  "click",
  stopRecording
);


retryBtn.addEventListener(
  "click",
  retryCurrentQuestion
);


nextStageBtn.addEventListener(
  "click",
  goToNextStage
);



// ============================================================
// 36. START APPLICATION
// ============================================================

initialiseAuth();
// ============================================================
// 37. FINAL RELEASE CLEANUP
// ============================================================

window.addEventListener(
  "pagehide",
  () => {

    // Stop the timer if the page closes during recording.
    if (recordingInterval) {

      clearInterval(
        recordingInterval
      );

      recordingInterval = null;
    }


    // Stop audio analysis.
    stopAudioAnalysis();


    // Stop any active microphone stream.
    if (currentMediaStream) {

      currentMediaStream
        .getTracks()
        .forEach(
          (track) =>
            track.stop()
        );

      currentMediaStream = null;
    }


    // Release the temporary playback URL.
    if (activeAudioUrl) {

      URL.revokeObjectURL(
        activeAudioUrl
      );

      activeAudioUrl = null;
    }

  }
);