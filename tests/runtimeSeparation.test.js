import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const serverSource = fs.readFileSync(new URL("../server/index.js", import.meta.url), "utf8");
const tauriSource = fs.readFileSync(new URL("../src-tauri/src/lib.rs", import.meta.url), "utf8");
const envExample = fs.readFileSync(new URL("../.env.example", import.meta.url), "utf8");
const mainSource = fs.readFileSync(new URL("../src/main.jsx", import.meta.url), "utf8");
const stylesSource = fs.readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const feedbackWidgetSource = fs.readFileSync(new URL("../src/FeedbackWidget.jsx", import.meta.url), "utf8");
const feedbackClientSource = fs.readFileSync(new URL("../src/feedbackClient.js", import.meta.url), "utf8");
const tauriConfig = fs.readFileSync(new URL("../src-tauri/tauri.conf.json", import.meta.url), "utf8");
const sidecarPrepareSource = fs.readFileSync(new URL("../scripts/prepare-tauri-sidecar.mjs", import.meta.url), "utf8");
const localSignSource = fs.readFileSync(new URL("../scripts/sign-local-macos-app.mjs", import.meta.url), "utf8");
const nodeRuntimeAssertSource = fs.readFileSync(new URL("../scripts/assert-node-runtime.mjs", import.meta.url), "utf8");
const packageJson = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const npmrcSource = fs.readFileSync(new URL("../.npmrc", import.meta.url), "utf8");

test("Pillar Time runtime uses a dedicated backend port", () => {
  assert.match(serverSource, /process\.env\.PORT \|\| 42818/);
  assert.match(tauriSource, /const BACKEND_PORT: u16 = 42818;/);
  assert.doesNotMatch(envExample, /PORT=42817/);
  assert.match(envExample, /PORT=42818/);
});

test("Pillar Time does not inherit shared Pillar app runtime variables", () => {
  for (const source of [serverSource, tauriSource, envExample]) {
    assert.doesNotMatch(source, /PILLAR_APP_MODE/);
    assert.doesNotMatch(source, /PILLAR_DESKTOP/);
    assert.doesNotMatch(source, /PILLAR_BACKEND_DIR/);
    assert.doesNotMatch(source, /PILLAR_DATA_DIR/);
    assert.doesNotMatch(source, /PILLAR_DB_PATH/);
    assert.doesNotMatch(source, /PILLAR_GOOGLE_CALENDAR_/);
    assert.doesNotMatch(source, /PILLAR_REDDIT_/);
    assert.doesNotMatch(source, /(?<!PILLAR_TIME_)REDDIT_CLIENT_ID/);
    assert.doesNotMatch(source, /(?<!PILLAR_TIME_)REDDIT_CLIENT_SECRET/);
  }
});

test("Desktop reinstall preserves user settings outside the app bundle", () => {
  assert.match(tauriConfig, /"identifier": "com\.pillartime\.desktop"/);
  assert.match(tauriSource, /\.app_data_dir\(\)/);
  assert.match(tauriSource, /\.env\("PILLAR_TIME_DATA_DIR", data_dir\)/);
  assert.match(serverSource, /const dataDir = process\.env\.PILLAR_TIME_DATA_DIR \? path\.resolve\(process\.env\.PILLAR_TIME_DATA_DIR\) : path\.join\(root, "data"\);/);
  assert.match(serverSource, /loadEnvFiles\(\[path\.join\(dataDir, "\.env"\), path\.join\(dataDir, "\.env\.local"\)\]\);/);
  assert.match(serverSource, /const dbPath = process\.env\.PILLAR_TIME_DB_PATH \? path\.resolve\(process\.env\.PILLAR_TIME_DB_PATH\) : path\.join\(dataDir, "pillar-time\.sqlite"\);/);
  assert.match(serverSource, /CREATE TABLE IF NOT EXISTS connector_credentials/);
  assert.match(serverSource, /CREATE TABLE IF NOT EXISTS time_preferences/);
});

