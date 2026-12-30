# Slow Android phone test

Use the cheapest Android phone you have, not an emulator. Install the staging `preview` build from [deploy.md](deploy.md). Expo Go also works, but it is slower than the real app and does not prove speed.

To slow the connection, set the phone's preferred network type to 3G or 2G in its mobile network settings, and turn Wi-Fi off. If the phone has no such setting, use mobile data somewhere with a weak signal.

Before testing, sign in on the web as admin and make sure the course has a released video with a real YouTube link, a PDF, and an open mock with at least five questions.

Phone model: ____________ Android version: ______ Memory: ______ Date: ____________

| # | Do this | Expected | Pass |
| --- | --- | --- | --- |
| 1 | Close the app fully and open it | Login or Home appears within about 5 seconds, no blank screen | |
| 2 | Sign in with a phone number and code | Home opens. The keyboard does not cover the code boxes | |
| 3 | Scroll Home, My batch and GK quickly | Scrolling stays smooth, no blank gaps | |
| 4 | Pull each screen down | It refreshes, and the old content stays until the new content arrives | |
| 5 | Play a video for two minutes, leave, and reopen it | It continues close to where you stopped | |
| 6 | Open a PDF and turn several pages | Pages are readable and turn without the app closing | |
| 7 | Take a screenshot in the PDF and in a mock | Android blocks it or the picture is black | |
| 8 | Start a mock and answer three questions | Each tap shows at once. The timer counts every second | |
| 9 | During the mock, turn on airplane mode, answer one more, then turn it off | The answers are still there and the timer is correct | |
| 10 | Close the app fully during the mock and reopen it | The mock continues with saved answers and the right time left | |
| 11 | Submit the mock | The result shows the correct score | |
| 12 | Turn on airplane mode and pull to refresh | A clear "No connection" message. You stay signed in | |
| 13 | Leave the app for 20 minutes and return | You are still signed in | |
| 14 | Press the phone's back button on every screen | It goes to the previous screen | |
| 15 | Set the phone's text size to the largest | Text is not cut off and buttons can be reached | |

For each failure, write down the step number, what happened, and a photo or screen recording taken with another phone.
