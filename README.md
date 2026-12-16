# 🎬 VideoTube — Video Sharing Platform

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## 📌 Overview

VideoTube is a YouTube-inspired full-stack video-sharing platform built using Node.js, Express.js, MongoDB and React.

The project focuses on backend engineering, RESTful API development, authentication, database modelling, cloud-based media management and modular application architecture.

The long-term objective is to evolve VideoTube into a scalable video-sharing platform capable of handling large video uploads, high concurrent traffic and efficient media processing.

## 🔗 Live Demo

- **Live Application:** https://backend-hasan-builds.vercel.app
- **GitHub Repository:** https://github.com/hasansaleem01/VideoTube

> [!IMPORTANT]
> **Current Deployment Limitation:** The current deployment is subject to Vercel's default 4.5 MB function request payload limit. Consequently, video uploads through the backend must remain within this limit, including multipart request overhead.
>
> This is a deployment infrastructure limitation rather than an inherent limitation of Node.js, MongoDB or Cloudinary.
>
> Future development will focus on direct-to-cloud uploads, resumable uploads and scalable media-processing architecture.

---

## ✨ Features

### Authentication and User Management

- User registration and login
- JWT-based authentication
- Access and refresh token management
- Password hashing using Bcrypt
- Protected API routes
- User profile management
- Avatar and cover image management

### Video Management

- Video uploading and publishing
- Cloud-based video storage
- Video thumbnail management
- Video metadata management
- Video browsing
- Watch history
- Video likes

### Social and Engagement Features

- Tweet creation and management
- Comment management
- Like and unlike functionality
- Channel subscriptions
- User engagement management

### Backend Engineering

- RESTful API architecture
- Modular folder structure
- Custom middleware
- Centralised error handling
- Standardised API responses
- Asynchronous request handling
- MongoDB aggregation pipelines
- Multipart file handling

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| JavaScript | Primary programming language |
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| MongoDB | NoSQL database |
| Mongoose | Database modelling and operations |
| React | Frontend development |
| Vite | Frontend build tooling |
| JWT | Authentication and authorisation |
| Bcrypt | Password hashing |
| Multer | Multipart file handling |
| Cloudinary | Media storage and delivery |
| Postman | API development and testing |
| Vercel | Application deployment |
| Git & GitHub | Version control |

---

## 🏗️ System Architecture

VideoTube follows a modular, layered backend architecture that separates request handling, authentication, business logic and database operations.

```mermaid
flowchart TD
    A["Client - React / Vite"]
    B["Express.js REST API"]
    C["API Routes"]
    D["Middleware Layer"]
    E["Controllers - Business Logic"]
    F["Mongoose Models"]
    G[("MongoDB")]
    H["Cloudinary - Media Storage"]

    A -->|HTTP Requests| B
    B --> C
    C --> D
    D --> E
    E --> F
    F <-->|Database Operations| G
    E <-->|Media Operations| H
    B -->|JSON Responses| A
    H -->|Media Delivery| A

    style A fill:#2563eb,color:#fff
    style B fill:#334155,color:#fff
    style C fill:#475569,color:#fff
    style D fill:#7c3aed,color:#fff
    style E fill:#0d9488,color:#fff
    style F fill:#d97706,color:#fff
    style G fill:#15803d,color:#fff
    style H fill:#4338ca,color:#fff
```

### Request Lifecycle

1. The client sends an HTTP request to the backend.
2. Express routes the request to the appropriate endpoint.
3. Middleware performs authentication and request processing.
4. Controllers execute the required business logic.
5. Mongoose handles database operations.
6. Cloudinary handles media storage and retrieval when required.
7. The server returns a structured JSON response.

---

## 🗄️ Database Architecture

The application uses MongoDB with Mongoose to model relationships between users, videos, comments, likes, tweets and subscriptions.

