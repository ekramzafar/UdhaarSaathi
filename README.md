\# UdhaarSaathi — Digital Khata for Small Businesses



\*\*A simple, voice-enabled digital ledger that helps small shopkeepers manage customer credit and payments.\*\*



UdhaarSaathi is a digital khata application designed for small businesses, local shopkeepers, and merchants who traditionally maintain customer credit records using paper notebooks.



The application brings everyday bookkeeping into a simple digital interface. Shopkeepers can manage customers, record credit and payment transactions, view customer ledgers, and interact with the system using Hindi or Hinglish voice commands.



The goal is to make digital bookkeeping accessible, convenient, and practical for businesses that need a lightweight alternative to manual khata management.



\---



\## Table of Contents



\- \[Problem Statement](#problem-statement)

\- \[Our Solution](#our-solution)

\- \[Key Features](#key-features)

\- \[Target Users](#target-users)

\- \[Technology Stack](#technology-stack)

\- \[Application Architecture](#application-architecture)

\- \[How It Works](#how-it-works)

\- \[Voice Commands](#voice-commands)

\- \[Getting Started](#getting-started)

\- \[Run with Docker](#run-with-docker)

\- \[Project Structure](#project-structure)

\- \[Data Storage](#data-storage)

\- \[Current Limitations](#current-limitations)

\- \[Future Scope](#future-scope)

\- \[Hackathon Submission](#hackathon-submission)

\- \[Author](#author)



\---



\## Problem Statement



Many small businesses in India rely on traditional paper-based khata books to track customer credit and payments.



Although this approach is familiar, it can create several challenges:



\- Maintaining handwritten records takes time.

\- Finding a customer's previous transactions can be difficult.

\- Calculating outstanding balances manually may lead to mistakes.

\- Paper records can be damaged or misplaced.

\- Shopkeepers may find complex accounting software difficult to use.

\- Customers and transactions need to be organized efficiently during busy business hours.



Small merchants need a simple, accessible, and easy-to-use digital solution that fits their existing workflow.



\## Our Solution



UdhaarSaathi provides a lightweight digital khata experience with a focus on simplicity.



Instead of maintaining separate handwritten records, a shopkeeper can:



1\. Add a customer to the digital khata.

2\. Record credit or payment transactions.

3\. View the customer's transaction history.

4\. Check outstanding balances.

5\. Search for customers quickly.

6\. Use Hindi or Hinglish voice commands to perform supported transaction actions.



The application is designed to reduce the effort involved in everyday bookkeeping while keeping the workflow familiar to traditional shopkeepers.



\---



\## Key Features



\### 1. Dashboard



The dashboard provides an overview of the shop's bookkeeping activity.



\- Summary of customer and transaction information

\- Overview of credit and payment activity

\- Quick access to important application sections



\### 2. Customer Management



Manage customer records from one place.



\- Add new customers

\- Store customer names and optional phone numbers

\- Set an optional opening balance

\- Edit customer details

\- Delete customer records with confirmation



\### 3. Digital Khata and Transactions



Maintain customer credit and payment records digitally.



\- Record credit transactions

\- Record payment transactions

\- Associate transactions with customers

\- View transaction history

\- Track customer balances



\### 4. Customer Ledger



Each customer has a transaction history that helps the shopkeeper understand their account activity.



\- View previous transactions

\- Review credit and payment entries

\- Track the customer's outstanding balance



\### 5. Voice-Enabled Transactions



UdhaarSaathi supports voice-based transaction commands in Hindi and Hinglish.



The voice workflow is designed to make bookkeeping faster and more convenient for users who prefer speaking over typing.



\- Recognize supported transaction commands

\- Parse transaction details

\- Display a confirmation before saving

\- Record the transaction after confirmation



\### 6. Customer Search



Find customers quickly using the customer search functionality.



This is especially useful when a shop has multiple customers and the shopkeeper needs to access a particular ledger.



\### 7. Local Data Persistence



The application uses browser LocalStorage to retain application data across page refreshes in the same browser.



This allows the current prototype to work without requiring a remote database server.



\### 8. Demo Login



The application includes a demo login/logout flow for demonstrating the interface.



\*\*Note:\*\* The current login is intended for demonstration purposes and is not production-grade authentication.



\### 9. Simple Navigation



The application includes navigation for:



\- Dashboard

\- Customers

\- Transactions

\- Settings



The interface is designed to keep common bookkeeping actions easy to access.



\---



\## Target Users



UdhaarSaathi is designed for:



\- Small shopkeepers

\- Kirana store owners

\- Local retailers

\- Small merchants

\- Businesses that maintain customer credit records

\- Users transitioning from paper-based khata books to digital bookkeeping



The project focuses on the \*\*Livelihoods and Small Business\*\* theme.



\---



\## Technology Stack



| Technology | Purpose |

|---|---|

| React | Component-based user interface |

| TypeScript | Type-safe application development |

| Vite | Development server and build tooling |

| Tailwind CSS | Styling and UI development |

| Lucide React | Icons |

| Browser LocalStorage | Local data persistence |

| Docker | Containerized application deployment |

| Nginx | Serves the production frontend |



\---



\## Application Architecture



UdhaarSaathi currently follows a frontend-focused architecture.



```text

User

&#x20;|

&#x20;v

React + TypeScript Interface

&#x20;|

&#x20;+---- Dashboard

&#x20;|

&#x20;+---- Customer Management

&#x20;|

&#x20;+---- Transaction Management

&#x20;|

&#x20;+---- Customer Ledger

&#x20;|

&#x20;+---- Voice Command Interface

&#x20;|

&#x20;v

Application State and Business Logic

&#x20;|

&#x20;v

Browser LocalStorage

```



The application is built as a React frontend and stores its current application data locally in the browser.



For Docker deployment, the frontend is built into static production assets and served using Nginx.



\---



\## How It Works



\### Customer Management Workflow



1\. The shopkeeper opens the Customers section.

2\. A new customer is added with the required details.

3\. The customer appears in the customer list.

4\. The shopkeeper can open the customer's ledger.

5\. Customer details can be updated when necessary.



\### Transaction Workflow



1\. The shopkeeper selects a customer.

2\. A credit or payment transaction is entered.

3\. The transaction is associated with the customer.

4\. The ledger and balance information are updated.

5\. The transaction remains available in the application.



\### Voice Transaction Workflow



1\. The user provides a supported voice command.

2\. The application processes the command.

3\. The transaction details are parsed.

4\. The application displays the interpreted details for confirmation.

5\. The transaction is saved after confirmation.



This confirmation step helps prevent accidental transaction entries caused by incorrect voice recognition or parsing.



\---



\## Voice Commands



UdhaarSaathi supports Hindi and Hinglish voice-based interactions for supported actions.



Example commands:



| Intent | Example |

|---|---|

| Record credit | "Rahul ko 500 udhaar diya" |

| Record payment | "Rahul ne 200 rupaye diye" |

| Check balance | "Rahul ka balance batao" |

| Record a promise | "Rahul kal payment karega" |



The exact command interpretation depends on the supported voice parser and the information provided by the user.



\---



\## Getting Started



\### Prerequisites



Install the following:



\- Node.js

\- npm

\- Git



\### 1. Clone the Repository



```bash

git clone https://github.com/ekramzafar/UdhaarSaathi.git

```



\### 2. Navigate to the Application



```bash

cd UdhaarSaathi

```



If the application is inside a subfolder of the repository, enter that folder before running the following commands.



\### 3. Install Dependencies



```bash

npm install

```



\### 4. Start the Development Server



```bash

npm run dev

```



Vite will display the local development URL in the terminal.



Open that URL in your browser to use the application.



\### 5. Create a Production Build



```bash

npm run build

```



This command runs the TypeScript build checks and creates the production frontend assets.



\---



\## Run with Docker



UdhaarSaathi includes a Docker setup for building and running the production frontend.



\### Prerequisites



\- Docker Desktop installed

\- Docker Engine running



\### 1. Build the Docker Image



Run the command from the directory containing the `Dockerfile`:



```bash

docker build -t udhaarsaathi .

```



\### 2. Start the Container



```bash

docker run -d -p 8080:80 --name udhaarsaathi-app udhaarsaathi

```



\### 3. Open the Application



Visit:



```text

http://localhost:8080

```



The application will be served by Nginx inside the Docker container.



\### Stop the Container



```bash

docker stop udhaarsaathi-app

```



\### Start It Again



```bash

docker start udhaarsaathi-app

```



\### Remove the Container



```bash

docker rm -f udhaarsaathi-app

```



This removes the container, not the Docker image or your source code.



\---



\## Project Structure



The application is organized around a React and TypeScript frontend.



A typical project structure is:



```text

UdhaarSaathi/

|

+-- public/

|   +-- Static public assets

|

+-- src/

|   +-- Application components

|   +-- Pages and UI

|   +-- Customer management

|   +-- Transaction workflows

|   +-- Voice interaction

|   +-- Application logic

|

+-- Dockerfile

+-- .dockerignore

+-- package.json

+-- package-lock.json

+-- vite.config.ts

+-- tsconfig.json

+-- index.html

+-- README.md

```



The exact contents of the `src` directory may evolve as the project develops.



\---



\## Data Storage



The current version uses browser LocalStorage for application data.



\### Benefits



\- No separate database setup is required for the prototype.

\- Data remains available after refreshing the page in the same browser.

\- The application can be demonstrated without a backend server.



\### Important Limitations



\- Data is stored locally in the browser.

\- Data is not automatically synchronized across devices.

\- Clearing browser storage can remove locally stored application data.

\- LocalStorage is not a substitute for secure, centralized production storage.



For production use, a backend and database would be needed to support secure accounts, reliable backups, and multi-device synchronization.



\---



\## Current Limitations



UdhaarSaathi is currently a hackathon prototype.



\- Authentication is demo-only.

\- Application data is stored locally in the browser.

\- There is no centralized backend database in the current version.

\- Multi-user synchronization is not implemented.

\- Production-grade authorization and data security require further development.



These limitations define the next stage of development rather than the intended final production architecture.



\---



\## Future Scope



The project can be extended with the following capabilities:



\### Backend and Database



\- Build a secure backend API.

\- Add centralized database storage.

\- Support customer and transaction synchronization.

\- Implement secure user authentication.



\### Business Features



\- Generate customer statements.

\- Export ledgers as PDF or CSV.

\- Add payment reminders.

\- Provide daily and monthly business summaries.

\- Support multiple shops and business accounts.



\### Voice and Accessibility



\- Improve Hindi and regional-language voice recognition.

\- Add more natural voice interactions.

\- Improve transaction parsing and error handling.

\- Support additional accessibility features.



\### Reliability and Security



\- Add automated backups.

\- Implement role-based access control.

\- Improve data validation.

\- Add automated testing and monitoring.



\---



\## Hackathon Submission



\*\*Project Name:\*\* UdhaarSaathi  

\*\*Theme:\*\* Livelihoods and Small Business  

\*\*Repository:\*\* \[GitHub — UdhaarSaathi](https://github.com/ekramzafar/UdhaarSaathi)



The project demonstrates how a simple digital tool and voice-enabled interaction can help small merchants move from manual bookkeeping toward a more convenient digital workflow.



\---



\## Author



\*\*Ekram Zafar\*\*



B.Tech — Computer Science and Engineering



GitHub: \[@ekramzafar](https://github.com/ekramzafar)



\---



\*UdhaarSaathi — Making everyday khata management simpler for small businesses.\*



