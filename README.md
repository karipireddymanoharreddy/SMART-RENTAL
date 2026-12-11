# smart-rental
# 🏠 Smart Rental Platform

**Smart Rental Platform** is a web-based application that allows users to rent and list various products such as vehicles, electronics, furniture, tools, sports equipment, and event equipment. It provides a convenient platform for connecting owners and renters through a simple and user-friendly interface.

The platform aims to make renting easier, faster, and more accessible with features such as location-based search, secure authentication, real-time chat, and AI-powered recommendations.

## 🚀 Features

### 👤 User Management
- User Registration and Login
- Secure Authentication
- Logout functionality
- User Profile Management

### 📦 Rental Management
- Add rental items with images
- Update and delete rental listings
- Browse available rental products
- View item details, prices, and descriptions
- Multiple rental categories:
  - Vehicles
  - Electronics
  - Furniture
  - Tools
  - Sports Equipment
  - Event Equipment

### 🔍 Search and Location
- Search rental items by name and category
- Location-based item discovery
- Find nearby rental products
- Distance-based filtering
- Map integration and navigation

### 💬 Communication
- Real-time user-to-user chat
- Chat history
- Direct communication between owners and renters

### 🤖 AI-Powered Features
- AI-based rental recommendations
- Personalized item suggestions
- Smart search experience

### ⭐ Additional Features
- Item ratings and reviews
- Rental pricing information
- Image uploading
- Responsive user interface

## 🛠️ Technologies Used

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- REST APIs
- WebSocket
- STOMP

### Frontend
- HTML
- CSS
- JavaScript

### Database
- MySQL

### Tools and Technologies
- Git
- GitHub
- Maven
- Postman
- IntelliJ IDEA / Eclipse / VS Code

## 🏗️ Project Architecture

The application follows a client-server architecture.

1. **Frontend:** Provides the user interface and interacts with backend APIs.
2. **Backend:** Spring Boot handles business logic, authentication, rental operations, and API requests.
3. **Database:** MySQL stores user information, rental listings, and application data.
4. **Real-time Communication:** WebSocket enables real-time messaging.
5. **AI Integration:** Provides intelligent rental recommendations.

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Java JDK 17 or compatible project version
- Maven
- MySQL Server
- Git
- Node.js (if required by your frontend setup)

### 1. Clone the Repository

```bash
git clone https://github.com/karipireddymanoharreddy/SMART-RENTAL.git
```

### 2. Navigate to the Project

```bash
cd SMART-RENTAL
```

### 3. Configure MySQL

Create a database:

```sql
CREATE DATABASE rental_platform_v2;
```

Update your database configuration in `application.yml` or `application.properties`.

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/rental_platform_v2
    username: root
    password: YOUR_MYSQL_PASSWORD
```

**Important:** Never upload actual passwords, API keys, or other confidential credentials to GitHub.

### 4. Run the Backend

Navigate to the backend folder:

```bash
cd backend
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

### 5. Run the Frontend

Open the frontend folder and run the application using your configured local development server.

## 📁 Project Structure

```text
SMART-RENTAL/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/
│   │   │   │       └── example/
│   │   │   │           └── rental_platform/
│   │   │   └── resources/
│   │   │       └── application.yml
│   │   └── test/
│   └── pom.xml
│
├── frontend/
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── assets/
│
├── .gitignore
└── README.md
```

*Note: Adjust the folder structure above to match your actual repository.*

## 🔐 Security

- Password-based user authentication
- Secure handling of user credentials
- Protected backend endpoints
- Sensitive configuration stored outside source control

## 🎯 Project Objective

The main objective of the Smart Rental Platform is to develop a centralized digital rental marketplace where users can easily rent and list products without purchasing them.

It reduces the difficulty of finding rental products and helps owners connect with potential customers.

## 🔮 Future Enhancements

- Online payment gateway integration
- OTP-based verification
- Advanced AI recommendation system
- Mobile application
- Rental booking and tracking
- Advanced map and navigation features
- Enhanced rating and review system

## 👨‍💻 Developer

**Manohar Reddy**

GitHub: [karipireddymanoharreddy](https://github.com/karipireddymanoharreddy)

Project Repository: [SMART-RENTAL](https://github.com/karipireddymanoharreddy/SMART-RENTAL)

---

⭐ If you find this project interesting, consider giving the repository a star!

**Built with Java, Spring Boot, MySQL, and modern web technologies.**
