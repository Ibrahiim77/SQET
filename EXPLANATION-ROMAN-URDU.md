# 📝 Project Explanation in Roman Urdu (Professor Presentation Guide)

Professor ko project samjhane aur khud yaad rakhne ke liye yeh guide Roman Urdu mein banayi gayi hai. Isko read kar ke aap asani se demo de sakte hain.


## 🎯 1. Jira Kyun Use Kiya? (Jira ka Maqsad)
Jira humne **automated task tracking** aur **Agile development workflow** ko manage karne ke liye use kiya hai:
* **Automated Status Update:** Jab hum code ya tests chalate hain, humein manually Jira pe ja kar ticket ko "In Progress" ya "Done" nahi karna parta. Script khud status badal deti hai.
* **Auto Bug Reporting:** Agar software mein koi defect ya error aaye, to system khud Jira pe ja kar Bug ticket create kar deta hai, taaki developers ko pata chal sake ke kya kharab hua hai.
* **Traceability:** Har bug ticket original task (parent story) ke sath link ho jati hai, taaki pata chale kis task ki wajah se bug aayi.

---

## 🧪 2. Playwright Kya Hai Aur Iska Kya Kaam Hai?
Playwright ek **End-to-End (E2E) Testing Framework** hai:
* **Real User Simulation:** Yeh automatic browser open karta hai aur real user ki tarah clicks karta hai, forms fill karta hai, aur data check karta hai (jaise Employee ko create, edit aur delete karna).
* **Regression Testing:** Har change ke baad tests chalane se yeh confirm hota hai ke purana chalta hua code kharab to nahi hua.
* **Failure Capture:** Agar test fail ho, to Playwright us screen ka screenshot leta hai aur error console logs save karta hai taaki bug report kiye ja sakein.

---

## 💻 3. Jira aur Playwright ke Commands ki Detail

Aap jo commands run karte hain, unka back-end pe kya matlab hai:

### A. Individual Workflow Command
```bash
npx tsx scripts/workflow.ts TODO-5
```
* **Kya hota hai:** Yeh command Jira se `TODO-5` ticket ki details fetch karta hai.
* **Jira Status:** Ticket ko **Backlog** se utha kar **In Progress** kar deta hai.
* **Test:** Playwright tests run karta hai.
* **Result (Pass):** Agar saare tests pass ho jayein, to ticket ko **Done** status pe transition kar deta hai aur comment likhta hai.
* **Result (Fail):** Agar fail ho jaye, to retry karta hai aur end mein bug file karta hai.

---

### B. Jira Bug Reporting Command
```bash
npm run test:with-jira TODO-1
```
* **Kya hota hai:** Yeh automated test suite chalta hai. Agar koi test fail hota hai, to Jira par auto-ticket create karta hai.
* **Duplicate Prevention:** Yeh command pehle Jira par JQL (Jira Query Language) chala kar check karti hai ke pichle 24 ghante mein is fail test ki bug bani hai ya nahi. Agar pehle se bani ho, to naya ticket nahi banata (spam se bachne ke liye).
* **Linking:** Agar bug nayi hai, to use create kar ke `TODO-1` ticket ke sath link kar deta hai.

---

### C. Server Chalanay ki Command
```bash
npm run dev
```
* **Kya hota hai:** Yeh React frontend (Vite) aur Node/Express backend ko aapas mein concurrently (ek sath) chalata hai taaki local website open ho sake (**http://localhost:5173**).

---

### D. Automated Ticket Creation Command (Without Web UI)
```bash
npx tsx scripts/create-task.ts "Build Analytics Page" "Create dashboard for department stats" "Story"
```
* **Kya hota hai:** Agar aap Jira ki web interface par jaye bina programmatic tareeqe se ticket create karna chahte hain, to yeh script use hoti hai.
* **Arguments:** Summary (Title), Description, aur Issue Type (`Story`, `Task`, ya `Bug`) accept karta hai aur instant ticket create kar ke screen par new **Jira Key** (e.g. `TODO-6`) output kar deta hai.

