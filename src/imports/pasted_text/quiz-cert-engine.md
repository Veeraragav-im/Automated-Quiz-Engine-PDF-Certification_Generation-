Act as an expert full-stack web developer and generate a **complete full-stack website project** titled **“Automated Quiz Engine with PDF Certification Generation.”**

The system must be fully functional and implemented using the following **technology stack**:

Frontend

* HTML5
* CSS3
* JavaScript (ES6)

Backend

* Node.js with Express

Database

* MySQL

PDF Generation

* Use a library such as **PDFKit or jsPDF** to generate certificates.

---

PROJECT OBJECTIVE

Build a web application where users can take quizzes online and receive an **automatically generated PDF certificate when they pass the quiz**.
The system must include a **quiz engine, admin panel, automatic certificate generation, and full admin control**.

---

FINAL SYSTEM REQUIREMENTS

The completed website must clearly include the following major components.

---

1. QUIZ SYSTEM

Implement a dynamic quiz system with the following functionality:

* Quiz questions must be stored in a MySQL database
* Questions must load dynamically from the database
* Support **multiple choice questions**
* Each question must contain:

  * Question text
  * Option A
  * Option B
  * Option C
  * Option D
  * Correct answer
* Display **one question at a time**
* Include a **quiz timer**
* Include a **progress indicator**
* Prevent users from seeing correct answers during the quiz
* Automatically **calculate the score after submission**
* Store quiz results in the database
* Display **pass or fail status**

Example passing rule:
Score ≥ 70% = PASS

---

2. ADMIN PANEL

Create a **separate admin login system**.

After login, the admin must access a **secure admin dashboard** with full system management features.

Admin interface must allow:

Quiz Management

* Create quizzes
* Edit quizzes
* Delete quizzes
* Set time limits
* Set passing percentages

Question Management

* Add questions
* Edit questions
* Delete questions

User Management

* View registered users
* Delete users
* View user activity

Result Monitoring

* View all quiz attempts
* View scores
* View pass/fail status

Certificate Management

* View all generated certificates
* Download certificates
* Regenerate certificates

---

3. AUTOMATIC PDF CERTIFICATE GENERATION

When a user **passes a quiz**, the system must automatically generate a **professional PDF certificate**.

The certificate must contain:

* User Name
* Quiz Title
* Score
* Completion Date
* Unique Certificate ID
* Signature placeholder
* Professional certificate layout and border

Users must be able to **download their certificate from their dashboard**.

---

4. FULL ADMIN CONTROL OVER EVERYTHING

Admin must have complete access to manage the entire system including:

* Create, edit, and delete quizzes
* Add, edit, and delete questions
* View and manage registered users
* Monitor all quiz results and scores
* View and manage generated certificates
* Access system statistics from the admin dashboard

Example statistics:

* Total users
* Total quizzes
* Total questions
* Total quiz attempts
* Total certificates issued

---

5. DATABASE DESIGN (MYSQL)

Generate SQL schema for the following tables:

admins

* id
* username
* password

users

* id
* name
* email
* password
* created_at

quizzes

* id
* title
* category
* time_limit
* pass_percentage

questions

* id
* quiz_id
* question
* option_a
* option_b
* option_c
* option_d
* correct_answer

results

* id
* user_id
* quiz_id
* score
* passed
* certificate_id
* attempt_date

certificates

* id
* certificate_id
* user_id
* quiz_id
* issued_date

---

6. WEBSITE PAGES

Create the following pages:

Public Pages

* Landing page
* User login
* User registration

User Pages

* User dashboard
* Quiz page
* Result page
* Certificate download page

Admin Pages

* Admin login
* Admin dashboard
* Manage users
* Manage quizzes
* Manage questions
* View results
* Certificate management

---

7. UI DESIGN REQUIREMENTS

Design a modern responsive interface including:

* Navigation bar
* Dashboard layout
* Quiz interface with timer
* Admin sidebar panel
* Card layout for quizzes
* Professional certificate design
* Mobile responsive layout

---

8. PROJECT STRUCTURE

Generate a clean folder structure such as:

/project

/public
index.html
login.html
register.html
dashboard.html
quiz.html
result.html
certificate.html
admin-login.html
admin-dashboard.html
styles.css
script.js

/server
server.js
routes.js
database.js
auth.js
certificate-generator.js

/certificates

package.json

---

9. SECURITY REQUIREMENTS

* Hash passwords using **bcrypt**
* Prevent SQL injection
* Validate user inputs
* Protect admin routes
* Maintain secure user sessions

---

10. OUTPUT REQUIREMENTS

Provide:

* Complete source code
* MySQL database schema
* Sample quiz data
* Example certificate template
* Instructions to run the project locally
