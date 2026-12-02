# CASE 005 — The Bias Behind the Voice

**Digital Ethics Investigation Unit**

*Every decision leaves a trace.*

CASE 005 is a 5–8 minute, single-player detective game for **Computer Science Ethics Assignment 2 — Assessing Gender Bias in Technology**. It connects an academic reading on AI bias (Phase 1) to the historical Siri case (Phase 2) and turns that analysis into a playable redesign exercise (Phase 3). The fictional investigation frame is for teaching ethics.

## Launch

Keep the project files together and open **index.html** in a current browser. The following command opens it from the project directory in Windows PowerShell.

```powershell
Start-Process -FilePath (Resolve-Path -LiteralPath '.\index.html').Path
```

The game uses HTML5, CSS3, vanilla JavaScript, and local image assets. Gameplay runs offline with no installation, build step, accounts, analytics, backend, database, or AI API. Opening external research links requires internet access.

## Play the investigation

1. **Begin investigation**, read the historical transcript, and record your initial hypothesis.
2. Open **Exhibits A–D** on the evidence board. The next scene unlocks after you open all four.
3. Open **Suspects 001–004**, classify three evidence claims, and choose which lead to pursue. Use the exhibits to keep or revise your hypothesis.
4. Assemble and check the four links in the possible feedback loop.
5. Set a voice, conversation policy, testing plan, and review procedure. Run all three lab tests. Apply and verify fixes for any issues you choose to address.
6. Read your case outcome, recommended next steps, and **FAIR** principles. View references, print or save to PDF, replay, or export your optional reflection as plain text.

Use Tab and Shift+Tab to navigate, Enter or Space to activate buttons, and Escape to close documents. The game respects the browser’s reduced-motion preference.

## Learning objectives

- Identify where gender bias can enter an AI development lifecycle, including assumptions, data, design, evaluation, and deployment.
- Distinguish observed behavior from inferred causes and avoid overclaiming the effects of a single example.
- Evaluate how voice representation and conversational behavior interact.
- Test a redesigned assistant for stereotype and harassment scenarios, and explain how inclusive review and accountability complement technical testing.

### Classroom and physical kit

Pair the digital **Exhibits A–D** and **Suspects 001–004** with the corresponding cards in the physical kit. Have learners record one established fact, one plausible hypothesis, and one piece of evidence they would need to test it. After the lab, use the team’s **FAIR** poster and field-note prompts to discuss how a stronger design would be reviewed before and after deployment.

FAIR stands for **Fairness testing**, **Awareness and accountability**, **Inclusive design**, and **Respectful responses**. It is the project team’s educational mnemonic. It has no certification or scientific validation.

### United Nations Sustainable Development Goal 5

- **5.1** aims to end discrimination against all women and girls. The game asks learners to recognize harmful gender stereotypes and design respectful responses to harassment.
- **5.b** calls for using enabling technology to promote women’s empowerment. The game connects this target to participation in design, community review, and meaningful choices in digital products.

See the [UN Goal 5 targets](https://sdgs.un.org/goals/goal5).

## Project structure and editing

```text
index.html             Page shell, resource controls, and dialog
content.js             Narrative, exhibits, suspects, test cases, and sources
game.js                Scene navigation, interactions, lab rules, and report
styles.css             Noir visual identity, responsive layout, and print styles
assets/office.png      Generated detective-office artwork
assets/mark.svg        Original investigation-unit emblem
tests/playthrough.mjs  Dependency-free Chrome browser acceptance test
.nojekyll              Static GitHub Pages configuration
```

Edit narrative or citations in **content.js**. Keep exhibit and suspect identifiers synchronized with the printed kit. The lab configurations and canned outputs live in **content.js**, with response selection in **game.js**. Update the response rules and run the playthrough after changing option order or test scenarios. The cover and print layouts are in **styles.css**.

The noir office illustration was generated for this project using OpenAI ImageGen and serves as fictional scenery. The emblem and interface illustrations were made for the game. Consult the team and original rights holders before assigning an open license to the project or its included excerpts.

## Research references

- UNESCO & EQUALS Skills Coalition. (2019). [*I’d Blush If I Could: Closing Gender Divides in Digital Skills Through Education*](https://unesdoc.unesco.org/ark:/48223/pf0000367416).
- UNESCO. (2019, May 17). [*First UNESCO recommendations to combat gender bias in applications using artificial intelligence*](https://www.unesco.org/en/articles/first-unesco-recommendations-combat-gender-bias-applications-using-artificial-intelligence?hub=701).
- Cirillo, D., & Rementeria, M. J. (2022). [Bias and fairness in machine learning and artificial intelligence](https://doi.org/10.1016/B978-0-12-821392-6.00006-6). In D. Cirillo, S. Catuara-Solarz, & E. Guney (Eds.), *Sex and Gender Bias in Technology and Artificial Intelligence: Biomedicine and Healthcare Applications* (pp. 57–75). Academic Press. Exhibits C and D refer to pages 63 and 71.
- Blakemore, E. (2024, July 22). [Why do so many virtual assistants have female voices?](https://www.nationalgeographic.com/science/article/female-voice-assistants-siri-alexa-woman). *National Geographic*.
- Chin-Rothmann, C., & Robison, M. (2020, November 23). [*How AI bots and voice assistants reinforce gender bias*](https://www.brookings.edu/articles/how-ai-bots-and-voice-assistants-reinforce-gender-bias/). Brookings.
- CBC News. [Supplementary video supplied with the assignment](https://www.youtube.com/watch?v=TwOH121sOm4).
- United Nations. [*Sustainable Development Goal 5: Gender Equality*](https://sdgs.un.org/goals/goal5).

## Known limitations

- The transcript refers to behavior documented in 2019. The game has no access to Apple’s internal data, implementation, or design deliberations. The source documents a reply and raises an ethical concern. User effects and the exact cause remain open questions.
- The redesign uses text-only, scripted responses and qualitative teaching feedback. Tests 02 and 03 are fictional. The test set has three scenarios and cannot establish product fairness.
- Progress and optional reflections live in the current browser tab. Reloading or replaying starts a fresh investigation. Players can download or copy their notes before leaving.
- Availability of linked articles and the optional video depends on their publishers. Clipboard access depends on browser permissions, with a manual text-selection fallback.

## Verify the game

The optional automated test uses Node.js and an installed Chromium browser. With Chrome installed in Program Files on Windows, run the following command.

```powershell
node tests/playthrough.mjs
```

Set `CASE005_BROWSER` to the executable path if needed. The test runs all three outcomes offline across desktop and mobile viewports, checks for page errors, and writes screenshots and printable PDFs to a temporary directory.

## Deploy to GitHub Pages

1. Add the project files to the root of a GitHub repository and push your publishing branch.
2. In the repository’s **Settings → Pages**, choose **Deploy from a branch**. Select the branch containing the project and **Root (/)**, then save.
3. Open the URL shown in Pages settings and run a short smoke test. Share that URL with your class or use **Share game** from the final report.

See [GitHub’s publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
