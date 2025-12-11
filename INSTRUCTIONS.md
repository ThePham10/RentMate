# RMIT COSC2101/COSC2732 – SEPT Team Project  
## Project Instructions (Updated)

## ⚠ IMPORTANT
- You must **not** make this repository public.  
- Do **not** share the project code outside the GitHub organization created for this course.

---

## 1. Environment Setup

Ensure your system has the following installed:

### Backend Requirements
- **Java 21** or higher  
- **Apache Maven**  
- IDE recommended: **IntelliJ IDEA**

### Frontend Requirements
- **Node.js 18+**  
- **npm** (bundled with Node.js)  
- IDE recommended: **VS Code**

---

## 2. Running the Application

This project consists of two separate applications:

- **Backend:** Spring Boot (Java) → `RentMate-BE` folder  
- **Frontend:** React + Vite + Tailwind → `RentMate-FE` folder  

Follow the instructions below depending on what you want to run.

---

## 2.1 Running the Backend (Spring Boot)

### Step 1: Navigate to backend directory
```shell
cd RentMate-BE
```

### Step 2: Run the Spring Boot server
```shell
./mvnw spring-boot:run
```

### Step 3: Open API documentation in your browser
Swagger UI is available at:
```shell
http://localhost:9090
```
## 2.2 Running the Frontend (React + Vite)
### Step 1: Navigate to frontend directory
```shell
cd RentMate-FE
```

### Step 2: Install dependencies (first-time setup)
```shell
npm install
```

### Step 3: Start the development server
```shell
npm run dev
```

### Step 4: Access the web app
Open your browser at:
```shell
http://localhost:5173
```

## 3. General Notes
- You may modify the provided starter code as needed.
- Ensure both backend and frontend build and run successfully before submission.
- Do not remove the pom.xml file from the backend project.
- All work must be committed to this repository following your team's Git workflow.