```mermaid
erDiagram

    USER ||--o{ VIDEO : uploads
    USER ||--o{ COMMENT : writes
    USER ||--o{ TWEET : creates
    USER ||--o{ LIKE : gives
    USER ||--o{ SUBSCRIPTION : subscribes
    USER ||--o{ SUBSCRIPTION : receives
    VIDEO ||--o{ COMMENT : contains
    VIDEO o|--o{ LIKE : receives
    COMMENT o|--o{ LIKE : receives
    TWEET o|--o{ LIKE : receives

    USER {
        ObjectId _id PK
        string username
        string email
        string fullName
        string password
        string avatar
        string coverImage
        ObjectId[] watchHistory
        string refreshToken
        date createdAt
        date updatedAt
    }

    VIDEO {
        ObjectId _id PK
        string videoFile
        string thumbnail
        string title
        string description
        number duration
        number views
        boolean isPublished
        ObjectId owner FK
        date createdAt
        date updatedAt
    }

    COMMENT {
        ObjectId _id PK
        string content
        ObjectId video FK
        ObjectId owner FK
        date createdAt
        date updatedAt
    }

    LIKE {
        ObjectId _id PK
        ObjectId video FK
        ObjectId comment FK
        ObjectId tweet FK
        ObjectId likedBy FK
        date createdAt
        date updatedAt
    }

    TWEET {
        ObjectId _id PK
        string content
        ObjectId owner FK
        date createdAt
        date updatedAt
    }

    SUBSCRIPTION {
        ObjectId _id PK
        ObjectId subscriber FK
        ObjectId channel FK
        date createdAt
        date updatedAt
    }
```

### Database Design Concepts

- Document-based database modelling
- ObjectId references between collections
- One-to-many relationships
- Many-to-many relationships through reference collections
- MongoDB aggregation pipelines
- Schema-based data validation
- Separation of application data and media storage

---

## 📤 Current Video Upload Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Express Backend
    participant C as Cloudinary
    participant D as MongoDB

    U->>F: Select video
    F->>B: Multipart upload request
    B->>B: Authentication and validation
    B->>C: Upload media
    C-->>B: Media URL
    B->>D: Store video metadata
    D-->>B: Saved document
    B-->>F: Success response
    F-->>U: Display uploaded video
```

The video file is stored in Cloudinary, while MongoDB stores its metadata and media URL.

The current server-mediated upload architecture is constrained by Vercel's function payload limit.

---

## 🔐 Authentication and Security

The application uses JWT-based authentication and Bcrypt password hashing.

Authentication concepts explored include:

- Access tokens
- Refresh tokens
- Password hashing
- Protected routes
- Authentication middleware
- Environment variable management
- User authorisation
- Secure credential handling

---

## 📦 Backend Project Structure

The backend follows a modular structure inspired by separation of concerns.

```text
src/
├── controllers/       # Business logic
├── models/            # Mongoose schemas
├── routes/            # REST API endpoints
├── middlewares/       # Authentication and request processing
├── utils/             # Reusable utility functions
├── db/                # Database configuration
├── app.js             # Express application
├── constants.js       # Application constants
└── index.js           # Application entry point
```

This structure improves code readability, maintainability and extensibility.

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Cloudinary account
- Git

### Clone the Repository

```bash
git clone https://github.com/hasansaleem01/VideoTube.git

cd VideoTube
```

### Install Dependencies

Navigate to the relevant backend and frontend directories containing their respective `package.json` files and run:

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file in the backend directory.

The following is an example configuration:

```env
PORT=8000

MONGODB_URI=your_mongodb_connection_string

CORS_ORIGIN=your_frontend_url

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Use the environment variable names expected by the application configuration.

Never commit your `.env` file or sensitive credentials to GitHub.

### Run the Application

Run the development command defined in the relevant `package.json` file.

For example:

```bash
npm run dev
```

---

## 📈 Future System Architecture

The next major milestone is to transform VideoTube into a scalable video-sharing platform capable of handling significantly larger video files and higher concurrent traffic.

The proposed architecture separates video uploads, media processing, application logic and content delivery.

