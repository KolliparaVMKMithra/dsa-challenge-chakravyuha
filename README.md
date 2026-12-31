# Chakravyuha Club

Amrita Amaravati's coding and DSA platform brings the club's projects, campus resources, challenges, attendance and events together. Students can search problems, submit LeetCode solution links, record CodeChef participation, review progress and download eligible certificates. Administrators manage attendance, member directories, event teams, SIH selections, judging and reports.

![Club landing page](docs/modernization/screens/chakra-dark.jpg)

[Light and dark previews](docs/modernization/IMPLEMENTATION_REPORT.md#official-branding-and-themes) · [Original, first and second designs](docs/modernization/IMPLEMENTATION_REPORT.md) · [Route inventory](docs/modernization/FEATURE_INVENTORY.md) · [API inventory](docs/modernization/API_INVENTORY.md) · [Test results](docs/modernization/TESTING_REPORT.md) · [Release limitations](docs/modernization/KNOWN_ISSUES.md)

## Architecture

- `frontend/src/app` contains Next.js 14 App Router pages, React 18 client state and Tailwind CSS. Shared navigation and the club intro live in `frontend/src/components`. The layout loads local Geist fonts. Sharp handles responsive photography. QR rendering stays in the browser.
- `frontend/src/utils/api.ts` manages stored sessions, authenticated JSON and binary downloads. `contracts.ts` describes the fields used by clients. Authorization remains server-side.
- FastAPI mounts `backend/routes/{auth,dsa,admin}.py` under `/api`. See `/docs` on the running API for OpenAPI models. `GET /api/health` checks availability. Login returns a bearer token used by member and admin calls. Validation errors use the FastAPI detail field.
- SQLAlchemy maps students, submissions, attendance, events, SIH teams and scores. Startup can change schema and seed records. Use a new disposable SQLite file for local work. Production uses PostgreSQL.

## Run locally

Use Python 3.12, Node.js with npm and two terminals. Run from the repository root. The commands below use PowerShell. Keep the virtual environment outside the checkout. Use an isolated shell without real webhook or database settings.

```powershell
python -m venv ../club-venv
../club-venv/Scripts/python -m pip install -r backend/requirements.txt
$env:DATABASE_URL = 'sqlite:///./local-club.db'
$env:JWT_SECRET_KEY = [guid]::NewGuid().ToString('N')
$env:RESET_TOKEN_SECRET = [guid]::NewGuid().ToString('N')
../club-venv/Scripts/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open http://localhost:3000. The scanner needs browser camera permission and a secure context or localhost.

## Configuration

Variable | Where | Purpose
---|---|---
NEXT_PUBLIC_API_URL | Next build | Public API origin without trailing slash, defaults to http://localhost:8000
DATABASE_URL | API | SQLAlchemy connection string, separate per environment
JWT_SECRET_KEY | API | Session signing secret
RESET_TOKEN_SECRET | API | Recovery signing secret
POWER_AUTOMATE_WEBHOOK_URL | API | General notification flow
POWER_AUTOMATE_SIGNUP_WEBHOOK_URL | API | Registration flow
POWER_AUTOMATE_EVENT_WEBHOOK_URL | API | Event notifications
POWER_AUTOMATE_RESET_WEBHOOK_URL | API | Dedicated HTTPS recovery email delivery, otherwise recovery returns 503
POWER_AUTOMATE_SIH_WEBHOOK_URL | API | SIH communications

Keep webhook URLs and signing material in the server environment. Review existing fallback configuration before connecting any service. Avoid running operational scripts in `scratch` against shared data.

## Verification

See the [reliability audit](docs/modernization/COMPLETE_APPLICATION_AUDIT.md) before rollout. Startup no longer provisions privileged accounts or overwrites existing problem and event records. Provision the first super administrator through a controlled operator process. Existing sessions must sign in again. PostgreSQL and Docker require JWT_SECRET_KEY.

Install backend/requirements-test.txt and run python -m backend.audit_checks for disposable API tests. See [testing instructions](docs/modernization/TESTING_REPORT.md) for isolated browser and PostgreSQL modes.

From the root run `python -m unittest backend.test_schemas` in the activated environment. From `frontend` run the following checks separately because the existing build configuration skips its internal type and lint stages.

```powershell
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:ui
```

For UI tests keep the local site running. Restart the development server after building or use a separate preview. TEST_PORT defaults to 3000. Set TEST_BROWSER to chrome to use installed Chrome. The authenticated tests use TEST_STUDENT and TEST_SUPER_ADMIN bearer tokens from disposable local accounts and skip when absent. Never use production sessions. The student needs an unsolved problem and an attendance QR key.

## Deployment and contributions

Retain the frontend standalone build, public assets, Next static chunks, API origin, Nginx routing and PostgreSQL configuration. See [AWS operations](AWS_PRODUCTION_DEPLOYMENT_GUIDE.md) and [deployment manual](aws_deployment_manual.md). Changes to main trigger EC2 deployment. Validate Linux containers, isolated credentials, mail and real camera scanning in staging before merging. Review [known issues](docs/modernization/KNOWN_ISSUES.md) first.

Use a feature branch and a reviewed pull request. Include test results, screenshot comparisons and any API or data implications. Keep local databases, browser artifacts, credentials and participant exports out of Git.

## Existing operational features

### 1. Direct-URL Inline Auth Prompts
Administrators bookmarking or navigating directly to `/admin/scan` or `/admin/super` will not be kicked back to the landing page. Instead, they will be greeted with an inline **"Authentication Required"** form. Entering correct credentials immediately unlocks the view.

### 2. Multi-Scanner Real-Time Synchronization
Attendance record cards automatically poll the server every **3 seconds**. When multiple Scan Admins scan students on different devices, the checked-in table logs refresh in real-time across all active dashboard displays.

### 3. Scan Admin CRUD Directory (Super Admin Only)
Super Admins can manage (register/remove) scanner roles from a dedicated **"Scan Admins"** dashboard tab. Adding a scanner admin automatically hashes their passwords and generates a secure scanner key.

### 4. Audio Beep Synthesizer
Webcam QR scans utilize the browser `AudioContext` API to generate distinct frequencies (high-pitch success beep, low-pitch error buzz) to confirm check-ins without loading heavy media files.

### 5. Styled openpyxl Excel Reports
Super Admins can download high-fidelity spreadsheets containing student progress summaries. These spreadsheets are custom styled with corporate gold `#8C7030` header fills, font hierarchies, bordered cells, and auto-scaled columns.

### 6. Live Validation Checks
* Students may use a valid personal or college email.
* **Format Regex**: Student roll numbers are validated on the fly against formats like `AV.SC.U4CSE23233` (allowing periods).

---

## ⚡ Power Automate Webhook Integration (Step-by-Step)

Follow these instructions to configure Microsoft Power Automate to dynamically construct and deliver a beautiful HTML email containing the warrior's registration QR code immediately upon signup.

### Step 1: Create the Flow Trigger
1. Log in to [Power Automate](https://make.powerautomate.com/).
2. Select **Create** -> **Instant cloud flow**.
3. Skip the dialog and select the **"When an HTTP request is received"** trigger.
4. Set the trigger to use the **POST** method (found under Show Advanced Options).
5. In the **"Request Body JSON Schema"**, paste the following schema structure:
```json
{
  "type": "object",
  "properties": {
    "email": { "type": "string" },
    "full_name": { "type": "string" },
    "roll_number": { "type": "string" },
    "qr_key": { "type": "string" },
    "qr_image_url": { "type": "string" },
    "subject": { "type": "string" },
    "html_body": { "type": "string" }
  }
}
```

### Step 2: Add Email Dispatch Action
1. Click **+ Next Step** and search for **"Send an email (V2) - Office 365 Outlook"** (or Gmail connector if using public SMTP).
2. Configure the action properties:
   * **To**: Click **"Add dynamic content"** and select the `email` property.
   * **Subject**: Click **"Add dynamic content"** and select the `subject` property.
   * **Body**: Click the **"Code View"** button `</>` in the text editor and insert:
```
@{triggerBody()?['html_body']}
```
> **Note:** The backend sends a fully styled, premium HTML email in the `html_body` field. Power Automate simply forwards it as-is. No additional HTML templating is needed in the flow.
3. Save the flow. Copy the newly generated **"HTTP POST URL"** from the trigger.

### Step 3: Link FastAPI to the Webhook URL
To make the backend invoke your flow:
1. In your local backend server environment, configure the following environment variable with the copied URL:
   * **Windows Powershell**:
     ```powershell
     $env:POWER_AUTOMATE_SIGNUP_WEBHOOK_URL="PASTE_YOUR_POWER_AUTOMATE_HTTP_POST_URL_HERE"
     ```
2. Restart the FastAPI server. New sign-up operations will now immediately trigger the webhook and deliver the formatted email!

---

## Historical AWS App Runner reference

The following architecture is retained for reference. The checked-in automatic workflow uses EC2. Follow the current deployment guide linked above for the existing installation.

This guide details a step-by-step, secure, production-grade deployment of the Chakravyuha platform to Amazon Web Services (AWS) using **Amazon RDS (PostgreSQL)**, **AWS Secrets Manager**, **Amazon ECR**, and **AWS App Runner** (or **Amazon ECS Fargate**).

```mermaid
flowchart TD
    subgraph Public Internet
        Client[Next.js Frontend Client]
    end
    subgraph AWS Cloud VPC
        subgraph Public Subnets
            AppRunnerFE[AWS App Runner: Frontend App Port 3000]
            AppRunnerBE[AWS App Runner: Backend API Port 8000]
        end
        subgraph Private Isolated Subnets
            RDS[(Amazon RDS PostgreSQL Port 5432)]
        end
        Secrets[AWS Secrets Manager]
    end
    Client -- HTTPS --> AppRunnerFE
    AppRunnerFE -- API Requests --> AppRunnerBE
    AppRunnerBE -- Fetch Secret --> Secrets
    AppRunnerBE -- SQL Queries --> RDS
```

---

### 🚀 Local Multi-Container Deployment (Docker Compose)
To test the complete production setup locally:
1. Ensure Docker Desktop and Docker Compose are installed.
2. Spin up both containers:
   ```bash
   docker-compose up --build
   ```
3. The frontend runs at `http://localhost:3000` and the backend gateway runs at `http://localhost:8000`.

---

### 🛡️ Step-by-Step AWS Production Deployment

#### Step 1: Set Up VPC and Security Groups
To ensure database isolation and block unauthorized access:
1. Open the **Amazon VPC Console**.
2. Click **Create VPC** and select **VPC and More**:
   * **IPv4 CIDR block**: `10.0.0.0/16`
   * **Availability Zones (AZs)**: Choose 2 (e.g., `us-east-1a` and `us-east-1b` for high-availability).
   * **Public Subnets**: 2 subnets (for frontend/backend App Runner instance nodes).
   * **Private Subnets**: 2 subnets (fully isolated database subnet layer).
3. Create two **Security Groups**:
   * **`Chakravyuha-Backend-SG`**: Set inbound rules to allow port `8000` from anywhere (`0.0.0.0/0`) or from your custom domain origin.
   * **`Chakravyuha-Database-SG`**: Set inbound rules to allow PostgreSQL port `5432` **strictly** from the source security group `Chakravyuha-Backend-SG`. *This blocks all unauthorized external database login attempts.*

---

#### Step 2: Provision Database Layer (Amazon RDS PostgreSQL)
Create a managed relational database instance:
1. Open the **Amazon RDS Console** and click **Create database**.
2. **Engine Options**: Select **PostgreSQL**.
3. **Templates**: Choose **Production** (or **Free Tier** for sandbox trials).
4. **Settings**:
   * **DB Instance Identifier**: `chakravyuha-dsa-db`
   * **Master Username**: `postgres`
   * **Master Password**: Set a strong, secure passcode (e.g., generated via Password Manager).
5. **Connectivity**:
   * **Virtual Private Cloud (VPC)**: Select the custom `10.0.0.0/16` VPC created in Step 1.
   * **DB Subnet Group**: Select private isolated subnets.
   * **Public Access**: Select **No** (Database remains inaccessible to the public internet).
   * **VPC Security Group**: Select existing group `Chakravyuha-Database-SG`.
6. Click **Create Database** and copy the **Endpoint url** once provisioned.

---

#### Step 3: Configure Environment Credentials (AWS Secrets Manager)
To avoid hardcoding connection tokens:
1. Navigate to the **AWS Secrets Manager Console** and click **Store a new secret**.
2. **Secret type**: Select **Other type of secret**.
3. Create key-value parameters:
   * `DATABASE_URL`: `postgresql://postgres:<PASSWORD>@<RDS_ENDPOINT>:5432/dsa_challenge` *(Replace with your master password and copied RDS endpoint)*
   * `POWER_AUTOMATE_SIGNUP_WEBHOOK_URL`: `https://...` *(Your Power Automate trigger URL)*
4. Name the secret: `/production/chakravyuha` and click **Store**.

---

#### Step 4: Push Container Images to Amazon ECR
Create repositories and push the Dockerized application code:
1. Open the **Amazon ECR Console** and create two private repositories:
   * `chakravyuha-backend`
   * `chakravyuha-frontend`
2. Authenticate your local Docker daemon with ECR (example for `us-east-1`):
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
   ```
3. Build, tag, and push the backend container:
   ```bash
   docker build -t chakravyuha-backend ./backend
   docker tag chakravyuha-backend:latest <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/chakravyuha-backend:latest
   docker push <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/chakravyuha-backend:latest
   ```
4. Build, tag, and push the frontend container:
   ```bash
   docker build -t chakravyuha-frontend ./frontend
   docker tag chakravyuha-frontend:latest <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/chakravyuha-frontend:latest
   docker push <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/chakravyuha-frontend:latest
   ```

---

#### Step 5: Deploy the Backend API Gateway (AWS App Runner)
Deploy the FastAPI backend:
1. Navigate to the **AWS App Runner Console** and click **Create service**.
2. **Source**: Select **Container registry** and choose **Amazon ECR**.
   * **Container Image URI**: Browse and select `chakravyuha-backend:latest`.
   * **Deployment Settings**: Select **Automatic** (Auto-rebuilds and deploys when new tags are pushed).
3. **Configure Service**:
   * **Service Name**: `chakravyuha-backend-service`
   * **Port**: Configure App Runner to listen on port `8000`.
   * **Environment Variables**: Reference keys from Secrets Manager:
     * `DATABASE_URL`: `{{resolve:secretsmanager:/production/chakravyuha:SecretString:DATABASE_URL}}`
     * `POWER_AUTOMATE_SIGNUP_WEBHOOK_URL`: `{{resolve:secretsmanager:/production/chakravyuha:SecretString:POWER_AUTOMATE_SIGNUP_WEBHOOK_URL}}`
   * **Health Check**:
     * **Protocol**: `HTTP`
     * **Path**: `/api/health` (FastAPI health checker)
4. Under **Networking**, select **Custom VPC Configuration** to link the backend into your VPC, allowing it to talk to the RDS database in the private subnet.
5. Create the service and record the **Public service URL** (e.g. `https://xxxxxx.us-east-1.awsapprunner.com`).

---

#### Step 6: Deploy the Frontend Application (AWS App Runner)
Deploy the Next.js client pointing to the backend API endpoint:
1. Create a new App Runner service pointing to **Amazon ECR** -> `chakravyuha-frontend:latest`.
2. **Configure Service**:
   * **Service Name**: `chakravyuha-frontend-service`
   * **Port**: Configure App Runner to listen on port `3000`.
   * **Environment Variables**:
     * `NEXT_PUBLIC_API_URL`: Your deployed backend service URL from Step 5 (e.g., `https://xxxxxx.us-east-1.awsapprunner.com`).
3. Click **Create and deploy**.

---

#### Step 7: Domain Association and SSL/HTTPS (Route 53 & ACM)
Enforce encrypted SSL channels for secure scanning operations:
1. Under your App Runner service dashboard, navigate to **Custom Domains** and click **Link Domain**.
2. Enter your custom domain name (e.g., `chakravyuha.club` or `challenge.chakravyuha.club`).
3. App Runner will generate DNS validation records (CNAME). Add these CNAME records to your registrar DNS Zone (or AWS Route 53 Hosted Zone) to generate free, managed SSL certificates.
4. Once validated, all platform interactions, camera scanning APIs, and administrative control panels will run securely over encrypted **HTTPS**.
