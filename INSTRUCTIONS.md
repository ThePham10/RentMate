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

---

## 3. Running with Docker (Deployment)

This project is containerized using Docker and Docker Compose, allowing you to run the entire application stack with a single command.

### Prerequisites
- **Docker** (version 20.10+)
- **Docker Compose** (version 2.0+)

### Step 1: Build and run all services
From the project root directory, run:
```shell
docker-compose up --build
```

This command will:
- Build Docker images for both backend and frontend
- Start both services in containers
- Set up networking between services automatically

### Step 2: Access the application

**Frontend (React + Vite):**
```
http://localhost:5173
```

**Backend API (Spring Boot + Swagger):**
```
http://localhost:9090
```

### Step 3: Stop the containers
To stop all running containers, press `Ctrl+C` in the terminal, or run:
```shell
docker-compose down
```

### Additional Docker Commands

**Run in detached mode (background):**
```shell
docker-compose up -d --build
```

**View logs:**
```shell
docker-compose logs -f
```

**Rebuild only (without starting):**
```shell
docker-compose build
```

**Remove containers and volumes:**
```shell
docker-compose down -v
```

---

## 4. General Notes
- You may modify the provided starter code as needed.
- Ensure both backend and frontend build and run successfully before submission.
- Do not remove the pom.xml file from the backend project.
- All work must be committed to this repository following your team's Git workflow.