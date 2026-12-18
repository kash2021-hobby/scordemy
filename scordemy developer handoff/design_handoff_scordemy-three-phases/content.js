/* The content of the document: three phases, seven-ish features each.
   Plain-English copy. Business benefit first, student benefit second. No dates anywhere. */

const PHASES = [
  {
    n: 'Phase one',
    kicker: 'Sell something, deliver it, track it',
    title: 'The product can take money.',
    promise: `A student signs up with a phone number, <b>pays</b>, and starts learning in the same minute. Behind them, a member of staff has built the course in the order it should be studied, attached the price and switched access on.`,
    why: `This is the smallest version of Scordemy that is a real business rather than a demo: something is sold, delivered and measured. Everything in the next two phases assumes this loop already works, so it is worth getting the feel of it right before adding anything else.`,
    accent: '#1B60D8', phL: '#E3EEFD',
    bg: 'linear-gradient(150deg,#E4F1FE 0%,#F0F7FD 52%,#EAF7F0 100%)',
    glow: 'rgba(123,222,175,.5)',
    tags: ['Sign up in one step', 'Pay and start', 'Watch in order', 'Sit a real test', 'Staff can run it alone'],
    endif: [
      ['A student can join alone', 'Nobody from Scordemy has to create the account or explain the app.'],
      ['A student can pay alone', 'A payment link, a receipt and access that starts the moment the money lands.'],
      ['Study has a beginning and an end', 'A course in order, with progress that is real numbers rather than a guess.'],
      ['One person can run the batch', 'Build, price, grant, and see who paid — without a spreadsheet.']
    ],
    feats: [
      {
        role: 'Student', name: 'Phone + one-time code', ref: 'F04 · F05',
        plain: `There is no password to invent and no form to fill in. A student types a phone number, receives a six-digit code, and is inside. The same number quietly decides which Scordemy they see — a student gets the student app, a teacher gets theirs — so nobody has to choose a role or be told one.`,
        biz: `Fewer people give up at the front door. Every account is tied to one verified phone number, so a paid batch cannot be quietly shared with five friends on five other phones.`,
        human: `One phone at a time. Signing in on a new phone signs the old one out — which is what a student expects, and never something they have to ask about.`,
        pins: [[1, 'The whole sign-up: a number and a code sent to it.'], [2, 'No password field, and nothing to remember later.']],
        mock: 'P1.login', cap: 'Sign in · phone and code only'
      },
      {
        role: 'Student', name: 'Home screen', ref: 'S02',
        plain: `The first screen is not a catalogue. It opens on the video the student stopped halfway through, with the exact percentage showing, and next to it what is due for payment and what is happening this week.`,
        biz: `This is the screen that decides whether a paid student opens the app tomorrow. Showing unfinished work recovers far more students than any reminder message, and it costs nothing to send.`,
        human: `"Where was I?" is answered before it is asked. One tap puts them back inside the lesson.`,
        pins: [[1, 'Continue-watching carries the real percentage, not a guess.'], [2, 'The next instalment, with a Pay button, lives here — not in an email.'], [3, 'Four doors to the things students actually open daily.']],
        mock: 'P1.home', cap: 'Home · a student who has paid'
      },
      {
        role: 'Student', name: 'Batch → course → timeline', ref: 'S03',
        plain: `A paid batch is not a folder of videos. It is a list in the order the teacher wants it studied: a video, then its notes, then a test, then a live doubt session, then the next video. Finished items are ticked, the current one shows how far along it is, and the next one stays locked until the test before it has been attempted.`,
        biz: `Order is most of what a course price buys. The same videos in an unsorted folder are worth very little; the same videos with a sequence and a gate are a course a parent will pay for.`,
        human: `A student never has to work out what to do next. The next thing is always the one below the last.`,
        pins: [[1, 'Course completion, calculated from what was actually watched.'], [2, 'Four kinds of item in one line: video, notes, test, live session.'], [3, 'A locked video says why it is locked, not just that it is.']],
        mock: 'P1.timeline', cap: 'My batch · course in study order'
      },
      {
        role: 'Student', name: 'Video player, chapters and notes', ref: 'S04 · S05 · F08',
        wide: true,
        plain: `The player uses the video host everybody already has, but the controls are ours: chapters you can jump straight to, your own position restored, and an honest measurement of how much of the video was watched rather than merely opened. The written notes sit inside the same lesson, and every page carries the student's own number.`,
        biz: `Completion is the number everything else is calculated from — the journey plan, the counselor's view of who is serious, the certificate at the end. If this number is wrong, all of those are wrong. The watermark makes a shared PDF traceable to the account that shared it.`,
        human: `Stop at 31:40, come back the next evening, and it resumes at 31:40. The notes for that same minute are one tap away instead of in a WhatsApp group.`,
        pins: [[1, 'Chapter list with timestamps — jump, don\u2019t scrub.'], [2, 'Waiting doubts sit on the timeline as small marks.'], [3, 'A running record of what was watched, not what was opened.'], [4, 'Every page is stamped with the viewer\u2019s number and the date.']],
        mocks: [['P1.player', 'Player · chapters, notes, resume'], ['P1.notes', 'Notes · watermarked, page by page']]
      },
      {
        role: 'Student', name: 'Mock test engine', ref: 'S06',
        plain: `A timed test that behaves like the real exam. The countdown is kept by our servers, so closing the app or changing the phone's clock changes nothing. Answers save as they are tapped, negative marking is applied automatically, and a test that has closed stays closed.`,
        biz: `Mock tests are the most-requested feature from aspirants and the reason a large share of them pay at all. But a test that can be cheated on makes the rank meaningless — and the rank is the thing worth paying for.`,
        human: `It feels like the real thing, which is the point. It also means a bad connection cannot cost a student their answers.`,
        pins: [[1, 'The countdown comes from the server, so it cannot be paused.'], [2, 'The question map shows answered, marked and untouched at a glance.'], [3, 'Answers save themselves; nothing depends on remembering to press save.']],
        mock: 'P1.mock', cap: 'Mock test · in progress'
      },
      {
        role: 'Student', name: 'Mock result, rank and weak chapters', ref: 'S07',
        plain: `The result is not a score alone. It is a score, a rank against everyone who sat the same test, and a list of the chapters that cost the most marks — written as the two videos to watch tonight.`,
        biz: `This is the screen that turns a trial into a purchase. A weak result with a clear next step is the most persuasive argument for a full batch there is, and it arrives at the exact moment a student is paying attention.`,
        human: `"You lost eleven marks in two chapters" is useful. "You scored 31.5" is not, on its own.`,
        pins: [[1, 'Score, rank and percentile on one line.'], [2, 'Topic bars show where the marks actually went.'], [3, 'The result ends in something to do tonight, not a number to feel bad about.']],
        mock: 'P1.result', cap: 'Mock result · released'
      },
      {
        role: 'Admin', name: 'Building the course, and selling it', ref: 'B01 · B02 · B03 · B04',
        wide: true,
        plain: `The staff side of the same loop. Someone drags the course into the right order, sets release dates and the rule "the next video unlocks after this test". Access is granted to a named student until a specific date and time — not forever. Payments arrive through a link and record themselves the moment they clear.`,
        biz: `This is the difference between a product and a side project. Money lands without anyone updating a sheet, access ends when it should rather than when someone remembers, and the person running the batch can see what is outstanding before a student has to ask.`,
        human: `The student experiences a tidy course and a reminder that arrives early. The staff experience a shorter day.`,
        pins: [[1, 'Drag to reorder — this is the order students will see.'], [2, 'The gate: the next video stays shut until the test is submitted.'], [3, 'Access ends on a date and a time; reminders go out before it does.'], [4, 'Payments record themselves. Nobody types an amount twice.']],
        mocks: [['P1.builder', 'Admin · course timeline and unlock gate'], ['P1.payments', 'Admin · payments, instalments, access']]
      }
    ]
  },

  {
    n: 'Phase two',
    kicker: 'The loops start running by themselves',
    title: 'It stops being content and starts teaching.',
    promise: `Three loops begin to turn on their own. A doubt asked <b>while watching</b> reaches the teacher, gets answered in a live session, and sends the student back to that exact second. A free learner is scored every night and becomes a name a counselor can call. A student opens one screen and knows what to do tonight.`,
    why: `Phase one sells videos. This is the phase that makes Scordemy hard to copy, because the teaching, the selling and the studying all feed each other without anyone at the company having to prompt them. It is also the phase where the product starts compounding: every answered doubt makes the next session better, and every free hour of study makes the next sales call shorter.`,
    accent: '#0F7F4B', phL: '#DDF3E7',
    bg: 'linear-gradient(150deg,#E8F7EF 0%,#F2FAFD 48%,#E7F2FE 100%)',
    glow: 'rgba(173,214,250,.55)',
    tags: ['Timestamped doubts', 'Live answer sessions', 'A plan for tonight', 'Free users scored', 'Counselor calls'],
    endif: [
      ['No doubt goes unanswered', 'A question asked at 7:35 pm is answered by name, that night.'],
      ['Nothing has to be chased', 'The student is pulled back to the answer; the teacher is shown what to teach.'],
      ['Free users become a worklist', 'Thousands of free learners collapse into a short list worth calling today.'],
      ['A student stops planning and starts studying', 'One screen holds the whole evening, and it can be repaired when life interrupts.']
    ],
    feats: [
      {
        role: 'Student', name: 'Ask a doubt at a timestamp', ref: 'S10',
        plain: `The student pauses the video and taps one button. The question is attached to that second, and the chapter is filled in automatically. Before sending, the app shows doubts that others already asked at almost the same moment, so the student can just say "me too" instead of writing it again.`,
        biz: `Every doubt is a signal about which part of a paid course is not working. Collected at this level of detail it becomes the raw material for live sessions, for re-recording a bad chapter, and for proving to a parent that the teaching responds.`,
        human: `Asking is one tap and one sentence, taken at the moment of confusion — which is the only moment a question is worth asking.`,
        pins: [[1, 'Paused at 7:35. The time is the address of the question.'], [2, 'Four other students asked the same thing; one tap joins them.'], [3, 'The chapter is worked out for the student, never typed.']],
        mock: 'P2.doubt', cap: 'Ask a doubt · attached to 7:35'
      },
      {
        role: 'Teacher', name: 'The doubt inbox and the AI brief', ref: 'T02 · T03',
        flip: true,
        plain: `Instead of forty separate messages, the teacher opens one page. Doubts are gathered into a handful of themes, each with a plain-language title, how many students are behind it, and where in the video it happened. A short brief at the top says what to teach first and why.`,
        biz: `This is what makes a live session worth paying a teacher for. Without it, a session is improvised and half the room leaves unsatisfied; with it, one hour answers the questions the whole batch actually has.`,
        human: `The teacher walks in prepared, which is the difference between a class students attend and one they skip.`,
        pins: [[1, 'One brief, written first, so the session starts at the right place.'], [2, 'Themes rather than messages, ordered by how many students they affect.'], [3, 'A map of which videos confuse people most.']],
        mock: 'P2.inbox', cap: 'Teacher · doubt inbox with AI brief'
      },
      {
        role: 'Teacher', name: 'Answer once, reach everyone', ref: 'T04 · S11',
        plain: `During the live session the teacher taps "Answered now". That single tap marks the whole theme answered, stamps the moment in the recording, and sends every student who asked — or said me too — a message that opens the video at exactly that second.`,
        biz: `One tap closes the loop for everyone at once. That is the mechanic that makes the doubt feature scale: the teacher's effort stays flat while the number of answered students grows.`,
        human: `The student does not have to sit through an hour to find their answer. Their phone delivers it to the right second.`,
        pins: [[1, 'The clusters the teacher is working through, on screen.'], [2, 'One tap stamps the clock and closes the theme.'], [3, 'Everyone who asked, and everyone who said me too, is included.']],
        mock: 'P2.live', cap: 'Live session · Answered now'
      },
      {
        role: 'Student', name: 'The answer arrives at the right second', ref: 'S11 · S12',
        flip: true,
        plain: `A notification on the lock screen. Not "your doubt was answered" as a sentence — a card that opens the video at 24:12, the moment the explanation happened, with the chapter and the question attached.`,
        biz: `Bringing a student back into the app is the cheapest retention there is. This one is triggered by the student's own question, so it is wanted rather than tolerated — and it carries them straight back into a paid lesson.`,
        human: `Twelve seconds to the answer instead of forty minutes of scrubbing. That is the entire difference between asking again next time and giving up.`,
        pins: [[1, 'The question the student actually asked, quoted back.'], [2, 'One tap jumps into the video at the answer second.'], [3, 'The rest of that night\u2019s answers, so one visit is worth it.']],
        mock: 'P2.push', cap: 'Student · notification, deep-linked'
      },
      {
        role: 'Student', name: 'Tonight\u2019s plan, and repairing it', ref: 'J01 · J02 · J04 · J05 · J06',
        wide: true,
        plain: `A short questionnaire — how many hours, which subjects are weak, which exam — is turned into one plan with stages, a daily target and a task list for tonight. When a student falls behind, the plan offers to be reorganised rather than scolding them, and moves the work instead of deleting it. Small rewards in coins keep the evening honest.`,
        biz: `This is the feature competitors find hardest to copy, because it needs everything above it to already exist: real course structure, real watch data, real test results. It is also the clearest upgrade reason there is — a free user sees the shape of the plan, a paying student gets the whole thing.`,
        human: `No more deciding what to study at nine at night. The screen says what to do, in what order, and accepts that some days do not go to plan.`,
        pins: [[1, 'Seven questions, once, then never again.'], [2, 'The plan is built overnight on our side, never guessed by the phone.'], [3, 'When a student slips, the plan offers a repair — it does not shame.'], [4, 'Coins turn an evening of study into something visible.']],
        mocks: [['P2.intake', 'Journey · the seven questions'], ['P2.plan', 'Journey · tonight\u2019s plan']]
      },
      {
        role: 'Admin', name: 'Free learners become a ranked list', ref: 'C01 · B08',
        flip: true,
        plain: `Every free user is scored once a night on how they actually behave: how much of the free library they have covered, how many hours, how often they return, how quickly they open what we send them. The score sorts the list, and the reasons behind each score are visible — coverage, hours, days, notifications, recency.`,
        biz: `This is the revenue engine. Thousands of free learners collapse into a short list of people who are already behaving like paying students, and a counselor's day is spent on those instead of on cold numbers. It also shows which free course is doing the selling.`,
        human: `The students who get a call are the ones who wanted one. The rest are left alone to keep studying for free.`,
        pins: [[1, 'Ranked by readiness, not by date joined.'], [2, 'Every score can be explained without asking a developer.'], [3, 'Assigning a lead shows the counselor\u2019s current load.']],
        mock: 'P2.leads', cap: 'Admin · free users and leads'
      },
      {
        role: 'Counselor', name: 'The call, with the facts already there', ref: 'C03 · C04',
        plain: `One screen per student: what they have covered, how many hours, their test history, whether the fee is paid, when access ends, and any note from a previous call. At the top, three sentences of talking points written from that data — what to praise, what to worry about, and what to offer.`,
        biz: `A counselor who has to look up four screens before dialling makes half as many calls. This compresses the preparation into a glance, and every call that ends is logged so the next one starts where the last one stopped.`,
        human: `The student is not asked questions the company already knows the answers to. That alone changes how the call feels.`,
        pins: [[1, 'The four numbers that matter, before anything else.'], [2, 'Talking points written from the student\u2019s own behaviour.'], [3, 'The call is logged, so the next counselor is not starting cold.']],
        mock: 'P2.counselor', cap: 'Counselor · student 360 and call log'
      }
    ]
  },

  {
    n: 'Phase three',
    kicker: 'It holds up, and the AI does the drafting',
    title: 'Ready for a real Sunday, in a second language.',
    promise: `Ten thousand students can sit the Sunday test at nine o'clock without the clock slipping. Assamese reads correctly on every screen. The AI writes the first drafts of questions and notices, and <b>a person approves them</b> before a student ever sees one. Parents get a view of their own, and the app lives in both stores.`,
    why: `No new promise is made to the student here. This is the phase that protects the promises the first two made — at the size of a real class, in a second language, on the cheap Android phones people actually own. It is also where the work of running Scordemy stops growing with the number of students.`,
    accent: '#5B54C8', phL: '#EAE9FA',
    bg: 'linear-gradient(150deg,#EFEDFC 0%,#F4F8FD 48%,#EAF6EF 100%)',
    glow: 'rgba(123,222,175,.45)',
    tags: ['AI drafts, people approve', '10,000 at 9 AM', 'Assamese everywhere', 'A parent view', 'In both stores'],
    endif: [
      ['The Sunday test simply works', 'One clock for ten thousand people, and a rank that can be trusted.'],
      ['Nobody is excluded by language', 'Every screen, every PDF and every message reads properly in Assamese.'],
      ['Content keeps up with the news', 'Daily current affairs without a person typing questions at midnight.'],
      ['The work does not grow with the students', 'One admin and one AI reviewer can run a batch far larger than before.']
    ],
    feats: [
      {
        role: 'Admin', name: 'AI drafts, a person approves', ref: 'B12 · B09',
        plain: `A PDF is uploaded and the AI writes draft questions from it, each one carrying the page it came from, so it can be checked in seconds. Duplicates are dropped. Nothing reaches a student until a reviewer approves it one by one — and the reviewer can see exactly how a question will look on a phone before saying yes.`,
        biz: `Current affairs move daily and questions cannot wait for a spare afternoon. This is what lets a small content team publish every day without lowering the standard: the machine does the first hour of work, the person keeps the judgement.`,
        human: `More practice questions, fresher, with the source page attached so a wrong one can be caught before it wastes anyone's evening.`,
        pins: [[1, 'The source PDF, with the pages it could read and the pages it could not.'], [2, 'Every draft carries its page number; approval is one tap.'], [3, 'The reviewer sees the student\u2019s view before publishing.']],
        mock: 'P3.aigen', cap: 'Admin · AI drafts waiting for review'
      },
      {
        role: 'Both', name: 'The Sunday test at ten thousand', ref: 'Q03',
        flip: true,
        plain: `A rehearsal of the weekly test at real scale: ten thousand simulated students starting at the same second. The check that matters is not whether the app stays up, but whether every phone shows the same time remaining, and whether an answer tapped in the last ten seconds still counts.`,
        biz: `The whole idea of a weekly test is that it starts at nine for everyone. One student whose timer runs slow destroys the value of the rank for everybody. This is the run that proves it will not happen before it happens in public.`,
        human: `The rank is worth something because everybody ran the same race under the same clock.`,
        pins: [[1, 'Ten thousand at the same instant, not a gentle ramp.'], [2, 'The clock check: every device must show the same remaining time.'], [3, 'Each result against the limit it is allowed to break.']],
        mock: 'P3.load', cap: 'Ops · Sunday test rehearsal'
      },
      {
        role: 'Student', name: 'Assamese that reads correctly', ref: 'F07 · Q04',
        plain: `Every screen is read again in Assamese — headings, buttons, push messages, PDF pages — and fixed where the script runs longer, wraps badly or gets cut off. Not a machine translation placed on top of English: a reviewed second language for the whole product.`,
        biz: `For a large part of the audience, an app that is awkward in Assamese is an app for other people. Doing this properly is the cheapest way to widen the market that the first two phases already paid to reach.`,
        human: `A student who thinks in Assamese can read the plan, the question and the result without translating in their head first.`,
        pins: [[1, 'Longer words are given the room they need, not cut off.'], [2, 'The plan and the task list, fully in Assamese.'], [3, 'Each screen is checked before the phase is called finished.']],
        mock: 'P3.assamese', cap: 'Student app · অসমীয়া'
      },
      {
        role: 'Parent', name: 'A view for the family', ref: 'S09 · B06',
        flip: true,
        plain: `A student can share a read-only page with a parent: hours studied this week against the target, classes attended, test scores, what is due and when access ends. No controls, no settings — just the answer to the question every parent asks.`,
        biz: `In this market the parent is usually the person who pays and often the person who decides whether the course continues. Giving them their own page reduces the calls to the office and makes renewal a two-minute conversation instead of an argument.`,
        human: `"Is she actually studying?" answered without being asked, and without the student having to prove anything.`,
        pins: [[1, 'How the week went, in one ring and seven bars.'], [2, 'Attendance, tests, fees and access on one card.'], [3, 'One thing worth asking about — written gently, not alarmingly.']],
        mock: 'P3.parent', cap: 'Parent view · shared by the student'
      },
      {
        role: 'Both', name: 'In both stores, and fixable in a day', ref: 'Q05 · Q06 · B11',
        plain: `The app is listed on Play Store and App Store, updates can be pushed without waiting for a store review, crashes are reported the moment they happen, and there is a short written walkthrough for whoever runs the admin console. The home screen banners and offers become something staff change themselves.`,
        biz: `A bug fixed in an afternoon instead of a fortnight is a pricing decision as much as an engineering one. And the console has to be run by people who did not build it, or the founders remain the only ones who can ship a banner.`,
        human: `Fixes arrive while they still matter, and the home screen stays current instead of showing last month's offer.`,
        pins: [[1, 'A release is a checklist, not a ceremony.'], [2, 'Small fixes go out over the air; whole versions go through the stores.'], [3, 'The console gets a written walkthrough for its real operators.']],
        mock: 'P3.release', cap: 'Ops · release checklist'
      }
    ]
  }
];

window.PHASES = PHASES;