test("Header nav wraps before desktop labels clip", () => {
  assert.match(stylesSource, /@media \(max-width: 1360px\) and \(min-width: 1181px\) \{\n\s+\.app-header \{\n\s+grid-template-columns: 1fr auto;\n\s+height: auto;/);
  assert.match(stylesSource, /\.nav \{\n\s+grid-column: 1 \/ -1;\n\s+order: 3;\n\s+flex-wrap: wrap;\n\s+gap: 9px;\n\s+height: auto;\n\s+min-height: 48px;\n\s+padding-bottom: 8px;\n\s+overflow: visible;/);
});

test("Packaged desktop backend bundles the Node runtime library", () => {
  assert.match(tauriConfig, /"resources\/lib"/);
  assert.match(sidecarPrepareSource, /const runtimeLibResourcesDir = path\.join\(resourcesDir, "lib"\);/);
  assert.match(sidecarPrepareSource, /function copyNodeRuntimeLibraries\(nodeBinary\)/);
  assert.match(sidecarPrepareSource, /linkedLibraries\(nodeBinary\)/);
  assert.match(sidecarPrepareSource, /path\.basename\(libraryRef\)\.startsWith\("libnode"\)/);
  assert.match(sidecarPrepareSource, /PILLAR_TIME_NODE_LIB_DIR/);
  assert.match(sidecarPrepareSource, /copyBundleAsset\(src, dest\)/);
  assert.match(sidecarPrepareSource, /function clearMacMetadata\(filePath\)/);
  assert.match(sidecarPrepareSource, /execFileSync\("xattr", \["-cr", filePath\]/);
  assert.match(sidecarPrepareSource, /addDevRpath\(binaryPath, "@executable_path\/\.\.\/Resources\/resources\/lib"\)/);
  assert.match(sidecarPrepareSource, /copyNodeRuntimeLibraries\(nodeBinary\);\n\s+addNodeRuntimeRpaths\(filePath\);\n\s+adHocSign\(filePath\);/);
});

test("Local desktop packaging is deterministic without release signing secrets", () => {
  assert.equal(packageJson.dependencies["@tauri-apps/api"], "^2.11.0");
  assert.equal(packageJson.scripts["desktop:build:local"], "tauri build --config '{\"bundle\":{\"createUpdaterArtifacts\":false}}' && node scripts/sign-local-macos-app.mjs");
  assert.match(packageJson.scripts["desktop:prepare"], /node scripts\/assert-node-runtime\.mjs/);
  assert.match(nodeRuntimeAssertSource, /minimumMajor = 24/);
  assert.match(nodeRuntimeAssertSource, /node:sqlite/);
  assert.match(npmrcSource, /^include=dev$/m);
  assert.match(npmrcSource, /^json=false$/m);
  assert.match(localSignSource, /ditto", \["--noextattr", "--norsrc", appPath, cleanPath\]/);
  assert.match(localSignSource, /"com\.apple\.FinderInfo", "com\.apple\.fileprovider\.fpfs#P", "com\.apple\.provenance"/);
  assert.match(localSignSource, /path\.join\(os\.tmpdir\(\), "Pillar Time\.local-build\.app"\)/);
  assert.match(localSignSource, /codesign", \["--force", "--deep", "--sign", "-", cleanPath\]/);
  assert.match(localSignSource, /codesign", \["--verify", "--deep", "--strict", "--verbose=2", cleanPath\]/);
});

test("Today generation defaults to executive day planning instead of intelligence", () => {
  assert.match(serverSource, /executeExecutiveDayWorkflow/);
  assert.match(serverSource, /req\.body\?\.runType === "intelligence" \? "intelligence" : "executive_day"/);
  assert.match(mainSource, /Generate Day Plan/);
  assert.match(mainSource, /runWorkflow\(\{ runType: "executive_day", reviewAI \}\)/);
  assert.match(mainSource, /runWorkflow\(\{ runType: "intelligence", reviewAI \}\)/);
});

test("Executive day runs and Today view stay separated from intelligence artifacts", () => {
  assert.match(serverSource, /run_type TEXT NOT NULL DEFAULT 'intelligence'/);
  assert.match(serverSource, /run_type='executive_day'/);
  assert.match(serverSource, /latestCompletedExecutiveArtifact/);
  assert.doesNotMatch(serverSource, /WHERE s\.type='Calendar' AND ni\.published_at/);
  assert.match(mainSource, /latestExecutiveArtifact/);
  assert.match(mainSource, /runType === "executive_day" \? "today" : "briefs"/);
});

test("Today checks availability without proposing any calendar write operation", () => {
  assert.match(serverSource, /Calendar planning is read-only/);
  assert.match(serverSource, /app\.post\("\/api\/approvals\/:id\/execute"/);
  assert.doesNotMatch(serverSource, /createGoogleCalendarBlock/);
  assert.match(mainSource, /ProposedCalendarTiles/);
  assert.match(mainSource, /Private time suggestions/);
  assert.match(mainSource, /Leave open/);
  assert.doesNotMatch(mainSource, /Approve Calendar|Retry Calendar Write|Approved, but not written to Google Calendar/);
  assert.match(mainSource, /<ul className="context-warning" aria-label="Calendar planning warnings">/);
  assert.match(mainSource, /artifact\.classificationWarnings\.map\(\(warning, index\) => <li key=\{`\$\{index\}-\$\{warning\}`\}>\{warning\}<\/li>\)/);
  assert.doesNotMatch(mainSource, /artifact\.classificationWarnings\.join\(" "\)/);
  assert.doesNotMatch(mainSource, /reconnect to write|approved calendar writes|Reconnect for Calendar Writes/i);
  assert.match(mainSource, /Add Context & Regenerate/);
  assert.match(mainSource, /identity\.self_statement/);
  assert.match(mainSource, /type: "standingCommitment"/);
  assert.match(mainSource, /Saved as a recurring Planner commitment\./);
});

test("Today suggestion and quick-capture actions expose save feedback", () => {
  assert.match(mainSource, /function TimeSuggestionCard\(\{ suggestion, mutate, full \}\) \{\n\s+const \[message, setMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const \[expanded, setExpanded\] = React\.useState\(false\);/);
  assert.match(mainSource, /const accept = async \(\) => \{\n\s+setMessage\(""\);\n\s+try \{\n\s+await mutate\("\/api\/time\/commitments"/);
  assert.match(mainSource, /setMessage\("Accepted into Today’s Three\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setMessage\(error\.message \|\| "Could not accept this suggestion\."\);/);
  assert.match(mainSource, /const feedback = async \(value\) => \{\n\s+setMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/time\/suggestions\/\$\{encodeURIComponent/);
  assert.match(mainSource, /feedback\("never"\)/);
  assert.match(mainSource, /feedback: "undo"/);
  assert.match(mainSource, /item\.needsReconfirmation \? "Task changed\./);
  assert.match(mainSource, /taskRevision: suggestion\.taskRevision/);
  assert.match(mainSource, /task\.updatedAt !== suggestion\.taskRevision/);
  assert.match(mainSource, /setMessage\(value === "notToday" \? "Moved out of today\." : "Feedback saved\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setMessage\(error\.message \|\| "Could not save suggestion feedback\."\);/);
  assert.match(mainSource, /\{message && <p className=\{message\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{message\}<\/p>\}/);
  assert.match(mainSource, /const \[captureMessage, setCaptureMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const saveQuickCapture = async \(\) => \{\n\s+const title = capture\.trim\(\);\n\s+if \(!title\) return true;\n\s+setCaptureMessage\(""\);/);
  assert.match(mainSource, /await mutate\("\/api\/time\/tasks", \{ title, source: "quick-capture" \}\);\n\s+setCapture\(""\);\n\s+setCaptureMessage\("Captured\."\);\n\s+return true;/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setCaptureMessage\(error\.message \|\| "Could not capture this task\."\);/);
  assert.match(mainSource, /const addTask = async \(event\) => \{\n\s+event\.preventDefault\(\);\n\s+await saveQuickCapture\(\);\n\s+\};/);
  assert.match(mainSource, /\{captureMessage && <p className=\{captureMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{captureMessage\}<\/p>\}/);
  assert.doesNotMatch(mainSource, /const accept = \(\) => mutate\("\/api\/time\/commitments"/);
  assert.doesNotMatch(mainSource, /const feedback = \(value\) => mutate\(`\/api\/time\/suggestions/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/time\/tasks", \{ title: capture\.trim\(\), source: "quick-capture" \}\)\.then\(\(\) => setCapture\(""\)\)/);
});

test("Today commitment completion exposes local success and failure messages", () => {
  assert.match(mainSource, /const \[commitmentMessage, setCommitmentMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const activeCommitments = \(time\.commitments \|\| \[\]\)\.filter\(\(item\) => item\.status === "active"\);/);
  assert.match(mainSource, /const completeDailyCommitment = async \(item\) => \{\n\s+setCommitmentMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/time\/commitments\/\$\{item\.id\}`, \{ \.\.\.item, status: "done" \}, "PATCH"\);/);
  assert.match(mainSource, /setCommitmentMessage\(`\$\{item\.title \|\| "Commitment"\} marked done\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setCommitmentMessage\(error\.message \|\| "Could not mark commitment done\."\);/);
  assert.match(mainSource, /\{commitmentMessage && <p className=\{commitmentMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{commitmentMessage\}<\/p>\}/);
  assert.match(mainSource, /aria-label=\{`Mark \$\{item\.title \|\| "commitment"\} done`\}/);
  assert.match(mainSource, /aria-label=\{`Remove \$\{item\.title \|\| "commitment"\} from Today's Three`\}/);
  assert.match(mainSource, /onClick=\{\(\) => completeDailyCommitment\(item\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/commitments\/\$\{item\.id\}`, \{ \.\.\.item, status: "done" \}, "PATCH"\)\}/);
});

test("Today commitments dedupe accepted suggestions and duplicate removals", () => {
  assert.match(serverSource, /function commitmentDuplicateKey\(input = \{\}\) \{/);
  assert.match(serverSource, /sourceSuggestionId \?\? input\.source_suggestion_id/);
  assert.match(serverSource, /notes\.match\(/);
  assert.match(serverSource, /linear\\\.app/);
  assert.match(serverSource, /function duplicateDailyCommitmentRows\(input = \{\}\) \{/);
  assert.match(serverSource, /const duplicateRows = duplicateDailyCommitmentRows\(\{ title, notes, sourceSuggestionId \}\)\.filter\(row\s*=>\s*row\.local_date\s*===\s*dateKey\);/);
  assert.match(serverSource, /const existing = duplicateRows\.find\(\(row\) => row\.status === "active"\) \|\| duplicateRows\[0\];/);
  assert.match(serverSource, /ON CONFLICT\(id\) DO UPDATE SET local_date=\$date, timezone=\$timezone, title=\$title, notes=\$notes, source_suggestion_id=\$sourceSuggestionId, rank=\$rank, status='active', completed_at=NULL, updated_at=\$t/);
  assert.match(serverSource, /res\.json\(\{ state: state\(\), commitmentId, mergedDuplicates: duplicateRows\.length \}\);/);
  assert.match(serverSource, /duplicateDailyCommitmentRows\(\{ title, notes, sourceSuggestionId: b\.sourceSuggestionId \?\? existing\.source_suggestion_id \}\)/);
  assert.match(serverSource, /res\.json\(\{ state: state\(\), updatedCommitments: duplicateIds\.length \}\);/);
  assert.match(serverSource, /SELECT \* FROM daily_commitments WHERE local_date=\$date AND status='active' ORDER BY rank ASC, created_at ASC/);
});

test("Today context regenerate stops when context save fails", () => {
  assert.match(mainSource, /const saveContext = async \(event\) => \{\n\s+event\?\.\preventDefault\?\.\(\);/);
  assert.match(mainSource, /if \(!value\) \{\n\s+setContextMessage\("Add context before saving\."\);\n\s+return false;\n\s+\}/);
  assert.match(mainSource, /setContextMessage\(contextType === "identity" \? "Saved to Trusted Context\." : contextType === "standing" \? "Saved as a recurring Planner commitment\." : "Saved to Planner\."\);\n\s+return true;/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setContextMessage\(error\.message \|\| "Could not save context\."\);\n\s+return false;\n\s+\}/);
  assert.match(mainSource, /const regenerateWithContext = async \(\) => \{\n\s+if \(contextText\.trim\(\)\) \{\n\s+const saved = await saveContext\(\);\n\s+if \(!saved\) return;\n\s+\}\n\s+setReviewAI\(false\);\n\s+await runWorkflow\(reviewAI\);/);
  assert.doesNotMatch(mainSource, /if \(contextText\.trim\(\)\) await saveContext\(\{ preventDefault\(\) \{\} \}\);\n\s+await runWorkflow\(reviewAI\);/);
});

test("Today generate saves pending input before running", () => {
  assert.match(mainSource, /const generateDayPlan = async \(\) => \{\n\s+if \(capture\.trim\(\)\) \{\n\s+const savedCapture = await saveQuickCapture\(\);\n\s+if \(!savedCapture\) return;\n\s+\}\n\s+await regenerateWithContext\(\);\n\s+\};/);
  assert.match(mainSource, /onClick=\{generateDayPlan\} disabled=\{!!workflowDisabledReason\} title=\{workflowDisabledReason \|\| "Save pending Today input and generate a day plan"\}>Generate Day Plan/);
  assert.doesNotMatch(mainSource, /onClick=\{runWorkflow\} disabled=\{!!workflowDisabledReason\} title=\{workflowDisabledReason \|\| "Generate a day plan"\}>Generate Day Plan/);
});

test("Today warns before discarding unsaved quick capture or context intake", () => {
  assert.match(mainSource, /window\.__pillarTimeUnsavedTodayInput = !!capture\.trim\(\) \|\| !!contextText\.trim\(\);/);
  assert.match(mainSource, /if \(route === "today" && next !== "today" && window\.__pillarTimeUnsavedTodayInput\) \{\n\s+const leave = window\.confirm\("Discard unsaved Today input\? Quick-capture text or context intake text will not be saved\."\);/);
  assert.match(mainSource, /if \(!leave\) \{\n\s+location\.hash = "today";\n\s+return;\n\s+\}\n\s+window\.__pillarTimeUnsavedTodayInput = false;/);
});

test("Today context file import exposes success and failure feedback", () => {
  assert.match(mainSource, /const importContextFile = async \(event\) => \{\n\s+const file = event\.target\.files\?\.\[0\];\n\s+if \(!file\) return;\n\s+setContextMessage\(""\);\n\s+try \{/);
  assert.match(mainSource, /const text = await file\.text\(\);\n\s+setContextText\(\(current\) => \[current, text\]\.filter\(Boolean\)\.join\("\\n\\n"\)\.trim\(\)\);\n\s+setContextMessage\(`Imported \$\{file\.name \|\| "text file"\}\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setContextMessage\(error\.message \|\| "Could not import text file\."\);\n\s+\} finally \{\n\s+event\.target\.value = "";\n\s+\}/);
  assert.match(mainSource, /<label className="file-context-input"><Upload className="ico" \/><span>Import text file<\/span><input type="file" accept="\.txt,\.md,\.csv,\.json,\.text" onChange=\{importContextFile\} \/><\/label>/);
});

test("Linear connector cannot be falsely enabled without credentials", () => {
  assert.match(serverSource, /res\.status\(400\)\.json\(\{ error: message, state: state\(\) \}\)/);
  assert.match(serverSource, /Paste a Linear personal API key, or configure LINEAR_API_KEY before enabling Linear\./);
  assert.match(mainSource, /Paste a Linear personal API key, or skip Linear for now\./);
  assert.match(mainSource, /Paste a Linear personal API key, or leave Linear disabled for now\./);
});

test("Onboarding explains setup context and avoids stale recovery copy", () => {
  assert.match(mainSource, /Protect deep work before noon/);
  assert.match(mainSource, /Why Google may show Transformation Agency/);
  assert.match(mainSource, /Google Calendar is connected\./);
  assert.match(mainSource, /This can be daily or weekly\. You can change it later from Settings\./);
  assert.match(mainSource, /Fix required step/);
  assert.doesNotMatch(mainSource, /change it later from the home screen/);
});

test("Onboarding step rail persists navigation state", () => {
  assert.match(mainSource, /const go = async \(next\) => \{\n\s+const normalized = normalizeOnboardingStep\(next\);/);
  assert.match(mainSource, /await mutate\("\/api\/onboarding", \{ currentStep: normalized, briefPrompt, sourceSuggestions: suggestions, briefConfigDraft: briefDraft \}, "PATCH"\);/);
  assert.match(mainSource, /className=\{index === stepIndex \? "active" : index < stepIndex \? "done" : ""\}/);
  assert.match(mainSource, /onClick=\{\(\) => go\(id\)\}/);
  assert.doesNotMatch(mainSource, /className=\{index === stepIndex \? "active" : index < stepIndex \? "done" : ""\} onClick=\{\(\) => setStep\(id\)\}/);
});

test("Onboarding step rail exposes the current step semantically", () => {
  assert.match(mainSource, /aria-current=\{index === stepIndex \? "step" : undefined\}/);
});

test("Onboarding navigation save failures stay visible", () => {
  assert.match(mainSource, /const go = async \(next\) => \{\n\s+const normalized = normalizeOnboardingStep\(next\);\n\s+setOnboardingActionMessage\(""\);\n\s+setStep\(normalized\);\n\s+try \{\n\s+await mutate\("\/api\/onboarding", \{ currentStep: normalized, briefPrompt, sourceSuggestions: suggestions, briefConfigDraft: briefDraft \}, "PATCH"\);\n\s+\} catch \(error\) \{\n\s+setOnboardingActionMessage\(error\.message \|\| "Could not save onboarding progress\. You can keep going, but reload may return to the previous step\."\);/);
});

test("Onboarding finish action explains required missing steps", () => {
  assert.match(mainSource, /const profileSaveDisabledReason = savingFirstName\n\s+\? "Profile is already being saved"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!profileSaveDisabledReason\} title=\{profileSaveDisabledReason \|\| "Start Pillar Time"\}/);
  assert.match(mainSource, /disabled=\{!!profileSaveDisabledReason\} title=\{profileSaveDisabledReason \|\| "Save profile"\}/);
  assert.match(mainSource, /const finishOnboardingDisabledReason = !reviewReadiness\.ownerNameReady\n\s+\? "Add your first name before finishing onboarding"\n\s+: !reviewReadiness\.scheduleSet\n\s+\? "Choose a delivery schedule before finishing onboarding"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!canComplete\} title=\{finishOnboardingDisabledReason \|\| "Finish onboarding"\}/);
});

test("Onboarding access actions explain disabled setup states", () => {
  assert.match(mainSource, /const linearTestDisabledReason = !linearConnector\.apiKey && state\.connectors\?\.linear\?\.credentialStatus === "missing"\n\s+\? "Paste a Linear API key before testing"\n\s+: "";/);
  assert.match(mainSource, /const linearSaveDisabledReason = !linearConnector\.apiKey && !state\.connectors\?\.linear\?\.apiKeySaved && state\.connectors\?\.linear\?\.credentialStatus !== "env"\n\s+\? "Paste a Linear API key before saving, or skip Linear for now"\n\s+: "";/);
  assert.match(mainSource, /const xSaveDisabledReason = !xConnector\.apiKey && !state\.connectors\?\.x\?\.apiKeySaved\n\s+\? "Paste an X bearer token before saving, or skip X sources for now"\n\s+: "";/);
  assert.match(mainSource, /const voiceInputDisabledReason = !speechSupported && !listening\n\s+\? "Voice input is not available in this WebView"\n\s+: "";/);
  assert.match(mainSource, /const continueAfterAccessDisabledReason = savingSources\n\s+\? "Sources are being added"\n\s+: !pendingSources\.length\n\s+\? "No pending sources are ready to add"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!linearTestDisabledReason\} title=\{linearTestDisabledReason \|\| "Test Linear API key"\}/);
  assert.match(mainSource, /disabled=\{!!linearSaveDisabledReason\} title=\{linearSaveDisabledReason \|\| "Save Linear connector"\}/);
  assert.match(mainSource, /disabled=\{!!xSaveDisabledReason\} title=\{xSaveDisabledReason \|\| "Save X API token"\}/);
  assert.match(mainSource, /disabled=\{!!voiceInputDisabledReason\} title=\{voiceInputDisabledReason \|\| "Start voice input"\}/);
  assert.match(mainSource, /disabled=\{!!continueAfterAccessDisabledReason\} title=\{continueAfterAccessDisabledReason \|\| "Continue with ready sources"\}/);
});

test("Onboarding brief setup disabled actions explain the next step", () => {
  assert.match(mainSource, /const briefPromptTooShort = briefPrompt\.trim\(\)\.length < 20;/);
  assert.match(mainSource, /const generateBriefSetupDisabledReason = draftingBriefSetup\n\s+\? "Brief setup draft is already being generated"\n\s+: briefPromptTooShort\n\s+\? "Describe your brief request in at least 20 characters"\n\s+: "";/);
  assert.match(mainSource, /const applyBriefSetupDisabledReason = draftingBriefSetup\n\s+\? "Wait for the draft to finish"\n\s+: !\(briefDraft\?\.sections \|\| \[\]\)\.length\n\s+\? "Generate a brief setup draft first"\n\s+: "";/);
  assert.match(mainSource, /const suggestSourcesDisabledReason = suggestingSources\n\s+\? "Source suggestions are already being gathered"\n\s+: briefPromptTooShort\n\s+\? "Describe your brief request in at least 20 characters"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!generateBriefSetupDisabledReason\} title=\{generateBriefSetupDisabledReason \|\| "Generate brief setup"\}/);
  assert.match(mainSource, /disabled=\{!!applyBriefSetupDisabledReason\} title=\{applyBriefSetupDisabledReason \|\| "Apply brief setup and continue"\}/);
  assert.match(mainSource, /disabled=\{!!suggestSourcesDisabledReason\} title=\{suggestSourcesDisabledReason \|\| "Generate source suggestions"\}/);
  assert.match(mainSource, /disabled=\{!!addSelectedSourcesDisabledReason\} title=\{addSelectedSourcesDisabledReason \|\| "Add selected sources"\}/);
});

test("Onboarding setup failures have fallback recovery messages", () => {
  assert.match(mainSource, /setBriefDraftMessage\(error\.message \|\| "Could not draft brief setup\."\);/);
  assert.match(mainSource, /setBriefDraftMessage\(fallbackError\.message \|\| "Could not save brief setup\."\);/);
  assert.match(mainSource, /setBriefDraftMessage\(error\.message \|\| "Could not save brief setup\."\);/);
  assert.match(mainSource, /setSourceMessage\(error\.message \|\| "Could not suggest sources\."\);/);
  assert.match(mainSource, /setSourceMessage\(error\.message \|\| "Could not add selected sources\."\);/);
});

test("First-run controls avoid misleading defaults and internal labels", () => {
  assert.match(mainSource, /const defaultOpenAiModel = "gpt-4\.1"/);
  assert.doesNotMatch(mainSource, /gpt-5\.4-mini/);
  assert.match(mainSource, /function displayCadence/);
  assert.match(mainSource, /Master reminders are off/);
  assert.match(mainSource, /Quiet by default/);
  assert.match(mainSource, /is-gated/);
  assert.match(mainSource, /Generate works with available local context/);
  assert.match(mainSource, /Missing connectors will be reported/);
  assert.match(mainSource, /Local health check/);
  assert.match(mainSource, /runSettingsHealthCheck/);
  assert.match(mainSource, /const settingsUpdateCheckDisabledReason = desktopUpdate\?\.status === "installing"\n\s+\? "Update installation is already running"\n\s+: desktopUpdate\?\.status === "checking"\n\s+\? "Update check is already running"\n\s+: "";/);
  assert.match(mainSource, /const settingsHealthCheckDisabledReason = healthBusy\n\s+\? "Local health check is already running"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsUpdateCheckDisabledReason\} title=\{settingsUpdateCheckDisabledReason \|\| "Check for signed desktop updates"\}/);
  assert.match(mainSource, /disabled=\{!!settingsHealthCheckDisabledReason\} title=\{settingsHealthCheckDisabledReason \|\| "Run local health check"\}/);
  assert.match(mainSource, /No blocking local health warnings detected from current state/);
  assert.doesNotMatch(mainSource, /All systems operational/);
  assert.match(mainSource, /const reopenOnboarding/);
  assert.match(mainSource, /const result = await api\("\/api\/onboarding\/reset", \{ method: "POST", body: JSON\.stringify\(\{\}\) \}\);/);
  assert.match(mainSource, /onReopenOnboarding\?\.\(result\.state \|\| result\);/);
  assert.match(mainSource, /Reopen onboarding/);
  assert.doesNotMatch(mainSource, /Run onboarding/);
});

test("Settings exposes a private local data export with confirmation", () => {
  assert.match(serverSource, /function localDataExport\(exportId\)/);
  assert.match(serverSource, /schema: "pillar-time\.local-data-export\.v1"/);
  assert.match(serverSource, /Raw connector secrets are not included/);
  assert.match(serverSource, /app\.post\("\/api\/export\/local-data"/);
  assert.match(serverSource, /audit\("local_data\.exported"/);
  assert.match(mainSource, /const exportLocalData = async \(\) => \{/);
  assert.match(mainSource, /Export local Pillar Time data now\?/);
  assert.match(mainSource, /private profile facts, commitments, tasks, documents, approvals, and audit history/);
  assert.match(mainSource, /anchor\.download = `pillar-time-local-data-\$\{date\}\.json`;/);
  assert.match(mainSource, /Local Data Export/);
  assert.match(mainSource, /Exports can contain personal planning context/);
  assert.match(mainSource, /Connector API keys are not included/);
  assert.match(mainSource, /disabled=\{exportBusy\} title=\{exportBusy \? "Local data export is already running" : "Export local Pillar Time data as JSON"\}/);
});

test("Settings repeated connector actions have service-specific accessible names", () => {
  assert.match(mainSource, /aria-label=\{`\$\{active \? "Change" : "Set up"\} \$\{row\.name\} model provider`\}/);
  assert.match(mainSource, /aria-label="Edit Telegram delivery connector"/);
  assert.match(mainSource, /aria-label=\{`\$\{row\.action === "x" \|\| row\.action === "googleCalendar" \|\| row\.action === "reddit" \|\| row\.action === "linear" \? "Edit" : "View"\} \$\{row\.service\} connector`\}/);
});

test("Modal close buttons have accessible labels", () => {
  assert.match(mainSource, /aria-label="Close source editor"/);
  assert.match(mainSource, /aria-label="Close connector picker"/);
  assert.match(mainSource, /aria-label="Close model provider setup"/);
  assert.match(mainSource, /aria-label="Close Telegram setup"/);
  assert.match(mainSource, /aria-label="Close X API setup"/);
  assert.match(mainSource, /aria-label="Close Reddit setup"/);
  assert.match(mainSource, /aria-label="Close Linear setup"/);
  assert.match(mainSource, /aria-label="Close Google Calendar setup"/);
  assert.doesNotMatch(mainSource, /<button type="button" onClick=\{[^}]+\}><Icon name="x" \/><\/button>/);
});

test("Modal panels expose dialog semantics", () => {
  assert.match(mainSource, /role="dialog" aria-modal="true" aria-label=\{editingSource \? "Edit source" : "Add source"\}/);
  assert.match(mainSource, /className="modal-card live-preview-modal" role="dialog" aria-modal="true" aria-label="Live preview"/);
  assert.match(mainSource, /className="modal-card connector-modal" role="dialog" aria-modal="true" aria-label="Add connector"/);
  assert.match(mainSource, /className="modal-card connector-modal form" role="dialog" aria-modal="true" aria-label="Model provider setup"/);
  assert.match(mainSource, /className="modal-card connector-modal form" role="dialog" aria-modal="true" aria-label="Telegram delivery setup"/);
  assert.match(mainSource, /className="modal-card connector-modal form" role="dialog" aria-modal="true" aria-label="X search API setup"/);
  assert.match(mainSource, /className="modal-card connector-modal form" role="dialog" aria-modal="true" aria-label="Reddit OAuth setup"/);
  assert.match(mainSource, /className="modal-card connector-modal form" role="dialog" aria-modal="true" aria-label="Linear setup"/);
  assert.match(mainSource, /className="modal-card connector-modal form" role="dialog" aria-modal="true" aria-label="Google Calendar setup"/);
});

test("Settings connector modals support Escape without bypassing discard guards", () => {
  assert.match(mainSource, /if \(!\(connectorModal \|\| editingProvider \|\| telegramModal \|\| xModal \|\| redditModal \|\| linearModal \|\| googleCalendarModal\)\) return;/);
  assert.match(mainSource, /if \(event\.key !== "Escape"\) return;\n\s+event\.preventDefault\(\);/);
  assert.match(mainSource, /if \(connectorModal\) setConnectorModal\(false\);\n\s+else if \(editingProvider\) closeModelProviderSetup\(\);/);
  assert.match(mainSource, /else if \(telegramModal\) closeTelegramModal\(\);\n\s+else if \(xModal\) closeXModal\(\);\n\s+else if \(redditModal\) closeRedditModal\(\);/);
  assert.match(mainSource, /else if \(linearModal\) closeLinearModal\(\);\n\s+else if \(googleCalendarModal\) closeGoogleCalendarModal\(\);/);
  assert.match(mainSource, /window\.addEventListener\("keydown", onKeyDown\);/);
  assert.match(mainSource, /window\.removeEventListener\("keydown", onKeyDown\);/);
});

test("Source editor and live preview modals support Escape dismissal", () => {
  assert.match(mainSource, /if \(!adding\) return;\n\s+const onKeyDown = \(event\) => \{\n\s+if \(event\.key !== "Escape"\) return;\n\s+event\.preventDefault\(\);\n\s+closeSourceForm\(\);/);
  assert.match(mainSource, /}, \[adding, form, sourceFormBaseline\]\);/);
  assert.match(mainSource, /if \(!previewOpen\) return;\n\s+const onKeyDown = \(event\) => \{\n\s+if \(event\.key !== "Escape"\) return;\n\s+event\.preventDefault\(\);\n\s+setPreviewOpen\(false\);/);
  assert.match(mainSource, /}, \[previewOpen\]\);/);
});

test("Modal entry points place initial focus inside the active modal", () => {
  assert.match(mainSource, /<Field name="source-display-name" label="Display name"[\s\S]*?required autoFocus \/>/);
  assert.match(mainSource, /aria-label="Close live preview" onClick=\{\(\) => setPreviewOpen\(false\)\} autoFocus/);
  assert.match(mainSource, /<button type="button" onClick=\{\(\) => openProvider\("openai"\)\} autoFocus>/);
  assert.match(mainSource, /label="API key" type="password"[\s\S]*?autoFocus \/>/);
  assert.match(mainSource, /label="Bot token" type="password"[\s\S]*?autoFocus \/>/);
  assert.match(mainSource, /label="Bearer token" type="password"[\s\S]*?autoFocus \/>/);
  assert.match(mainSource, /label="Client ID" value=\{redditConnector\.clientId\}[\s\S]*?autoFocus \/>/);
  assert.match(mainSource, /label="Linear personal API key" type="password"[\s\S]*?autoFocus \/>/);
  assert.match(mainSource, /aria-label="Close Google Calendar setup" onClick=\{closeGoogleCalendarModal\} autoFocus/);
  assert.match(mainSource, /<Button icon="save" kind="primary">\{googleCalendarConnected \? "Reconnect Google"/);
  assert.doesNotMatch(mainSource, /<Button icon="save" kind="primary" autoFocus>\{googleCalendarConnected \? "Reconnect Google"/);
});

test("Modal dialogs trap Tab focus while active", () => {
  assert.match(mainSource, /const modalFocusableSelector = \[/);
  assert.match(mainSource, /function useModalFocusTrap\(active\) \{/);
  assert.match(mainSource, /if \(event\.key !== "Tab"\) return;/);
  assert.match(mainSource, /document\.querySelectorAll\("\[data-modal-focus-trap='true'\]"\)/);
  assert.match(mainSource, /if \(!modal\.contains\(document\.activeElement\)\) \{\n\s+event\.preventDefault\(\);\n\s+first\.focus\(\);/);
  assert.match(mainSource, /else if \(event\.shiftKey && document\.activeElement === first\) \{\n\s+event\.preventDefault\(\);\n\s+last\.focus\(\);/);
  assert.match(mainSource, /else if \(!event\.shiftKey && document\.activeElement === last\) \{\n\s+event\.preventDefault\(\);\n\s+first\.focus\(\);/);
  assert.match(mainSource, /window\.addEventListener\("keydown", onKeyDown, true\);/);
  assert.match(mainSource, /window\.removeEventListener\("keydown", onKeyDown, true\);/);
  assert.match(mainSource, /useModalFocusTrap\(adding\);/);
  assert.match(mainSource, /useModalFocusTrap\(previewOpen\);/);
  assert.match(mainSource, /useModalFocusTrap\(connectorModal \|\| editingProvider \|\| telegramModal \|\| xModal \|\| redditModal \|\| linearModal \|\| googleCalendarModal\);/);
  const focusTrapMarkers = mainSource.match(/data-modal-focus-trap="true" tabIndex="-1"/g) || [];
  assert.equal(focusTrapMarkers.length, 9);
});

test("Planning removal actions ask for confirmation before hiding active items", () => {
  assert.match(mainSource, /function Today\(\{ state, mutate, runWorkflow, setRoute, workflowDisabledReason = "" \}\)/);
  assert.match(mainSource, /Remove "\$\{title\}" from Today's Three\? It will stop being protected for today, but the underlying task or source item will not be deleted\./);
  assert.match(mainSource, /const removeDailyCommitment = async \(item\) => \{\n\s+const title = item\.title \|\| "this commitment";/);
  assert.match(mainSource, /await mutate\(`\/api\/time\/commitments\/\$\{item\.id\}`, \{ \.\.\.item, status: "removed" \}, "PATCH"\);\n\s+setCommitmentMessage\(`\$\{title\} removed from Today's Three\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setCommitmentMessage\(error\.message \|\| "Could not remove commitment\."\);/);
  assert.match(mainSource, /onClick=\{\(\) => removeDailyCommitment\(item\)\}/);
  assert.match(mainSource, /Archive "\$\{title\}"\? It will leave the active planning backlog and stop showing as a Today candidate\./);
  assert.match(mainSource, /const archiveTask = async \(item\) => \{\n\s+const title = item\.title \|\| "this task";/);
  assert.match(mainSource, /await mutate\(`\/api\/time\/tasks\/\$\{item\.id\}`, \{ status: "archived", updatedAt: item\.updatedAt \}, "PATCH"\);\n\s+setPlannerMessage\(`\$\{title\} archived\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setPlannerMessage\(error\.message \|\| "Could not archive task\."\);/);
  assert.match(mainSource, /onClick=\{\(\) => archiveTask\(item\)\}/);
  assert.match(mainSource, /Archive "\$\{title\}"\? It will disappear from your active reminder list and stop scheduling future nudges\./);
  assert.match(mainSource, /const archiveReminder = async \(reminder\) => \{\n\s+const title = reminder\.title \|\| "this reminder";/);
  assert.match(mainSource, /await mutate\(`\/api\/time\/reminders\/\$\{reminder\.id\}`, \{ archive: true \}, "PATCH"\);\n\s+setReminderMessage\(`\$\{title\} archived\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setReminderMessage\(error\.message \|\| "Could not archive reminder\."\);/);
  assert.match(mainSource, /onClick=\{\(\) => archiveReminder\(reminder\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/commitments\/\$\{item\.id\}`, \{ \.\.\.item, status: "removed" \}, "PATCH"\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/tasks\/\$\{item\.id\}`, \{ status: "archived", updatedAt: item\.updatedAt \}, "PATCH"\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/reminders\/\$\{reminder\.id\}`, \{ archive: true \}, "PATCH"\)\}/);
});

test("High-use placeholder and table controls expose accessible labels", () => {
  assert.match(mainSource, /aria-label="Quick capture task or obligation"/);
  assert.match(mainSource, /disabled=\{!capture\.trim\(\)\} title=\{!capture\.trim\(\) \? "Type a task or obligation first" : "Capture task or obligation"\}/);
  assert.match(mainSource, /aria-label=\{`Edit \$\{reminder\.title\} reminder`\}/);
  assert.match(mainSource, /aria-label="Important date title"/);
  assert.match(mainSource, /aria-label="Important date start date"/);
  assert.match(mainSource, /aria-label="Important date end date"/);
  assert.match(mainSource, /disabled=\{!importantDate\.title\.trim\(\) \|\| !importantDate\.startDate\} title=\{!importantDate\.title\.trim\(\) \|\| !importantDate\.startDate \? "Add a title and start date first" : "Add important date"\}/);
  assert.match(mainSource, /disabled=\{!task\.title\.trim\(\)\} title=\{!task\.title\.trim\(\) \? "Add a task title first" : "Add task"\}/);
  assert.match(mainSource, /disabled=\{!form\.title\.trim\(\)\} title=\{!form\.title\.trim\(\) \? "Add a reminder title first" : "Create reminder"\}/);
  assert.match(mainSource, /disabled=\{!form\.title\.trim\(\)\} title=\{!form\.title\.trim\(\) \? "Add a meeting title first" : "Save meeting"\}/);
  assert.match(mainSource, /aria-label="Search sources"/);
  assert.match(mainSource, /aria-label="Search perspective lenses"/);
  assert.match(mainSource, /aria-label=\{`State for \$\{issue\.identifier \|\| issue\.title\}`\}/);
  assert.match(mainSource, /const changeIssueState = \(issue, stateId\) => \{\n\s+if \(!stateId \|\| stateId === issue\.state\?\.id\) return;/);
  assert.match(mainSource, /if \(!window\.confirm\(`Move "\$\{issueLabel\}" to "\$\{stateLabel\}" in Linear\? This will update the issue in your Linear workspace\.`\)\) return;/);
  assert.match(mainSource, /onChange=\{\(event\) => changeIssueState\(issue, event\.target\.value\)\}/);
  assert.doesNotMatch(mainSource, /onChange=\{\(event\) => patchIssue\(issue, \{ stateId: event\.target\.value \}\)\}/);
  assert.match(mainSource, /aria-label=\{`Comment on \$\{issue\.identifier \|\| issue\.title\}`\}/);
  assert.match(mainSource, /disabled=\{!String\(commentDrafts\[issue\.id\] \|\| ""\)\.trim\(\)\}/);
  assert.match(mainSource, /title=\{!String\(commentDrafts\[issue\.id\] \|\| ""\)\.trim\(\) \? "Type a comment first" : `Add comment to \$\{issue\.identifier \|\| issue\.title\}`\}/);
  assert.match(mainSource, /const hasUnsavedLinearDrafts = !!newIssue\.title\.trim\(\)\n\s+\|\| !!newIssue\.description\.trim\(\)\n\s+\|\| !!newIssue\.projectId\n\s+\|\| !!newIssue\.stateId\n\s+\|\| !!newIssue\.priority\n\s+\|\| Object\.values\(commentDrafts\)\.some\(\(draft\) => String\(draft \|\| ""\)\.trim\(\)\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedLinearDraft = hasUnsavedLinearDrafts;/);
  assert.match(mainSource, /if \(route === "linear" && next !== "linear" && window\.__pillarTimeUnsavedLinearDraft\) \{\n\s+const leave = window\.confirm\("Discard unsaved Linear draft\? New issue details or typed comments will not be saved\."\);/);
  assert.match(mainSource, /const linearCreateDisabledReason = !newIssue\.title\.trim\(\)\n\s+\? "Add an issue title first"\n\s+: !newIssue\.teamId\n\s+\? "Choose a Linear team first"\n\s+: "";/);
  assert.match(mainSource, /const linearRefreshDisabledReason = loading\n\s+\? "Linear issues are already loading"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!linearRefreshDisabledReason\} title=\{linearRefreshDisabledReason \|\| "Refresh Linear issues"\}/);
  assert.match(mainSource, /disabled=\{!!linearCreateDisabledReason\} title=\{linearCreateDisabledReason \|\| "Create Linear issue"\}/);
  assert.match(mainSource, /aria-label="Search briefs"/);
  assert.match(mainSource, /aria-label="Starter commitment for Today's Three"/);
});

test("Source table actions expose local success and failure messages", () => {
  assert.match(mainSource, /\["Context", \[\["briefs", "Intelligence"\], \["sources", "Sources"\], \["documents", "Documents"\], \["meetings", "Meetings"\], \["linear", "Linear"\], \["trustedContext", "Trusted Context"\], \["approvals", "Approvals"\]\]\]/);
  assert.match(mainSource, /sources: <Sources state=\{state\} mutate=\{mutate\} \/>/);
  assert.doesNotMatch(mainSource, /if \(route === "sources"\) return "briefs";/);
  assert.doesNotMatch(mainSource, /requested === "sources" \? "briefs"/);
  assert.match(mainSource, /function Sources\(\{ state, mutate \}\) \{/);
  assert.match(mainSource, /const \[sourceMessage, setSourceMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /function sourceCredentialStatus\(type\) \{\n\s+if \(type === "X" \|\| type === "Calendar"\) return "missing";\n\s+if \(type === "Reddit" \|\| type === "YouTube" \|\| type === "Podcast"\) return "optional";\n\s+return "not required";\n\}/);
  assert.match(mainSource, /const \[sourceFormBaseline, setSourceFormBaseline\] = React\.useState\(emptySourceForm\);/);
  assert.match(mainSource, /const closeSourceForm = \(\) => \{\n\s+if \(JSON\.stringify\(form\) !== JSON\.stringify\(sourceFormBaseline\)\) \{\n\s+const ok = window\.confirm\("Discard unsaved source changes\? Source name, type, and locator edits will not be saved\."\);/);
  assert.match(mainSource, /onMouseDown=\{\(event\) => \{ if \(event\.target === event\.currentTarget\) closeSourceForm\(\); \}\}/);
  assert.match(mainSource, /aria-label="Close source editor" onClick=\{closeSourceForm\}/);
  assert.match(mainSource, /<Button type="button" onClick=\{closeSourceForm\}>Cancel<\/Button>/);
  assert.match(mainSource, /const submit = async \(e\) => \{\n\s+e\.preventDefault\(\);/);
  assert.match(mainSource, /await mutate\(endpoint, payload, method\);\n\s+const action = editingSource \? "updated" : "added";/);
  assert.match(mainSource, /setSourceMessage\(`\$\{name\} \$\{action\}\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setSourceMessage\(error\.message \|\| "Could not save source\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setTranscribeMessage\(error\.message \|\| "Could not transcribe podcast episode\."\);/);
  assert.match(mainSource, /const updateSourceStatus = async \(source, active\) => \{\n\s+if \(active && !window\.confirm\(`Pause "\$\{source\.name \|\| "this source"\}"\? It will be skipped in future runs until you resume it\.`\)\) return;\n\s+setSourceMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/sources\/\$\{source\.id\}`, \{ status: active \? "paused" : "active" \}, "PATCH"\);/);
  assert.match(mainSource, /setSourceMessage\(`\$\{source\.name \|\| "Source"\} \$\{active \? "paused" : "activated"\}\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setSourceMessage\(error\.message \|\| "Could not update source\."\);/);
  assert.match(mainSource, /const deleteSource = async \(source\) => \{\n\s+if \(!window\.confirm\(`Delete source "\$\{source\.name\}"\? This removes it from future runs\.`\)\) return;/);
  assert.match(mainSource, /await mutate\(`\/api\/sources\/\$\{source\.id\}`, \{\}, "DELETE"\);\n\s+setSourceMessage\(`\$\{source\.name \|\| "Source"\} deleted\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setSourceMessage\(error\.message \|\| "Could not delete source\."\);/);
  assert.match(mainSource, /\{sourceMessage && <p className=\{sourceMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{sourceMessage\}<\/p>\}/);
  assert.match(mainSource, /title=\{active \? "Pause this source for future runs" : "Resume this source for future runs"\}/);
  assert.match(mainSource, /aria-label=\{`\$\{active \? "Pause" : "Resume"\} \$\{s\.name \|\| "source"\}`\}/);
  assert.match(mainSource, /aria-label=\{`Edit \$\{s\.name \|\| "source"\}`\}/);
  assert.match(mainSource, /aria-label=\{`Delete \$\{s\.name \|\| "source"\}`\}/);
  assert.match(mainSource, /onClick=\{\(\) => updateSourceStatus\(s, active\)\}/);
  assert.match(mainSource, /onClick=\{\(\) => deleteSource\(s\)\}/);
  assert.doesNotMatch(mainSource, /aria-label="Close source editor" onClick=\{resetSourceForm\}/);
  assert.doesNotMatch(mainSource, /<Button type="button" onClick=\{resetSourceForm\}>Cancel<\/Button>/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/sources\/\$\{s\.id\}`, \{ status: active \? "paused" : "active" \}, "PATCH"\)\}/);
});

test("Telegram page warns before discarding unsaved manual setup", () => {
  assert.match(mainSource, /function Telegram\(\{ state, mutate, refresh \}\) \{/);
  assert.match(mainSource, /const \[formBaseline, setFormBaseline\] = React\.useState\(form\);/);
  assert.match(mainSource, /setFormBaseline\(nextForm\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedTelegramSetup = JSON\.stringify\(form\) !== JSON\.stringify\(formBaseline\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedTelegramSetup = false;/);
  assert.match(mainSource, /setFormBaseline\(form\);\n\s+window\.__pillarTimeUnsavedTelegramSetup = false;/);
  assert.match(mainSource, /if \(route === "telegram" && next !== "telegram" && window\.__pillarTimeUnsavedTelegramSetup\) \{\n\s+const leave = window\.confirm\("Discard unsaved Telegram setup changes\? Bot token, chat ID, allowed-user edits, and enable setting will not be saved\."\);/);
  assert.match(mainSource, /location\.hash = "telegram";\n\s+return;/);
});

test("Podcast source setup explains disabled resolver and transcription states", () => {
  assert.match(mainSource, /const spotifyResolveDisabledReason = spotifyResolve\.loading\n\s+\? "Spotify RSS resolution is already running"\n\s+: !form\.config\.spotifyUrl\n\s+\? "Paste a Spotify show or episode URL first"\n\s+: "";/);
  assert.match(mainSource, /const podcastTranscriptionDisabledReason = !transcriptionAvailable\n\s+\? "Set up FFmpeg plus local Whisper or a cloud transcription model first"\n\s+: "";/);
  assert.match(mainSource, /setSpotifyResolve\(\{ loading: false, message: error\.message \|\| "Could not resolve Spotify RSS feed\.", tone: "warn" \}\);/);
  assert.match(mainSource, /disabled=\{!!spotifyResolveDisabledReason\} title=\{spotifyResolveDisabledReason \|\| "Resolve Spotify RSS feed"\}/);
  assert.match(mainSource, /title=\{podcastTranscriptionDisabledReason \|\| "Transcribe new podcast episodes for briefs"\}><input type="checkbox" checked=\{form\.config\.transcribeNewEpisodes !== false && transcriptionAvailable\} disabled=\{!!podcastTranscriptionDisabledReason\}/);
});

test("Documents are reachable and expose local success and failure messages", () => {
  assert.match(mainSource, /\["Context", \[\["briefs", "Intelligence"\], \["sources", "Sources"\], \["documents", "Documents"\], \["meetings", "Meetings"\], \["linear", "Linear"\], \["trustedContext", "Trusted Context"\], \["approvals", "Approvals"\]\]\]/);
  assert.match(mainSource, /documents: FileText,/);
  assert.match(mainSource, /documents: <Documents state=\{state\} mutate=\{mutate\} \/>/);
  assert.match(mainSource, /function Documents\(\{ state, mutate \}\) \{/);
  assert.match(mainSource, /const emptyDocumentForm = \{ title: "", type: "Note", visibility: "private", tags: "", body: "" \};/);
  assert.match(mainSource, /const \[formBaseline, setFormBaseline\] = React\.useState\(emptyDocumentForm\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedDocumentDraft = JSON\.stringify\(form\) !== JSON\.stringify\(formBaseline\);/);
  assert.match(mainSource, /setFormBaseline\(emptyDocumentForm\);\n\s+window\.__pillarTimeUnsavedDocumentDraft = false;/);
  assert.match(mainSource, /if \(route === "documents" && next !== "documents" && window\.__pillarTimeUnsavedDocumentDraft\) \{\n\s+const leave = window\.confirm\("Discard unsaved document draft\? Title, tags, and pasted body text will not be saved\."\);/);
  assert.match(mainSource, /location\.hash = "documents";\n\s+return;/);
  assert.match(mainSource, /const \[documentMessage, setDocumentMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const submit = async \(event\) => \{\n\s+event\.preventDefault\(\);\n\s+if \(!form\.title\.trim\(\)\) return;\n\s+setDocumentMessage\(""\);/);
  assert.match(mainSource, /await mutate\("\/api\/documents"/);
  assert.match(mainSource, /tags: form\.tags\.split\(","\)\.map\(\(tag\) => tag\.trim\(\)\)\.filter\(Boolean\)/);
  assert.match(mainSource, /setDocumentMessage\("Document created\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setDocumentMessage\(error\.message \|\| "Could not create document\."\);/);
  assert.match(mainSource, /disabled=\{!form\.title\.trim\(\)\} title=\{!form\.title\.trim\(\) \? "Add a document title first" : "Create document"\}/);
  assert.match(mainSource, /const updateDocumentStatus = async \(document\) => \{\n\s+const nextStatus = document\.status === "active" \? "archived" : "active";/);
  assert.match(mainSource, /if \(nextStatus === "archived" && !window\.confirm\(`Archive "\$\{document\.title \|\| "Document"\}"\? It will stop being used as active retrieval context until you reactivate it\.`\)\) return;/);
  assert.match(mainSource, /await mutate\(`\/api\/documents\/\$\{document\.id\}`, \{ status: nextStatus \}, "PATCH"\);/);
  assert.match(mainSource, /setDocumentMessage\(`\$\{document\.title \|\| "Document"\} \$\{nextStatus === "active" \? "reactivated" : "archived"\}\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setDocumentMessage\(error\.message \|\| "Could not update document\."\);/);
  assert.match(mainSource, /\{documentMessage && <p className=\{documentMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{documentMessage\}<\/p>\}/);
  assert.match(mainSource, /body="Create a document by pasting text into the form before retrieval can affect workflow output\."/);
  assert.doesNotMatch(mainSource, /Create or upload a real document before retrieval can affect workflow output\./);
  assert.match(mainSource, /onClick=\{\(\) => updateDocumentStatus\(d\)\}/);
  assert.match(mainSource, /aria-label=\{`\$\{d\.status === "active" \? "Archive" : "Reactivate"\} \$\{d\.title \|\| "document"\} \$\{d\.status === "active" \? "from" : "for"\} active retrieval context`\}/);
  assert.match(mainSource, /title=\{`\$\{d\.status === "active" \? "Archive" : "Reactivate"\} \$\{d\.title \|\| "this document"\} \$\{d\.status === "active" \? "from" : "for"\} active retrieval context`\}/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/documents", \{ \.\.\.form, tags: form\.tags\.split\(","\)\.map\(\(t\) => t\.trim\(\)\.filter\(Boolean\) \}\)\.then/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/documents\/\$\{d\.id\}`, \{ status: d\.status === "active" \? "archived" : "active" \}, "PATCH"\)\}/);
});

test("Trusted Context actions expose required-field and proposal feedback", () => {
  assert.match(mainSource, /function TrustedContext\(\{ state, mutate \}\) \{/);
  assert.match(mainSource, /const defaultTrustedFactForm = \{\n\s+resourceType: "identity\.profile",\n\s+fieldKey: "preferredName",/);
  assert.match(mainSource, /const \[factFormBaseline, setFactFormBaseline\] = React\.useState\(defaultTrustedFactForm\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedTrustedContextFact = JSON\.stringify\(factForm\) !== JSON\.stringify\(factFormBaseline\);/);
  assert.match(mainSource, /if \(route === "trustedContext" && next !== "trustedContext" && window\.__pillarTimeUnsavedTrustedContextFact\) \{\n\s+const leave = window\.confirm\("Discard unsaved trusted-context fact\? Resource type, field key, value, and trust settings will not be saved\."\);/);
  assert.match(mainSource, /const requiredMissing = !factForm\.resourceType\.trim\(\) \|\| !factForm\.fieldKey\.trim\(\) \|\| !String\(factForm\.value \|\| ""\)\.trim\(\);/);
  assert.match(mainSource, /setMessage\("Add a resource type, field key, and value before saving\."\);\n\s+return;/);
  assert.match(mainSource, /const nextForm = \{ \.\.\.factForm, value: "" \};\n\s+setFactForm\(nextForm\);\n\s+setFactFormBaseline\(nextForm\);\n\s+window\.__pillarTimeUnsavedTrustedContextFact = false;/);
  assert.match(mainSource, /setMessage\(error\.message \|\| "Could not save profile fact\."\);/);
  assert.match(mainSource, /setMessage\(error\.message \|\| "Could not refresh envelope\."\);/);
  assert.match(mainSource, /const updateProposal = async \(proposal, status\) => \{\n\s+const label = proposal\.fieldKey \|\| proposal\.resourceType \|\| "this memory proposal";\n\s+const confirmation = status === "approved"\n\s+\? `Approve "\$\{label\}" as trusted context\? Pillar Time may use it in future planning and coaching\.`\n\s+: `Reject "\$\{label\}"\? It will not be used as trusted context unless a new proposal is created\.`;\n\s+if \(!window\.confirm\(confirmation\)\) return;\n\s+setMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/trusted-context\/proposals\/\$\{proposal\.id\}`, \{ status \}, "PATCH"\);\n\s+setMessage\(`Proposal \$\{status\}\.`\);/);
  assert.match(mainSource, /setMessage\(error\.message \|\| `Could not \$\{status\} proposal\.`\);/);
  assert.match(mainSource, /disabled=\{!factForm\.resourceType\.trim\(\) \|\| !factForm\.fieldKey\.trim\(\) \|\| !String\(factForm\.value \|\| ""\)\.trim\(\)\}/);
  assert.match(mainSource, /title=\{!factForm\.resourceType\.trim\(\) \|\| !factForm\.fieldKey\.trim\(\) \|\| !String\(factForm\.value \|\| ""\)\.trim\(\) \? "Add resource type, field key, and value first" : "Save fact"\}/);
  assert.match(mainSource, /title="Approve this proposal as trusted context" onClick=\{\(\) => updateProposal\(proposal, "approved"\)\}>Approve<\/Button>/);
  assert.match(mainSource, /title="Reject this proposal without using it" onClick=\{\(\) => updateProposal\(proposal, "rejected"\)\}>Reject<\/Button>/);
});

test("Planner capture saves expose local success and failure messages", () => {
  assert.match(mainSource, /const emptyTaskForm = \{ title: "", leverageCategory: "deepWork", estimateMinutes: 30, priority: "normal" \};/);
  assert.match(mainSource, /const emptyImportantDateForm = \{ title: "", startDate: "", endDate: "" \};/);
  assert.match(mainSource, /const \[taskBaseline, setTaskBaseline\] = React\.useState\(emptyTaskForm\);/);
  assert.match(mainSource, /const \[importantDateBaseline, setImportantDateBaseline\] = React\.useState\(emptyImportantDateForm\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedPlannerDraft = JSON\.stringify\(task\) !== JSON\.stringify\(taskBaseline\) \|\| JSON\.stringify\(importantDate\) !== JSON\.stringify\(importantDateBaseline\);/);
  assert.match(mainSource, /if \(route === "planner" && next !== "planner" && window\.__pillarTimeUnsavedPlannerDraft\) \{\n\s+const leave = window\.confirm\("Discard unsaved planner draft\? Task details or important-date edits will not be saved\."\);/);
  assert.match(mainSource, /const \[plannerMessage, setPlannerMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const createTask = async \(event\) => \{\n\s+event\.preventDefault\(\);\n\s+if \(!task\.title\.trim\(\)\) return;\n\s+setPlannerMessage\(""\);/);
  assert.match(mainSource, /await mutate\("\/api\/time\/tasks", \{ \.\.\.task, estimateMinutes: Number\(task\.estimateMinutes\) \}\);\n\s+setTask\(emptyTaskForm\);\n\s+setTaskBaseline\(emptyTaskForm\);\n\s+window\.__pillarTimeUnsavedPlannerDraft = false;\n\s+setPlannerMessage\("Task added\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setPlannerMessage\(error\.message \|\| "Could not add task\."\);/);
  assert.match(mainSource, /const createDate = async \(event\) => \{\n\s+event\.preventDefault\(\);\n\s+if \(!importantDate\.title\.trim\(\) \|\| !importantDate\.startDate\) return;\n\s+setPlannerMessage\(""\);/);
  assert.match(mainSource, /await mutate\("\/api\/time\/important-dates", importantDate\);\n\s+setImportantDate\(emptyImportantDateForm\);\n\s+setImportantDateBaseline\(emptyImportantDateForm\);\n\s+window\.__pillarTimeUnsavedPlannerDraft = false;\n\s+setPlannerMessage\("Important date added\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setPlannerMessage\(error\.message \|\| "Could not add important date\."\);/);
  assert.match(mainSource, /\{plannerMessage && <p className=\{plannerMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{plannerMessage\}<\/p>\}/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/time\/tasks", task\)\.then\(\(\) => setTask/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/time\/important-dates", importantDate\)\.then\(\(\) => setImportantDate/);
});

test("Planner task completion exposes local success and failure messages", () => {
  assert.match(mainSource, /const completeTask = async \(item\) => \{\n\s+setPlannerMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/time\/tasks\/\$\{item\.id\}`, \{ status: "done", updatedAt: item\.updatedAt \}, "PATCH"\);/);
  assert.match(mainSource, /setPlannerMessage\(`\$\{item\.title \|\| "Task"\} marked done\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setPlannerMessage\(error\.message \|\| "Could not mark task done\."\);/);
  assert.match(mainSource, /aria-label=\{`Mark \$\{item\.title \|\| "task"\} done`\}/);
  assert.match(mainSource, /aria-label=\{`Archive \$\{item\.title \|\| "task"\}`\}/);
  assert.match(mainSource, /onClick=\{\(\) => completeTask\(item\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/tasks\/\$\{item\.id\}`, \{ status: "done", updatedAt: item\.updatedAt \}, "PATCH"\)\}/);
});

test("Reminder and meeting captures expose local success and failure messages", () => {
  assert.match(mainSource, /const \[formBaseline, setFormBaseline\] = React\.useState\(emptyReminderForm\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedReminderDraft = JSON\.stringify\(form\) !== JSON\.stringify\(formBaseline\);/);
  assert.match(mainSource, /if \(route === "reminders" && next !== "reminders" && window\.__pillarTimeUnsavedReminderDraft\) \{\n\s+const leave = window\.confirm\("Discard unsaved reminder draft\? Title, body, schedule, and channel edits will not be saved\."\);/);
  assert.match(mainSource, /const \[reminderMessage, setReminderMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const savePrefs = async \(patch, label\) => \{\n\s+if \(patch\.reminderMasterEnabled === true && !window\.confirm\("Turn on Master reminders\? Enabled reminders may start sending future desktop or Telegram nudges\."\)\) return;\n\s+setReminderMessage\(""\);\n\s+try \{\n\s+await mutate\("\/api\/time\/preferences", \{ \.\.\.prefs, \.\.\.patch \}, "PATCH"\);\n\s+setReminderMessage\(`\$\{label\} saved\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setReminderMessage\(error\.message \|\| "Could not update reminder settings\."\);/);
  assert.match(mainSource, /const createReminder = async \(event\) => \{\n\s+event\.preventDefault\(\);\n\s+if \(!form\.title\.trim\(\)\) return;\n\s+if \(form\.enabled && !window\.confirm\(`Create "\$\{form\.title\}" enabled immediately\? Pillar Time may schedule future desktop or Telegram nudges when Master reminders are on\.`\)\) return;\n\s+setReminderMessage\(""\);/);
  assert.match(mainSource, /await mutate\("\/api\/time\/reminders", form\);\n\s+setForm\(emptyReminderForm\);\n\s+setFormBaseline\(emptyReminderForm\);\n\s+window\.__pillarTimeUnsavedReminderDraft = false;\n\s+setReminderMessage\("Reminder created\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setReminderMessage\(error\.message \|\| "Could not create reminder\."\);/);
  assert.match(mainSource, /\{reminderMessage && <p className=\{reminderMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{reminderMessage\}<\/p>\}/);
  assert.match(mainSource, /onChange=\{\(event\) => savePrefs\(\{ \[key\]: event\.target\.checked \}, label\)\}/);
  assert.match(mainSource, /onChange=\{\(event\) => savePrefs\(\{ channels: \{ \.\.\.\(prefs\.channels \|\| \{\}\), \[key\]: event\.target\.checked \} \}, key\.replace\(/);
  assert.match(mainSource, /const emptyMeetingForm = \{ title: "", startsAt: "", notes: "" \};/);
  assert.match(mainSource, /const \[formBaseline, setFormBaseline\] = React\.useState\(emptyMeetingForm\);/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedMeetingDraft = JSON\.stringify\(form\) !== JSON\.stringify\(formBaseline\);/);
  assert.match(mainSource, /if \(route === "meetings" && next !== "meetings" && window\.__pillarTimeUnsavedMeetingDraft\) \{\n\s+const leave = window\.confirm\("Discard unsaved meeting notes\? Title, start time, and notes will not be saved\."\);/);
  assert.match(mainSource, /const \[meetingMessage, setMeetingMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const createMeeting = async \(event\) => \{\n\s+event\.preventDefault\(\);\n\s+if \(!form\.title\.trim\(\)\) return;\n\s+setMeetingMessage\(""\);/);
  assert.match(mainSource, /await mutate\("\/api\/time\/meetings", form\);\n\s+setForm\(emptyMeetingForm\);\n\s+setFormBaseline\(emptyMeetingForm\);\n\s+window\.__pillarTimeUnsavedMeetingDraft = false;\n\s+setMeetingMessage\("Meeting saved\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setMeetingMessage\(error\.message \|\| "Could not save meeting\."\);/);
  assert.match(mainSource, /\{meetingMessage && <p className=\{meetingMessage\.includes\("saved"\) \? "ok-text" : "warn-text"\}>\{meetingMessage\}<\/p>\}/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/time\/reminders", form\)\.then\(\(\) => setForm\(emptyReminderForm\)\)/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/time\/meetings", form\)\.then\(\(\) => setForm\(\{ title: "", startsAt: "", notes: "" \}\)\)/);
});

test("Reminder row actions expose local success and failure messages", () => {
  assert.match(mainSource, /const updateReminder = async \(reminder, patch, successMessage\) => \{\n\s+setReminderMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/time\/reminders\/\$\{reminder\.id\}`, patch, "PATCH"\);/);
  assert.match(mainSource, /setReminderMessage\(successMessage\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setReminderMessage\(error\.message \|\| "Could not update reminder\."\);/);
  assert.match(mainSource, /const toggleReminder = \(reminder\) => \{\n\s+const nextEnabled = !reminder\.enabled;\n\s+if \(nextEnabled && !window\.confirm\(`Enable "\$\{reminder\.title \|\| "this reminder"\}"\? Pillar Time may schedule future desktop or Telegram nudges when Master reminders are on\.`\)\) return;/);
  assert.match(mainSource, /updateReminder\(reminder, \{ enabled: nextEnabled \}, `\$\{reminder\.title\} \$\{reminder\.enabled \? "disabled" : "enabled"\}\.`\);/);
  assert.match(mainSource, /aria-label=\{`\$\{reminder\.enabled \? "Disable" : "Enable"\} \$\{reminder\.title \|\| "reminder"\}`\}/);
  assert.match(mainSource, /aria-label=\{`Pause \$\{reminder\.title \|\| "reminder"\} until tomorrow`\}/);
  assert.match(mainSource, /aria-label=\{`Archive \$\{reminder\.title \|\| "reminder"\}`\}/);
  assert.match(mainSource, /onClick=\{\(\) => toggleReminder\(reminder\)\}/);
  assert.match(mainSource, /onClick=\{\(\) => updateReminder\(reminder, \{ pausedUntil: new Date\(Date\.now\(\) \+ 86400000\)\.toISOString\(\) \}, `\$\{reminder\.title\} paused until tomorrow\.`\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => updateReminder\(reminder, \{ enabled: !reminder\.enabled \}, `\$\{reminder\.title\} \$\{reminder\.enabled \? "disabled" : "enabled"\}\.`\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/reminders\/\$\{reminder\.id\}`, \{ enabled: !reminder\.enabled \}, "PATCH"\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/reminders\/\$\{reminder\.id\}`, \{ pausedUntil: new Date\(Date\.now\(\) \+ 86400000\)\.toISOString\(\) \}, "PATCH"\)\}/);
});

test("Review template toggles expose local success and failure messages", () => {
  assert.match(mainSource, /function Reviews\(\{ state, mutate \}\) \{\n\s+const time = todayTime\(state\);\n\s+const \[reviewMessage, setReviewMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const toggleReview = async \(review\) => \{\n\s+if \(!review\.enabled && !window\.confirm\(`Enable "\$\{review\.title \|\| "this review"\}"\? Pillar Time may schedule this recurring review template\.`\)\) return;\n\s+setReviewMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/time\/reviews\/\$\{review\.id\}`, \{ enabled: !review\.enabled \}, "PATCH"\);/);
  assert.match(mainSource, /setReviewMessage\(`\$\{review\.title\} \$\{review\.enabled \? "disabled" : "enabled"\}\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setReviewMessage\(error\.message \|\| "Could not update review\."\);/);
  assert.match(mainSource, /\{reviewMessage && <p className=\{reviewMessage\.includes\("enabled"\) \|\| reviewMessage\.includes\("disabled"\) \? "ok-text" : "warn-text"\}>\{reviewMessage\}<\/p>\}/);
  assert.match(mainSource, /aria-label=\{`\$\{review\.enabled \? "Disable" : "Enable"\} \$\{review\.title \|\| "review template"\}`\}/);
  assert.match(mainSource, /onClick=\{\(\) => toggleReview\(review\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/time\/reviews\/\$\{review\.id\}`, \{ enabled: !review\.enabled \}, "PATCH"\)\}/);
  assert.equal((mainSource.match(/Pillar Time may schedule this recurring review template\./g) || []).length, 2);
});

test("Approval status actions expose local success and failure messages", () => {
  assert.match(mainSource, /\["Context", \[\["briefs", "Intelligence"\], \["sources", "Sources"\], \["documents", "Documents"\], \["meetings", "Meetings"\], \["linear", "Linear"\], \["trustedContext", "Trusted Context"\], \["approvals", "Approvals"\]\]\]/);
  assert.match(mainSource, /approvals: <Approvals state=\{state\} mutate=\{mutate\} \/>/);
  assert.match(mainSource, /function Approvals\(\{ state, mutate \}\) \{\n\s+const \[approvalMessage, setApprovalMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const updateApprovalStatus = async \(approval, status\) => \{\n\s+if \(status === "rejected" && !window\.confirm\(`Reject "\$\{approval\.title \|\| "this approval"\}"\? It will not execute unless a new proposal is generated\.`\)\) return;\n\s+setApprovalMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/approvals\/\$\{approval\.id\}`, \{ status \}, "PATCH"\);/);
  assert.match(mainSource, /setApprovalMessage\(`\$\{approval\.title \|\| "Approval"\} \$\{status\}\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setApprovalMessage\(error\.message \|\| `Could not \$\{status\} approval\.`\);/);
  assert.match(mainSource, /\{approvalMessage && <p className=\{approvalMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{approvalMessage\}<\/p>\}/);
  assert.match(mainSource, /aria-label=\{`Approve \$\{a\.title \|\| "approval item"\} for later execution`\}/);
  assert.match(mainSource, /title=\{`Approve \$\{a\.title \|\| "this action"\} for later execution`\}/);
  assert.match(mainSource, /aria-label=\{`Reject \$\{a\.title \|\| "approval item"\} without executing it`\}/);
  assert.match(mainSource, /title=\{`Reject \$\{a\.title \|\| "this action"\} without executing it`\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/approvals\/\$\{a\.id\}`, \{ status: "approved" \}, "PATCH"\)\}/);
  assert.doesNotMatch(mainSource, /onClick=\{\(\) => mutate\(`\/api\/approvals\/\$\{a\.id\}`, \{ status: "rejected" \}, "PATCH"\)\}/);
});

test("Approvals page preserves explicit execution for non-calendar actions", () => {
  assert.match(mainSource, /const executeApproval = async \(approval\) => \{\n\s+if \(!window\.confirm\(`Execute "\$\{approval\.title \|\| "this approved action"\}" now\? This may update Linear and record the result in the audit log\.`\)\) return;\n\s+setApprovalMessage\(""\);\n\s+try \{\n\s+await mutate\(`\/api\/approvals\/\$\{approval\.id\}\/execute`, \{\}, "POST"\);/);
  assert.match(mainSource, /setApprovalMessage\(`\$\{approval\.title \|\| "Approval"\} executed\.`\);/);
  assert.match(mainSource, /setApprovalMessage\(error\.message \|\| "Could not execute approval\."\);/);
  assert.match(mainSource, /desc="Calendar proposals are historical only\. No calendar events can be created\."/);
  assert.match(mainSource, /a\.status === "approved" \? <Button icon="run" kind="primary" aria-label=\{`Execute \$\{a\.title \|\| "approved action"\} now`\} title=\{`Execute \$\{a\.title \|\| "this approved action"\} now`\} onClick=\{\(\) => executeApproval\(a\)\}>Execute<\/Button> : null/);
  assert.match(mainSource, /a\.status === "approved" \|\| a\.status === "executed" \? "ok"/);
  assert.match(mainSource, /\{a\.resolutionNote && <small>\{a\.resolutionNote\}<\/small>\}/);
});

test("Delivery schedule selects expose accessible labels", () => {
  assert.match(mainSource, /aria-label="Delivery frequency"/);
  assert.match(mainSource, /aria-label="Delivery day"/);
  assert.match(mainSource, /aria-label="Delivery timezone"/);
  assert.match(mainSource, /aria-label="Onboarding delivery frequency"/);
  assert.match(mainSource, /aria-label="Onboarding delivery day"/);
  assert.match(mainSource, /aria-label="Onboarding delivery timezone"/);
});

test("Brief setup section action controls are labeled and guarded", () => {
  assert.match(mainSource, /const removeBriefSection = \(index\) => \{/);
  assert.match(mainSource, /const copyBriefSection = \(index\) => markForm\(\(current\) => \{/);
  assert.match(mainSource, /sections\.splice\(index \+ 1, 0, copy\);/);
  assert.match(mainSource, /Remove "\$\{label\}" from this brief setup\? This section will stop appearing in future generated briefs until you add it again\./);
  assert.match(mainSource, /aria-label=\{`Copy \$\{section\.label \|\| "section"\}`\}/);
  assert.match(mainSource, /onClick=\{\(\) => copyBriefSection\(index\)\}/);
  assert.match(mainSource, /aria-label=\{`Remove \$\{section\.label \|\| "section"\}`\}/);
  assert.match(mainSource, /onClick=\{\(\) => removeBriefSection\(index\)\}/);
  assert.match(mainSource, /aria-label=\{`Move \$\{section\.label \|\| "section"\} up`\}/);
  assert.match(mainSource, /aria-label=\{`Move \$\{section\.label \|\| "section"\} down`\}/);
  assert.doesNotMatch(mainSource, /not available yet/);
  assert.doesNotMatch(mainSource, /<Button type="button" icon="copy" \/>/);
  assert.doesNotMatch(mainSource, /<Button type="button" icon="pencil" \/>/);
});

test("Brief setup analyzer removal explains the final-analyzer guard", () => {
  assert.match(mainSource, /const removeAnalyzer = \(index\) => \{\n\s+const analyzer = \(form\.analyzers \|\| \[\]\)\[index\] \|\| \{\};\n\s+const label = analyzer\.name \|\| `analyzer \$\{index \+ 1\}`;\n\s+if \(!window\.confirm\(`Remove "\$\{label\}" from this brief setup\? Future generated briefs will stop using that analysis lens until you add it again\.`\)\) return;\n\s+markForm\(\(current\) => \{/);
  assert.match(mainSource, /if \(\(current\.analyzers \|\| \[\]\)\.length <= 1\) return current;/);
  assert.match(mainSource, /const removeAnalyzerDisabledReason = \(form\.analyzers \|\| \[\]\)\.length <= 1 \? "Keep at least one analyzer for generated briefs\." : "";/);
  assert.match(mainSource, /disabled=\{!!removeAnalyzerDisabledReason\} title=\{removeAnalyzerDisabledReason \|\| `Remove \$\{analyzer\.name \|\| "analyzer"\}`\}/);
  assert.match(mainSource, /onClick=\{\(\) => removeAnalyzer\(index\)\}/);
  assert.doesNotMatch(mainSource, /disabled=\{\(form\.analyzers \|\| \[\]\)\.length <= 1\}>Remove<\/Button>/);
  assert.doesNotMatch(mainSource, /const removeAnalyzer = \(index\) => markForm\(\(current\) => \{/);
});

test("Perspective lens removal confirms before changing deliberation lenses", () => {
  assert.match(mainSource, /\["Configure", \[\["briefSetup", "Brief Setup"\], \["lenses", "Perspective Lenses"\]\]\]/);
  assert.match(mainSource, /lenses: <Lenses state=\{state\} mutate=\{mutate\} \/>/);
  assert.doesNotMatch(mainSource, /if \(route === "lenses"\) return "briefSetup";/);
  assert.doesNotMatch(mainSource, /requested === "lenses" \? "briefSetup" : requested/);
  assert.match(mainSource, /window\.__pillarTimeUnsavedPerspectiveLenses = dirty;/);
  assert.match(mainSource, /if \(route === "lenses" && next !== "lenses" && window\.__pillarTimeUnsavedPerspectiveLenses\) \{\n\s+const leave = window\.confirm\("Discard unsaved perspective lens changes\? Lens names, roles, descriptions, and instructions will not be saved\."\);/);
  assert.match(mainSource, /const removeLens = \(index\) => \{\n\s+const lens = lenses\[index\] \|\| \{\};\n\s+const label = lens\.name \|\| "perspective lens";/);
  assert.match(mainSource, /Remove "\$\{label\}" from deliberations\? It will stop being used after you save perspective lenses\./);
  assert.match(mainSource, /title=\{`Remove \$\{lens\.name \|\| "perspective lens"\}`\} onClick=\{\(\) => removeLens\(index\)\}>Remove<\/Button>/);
  assert.doesNotMatch(mainSource, /const removeLens = \(index\) => editLenses\(\(current\) => current\.filter\(\(_, i\) => i !== index\)\);/);
});

test("Brief setup save failures expose the actual error message", () => {
  assert.match(mainSource, /const \[saveState, setSaveState\] = React\.useState\("saved"\);/);
  assert.match(mainSource, /const \[saveError, setSaveError\] = React\.useState\(""\);/);
  assert.match(mainSource, /const markForm = \(updater\) => \{\n\s+setSaveState\("unsaved"\);\n\s+setSaveError\(""\);/);
  assert.match(mainSource, /setSaveState\("saving"\);\n\s+setSaveError\(""\);\n\s+mutate\("\/api\/brief-config", form, "PATCH"\)/);
  assert.match(mainSource, /\.catch\(\(error\) => \{\n\s+setSaveState\("error"\);\n\s+setSaveError\(error\.message \|\| "Could not save brief setup\."\);/);
  assert.match(mainSource, /\{saveError && <p className="warn-text">Could not save brief setup: \{saveError\}<\/p>\}/);
  assert.doesNotMatch(mainSource, /\.catch\(\(\) => setSaveState\("error"\)\)/);
});

test("TextArea forwards helper props so onboarding guidance is rendered", () => {
  assert.match(mainSource, /function TextArea\(\{ label, value, onChange, rows = 4, \.\.\.props \}\)/);
  assert.match(mainSource, /<textarea rows=\{rows\} value=\{value\} onChange=\{\(e\) => onChange\(e\.target\.value\)\} \{\.\.\.props\} \/>/);
  assert.match(mainSource, /placeholder="Paste a statement, commitment list, or task notes here\."/);
  assert.match(mainSource, /placeholder="Preferences, working style, meeting prep rules, protected hours, delegation principles, communication tone, people or projects to remember\."/);
  assert.match(mainSource, /placeholder="Example: give me a skeptical investor, a product strategist, a policy watcher, and a media narrative lens\."/);
});

test("Help update menu exposes expanded state and keyboard dismissal", () => {
  assert.match(mainSource, /const helpButtonRef = React\.useRef\(null\);/);
  assert.match(mainSource, /if \(event\.key !== "Escape"\) return;\n\s+event\.preventDefault\(\);\n\s+setHelpOpen\(false\);\n\s+helpButtonRef\.current\?\.focus\(\);/);
  assert.match(mainSource, /window\.addEventListener\("keydown", onKeyDown\)/);
  assert.match(mainSource, /window\.removeEventListener\("keydown", onKeyDown\)/);
  assert.match(mainSource, /ref=\{helpButtonRef\} className=\{`help-menu-button \$\{helpOpen \? "active" : ""\}`\} aria-haspopup="menu" aria-expanded=\{helpOpen\} aria-controls="help-update-menu"/);
  assert.match(mainSource, /id="help-update-menu" className="help-menu" role="menu" aria-label="Help and update actions"/);
  assert.match(mainSource, /const updateCheckDisabledReason = desktopUpdate\?\.status === "installing"\n\s+\? "Update installation is already running"\n\s+: updateBusy\n\s+\? "Update check is already running"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!updateCheckDisabledReason\} title=\{updateCheckDisabledReason \|\| "Check for signed desktop updates"\}/);
  assert.match(mainSource, /<Button type="button" role="menuitem" icon="run" onClick=\{\(\) => desktopUpdate\.checkForUpdates\(\)\}/);
  assert.match(mainSource, /<Button type="button" role="menuitem" icon="download" kind="primary" onClick=\{desktopUpdate\.installUpdate\}>Install Update<\/Button>/);
  assert.match(mainSource, /<Button type="button" role="menuitem" icon="restart" kind="primary" onClick=\{desktopUpdate\.restartApp\}>Restart to Update<\/Button>/);
  assert.match(mainSource, /<Button type="button" role="menuitem" icon="documents" onClick=\{\(\) => openExternalUrl\("https:\/\/github\.com\/Transformation-Agency\/pillar-time\/blob\/main\/docs\/USER_MANUAL\.md"\)\}>Open User Manual<\/Button>/);
  assert.match(mainSource, /<Button type="button" role="menuitem" icon="settings" onClick=\{\(\) => \{ setHelpOpen\(false\); setRoute\("settings"\); \}\}>Open Update Settings<\/Button>/);
});

test("Desktop update restart asks before quitting the app", () => {
  assert.match(mainSource, /const restartApp = React\.useCallback\(\(\) => \{/);
  assert.match(mainSource, /Restart Pillar Time now to finish installing the update\? Any unsaved text or in-progress setup will be lost\./);
  assert.match(mainSource, /if \(!ok\) return;\n\s+desktopRuntime\.restartApp\(\);/);
  assert.doesNotMatch(mainSource, /const restartApp = React\.useCallback\(\(\) => desktopRuntime\.restartApp\(\), \[\]\);/);
});

test("Desktop update install asks before downloading and keeps fallback errors", () => {
  assert.match(mainSource, /const installUpdate = React\.useCallback\(async \(\) => \{\n\s+if \(!updateState\.update\) return;/);
  assert.match(mainSource, /const versionLabel = updateState\.update\.version \? `version \$\{updateState\.update\.version\}` : "the available update";/);
  assert.match(mainSource, /Install \$\{versionLabel\} now\? Pillar Time will download and stage a signed desktop update, then ask you to restart when it is ready\./);
  assert.match(mainSource, /if \(!ok\) return;\n\s+let downloaded = 0;/);
  assert.match(mainSource, /message: error\.message \|\| "Update install failed\.",/);
  assert.match(mainSource, /desktopUpdate\.status === "available" && <Button type="button" icon="download" kind="primary" onClick=\{desktopUpdate\.installUpdate\} title="Install the signed desktop update">Install<\/Button>/);
  assert.match(mainSource, /desktopUpdate\.status === "installed" && <Button type="button" icon="restart" kind="primary" onClick=\{desktopUpdate\.restartApp\} title="Restart Pillar Time to finish updating">Restart<\/Button>/);
  assert.doesNotMatch(mainSource, /message: error\.message,\n\s+progress: "",\n\s+lastError: error\.message \|\| "Update install failed"/);
});

test("Connector picker sends ElevenLabs users to audio settings", () => {
  assert.match(mainSource, /const openAudioBriefSettings = \(\) => \{/);
  assert.match(mainSource, /document\.getElementById\("audio-briefs-settings"\)\?\.scrollIntoView\(\{ behavior: "smooth", block: "start" \}\)/);
  assert.match(mainSource, /<section className="panel connector-card" id="audio-briefs-settings">\s*<div className="connector-head">\s*<div className="connector-title"><span className="connector-icon blue"><Icon name="volume" \/><\/span><div><h2>Audio Briefs<\/h2>/);
  assert.match(mainSource, /<button type="button" onClick=\{openAudioBriefSettings\}><Icon name="volume" \/><strong>ElevenLabs audio<\/strong><span>Jump to the Audio Briefs settings below\.<\/span><\/button>/);
  assert.doesNotMatch(mainSource, /<button type="button" onClick=\{\(\) => setConnectorModal\(false\)\}><Icon name="volume" \/><strong>ElevenLabs audio<\/strong><span>Use the Audio Briefs settings below\.<\/span><\/button>/);
});

test("Audio setup disabled buttons explain the required next step", () => {
  assert.match(mainSource, /const detectVoicesDisabledReason = busy\n\s+\? "Audio setup is busy"\n\s+: !apiKey && !state\.tts\?\.apiKeySaved\n\s+\? "Paste an ElevenLabs API key first"\n\s+: "";/);
  assert.match(mainSource, /const previewDisabledReason = busy\n\s+\? "Audio setup is busy"\n\s+: !voiceId\n\s+\? "Choose or detect a voice first"\n\s+: "";/);
  assert.match(mainSource, /const saveAudioDisabledReason = busy\n\s+\? "Audio setup is busy"\n\s+: !voiceId && !apiKey && !state\.tts\?\.apiKeySaved\n\s+\? "Paste an API key or choose a voice before saving"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!detectVoicesDisabledReason\} title=\{detectVoicesDisabledReason \|\| "Detect ElevenLabs voices"\}/);
  assert.match(mainSource, /disabled=\{!!previewDisabledReason\} title=\{previewDisabledReason \|\| "Play audio preview"\}/);
  assert.match(mainSource, /disabled=\{!!saveAudioDisabledReason\} title=\{saveAudioDisabledReason \|\| "Save audio settings"\}/);
});

test("Audio setup failures have fallback recovery messages", () => {
  assert.match(mainSource, /setMessage\(error\.message \|\| "Could not detect ElevenLabs voices\."\);/);
  assert.match(mainSource, /setMessage\(error\.message \|\| "Could not play audio preview\."\);/);
  assert.match(mainSource, /setMessage\(error\.message \|\| "Could not save audio settings\."\);/);
});

test("Connector picker exposes source management instead of stale hidden-source copy", () => {
  assert.match(mainSource, /<button type="button" onClick=\{\(\) => \{ setConnectorModal\(false\); location\.hash = "sources"; \}\}><Icon name="sources" \/><strong>Manage sources<\/strong><span>Add, pause, resume, or delete monitored feeds and searches\.<\/span><\/button>/);
  assert.match(mainSource, /Source management is available from Context &gt; Sources\./);
  assert.doesNotMatch(mainSource, /Source management is not exposed in this build\./);
});

test("Local dependency installers ask for consent before starting", () => {
  const ffmpegConsent = /Install FFmpeg with Homebrew now\? Pillar Time will run a local Homebrew install so podcast audio can be processed\./g;
  const whisperConsent = /Download the local Whisper model now\? This stores the speech-to-text model on this Mac for voice input and transcription\./g;
  assert.equal([...mainSource.matchAll(ffmpegConsent)].length, 2);
  assert.equal([...mainSource.matchAll(whisperConsent)].length, 2);
  assert.match(mainSource, /const ok = window\.confirm\("Install FFmpeg with Homebrew now\? Pillar Time will run a local Homebrew install so podcast audio can be processed\."\);\n\s+if \(!ok\) return;\n\s+setFfmpegBusy\(true\);/);
  assert.match(mainSource, /const ok = window\.confirm\("Download the local Whisper model now\? This stores the speech-to-text model on this Mac for voice input and transcription\."\);\n\s+if \(!ok\) return;\n\s+setSttBusy\(true\);/);
  assert.match(mainSource, /const ok = window\.confirm\("Download the local Whisper model now\? This stores the speech-to-text model on this Mac for voice input and transcription\."\);\n\s+if \(!ok\) return;\n\s+setSettingsSttBusy\(true\);/);
});

test("Settings onboarding reset exposes success and failure feedback", () => {
  assert.match(mainSource, /const \[settingsMessage, setSettingsMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const reopenOnboarding = async \(\) => \{/);
  assert.match(mainSource, /const result = await api\("\/api\/onboarding\/reset", \{ method: "POST", body: JSON\.stringify\(\{\}\) \}\);/);
  assert.match(mainSource, /onReopenOnboarding\?\.\(result\.state \|\| result\);/);
  assert.match(mainSource, /const \[forceOnboarding, setForceOnboarding\] = React\.useState\(false\);/);
  assert.match(mainSource, /const \{ state, setState, error, mutate, refresh \} = useConsoleState\(\);/);
  assert.match(mainSource, /onReopenOnboarding=\{\(nextState\) => \{ if \(nextState\) setState\(nextState\); setForceOnboarding\(true\); \}\}/);
  assert.match(mainSource, /if \(forceOnboarding \|\| !state\.onboarding\?\.completed\) return <Onboarding state=\{state\} mutate=\{mutate\} refresh=\{refresh\} \/>;/);
  assert.match(mainSource, /setSettingsMessage\("First-run onboarding reopened\."\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setSettingsMessage\(error\.message \|\| "Could not reopen onboarding\."\);/);
  assert.match(mainSource, /\{settingsMessage && <p className=\{settingsMessage\.includes\("Could not"\) \? "warn-text" : "ok-text"\}>\{settingsMessage\}<\/p>\}/);
});

test("Help menu opens Pillar Time feedback widget without a floating button", () => {
  assert.match(mainSource, /import FeedbackWidget from "\.\/FeedbackWidget\.jsx";/);
  assert.match(mainSource, /feedback: MessageCircle/);
  assert.match(mainSource, /const \[feedbackOpenSignal, setFeedbackOpenSignal\] = React\.useState\(0\);/);
  assert.match(mainSource, /<Button type="button" role="menuitem" icon="feedback" onClick=\{\(\) => \{ setHelpOpen\(false\); setFeedbackOpenSignal\(\(current\) => current \+ 1\); \}\}>Send Feedback<\/Button>/);
  assert.match(mainSource, /<FeedbackWidget route=\{route\} appVersion=\{desktopUpdate\?\.version \|\| ""\} openSignal=\{feedbackOpenSignal\} \/>/);
  assert.match(feedbackWidgetSource, /product: "pillar-time"/);
  assert.match(feedbackWidgetSource, /Report a bug, request a feature, or share what would make Pillar Time better\./);
  assert.match(feedbackWidgetSource, /const maxScreenshotBytes = 5 \* 1024 \* 1024;/);
  assert.match(feedbackWidgetSource, /Screenshot must be 5 MB or smaller\./);
  assert.match(feedbackWidgetSource, /accept="image\/png,image\/jpeg,image\/webp"/);
  assert.doesNotMatch(feedbackWidgetSource, /feedback-fab/);
  assert.doesNotMatch(stylesSource, /\.feedback-fab/);
  assert.match(stylesSource, /\.feedback-modal/);
  assert.match(stylesSource, /\.help-feedback-actions/);
});

test("Feedback client posts to the shared feedback server with env overrides", () => {
  assert.match(feedbackClientSource, /const defaultFeedbackApiBase = "https:\/\/project-cw1bz\.vercel\.app";/);
  assert.match(feedbackClientSource, /import\.meta\.env\.VITE_PILLAR_FEEDBACK_API_BASE/);
  assert.match(feedbackClientSource, /import\.meta\.env\.VITE_PRISM_FEEDBACK_API_BASE/);
  assert.match(feedbackClientSource, /fetch\(`\$\{feedbackApiBase\(\)\}\/api\/feedback`, \{/);
  assert.match(feedbackClientSource, /body: JSON\.stringify\(payload\)/);
});

test("Google Calendar modal warns before discarding unsaved calendar selections", () => {
  assert.match(mainSource, /const closeGoogleCalendarModal = \(\) => \{\n\s+if \(googleCalendarSelectionDirty\) \{/);
  assert.match(mainSource, /Discard unsaved Google Calendar selection changes\? Your daily planning inputs will keep using the previously saved calendars\./);
  assert.match(mainSource, /if \(!ok\) return;\n\s+\}\n\s+setGoogleCalendarSelection\(state\.connectors\?\.googleCalendar\?\.selectedCalendarIds \|\| \["primary"\]\);/);
  assert.match(mainSource, /onMouseDown=\{\(event\) => \{ if \(event\.target === event\.currentTarget\) closeGoogleCalendarModal\(\); \}\}/);
  assert.match(mainSource, /aria-label="Close Google Calendar setup" onClick=\{closeGoogleCalendarModal\} autoFocus/);
  assert.match(mainSource, /<Button type="button" onClick=\{closeGoogleCalendarModal\}>Cancel<\/Button>/);
});

test("Google Calendar selection explains why the final selected calendar cannot be removed", () => {
  assert.match(mainSource, /if \(!next\.length\) \{\n\s+setGoogleCalendarMessage\("Keep at least one calendar selected for daily planning\."\);\n\s+return current;\n\s+\}/);
  assert.match(mainSource, /setGoogleCalendarSelectionDirty\(true\);\n\s+setGoogleCalendarMessage\(""\);\n\s+return next;/);
  assert.match(mainSource, /setGoogleCalendarSelectionDirty\(true\);\n\s+setGoogleCalendarMessage\(""\);\n\s+return \[\.\.\.current, calendarId\];/);
  assert.doesNotMatch(mainSource, /const toggleGoogleCalendar = \(calendarId\) => \{\n\s+setGoogleCalendarSelectionDirty\(true\);\n\s+setGoogleCalendarSelection/);
});

test("Google Calendar disconnect failures stay visible in the connector modal", () => {
  assert.match(mainSource, /const disconnectGoogleCalendar = async \(\) => \{\n\s+if \(!window\.confirm\("Disconnect Google Calendar\? Availability will remain unknown until you reconnect\."\)\) return;\n\s+setGoogleCalendarMessage\(""\);\n\s+try \{\n\s+await mutate\("\/api\/google-calendar\/disconnect", \{\}, "POST"\);/);
  assert.match(mainSource, /setGoogleCalendarMessage\("Google Calendar disconnected\."\);\n\s+\} catch \(error\) \{\n\s+setGoogleCalendarMessage\(error\.message \|\| "Could not disconnect Google Calendar\."\);/);
  assert.doesNotMatch(mainSource, /setGoogleCalendarMessage\(""\);\n\s+await mutate\("\/api\/google-calendar\/disconnect", \{\}, "POST"\);\n\s+setGoogleCalendarSelection\(\["primary"\]\);/);
});

test("Google Calendar setup actions have fallback failure messages", () => {
  assert.match(mainSource, /setGoogleCalendarMessage\(error\.message \|\| "Could not start Google Calendar connection\."\);/);
  assert.match(mainSource, /setGoogleCalendarMessage\(error\.message \|\| "Google Calendar test failed\."\);/);
  assert.match(mainSource, /setGoogleCalendarMessage\(error\.message \|\| "Could not refresh Google Calendar list\."\);/);
  assert.match(mainSource, /setGoogleCalendarMessage\(error\.message \|\| "Could not save Google Calendar selection\."\);/);
  assert.doesNotMatch(mainSource, /setGoogleCalendarMessage\(error\.message\);\n\s+await refresh\(\);/);
});

test("Google Calendar setup test action explains missing connection", () => {
  assert.match(mainSource, /const settingsGoogleCalendarTestDisabledReason = !googleCalendarConnected\n\s+\? "Connect Google Calendar before testing"\n\s+: "";/);
  assert.match(mainSource, /const settingsGoogleCalendarSaveDisabledReason = !googleCalendarSelectionDirty\n\s+\? "Change selected calendars before saving"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsGoogleCalendarSaveDisabledReason\} title=\{settingsGoogleCalendarSaveDisabledReason \|\| "Save selected calendars"\}>Save calendars<\/Button>/);
  assert.match(mainSource, /disabled=\{!!settingsGoogleCalendarTestDisabledReason\} title=\{settingsGoogleCalendarTestDisabledReason \|\| "Test Google Calendar"\}>Test<\/Button>/);
});

test("Google Calendar setup status copy matches connection state", () => {
  assert.match(mainSource, /const googleCalendarStatusMessage = googleCalendarConnected\n\s+\? "Choose the calendars to check, then save any selection changes\."\n\s+: "Connect Google, then choose which calendars should feed your daily brief\.";/);
  assert.doesNotMatch(mainSource, /googleCalendarNeedsWriteReconnect|Read\/write access is connected/);
  assert.match(mainSource, /\{state\.connectors\?\.googleCalendar\?\.lastError \|\| googleCalendarMessage \|\| googleCalendarStatusMessage\}/);
  assert.doesNotMatch(mainSource, /\|\| "Connect Google, then choose which calendars should feed your daily brief\."\}<\/span>/);
});

test("Linear setup warns before discarding unsaved connector edits", () => {
  assert.match(mainSource, /const closeLinearModal = \(\) => \{/);
  assert.match(mainSource, /const hasUnsavedLinearChanges = !!linearConnector\.apiKey \|\| linearConnector\.enabled !== savedEnabled;/);
  assert.match(mainSource, /Discard unsaved Linear connector changes\? Your API key text and enable setting will not be saved\./);
  assert.match(mainSource, /setLinearConnector\(\{ enabled: savedEnabled, apiKey: "" \}\);\n\s+setLinearModal\(false\);\n\s+return true;/);
  assert.match(mainSource, /onMouseDown=\{\(event\) => \{ if \(event\.target === event\.currentTarget\) closeLinearModal\(\); \}\}/);
  assert.match(mainSource, /aria-label="Close Linear setup" onClick=\{closeLinearModal\}/);
  assert.match(mainSource, /<Button type="button" onClick=\{closeLinearModal\}>Cancel<\/Button>/);
  assert.match(mainSource, /onClick=\{\(\) => \{ if \(closeLinearModal\(\)\) location\.hash = "linear"; \}\}/);
  assert.doesNotMatch(mainSource, /aria-label="Close Linear setup" onClick=\{\(\) => setLinearModal\(false\)\}/);
});

test("Settings Linear setup actions explain missing credentials", () => {
  assert.match(mainSource, /const settingsLinearTestDisabledReason = !linearConnector\.apiKey && state\.connectors\?\.linear\?\.credentialStatus === "missing"\n\s+\? "Paste a Linear API key before testing"\n\s+: "";/);
  assert.match(mainSource, /const settingsLinearSaveDisabledReason = !linearConnector\.apiKey && !state\.connectors\?\.linear\?\.apiKeySaved && state\.connectors\?\.linear\?\.credentialStatus !== "env"\n\s+\? "Paste a Linear API key before saving, or leave Linear disabled"\n\s+: "";/);
  assert.match(mainSource, /const settingsLinearOpenDisabledReason = !linearConnected\n\s+\? "Connect Linear before opening issues"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsLinearTestDisabledReason\} title=\{settingsLinearTestDisabledReason \|\| "Test Linear API key"\}>Test<\/Button>/);
  assert.match(mainSource, /disabled=\{!!settingsLinearSaveDisabledReason\} title=\{settingsLinearSaveDisabledReason \|\| "Save Linear connector"\}>Save<\/Button>/);
  assert.match(mainSource, /disabled=\{!!settingsLinearOpenDisabledReason\} title=\{settingsLinearOpenDisabledReason \|\| "Open Linear issues"\}>Open Linear<\/Button>/);
});

test("Settings Linear disable confirms and reports success as non-warning", () => {
  assert.match(mainSource, /const disableLinearConnector = async \(\) => \{\n\s+if \(!window\.confirm\("Disable Linear connector\? Pillar Time will stop refreshing Linear issues and cannot include current Linear work in day planning until you re-enable it\."\)\) return;/);
  assert.match(mainSource, /await mutate\("\/api\/connectors\/linear", \{ enabled: false \}, "PATCH"\);\n\s+setLinearMessage\("Linear connector disabled\."\);/);
  assert.match(mainSource, /\{linearMessage && <p className=\{linearMessage\.includes\("ready"\) \|\| linearMessage\.includes\("enabled"\) \|\| linearMessage\.includes\("disabled"\) \? "ok-text" : "warn-text"\}>\{linearMessage\}<\/p>\}/);
});

test("X and Reddit setup warn before discarding unsaved credentials", () => {
  assert.match(mainSource, /const closeXModal = \(\) => \{/);
  assert.match(mainSource, /Discard unsaved X API token\? The pasted bearer token will not be saved\./);
  assert.match(mainSource, /setXConnector\(\{ enabled: true, apiKey: "" \}\);\n\s+setXMessage\(""\);\n\s+setXModal\(false\);\n\s+return true;/);
  assert.match(mainSource, /aria-label="Close X API setup" onClick=\{closeXModal\}/);
  assert.match(mainSource, /<Button type="button" onClick=\{closeXModal\}>Cancel<\/Button>/);
  assert.match(mainSource, /const closeRedditModal = \(\) => \{/);
  assert.match(mainSource, /const hasUnsavedRedditChanges = !!redditConnector\.clientId/);
  assert.match(mainSource, /Discard unsaved Reddit OAuth changes\? Client credentials and grant-type edits will not be saved\./);
  assert.match(mainSource, /setRedditConnector\(\{ enabled: true, clientId: "", clientSecret: "", grantType: savedGrantType, deviceId: "DO_NOT_TRACK_THIS_DEVICE" \}\);/);
  assert.match(mainSource, /aria-label="Close Reddit setup" onClick=\{closeRedditModal\}/);
  assert.match(mainSource, /<Button type="button" onClick=\{closeRedditModal\}>Cancel<\/Button>/);
  assert.doesNotMatch(mainSource, /aria-label="Close X API setup" onClick=\{\(\) => setXModal\(false\)\}/);
  assert.doesNotMatch(mainSource, /aria-label="Close Reddit setup" onClick=\{\(\) => setRedditModal\(false\)\}/);
});

test("Model and Telegram setup warn before discarding unsaved credentials", () => {
  assert.match(mainSource, /const closeModelProviderSetup = \(\) => \{/);
  assert.match(mainSource, /Discard unsaved model provider changes\? API key text, model choice, and Base URL edits will not be saved\./);
  assert.match(mainSource, /setDetectError\(""\);\n\s+setEditingProvider\(""\);\n\s+return true;/);
  assert.match(mainSource, /aria-label="Close model provider setup" onClick=\{closeModelProviderSetup\}/);
  assert.match(mainSource, /<Button type="button" onClick=\{closeModelProviderSetup\}>Cancel<\/Button>/);
  assert.match(mainSource, /const closeTelegramModal = \(\) => \{/);
  assert.match(mainSource, /const savedTelegramForm = \{ enabled: state\.telegram\.enabled, botToken: state\.telegram\.botToken, chatId: state\.telegram\.chatId, allowedUsers: state\.telegram\.allowedUsers\.join\(", "\) \};/);
  assert.match(mainSource, /Discard unsaved Telegram setup changes\? Bot token, chat ID, and allowed-user edits will not be saved\./);
  assert.match(mainSource, /setTelegramForm\(savedTelegramForm\);\n\s+setTelegramSetupMessage\(""\);\n\s+setTelegramModal\(false\);\n\s+return true;/);
  assert.match(mainSource, /aria-label="Close Telegram setup" onClick=\{closeTelegramModal\}/);
  assert.match(mainSource, /<Button type="button" onClick=\{closeTelegramModal\}>Cancel<\/Button>/);
  assert.doesNotMatch(mainSource, /aria-label="Close model provider setup" onClick=\{\(\) => setEditingProvider\(""\)\}/);
  assert.doesNotMatch(mainSource, /aria-label="Close Telegram setup" onClick=\{\(\) => setTelegramModal\(false\)\}/);
});

test("Settings credential save failures stay visible in the setup modal", () => {
  assert.match(mainSource, /const \[telegramSetupMessage, setTelegramSetupMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const \[xMessage, setXMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const saveModel = async \(e\) => \{\n\s+e\.preventDefault\(\);\n\s+setDetectError\(""\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setDetectError\(error\.message \|\| "Could not save model provider\."\);/);
  assert.match(mainSource, /const settingsModelSaveDisabledReason = !String\(model\.model \|\| ""\)\.trim\(\)\n\s+\? "Enter or detect a model name before saving"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsModelSaveDisabledReason\} title=\{settingsModelSaveDisabledReason \|\| "Save model provider"\}>Save provider<\/Button>/);
  assert.match(mainSource, /const saveXConnector = async \(e\) => \{\n\s+e\.preventDefault\(\);\n\s+setXMessage\(""\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setXMessage\(error\.message \|\| "Could not save X API token\."\);/);
  assert.match(mainSource, /\{xMessage && <p className="warn-text">\{xMessage\}<\/p>\}/);
  assert.match(mainSource, /const settingsXSaveDisabledReason = !xConnector\.apiKey && !state\.connectors\?\.x\?\.apiKeySaved\n\s+\? "Paste an X bearer token before saving"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsXSaveDisabledReason\} title=\{settingsXSaveDisabledReason \|\| "Save X API token"\}/);
  assert.match(mainSource, /const saveTelegram = async \(e\) => \{\n\s+e\.preventDefault\(\);\n\s+setTelegramSetupMessage\(""\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setTelegramSetupMessage\(error\.message \|\| "Could not save Telegram settings\."\);/);
  assert.match(mainSource, /\{telegramSetupMessage && <p className="warn-text">\{telegramSetupMessage\}<\/p>\}/);
  assert.match(mainSource, /const settingsTelegramSaveDisabledReason = !String\(telegramForm\.botToken \|\| ""\)\.trim\(\)\n\s+\? "Paste a Telegram bot token before saving"\n\s+: !String\(telegramForm\.chatId \|\| ""\)\.trim\(\)\n\s+\? "Add a Telegram chat ID before saving"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsTelegramSaveDisabledReason\} title=\{settingsTelegramSaveDisabledReason \|\| "Save Telegram settings"\}/);
  assert.match(mainSource, /const settingsRedditClientDisabledReason = !redditConnector\.clientId && !state\.connectors\?\.reddit\?\.apiKeySaved\n\s+\? "Paste a Reddit client ID before testing or saving"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsRedditClientDisabledReason\} title=\{settingsRedditClientDisabledReason \|\| "Test Reddit OAuth"\}/);
  assert.match(mainSource, /disabled=\{!!settingsRedditClientDisabledReason\} title=\{settingsRedditClientDisabledReason \|\| "Save Reddit OAuth"\}/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/model", \{ \.\.\.model, enabled: true \}, "PATCH"\)\.then\(\(\) => setEditingProvider\(""\)\)/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/connectors\/x", \{ \.\.\.xConnector, enabled: true \}, "PATCH"\)\.then\(\(\) => setXModal\(false\)\)/);
  assert.doesNotMatch(mainSource, /mutate\("\/api\/telegram", \{ \.\.\.telegramForm, enabled: true, allowedUsers:[\s\S]*?\.then\(\(\) => setTelegramModal\(false\)\)/);
});

test("Telegram command tool exposes success and failure feedback", () => {
  assert.match(mainSource, /const runCmd = async \(\) => \{\n\s+if \(!window\.confirm\(`Run Telegram command "\$\{cmd\}" now\? This records the result locally\. Calendar commands cannot book events\.`\)\) return;\n\s+setTelegramMessage\(""\);\n\s+setResult\(""\);\n\s+try \{\n\s+const r = await mutate\("\/api\/telegram\/commands", \{ command: cmd \}\);\n\s+setResult\(r\.result\);\n\s+setTelegramMessage\(`\$\{cmd\} command completed\.`\);/);
  assert.match(mainSource, /catch \(error\) \{\n\s+setTelegramMessage\(error\.message \|\| "Could not run Telegram command\."\);/);
  assert.match(mainSource, /setTelegramMessage\(error\.message \|\| "Could not save Telegram settings\."\);/);
  assert.match(mainSource, /setTelegramMessage\(error\.message \|\| "Could not send Telegram test\."\);/);
  assert.match(mainSource, /const telegramCommandDisabledReason = !cmd\n\s+\? "No Telegram command selected"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!telegramCommandDisabledReason\} title=\{telegramCommandDisabledReason \|\| "Run selected Telegram command"\}/);
  assert.doesNotMatch(mainSource, /const runCmd = async \(\) => \{ const r = await mutate\("\/api\/telegram\/commands", \{ command: cmd \}\); setResult\(r\.result\); \};/);
});

test("Telegram page advanced actions explain missing credentials", () => {
  assert.match(mainSource, /const telegramSaveDisabledReason = form\.enabled && !String\(form\.botToken \|\| ""\)\.trim\(\)\n\s+\? "Paste a Telegram bot token before saving"\n\s+: form\.enabled && !String\(form\.chatId \|\| ""\)\.trim\(\)\n\s+\? "Add a Telegram chat ID before saving"\n\s+: "";/);
  assert.match(mainSource, /const telegramTestDisabledReason = !state\.telegram\.enabled \|\| !state\.telegram\.botToken \|\| !state\.telegram\.chatId\n\s+\? "Save Telegram bot token and chat ID before sending a test"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!telegramSaveDisabledReason\} title=\{telegramSaveDisabledReason \|\| "Save Telegram Settings"\}>Save Telegram Settings<\/Button>/);
  assert.match(mainSource, /disabled=\{!!telegramTestDisabledReason\} title=\{telegramTestDisabledReason \|\| "Send Telegram test"\}>Send Test<\/Button>/);
});

test("Backend connection errors offer retry and clear after recovery", () => {
  assert.match(mainSource, /setState\(\{ \.\.\.nextState, runtime: \{ \.\.\.\(nextState\.runtime \|\| \{\}\), ffmpeg: ffmpegRuntime\.ffmpeg, stt: sttRuntime\.stt \} \}\);\n\s+setError\(""\);/);
  assert.match(mainSource, /catch \{\n\s+if \(sequence < requests\.current\.applied\) return;\n\s+requests\.current\.applied = sequence;\n\s+setState\(nextState\);\n\s+setError\(""\);/);
  assert.match(mainSource, /if \(error\) return <div className="boot boot-error" role="alert" aria-live="assertive">/);
  assert.match(mainSource, /Pillar Time could not reach its local backend\./);
  assert.match(mainSource, /<button type="button" onClick=\{refresh\} title="Retry local backend connection">Retry connection<\/button>/);
  assert.doesNotMatch(mainSource, /API error: \{error\}/);
});

test("Initial boot loading state explains local startup", () => {
  assert.match(mainSource, /if \(!state\) return <div className="boot" role="status" aria-live="polite">/);
  assert.match(mainSource, /Starting Pillar Time\.\.\./);
  assert.match(mainSource, /Loading the local backend and your local workspace data\. This can take a moment after install or update\./);
  assert.doesNotMatch(mainSource, /if \(!state\) return <div className="boot">Loading Pillar Time\.\.\.<\/div>;/);
});

test("Onboarding exit actions surface failures instead of failing silently", () => {
  assert.match(mainSource, /const \[onboardingActionMessage, setOnboardingActionMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /const hasUnsavedOnboardingInput = !!starterCommitment\.trim\(\)\n\s+\|\| !!model\.apiKey\.trim\(\)\n\s+\|\| !!linearConnector\.apiKey\.trim\(\)\n\s+\|\| !!xConnector\.apiKey\.trim\(\)\n\s+\|\| !!perspectivePrompt\.trim\(\)/);
  assert.match(mainSource, /if \(hasUnsavedOnboardingInput\) \{\n\s+const leave = window\.confirm\("Leave onboarding with unsaved setup input\? Typed profile notes, commitments, prompts, or connector keys will not be saved\."\);/);
  assert.match(mainSource, /setOnboardingActionMessage\(error\.message \|\| "Could not finish onboarding\. Try again or finish later\."\);/);
  assert.match(mainSource, /setOnboardingActionMessage\(error\.message \|\| "Could not leave onboarding yet\. Check the local backend and try again\."\);/);
  assert.match(mainSource, /\{onboardingActionMessage && <p className="warn-text onboarding-action-message">\{onboardingActionMessage\}<\/p>\}/);
  assert.doesNotMatch(mainSource, /const skipOnboarding = async \(\) => \{\n\s+await mutate\("\/api\/onboarding\/skip", \{\}\);\n\s+\};/);
  assert.doesNotMatch(mainSource, /catch \(error\) \{\n\s+setSourceMessage\(error\.message\);\n\s+\}\n\s+\};\n\s+const skipOnboarding/);
});

test("Telegram delivery timeouts are treated as pending acknowledgement, not failed runs", () => {
  assert.match(serverSource, /function telegramDeliveryStatus/);
  assert.match(serverSource, /async function deliverBriefToTelegramWithSoftTimeout/);
  assert.match(serverSource, /pendingAck: true/);
  assert.match(serverSource, /telegram\.delivery_ack_pending/);
  assert.match(serverSource, /telegram\.delivery_late_ack/);
  assert.match(serverSource, /updateWorkflowTelegramDelivery/);
  assert.match(mainSource, /function briefDeliveryBadge/);
  assert.match(mainSource, /function briefCompletionCopy/);
  assert.match(mainSource, /Check Telegram/);
  assert.match(mainSource, /Brief saved\. Check Telegram\./);
  assert.match(mainSource, /Check Telegram before sending it again\./);
  assert.match(mainSource, /Telegram delivery acknowledgement timed out/);
  assert.doesNotMatch(serverSource, /promiseWithTimeout\(deliverBriefToTelegram\(\{ runId, artifact \}\), 45000, "Telegram delivery timed out after 45 seconds"\)/);
});

test("External setup links surface a copyable fallback when the browser cannot open", () => {
  assert.match(mainSource, /window\.dispatchEvent\(new CustomEvent\("pillar-time:external-link-fallback"/);
  assert.match(mainSource, /const popup = window\.open\(target \|\| url, "_blank", "noopener,noreferrer"\);/);
  assert.match(mainSource, /if \(!popup\) showFallback\(\);/);
  assert.match(mainSource, /const \[externalLinkNotice, setExternalLinkNotice\] = React\.useState\(""\);/);
  assert.match(mainSource, /const \[externalLinkCopyMessage, setExternalLinkCopyMessage\] = React\.useState\(""\);/);
  assert.match(mainSource, /window\.addEventListener\("pillar-time:external-link-fallback", onExternalLinkFallback\);/);
  assert.match(mainSource, /const copyExternalLinkNotice = async \(\) => \{/);
  assert.match(mainSource, /await navigator\.clipboard\.writeText\(externalLinkNotice\);/);
  assert.match(mainSource, /setExternalLinkCopyMessage\("URL copied\."\);/);
  assert.match(mainSource, /Could not copy automatically\. Select the URL text and copy it manually\./);
  assert.match(mainSource, /Copy this URL and paste it into your browser: \{externalLinkNotice\}/);
  assert.match(mainSource, />Copy URL<\/Button>/);
  assert.match(mainSource, /setExternalLinkNotice\(""\); setExternalLinkCopyMessage\(""\);/);
});

test("Onboarding perspective disabled actions explain the next step", () => {
  assert.match(mainSource, /const perspectivePromptTooShort = perspectivePrompt\.trim\(\)\.length < 8;/);
  assert.match(mainSource, /const generatePerspectivesDisabledReason = generatingPerspectives\n\s+\? "Perspective lenses are already being generated"\n\s+: perspectivePromptTooShort\n\s+\? "Describe the perspectives you want in at least 8 characters"\n\s+: "";/);
  assert.match(mainSource, /const savePerspectivesDisabledReason = generatingPerspectives\n\s+\? "Wait for perspective generation to finish"\n\s+: !perspectiveDrafts\.length\n\s+\? "Generate or add perspective lenses first"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!generatePerspectivesDisabledReason\} title=\{generatePerspectivesDisabledReason \|\| "Generate perspective lenses"\}/);
  assert.match(mainSource, /disabled=\{!!savePerspectivesDisabledReason\} title=\{savePerspectivesDisabledReason \|\| "Save perspective lenses and continue"\}/);
});

test("Onboarding model setup disabled actions and save failures explain recovery", () => {
  assert.match(mainSource, /const validateModelDisabledReason = detecting\n\s+\? "Model validation is already running"\n\s+: "";/);
  assert.match(mainSource, /const saveModelDisabledReason = !model\.model\.trim\(\)\n\s+\? "Enter or detect a model name before saving"\n\s+: "";/);
  assert.match(mainSource, /setModelMessage\(error\.message \|\| "Could not detect models for this provider\."\);/);
  assert.match(mainSource, /setModelMessage\(error\.message \|\| "Could not save model settings\."\);/);
  assert.match(mainSource, /disabled=\{!!validateModelDisabledReason\} title=\{validateModelDisabledReason \|\| "Validate model API key"\}/);
  assert.match(mainSource, /disabled=\{!!saveModelDisabledReason\} title=\{saveModelDisabledReason \|\| "Save model settings"\}/);
});

test("Brief reader audio disabled actions explain setup and busy states", () => {
  assert.match(mainSource, /const briefAudioDisabledReason = audioBusy\n\s+\? "Audio generation is already running"\n\s+: state\.tts\?\.status !== "ready"\n\s+\? "Set up ElevenLabs in Settings before playing briefs aloud"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!briefAudioDisabledReason\} title=\{briefAudioDisabledReason \|\| "Generate or play brief audio"\}/);
  assert.match(mainSource, /disabled=\{!!briefAudioDisabledReason\} title=\{briefAudioDisabledReason \|\| "Restart brief audio"\}/);
  assert.doesNotMatch(mainSource, /disabled=\{audioBusy \|\| state\.tts\?\.status !== "ready"\}>/);
});

test("Perspective deliberation regeneration explains busy state", () => {
  assert.match(mainSource, /const regenerateDisabledReason = busy\n\s+\? "Perspective deliberation is already regenerating"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!regenerateDisabledReason\} title=\{regenerateDisabledReason \|\| "Regenerate deliberation"\}/);
});

test("Calendar history and changed or expired plans cannot trigger actions", () => {
  assert.match(mainSource, /calendarHistory\(a\) \? <span>History only<\/span> : a\.status/);
  assert.match(mainSource, /artifact\.planning\.revision !== time\.planningRevision/);
  assert.match(mainSource, /!\(expires > Date\.now\(\)\)/);
  assert.match(mainSource, /current && state === "current" \? \(artifact\.proposedCalendarBlocks/);
  const tiles = mainSource.slice(mainSource.indexOf("function ProposedCalendarTiles("), mainSource.indexOf("function Today("));
  assert.doesNotMatch(tiles, /mutate\(|\/api\/approvals|canExecute/);
});

test("Planner saves explicit goal order, numeric margins and revisions", () => {
  assert.match(mainSource, /workHours: \{ \.\.\.workHours, weekdays, goals: chosen, travelMinutes: Number\(workHours\.travelMinutes \?\? 0\), prepMinutes: Number\(workHours\.prepMinutes \?\? 0\) \}/);
  assert.match(mainSource, /meetingBufferMinutes: Number\(meetingBufferMinutes\)/);
  assert.match(mainSource, /draft\.updatedAt !== preferences\.updatedAt/);
  assert.match(mainSource, /goal, updatedAt: item\.updatedAt/);
  assert.match(mainSource, /estimateMinutes: Number\(standingRecurrence\.estimateMinutes\)/);
});

test("Model review is optional and consent is scoped to one request", () => {
  assert.equal(mainSource.match(/const \[reviewAI, setReviewAI\] = React\.useState\(false\)/g)?.length, 2);
  assert.equal(mainSource.match(/setReviewAI\(false\)/g)?.length, 2);
  assert.match(mainSource, /reviewAI === true \? \{ reviewAI: true \} : \{\}/);
  assert.match(mainSource, /if \(!confirmSetupReview\(true\)\) \{\n\s+setBriefDraft\(localBriefSetupDraft/);
  assert.match(mainSource, /if \(!confirmSetupReview\(\)\) return;/);
  assert.equal(mainSource.match(/JSON\.stringify\(\{ reviewAI: true, briefPrompt/g)?.length, 2);
  assert.match(mainSource, /setSuggestions\(nextSuggestions\);\n\s+setSelected\(new Set\(\)\);/);
  assert.match(mainSource, /Up to 3 model calls/);
  assert.match(mainSource, /Up to 12 model calls/);
});

test("Today view brief action explains empty first-run state", () => {
  assert.match(mainSource, /const viewBriefDisabledReason = latestArtifact \? "" : "Generate a day plan before viewing the brief";/);
  assert.match(mainSource, /disabled=\{!!viewBriefDisabledReason\} title=\{viewBriefDisabledReason \|\| "View the latest day-plan brief"\}>View Brief<\/Button>/);
  assert.doesNotMatch(mainSource, /disabled=\{!latestArtifact\}>View Brief<\/Button>/);
});

test("Generation actions explain and guard already-running workflows", () => {
  assert.match(mainSource, /const runInFlightRef = React\.useRef\(false\);/);
  assert.match(mainSource, /if \(runInFlightRef\.current\) \{\n\s+requestRoute\("generating"\);\n\s+return \{ run: null, skipped: true \};\n\s+\}\n\s+runInFlightRef\.current = true;/);
  assert.match(mainSource, /finally \{\n\s+runInFlightRef\.current = false;\n\s+\}/);
  assert.match(mainSource, /const workflowDisabledReason = runState\.status === "running" \? "A generation run is already in progress" : "";/);
  assert.match(mainSource, /function Today\(\{ state, mutate, runWorkflow, setRoute, workflowDisabledReason = "" \}\)/);
  assert.match(mainSource, /disabled=\{!!workflowDisabledReason\} title=\{workflowDisabledReason \|\| "Save pending Today input and generate a day plan"\}>Generate Day Plan<\/Button>/);
  assert.match(mainSource, /disabled=\{!!workflowDisabledReason\} title=\{workflowDisabledReason \|\| "Add context and regenerate the day plan"\}>Add Context & Regenerate<\/Button>/);
  assert.match(mainSource, /function Briefs\(\{ state, runWorkflow, refresh, workflowDisabledReason = "" \}\)/);
  assert.match(mainSource, /disabled=\{!!workflowDisabledReason\} title=\{workflowDisabledReason \|\| "Generate brief"\}>Generate brief<\/Button>/);
  assert.doesNotMatch(mainSource, /<Button icon="run" kind="accent" onClick=\{runWorkflow\}>Generate Day Plan<\/Button>/);
  assert.doesNotMatch(mainSource, /<Button icon="run" kind="accent" onClick=\{runWorkflow\}>Generate brief<\/Button>/);
});

test("Long-running generation and onboarding loading states are announced", () => {
  assert.match(mainSource, /<div className="generating-panel" role="status" aria-live="polite" aria-busy=\{status === "running"\}>/);
  assert.match(mainSource, /role="progressbar" aria-label=\{isExecutiveDay \? "Day plan generation progress" : "Brief generation progress"\} aria-valuemin="0" aria-valuemax="100" aria-valuenow=\{progress\}/);
  assert.match(mainSource, /function OnboardingLoading\(\{ title, body \}\) \{\n\s+return <div className="onboarding-loading-card" role="status" aria-live="polite" aria-busy="true">/);
  assert.match(mainSource, /<span className="onboarding-spinner" aria-hidden="true" \/>/);
  assert.doesNotMatch(mainSource, /<div className=\{`main-progress \$\{slowStep \? "working" : ""\}`\} aria-label="Brief generation progress">/);
  assert.doesNotMatch(mainSource, /<div className="onboarding-loading-card">\n\s+<span className="onboarding-spinner" \/>/);
});

test("Telegram pairing disabled action and polling errors explain recovery", () => {
  assert.match(mainSource, /setMessage\(error\.message \|\| "Could not check Telegram pairing status\."\);/);
  assert.match(mainSource, /const pairingDisabledReason = busy\n\s+\? "Telegram pairing is already checking"\n\s+: !botToken\.trim\(\)\n\s+\? "Paste a BotFather API token before creating a pairing link"\n\s+: "";/);
  assert.match(mainSource, /setMessage\(error\.message \|\| "Could not create Telegram pairing link\."\);/);
  assert.match(mainSource, /disabled=\{!!pairingDisabledReason\} title=\{pairingDisabledReason \|\| "Create Telegram pairing link"\}/);
  assert.doesNotMatch(mainSource, /disabled=\{busy \|\| !botToken\}>\{busy \? "Checking\.\.\." : "Create pairing link"\}/);
});

test("Local dependency setup controls explain busy states and fallback errors", () => {
  assert.match(mainSource, /const onboardingFfmpegDisabledReason = ffmpegBusy\n\s+\? "FFmpeg setup is already running"\n\s+: "";/);
  assert.match(mainSource, /const onboardingSttDisabledReason = sttBusy\n\s+\? "Speech-to-text setup is already running"\n\s+: "";/);
  assert.match(mainSource, /const settingsFfmpegDisabledReason = ffmpegBusy\n\s+\? "FFmpeg setup is already running"\n\s+: "";/);
  assert.match(mainSource, /const settingsSttDisabledReason = sttBusy\n\s+\? "Speech-to-text setup is already running"\n\s+: "";/);
  assert.match(mainSource, /setFfmpegMessage\(error\.message \|\| "Could not check FFmpeg\."\);/);
  assert.match(mainSource, /setFfmpegMessage\(error\.message \|\| "Could not install FFmpeg\."\);/);
  assert.match(mainSource, /setSttMessage\(error\.message \|\| "Could not check local Whisper\."\);/);
  assert.match(mainSource, /setSttMessage\(error\.message \|\| "Could not download Whisper model\."\);/);
  assert.match(mainSource, /setSettingsSttMessage\(error\.message \|\| "Could not check local Whisper\."\);/);
  assert.match(mainSource, /setSettingsSttMessage\(error\.message \|\| "Could not download Whisper model\."\);/);
  assert.match(mainSource, /disabled=\{!!onboardingFfmpegDisabledReason\} title=\{onboardingFfmpegDisabledReason \|\| "Re-check FFmpeg"\}/);
  assert.match(mainSource, /disabled=\{!!onboardingSttDisabledReason\} title=\{onboardingSttDisabledReason \|\| "Check local Whisper"\}/);
  assert.match(mainSource, /disabled=\{!!settingsFfmpegDisabledReason\} title=\{settingsFfmpegDisabledReason \|\| "Install FFmpeg"\}/);
  assert.match(mainSource, /disabled=\{!!settingsSttDisabledReason\} title=\{settingsSttDisabledReason \|\| "Download Whisper model"\}/);
  assert.doesNotMatch(mainSource, /disabled=\{ffmpegBusy\}>\{ffmpegBusy \? "Checking\.\.\." : "Re-check"\}/);
  assert.doesNotMatch(mainSource, /disabled=\{sttBusy\}>\{sttBusy \? "Downloading\.\.\." : "Download model"\}/);
});

test("Settings model detection disabled action explains busy state", () => {
  assert.match(mainSource, /setDetectError\(error\.message \|\| "Could not detect models for this provider\."\);/);
  assert.match(mainSource, /const settingsModelDetectDisabledReason = detecting\n\s+\? "Model detection is already running"\n\s+: "";/);
  assert.match(mainSource, /disabled=\{!!settingsModelDetectDisabledReason\} title=\{settingsModelDetectDisabledReason \|\| "Detect provider models"\}/);
  assert.doesNotMatch(mainSource, /disabled=\{detecting\}>\{detecting \? "Detecting\.\.\." : "Detect models"\}/);
});