```mermaid
flowchart TD

    A["Client Application"]
    B["Load Balancer / API Gateway"]
    C["Backend API Servers"]
    D[("MongoDB")]
    E[("Redis Cache")]
    F["Cloud Media Storage"]
    G["Message Queue"]
    H["Background Workers"]
    I["Video Processing / Transcoding"]
    J["Content Delivery Network"]

    A -->|API Requests| B
    B --> C
    C <--> D
    C <--> E

    C -->|Signed Upload Credentials| A
    A -->|Direct Resumable Upload| F
    F -->|Upload Event| C

    C --> G
    G --> H
    H --> I
    I -->|Processed Media| F
    H -->|Processing Status| D

    F --> J
    J -->|Video Delivery| A

    style A fill:#2563eb,color:#fff
    style B fill:#475569,color:#fff
    style C fill:#0d9488,color:#fff
    style D fill:#15803d,color:#fff
    style E fill:#dc2626,color:#fff
    style F fill:#4338ca,color:#fff
    style G fill:#d97706,color:#fff
    style H fill:#7c3aed,color:#fff
    style I fill:#be185d,color:#fff
    style J fill:#0891b2,color:#fff
```

> This diagram represents the proposed future architecture, not the currently deployed implementation.

### Proposed Architectural Improvements

| Improvement | Objective |
|---|---|
| Direct-to-cloud uploads | Avoid routing large media files through backend functions |
| Chunked and resumable uploads | Improve reliability of large video uploads |
| Message queues | Decouple media processing from HTTP requests |
| Background workers | Process resource-intensive tasks asynchronously |
| FFmpeg | Video compression and transcoding |
| Redis | Caching and performance optimisation |
| Database indexing | Improve query performance |
| Load balancing | Distribute incoming requests |
| Horizontal scaling | Handle increased concurrent traffic |
| CDN integration | Improve media delivery performance |
| Adaptive bitrate streaming | Support different network conditions |
| Monitoring and logging | Improve application observability |

---

## 🗺️ Development Roadmap

### Phase 1 — Core Application

- [x] RESTful API development
- [x] User authentication
- [x] MongoDB database integration
- [x] Cloudinary media integration
- [x] Video uploading
- [x] Video engagement functionality
- [x] Tweet management
- [x] Application deployment

### Phase 2 — Large Video Uploads

- [ ] Direct-to-cloud uploads
- [ ] Signed upload credentials
- [ ] Chunked video uploads
- [ ] Resumable uploads
- [ ] Upload progress tracking
- [ ] Improved upload failure handling

### Phase 3 — Performance and Scalability

- [ ] Redis caching
- [ ] Database query optimisation
- [ ] Database indexing
- [ ] Rate limiting
- [ ] Message queues
- [ ] Background workers
- [ ] Asynchronous video processing
- [ ] Video transcoding

### Phase 4 — Production Engineering

- [ ] Docker containerisation
- [ ] CI/CD pipelines
- [ ] Automated API testing
- [ ] Swagger API documentation
- [ ] Load testing
- [ ] Horizontal scaling
- [ ] Application monitoring
- [ ] Structured logging

---

## 🧠 Engineering Concepts Explored

Throughout the development of VideoTube, I explored:

- RESTful API design
- Backend application architecture
- Separation of concerns
- Authentication and authorisation
- Database schema design
- MongoDB aggregation pipelines
- Asynchronous JavaScript
- Middleware design patterns
- Error handling
- Cloud-based media management
- Deployment infrastructure
- Serverless architecture limitations

The project has provided a foundation for exploring more advanced software engineering and distributed system concepts.

---

## 🎯 Project Vision

VideoTube is an ongoing software engineering learning project.

The objective is not simply to replicate the functionality of a video-sharing platform, but to understand how modern applications are designed, deployed, optimised and scaled.

Future development will focus on transforming the existing application into a more reliable, scalable and production-oriented system capable of handling large media files and increased user traffic.

---

## 🤝 Acknowledgements

This project was initially developed with guidance from Hitesh Choudhary's backend development series on Chai aur Code.

The tutorial provided the foundation for understanding backend architecture, authentication, database modelling and API development.

Future scalability improvements will focus on independently exploring advanced backend engineering and system design concepts.

- [Chai aur Code](https://www.youtube.com/@chaiaurcode)
- [Node.js Documentation](https://nodejs.org/docs/latest/api/)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Cloudinary Documentation](https://cloudinary.com/documentation)

---

## 👨‍💻 Developer

**Hasan Saleem**

Passionate about backend engineering, full-stack development, system design and scalable software architecture.

- GitHub: [hasansaleem01](https://github.com/hasansaleem01)

---

If you find this project interesting, consider giving the repository a ⭐.

Feedback, suggestions and technical discussions are welcome.
